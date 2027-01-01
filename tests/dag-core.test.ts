import { describe, expect, it, vi } from "vitest";
import { themes } from "../src/core/index.js";
import {
  DAG_LAYOUT_OPTIONS,
  computeDependencyPath,
  computeEdgePath,
  createDagCamera,
  createLivePoller,
  dagCssVars,
  dagEdgeKey,
  deriveMergeReadiness,
  filterDagNodes,
  focusNodeCamera,
  layoutMergeDag,
  lookupAgentMeta,
  lookupStatusMeta,
  prBadgeText,
  safeCssColor,
  safeHttpUrl,
  summarizeWaves,
  type DagEdge,
  type DagLayoutKind,
  type DagNode,
  type DagWave,
} from "../src/dag/core.js";

const SAMPLE_NODES: DagNode[] = [
  { id: "main", label: "main", kind: "base", status: "base", sha: "1111111", committer_ts: 100 },
  {
    id: "feat-merged",
    label: "feat/merged",
    kind: "branch",
    status: "merged",
    merged: true,
    sha: "2222222",
    committer_ts: 200,
  },
  {
    id: "feat-open",
    label: "feat/open",
    kind: "branch",
    status: "active",
    sha: "3333333",
    ahead: 2,
    behind: 0,
    committer_ts: 300,
    agent: { id: "worker", label: "Worker", badge: "W1", color: "#38bdf8" },
  },
  {
    id: "feat-pr",
    label: "feat/pr-ready",
    kind: "branch",
    status: "active",
    has_pr: true,
    pr_open: true,
    pr_number: 42,
    pr_url: "https://example.com/org/repo/pull/42",
    pr_title: "Add DAG pack",
    sha: "4444444",
    ahead: 4,
    behind: 0,
    committer_ts: 250,
    verify: { status: "PASS", summary: "12/12 pass" },
  },
  {
    id: "feat-draft",
    label: "feat/draft-pr",
    kind: "branch",
    status: "in_progress",
    has_pr: true,
    pr_open: true,
    pr_draft: true,
    pr_number: 43,
    sha: "5555555",
    committer_ts: 400,
  },
  {
    id: "priv-track",
    label: "exp/private",
    kind: "branch",
    status: "active",
    private: true,
    sha: "6666666",
    committer_ts: 500,
  },
  {
    id: "integ",
    label: "integration",
    kind: "integration",
    status: "active",
    sha: "7777777",
    committer_ts: 600,
  },
];

const SAMPLE_EDGES: DagEdge[] = [
  { from: "main", to: "feat-merged", merged: true },
  { from: "main", to: "feat-open" },
  { from: "main", to: "feat-pr" },
  { from: "main", to: "feat-draft" },
  { from: "main", to: "priv-track" },
  { from: "feat-pr", to: "integ", kind: "target" },
  { from: "feat-open", to: "integ", kind: "target" },
];

describe("filterDagNodes", () => {
  it("defaults to open-branch-first mode, hiding merged nodes while keeping base/open/PR/integration", () => {
    const res = filterDagNodes(SAMPLE_NODES);
    const ids = res.nodes.map((n) => n.id);
    expect(ids).toContain("main");
    expect(ids).toContain("feat-open");
    expect(ids).toContain("feat-pr");
    expect(ids).toContain("feat-draft");
    expect(ids).toContain("priv-track");
    expect(ids).toContain("integ");
    expect(ids).not.toContain("feat-merged");
    expect(res.hiddenMergedCount).toBe(1);
    expect(res.mergedCount).toBe(1);
    expect(res.prCount).toBe(2);
    expect(res.privateCount).toBe(1);
  });

  it("supports prs and all modes plus search, status, agent, and privateOnly", () => {
    expect(filterDagNodes(SAMPLE_NODES, { viewMode: "prs" }).nodes.map((n) => n.id)).toEqual([
      "feat-pr",
      "feat-draft",
    ]);
    expect(filterDagNodes(SAMPLE_NODES, { viewMode: "all" }).nodes).toHaveLength(SAMPLE_NODES.length);
    expect(filterDagNodes(SAMPLE_NODES, { viewMode: "all", search: "#42" }).nodes.map((n) => n.id)).toEqual([
      "feat-pr",
    ]);
    expect(filterDagNodes(SAMPLE_NODES, { viewMode: "all", status: "merged" }).nodes.map((n) => n.id)).toEqual([
      "feat-merged",
    ]);
    expect(filterDagNodes(SAMPLE_NODES, { agent: "worker" }).nodes.map((n) => n.id)).toEqual(["feat-open"]);
    expect(filterDagNodes(SAMPLE_NODES, { privateOnly: true }).nodes.map((n) => n.id)).toEqual([
      "priv-track",
    ]);
  });
});

describe("layoutMergeDag", () => {
  it("places columns deterministically, sorts open PRs above non-PR branches, and builds zone boxes + bezier edges", () => {
    const layout = layoutMergeDag(SAMPLE_NODES, SAMPLE_EDGES, {
      privateLabel: "ISOLATED",
    });

    const mainPos = layout.positions.get("main")!;
    const prPos = layout.positions.get("feat-pr")!;
    const draftPos = layout.positions.get("feat-draft")!;
    const openPos = layout.positions.get("feat-open")!;
    const privPos = layout.positions.get("priv-track")!;
    const integPos = layout.positions.get("integ")!;

    expect(mainPos.column).toBe(0);
    expect(prPos.column).toBe(1);
    expect(integPos.column).toBe(2);

    // Ready PR above Draft PR above open branch above private node in column 1.
    expect(prPos.y).toBeLessThan(draftPos.y);
    expect(draftPos.y).toBeLessThan(openPos.y);
    expect(openPos.y).toBeLessThan(privPos.y);

    // Private zone bounding box wraps priv-track and expands bounds.
    expect(layout.zones).toHaveLength(1);
    expect(layout.zones[0]!.label).toBe("ISOLATED");
    expect(layout.zones[0]!.nodeIds).toEqual(["priv-track"]);
    expect(layout.zones[0]!.x).toBeLessThan(privPos.x);
    expect(layout.zones[0]!.y).toBeLessThan(privPos.y);
    expect(layout.bounds.minY).toBeLessThanOrEqual(layout.zones[0]!.y);

    // Curved cubic Bezier SVG paths.
    expect(layout.edges).toHaveLength(SAMPLE_EDGES.length);
    for (const e of layout.edges) {
      expect(e.path).toMatch(/^M [\d.-]+ [\d.-]+ C [\d.-]+ [\d.-]+, [\d.-]+ [\d.-]+, [\d.-]+ [\d.-]+$/);
    }
  });

  it("handles cycles safely and supports custom zones with Object.hasOwn label lookups", () => {
    const cyclicNodes: DagNode[] = [
      { id: "a", label: "a", zone: "release" },
      { id: "b", label: "b", zone: "toString" },
    ];
    const cyclicEdges: DagEdge[] = [
      { from: "a", to: "b" },
      { from: "b", to: "a" },
    ];
    const layout = layoutMergeDag(cyclicNodes, cyclicEdges, {
      zoneLabels: { release: "Release Train" },
    });
    expect(layout.positions.size).toBe(2);
    expect(layout.zones.find((z) => z.id === "release")?.label).toBe("Release Train");
    expect(layout.zones.find((z) => z.id === "toString")?.label).toBe("TOSTRING");
  });

  it.each(DAG_LAYOUT_OPTIONS.map((o) => o.id))(
    "supports deterministic %s layout with valid bounds and edges",
    (kind: DagLayoutKind) => {
      const a = layoutMergeDag(SAMPLE_NODES, SAMPLE_EDGES, { layout: kind });
      const b = layoutMergeDag(SAMPLE_NODES, SAMPLE_EDGES, { layout: kind });

      expect(a.positions.size).toBe(SAMPLE_NODES.length);
      expect(a.edges).toHaveLength(SAMPLE_EDGES.length);
      for (const n of SAMPLE_NODES) {
        const pa = a.positions.get(n.id)!;
        const pb = b.positions.get(n.id)!;
        expect(pa.x).toBe(pb.x);
        expect(pa.y).toBe(pb.y);
      }
      if (kind === "layered-tb") {
        expect(a.positions.get("main")!.y).toBeLessThan(a.positions.get("feat-pr")!.y);
        expect(a.positions.get("feat-pr")!.y).toBeLessThan(a.positions.get("integ")!.y);
      }
      if (kind === "lanes") {
        expect(a.zones.length).toBeGreaterThanOrEqual(4);
      }
    },
  );

  it("applies pinnedPositions overrides and dynamically reroutes connected edges", () => {
    const base = layoutMergeDag(SAMPLE_NODES, SAMPLE_EDGES, { layout: "layered-lr" });
    const pinned = layoutMergeDag(SAMPLE_NODES, SAMPLE_EDGES, {
      layout: "layered-lr",
      pinnedPositions: { "feat-pr": { x: 920, y: 480 } },
    });

    expect(pinned.positions.get("feat-pr")!.x).toBe(920);
    expect(pinned.positions.get("feat-pr")!.y).toBe(480);

    const baseEdge = base.edges.find((e) => e.edge.from === "main" && e.edge.to === "feat-pr")!;
    const pinnedEdge = pinned.edges.find((e) => e.edge.from === "main" && e.edge.to === "feat-pr")!;
    expect(pinnedEdge.path).not.toBe(baseEdge.path);

    const autoVert = computeEdgePath(
      { x: 0, y: 0, width: 100, height: 50 },
      { x: 10, y: 200, width: 100, height: 50 },
      "auto",
    );
    expect(autoVert.y1).toBe(50);
    expect(autoVert.y2).toBe(200);
  });

  it("locks pinnedAnchors across all layout kinds and force iterations", () => {
    const anchors = { "feat-pr": { x: 420, y: 260 } };
    for (const kind of DAG_LAYOUT_OPTIONS.map((o) => o.id)) {
      const laidOut = layoutMergeDag(SAMPLE_NODES, SAMPLE_EDGES, {
        layout: kind,
        pinnedPositions: { "feat-pr": { x: 999, y: 999 } },
        pinnedAnchors: anchors,
      });
      const pos = laidOut.positions.get("feat-pr")!;
      expect(pos.x).toBe(420);
      expect(pos.y).toBe(260);
      expect(pos.pinned).toBe(true);
    }
  });
});

describe("focusNodeCamera", () => {
  it("centers a target node inside the viewport and updates DagCamera via focusNode", () => {
    const nodeBounds = { x: 600, y: 300, width: 256, height: 88 };
    const focused = focusNodeCamera(nodeBounds, { width: 1000, height: 600 }, { targetScale: 1.25 });
    expect(focused.scale).toBe(1.25);
    const nodeCenterX = nodeBounds.x + nodeBounds.width / 2;
    const nodeCenterY = nodeBounds.y + nodeBounds.height / 2;
    expect(focused.tx + nodeCenterX * focused.scale).toBeCloseTo(500, 5);
    expect(focused.ty + nodeCenterY * focused.scale).toBeCloseTo(300, 5);

    const cam = createDagCamera();
    cam.focusNode(nodeBounds, 1000, 600, { targetScale: 1.5 });
    expect(cam.getState().scale).toBe(1.5);
    expect(cam.getState().tx + nodeCenterX * 1.5).toBeCloseTo(500, 5);
  });
});

describe("computeDependencyPath", () => {
  it("traverses upstream ancestors and downstream descendants while excluding unrelated siblings", () => {
    const edges: DagEdge[] = [
      { from: "main", to: "a" },
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "main", to: "sibling" },
      { from: "sibling", to: "other" },
    ];

    const path = computeDependencyPath("b", edges);
    expect(Array.from(path.upstreamIds).sort()).toEqual(["a", "main"]);
    expect(Array.from(path.downstreamIds).sort()).toEqual(["c"]);
    expect(Array.from(path.nodeIds).sort()).toEqual(["a", "b", "c", "main"]);
    expect(path.edgeKeys.has(dagEdgeKey({ from: "main", to: "a" }))).toBe(true);
    expect(path.edgeKeys.has(dagEdgeKey({ from: "a", to: "b" }))).toBe(true);
    expect(path.edgeKeys.has(dagEdgeKey({ from: "b", to: "c" }))).toBe(true);
    expect(path.edgeKeys.has(dagEdgeKey({ from: "main", to: "sibling" }))).toBe(false);
    expect(path.nodeIds.has("sibling")).toBe(false);
  });

  it("handles empty nodeId and cycles without infinite loops", () => {
    expect(computeDependencyPath(null, []).nodeIds.size).toBe(0);
    const cycle: DagEdge[] = [
      { from: "x", to: "y" },
      { from: "y", to: "x" },
    ];
    const path = computeDependencyPath("x", cycle);
    expect(path.nodeIds.has("x")).toBe(true);
    expect(path.nodeIds.has("y")).toBe(true);
  });
});

describe("deriveMergeReadiness", () => {
  it("classifies all readiness states accurately", () => {
    expect(deriveMergeReadiness({ id: "m", label: "main", kind: "base" })).toMatchObject({
      key: "baseline",
      label: "Baseline",
    });
    expect(deriveMergeReadiness({ id: "1", label: "b", merged: true })).toMatchObject({
      key: "merged",
      label: "Merged",
    });
    expect(deriveMergeReadiness({ id: "2", label: "b", pr_conflict: true })).toMatchObject({
      key: "needs_rebase",
      label: "Needs rebase / Conflict",
    });
    expect(
      deriveMergeReadiness({ id: "3", label: "b", verify: { status: "FAIL" } }),
    ).toMatchObject({
      key: "blocked",
      label: "Blocked / Failed",
    });
    expect(
      deriveMergeReadiness({ id: "4", label: "b", verify: { status: "RUNNING" } }),
    ).toMatchObject({
      key: "verifying",
      label: "Verifying",
    });
    expect(deriveMergeReadiness({ id: "5", label: "b", dirty_count: 3 })).toMatchObject({
      key: "wip",
      label: "Dirty / WIP",
    });
    expect(deriveMergeReadiness({ id: "6", label: "b", pr_draft: true })).toMatchObject({
      key: "wip",
      label: "Dirty / WIP",
    });
    expect(
      deriveMergeReadiness({ id: "7", label: "b", has_pr: true, verify: { status: "PASS" } }),
    ).toMatchObject({
      key: "ready_to_merge",
      label: "Ready to merge",
    });
    expect(
      deriveMergeReadiness({ id: "8", label: "b", status: "active", ahead: 2, behind: 1 }),
    ).toMatchObject({
      key: "still_to_merge",
      label: "Still to merge",
    });
  });
});

describe("createDagCamera", () => {
  it("supports zoomAtPoint, panBy, fitToBounds, reset, clamping, drag threshold, and pinch zoom", () => {
    const cam = createDagCamera({ minScale: 0.2, maxScale: 3.0, dragThreshold: 4 });
    const events: number[] = [];
    const unsub = cam.subscribe((s) => events.push(s.scale));

    expect(cam.clampScale(0.01)).toBe(0.2);
    expect(cam.clampScale(10)).toBe(3.0);
    expect(cam.exceedsDragThreshold(2, 2)).toBe(false);
    expect(cam.exceedsDragThreshold(3, 4)).toBe(true);

    // Zoom at point keeps the world coordinate under (100, 50) fixed.
    cam.setState({ tx: 20, ty: 10, scale: 1 });
    const beforeWx = (100 - cam.getState().tx) / cam.getState().scale;
    const beforeWy = (50 - cam.getState().ty) / cam.getState().scale;
    cam.zoomAtPoint(2, 100, 50);
    const after = cam.getState();
    expect(after.scale).toBe(2);
    expect((100 - after.tx) / after.scale).toBeCloseTo(beforeWx, 5);
    expect((50 - after.ty) / after.scale).toBeCloseTo(beforeWy, 5);

    cam.panBy(15, -25);
    expect(cam.getState().tx).toBeCloseTo(after.tx + 15, 5);
    expect(cam.getState().ty).toBeCloseTo(after.ty - 25, 5);

    const bounds = { minX: 0, minY: 0, maxX: 1000, maxY: 500 };
    const fitted = cam.fitToBounds(bounds, 500, 400);
    expect(fitted.scale).toBeGreaterThan(0.2);
    expect(fitted.scale).toBeLessThan(1);

    const reset = cam.reset(bounds, 500, 400);
    expect(reset.scale).toBe(1);
    expect(reset.tx).toBe(-250);
    expect(reset.ty).toBe(-50);

    const pinch = cam.beginPinch({ x: 100, y: 100 }, { x: 200, y: 100 });
    const pinched = cam.updatePinch(pinch, { x: 50, y: 100 }, { x: 250, y: 100 });
    expect(pinched.scale).toBeCloseTo(2, 5);

    expect(cam.toSvgTransform()).toMatch(/^translate\(.+\) scale\(.+\)$/);
    unsub();
    expect(events.length).toBeGreaterThan(0);
  });
});

describe("createLivePoller", () => {
  it("runs lifecycle start/pause/resume/setIntervalMs/refreshNow/stop cleanly", async () => {
    vi.useFakeTimers();
    try {
      let count = 0;
      const fetcher = vi.fn(async () => ({ tick: ++count }));
      const poller = createLivePoller(fetcher, { intervalMs: 1000 });
      const states: string[] = [];
      const unsub = poller.subscribe((s) => states.push(s.status));

      poller.start();
      await vi.advanceTimersByTimeAsync(0);
      expect(fetcher).toHaveBeenCalledTimes(1);
      expect(poller.getSnapshot().status).toBe("live");
      expect(poller.getSnapshot().data).toEqual({ tick: 1 });

      await vi.advanceTimersByTimeAsync(1000);
      expect(fetcher).toHaveBeenCalledTimes(2);

      poller.pause();
      expect(poller.getSnapshot().status).toBe("paused");
      await vi.advanceTimersByTimeAsync(3000);
      expect(fetcher).toHaveBeenCalledTimes(2);

      poller.setIntervalMs(500);
      poller.resume();
      await vi.advanceTimersByTimeAsync(500);
      expect(fetcher).toHaveBeenCalledTimes(3);

      await poller.refreshNow(true);
      expect(fetcher).toHaveBeenCalledTimes(4);

      poller.stop();
      expect(poller.getSnapshot().status).toBe("idle");
      unsub();
      expect(states.length).toBeGreaterThan(0);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("summarizeWaves and safety helpers", () => {
  it("summarizes waves from explicit done/total and fallback items", () => {
    const waves: DagWave[] = [
      { title: "Wave 1", status: "done", done: 2, total: 2 },
      {
        title: "Wave 2",
        status: "in_progress",
        items: [
          { name: "Task A", status: "merged" },
          { name: "Task B", status: "active" },
        ],
      },
    ];
    expect(summarizeWaves(waves)).toEqual({
      total: 4,
      done: 3,
      percent: 75,
      waveCount: 2,
      completedWaves: 1,
    });
  });

  it("uses Object.hasOwn safely and sanitizes URLs and CSS colors", () => {
    for (const proto of ["__proto__", "constructor", "toString", "valueOf"]) {
      expect(lookupStatusMeta(proto).key).toBe("unknown");
      expect(lookupAgentMeta(proto)).toBeUndefined();
    }
    expect(lookupStatusMeta("merged").tone).toBe("success");
    expect(lookupAgentMeta("ci")?.badge).toBe("CI");

    expect(safeHttpUrl("https://example.com/pr/1")).toBe("https://example.com/pr/1");
    expect(safeHttpUrl("javascript:alert(1)")).toBe("");
    expect(safeHttpUrl("data:text/html,<script>")).toBe("");
    expect(safeHttpUrl("https://example.com/\nfoo")).toBe("");

    expect(safeCssColor("#38bdf8")).toBe("#38bdf8");
    expect(safeCssColor("red; background:url(evil)", "#000")).toBe("#000");
    expect(safeCssColor("url(evil)", "#000")).toBe("#000");

    expect(prBadgeText({ id: "a", label: "a", pr_number: 17 })).toBe("PR #17");
    expect(prBadgeText({ id: "a", label: "a", pr: "#8" })).toBe("PR #8");
  });

  it("maps every framekit theme to safe --fkd-* CSS custom properties", () => {
    for (const t of Object.values(themes)) {
      const vars = dagCssVars(t);
      expect(vars["--fkd-bg"]).toBe(t.canvas);
      expect(vars["--fkd-text"]).toBe(t.ink);
      expect(vars["--fkd-accent"]).toBeTruthy();
    }
  });
});
