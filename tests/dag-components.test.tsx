import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { themes } from "../src/core/index.js";
import {
  DagCanvas,
  DagFilterBar,
  DagNodeInspector,
  MergeDagBoard,
  WaveProgressGrid,
  defaultDagFilter,
  type DagEdge,
  type DagNode,
  type DagWave,
} from "../src/dag/index.js";

const NODES: DagNode[] = [
  { id: "main", label: "main", kind: "base", status: "base", sha: "aaa1111" },
  {
    id: "feat-a",
    label: "feat/alpha",
    kind: "branch",
    status: "active",
    sha: "bbb2222",
    ahead: 3,
    behind: 0,
    has_pr: true,
    pr_open: true,
    pr_number: 12,
    pr_url: "https://example.com/org/repo/pull/12",
    pr_title: "Alpha feature",
    verify: { status: "PASS", summary: "all green", stages: [{ name: "unit", status: "PASS", secs: 2 }] },
    agent: { id: "worker", label: "Worker", badge: "W1", color: "#38bdf8", source: "git" },
  },
  {
    id: "feat-b",
    label: "feat/beta",
    kind: "branch",
    status: "active",
    sha: "ccc3333",
    ahead: 1,
    behind: 0,
    note: "Depends on alpha",
  },
  {
    id: "feat-sibling",
    label: "feat/sibling",
    kind: "branch",
    status: "dirty",
    dirty_count: 2,
    sha: "ddd4444",
    private: true,
  },
  {
    id: "feat-merged",
    label: "feat/done",
    kind: "branch",
    status: "merged",
    merged: true,
    sha: "eee5555",
  },
];

const EDGES: DagEdge[] = [
  { from: "main", to: "feat-a" },
  { from: "feat-a", to: "feat-b" },
  { from: "main", to: "feat-sibling" },
  { from: "main", to: "feat-merged", merged: true },
];

const WAVES: DagWave[] = [
  {
    title: "Wave 1",
    status: "done",
    done: 2,
    total: 2,
    items: [
      { name: "Core", status: "done" },
      { name: "Tests", status: "pass" },
    ],
  },
  {
    title: "Wave 2",
    status: "in_progress",
    done: 1,
    total: 2,
    items: [
      { name: "Canvas", status: "done" },
      { name: "Docs", status: "active", detail: "drafting" },
    ],
  },
];

describe("DagCanvas", () => {
  it("renders nodes, readiness pills, zones, toolbar zoom controls, and preserves camera across updates", () => {
    const onSelect = vi.fn();
    const { container, rerender } = render(
      <DagCanvas nodes={NODES} edges={EDGES} selectedNodeId={null} onSelectNode={onSelect} />,
    );

    expect(screen.getByText("Interactive Merge DAG")).toBeTruthy();
    expect(container.querySelectorAll(".fkd-node")).toHaveLength(NODES.length);
    expect(container.querySelectorAll(".fkd-zone-group")).toHaveLength(1);
    expect(screen.getByTestId("fkd-zoom-readout").textContent).toBe("100%");

    // Zoom in updates readout and transform
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByTestId("fkd-zoom-readout").textContent).toBe("120%");
    const transformBeforeRefresh = screen.getByTestId("fkd-viewport").getAttribute("transform");

    // Live data refresh without Auto-fit preserves user zoom/pan transform
    rerender(
      <DagCanvas
        nodes={[...NODES, { id: "feat-new", label: "feat/new", status: "active" }]}
        edges={[...EDGES, { from: "main", to: "feat-new" }]}
        selectedNodeId={null}
        onSelectNode={onSelect}
      />,
    );
    expect(screen.getByTestId("fkd-viewport").getAttribute("transform")).toBe(transformBeforeRefresh);

    // Click selects node
    fireEvent.click(container.querySelector('[data-node-id="feat-a"]')!);
    expect(onSelect).toHaveBeenCalledWith("feat-a");
  });

  it("highlights upstream+downstream dependency path on selection and dims unrelated nodes/edges", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <DagCanvas nodes={NODES} edges={EDGES} selectedNodeId="feat-a" onSelectNode={onSelect} />,
    );

    const nodeEl = (id: string) => container.querySelector(`[data-node-id="${id}"]`)!;
    const edgeEl = (key: string) => container.querySelector(`[data-edge-key="${key}"]`)!;

    expect(nodeEl("feat-a").classList.contains("is-selected")).toBe(true);
    expect(nodeEl("feat-a").classList.contains("is-on-path")).toBe(true);
    expect(nodeEl("main").classList.contains("is-on-path")).toBe(true);
    expect(nodeEl("main").classList.contains("is-upstream")).toBe(true);
    expect(nodeEl("feat-b").classList.contains("is-on-path")).toBe(true);
    expect(nodeEl("feat-b").classList.contains("is-downstream")).toBe(true);
    expect(nodeEl("feat-sibling").classList.contains("is-dimmed")).toBe(true);
    expect(nodeEl("feat-merged").classList.contains("is-dimmed")).toBe(true);

    expect(edgeEl("main->feat-a").classList.contains("is-on-path")).toBe(true);
    expect(edgeEl("feat-a->feat-b").classList.contains("is-on-path")).toBe(true);
    expect(edgeEl("main->feat-sibling").classList.contains("is-dimmed")).toBe(true);

    // Merge readiness attributes are set on nodes
    expect(nodeEl("feat-a").getAttribute("data-readiness")).toBe("ready_to_merge");
    expect(nodeEl("feat-merged").getAttribute("data-readiness")).toBe("merged");
    expect(nodeEl("feat-sibling").getAttribute("data-readiness")).toBe("wip");

    // Clicking empty canvas clears selection
    fireEvent.click(screen.getByRole("region", { name: "Interactive Merge DAG canvas" }));
    expect(onSelect).toHaveBeenCalledWith(null);

    // Pressing Escape also clears selection
    onSelect.mockClear();
    fireEvent.keyDown(screen.getByRole("region", { name: "Interactive Merge DAG canvas" }), {
      key: "Escape",
    });
    expect(onSelect).toHaveBeenCalledWith(null);
  });

  it("switches graph layout modes, drags nodes with live edge rerouting, and resets layout", () => {
    const onLayoutChange = vi.fn();
    const { container } = render(
      <DagCanvas nodes={NODES} edges={EDGES} onLayoutKindChange={onLayoutChange} />,
    );

    const layoutSelect = screen.getByLabelText("Graph layout") as HTMLSelectElement;
    expect(layoutSelect.value).toBe("layered-lr");

    const nodeBefore = container.querySelector('[data-node-id="feat-a"]')!.getAttribute("transform");
    fireEvent.change(layoutSelect, { target: { value: "layered-tb" } });
    expect(onLayoutChange).toHaveBeenCalledWith("layered-tb");
    expect(container.querySelector('[data-node-id="feat-a"]')!.getAttribute("transform")).not.toBe(
      nodeBefore,
    );

    // Drag feat-a node beyond threshold and verify transform & connected edge update
    const canvas = screen.getByRole("region", { name: "Interactive Merge DAG canvas" });
    const nodeEl = container.querySelector('[data-node-id="feat-a"]')!;
    const beforeDragTransform = nodeEl.getAttribute("transform");
    const beforeEdgeD = container
      .querySelector('[data-edge-key="main->feat-a"]')!
      .getAttribute("d");

    fireEvent.pointerDown(nodeEl, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 220, clientY: 180 });
    fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 220, clientY: 180 });

    const afterDragTransform = container
      .querySelector('[data-node-id="feat-a"]')!
      .getAttribute("transform");
    const afterEdgeD = container
      .querySelector('[data-edge-key="main->feat-a"]')!
      .getAttribute("d");
    expect(afterDragTransform).not.toBe(beforeDragTransform);
    expect(afterEdgeD).not.toBe(beforeEdgeD);

    // Reset layout restores unpinned position
    fireEvent.click(screen.getByRole("button", { name: "Reset layout" }));
    expect(container.querySelector('[data-node-id="feat-a"]')!.getAttribute("transform")).toBe(
      beforeDragTransform,
    );
  });

  it("pins nodes to lock them across drags/layout switches and homes in via pinned bookmarks bar", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <DagCanvas nodes={NODES} edges={EDGES} selectedNodeId="feat-a" onSelectNode={onSelect} />,
    );

    // Pin feat-a via card pin toggle
    fireEvent.click(container.querySelector('[data-pin-toggle="feat-a"]')!);
    const pinnedNode = container.querySelector('[data-node-id="feat-a"]')!;
    expect(pinnedNode.getAttribute("data-pinned")).toBe("true");
    expect(pinnedNode.classList.contains("is-pinned")).toBe(true);
    expect(screen.getByTestId("fkd-pinned-bar").textContent).toContain("feat/alpha");

    const lockedTransform = pinnedNode.getAttribute("transform");

    // Dragging a pinned node does NOT move it
    const canvas = screen.getByRole("region", { name: "Interactive Merge DAG canvas" });
    fireEvent.pointerDown(pinnedNode, { pointerId: 2, pointerType: "mouse", button: 0, clientX: 50, clientY: 50 });
    fireEvent.pointerMove(canvas, { pointerId: 2, clientX: 250, clientY: 250 });
    fireEvent.pointerUp(canvas, { pointerId: 2, clientX: 250, clientY: 250 });
    expect(container.querySelector('[data-node-id="feat-a"]')!.getAttribute("transform")).toBe(
      lockedTransform,
    );

    // Switching layout preserves the locked anchor coordinate
    fireEvent.change(screen.getByLabelText("Graph layout"), { target: { value: "force" } });
    expect(container.querySelector('[data-node-id="feat-a"]')!.getAttribute("transform")).toBe(
      lockedTransform,
    );

    // Clicking pinned bookmark chip selects and homes camera onto the node
    onSelect.mockClear();
    const beforeCam = screen.getByTestId("fkd-viewport").getAttribute("transform");
    fireEvent.click(screen.getByTitle("Home in on feat/alpha"));
    expect(onSelect).toHaveBeenCalledWith("feat-a");
    expect(screen.getByTestId("fkd-viewport").getAttribute("transform")).not.toBe(beforeCam);

    // Unpin all clears pinned bar
    fireEvent.click(screen.getByRole("button", { name: "Unpin all" }));
    expect(screen.queryByTestId("fkd-pinned-bar")).toBeNull();
  });
});

describe("DagFilterBar", () => {
  it("switches view mode pills and updates search/status/agent filters", () => {
    const onChange = vi.fn();
    render(
      <DagFilterBar
        value={defaultDagFilter()}
        onChange={onChange}
        counts={{ open: 3, prs: 1, merged: 2, privateCount: 1 }}
        agents={[{ id: "worker", label: "Worker", count: 1 }]}
      />,
    );

    expect(screen.getByText("Open Only (3)")).toBeTruthy();
    expect(screen.getByText("PRs Only (1)")).toBeTruthy();
    expect(screen.getByText("All (+2 merged)")).toBeTruthy();

    fireEvent.click(screen.getByText("PRs Only (1)"));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ viewMode: "prs" }));

    fireEvent.change(screen.getByLabelText("Search nodes"), { target: { value: "alpha" } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ search: "alpha" }));
  });
});

describe("DagNodeInspector", () => {
  it("renders merge readiness, safe PR link, dependency path navigation, and blocks javascript: URLs", () => {
    const onJump = vi.fn();
    const { rerender } = render(
      <DagNodeInspector node={NODES[1]} nodes={NODES} edges={EDGES} onSelectNode={onJump} />,
    );

    expect(screen.getByTestId("fkd-inspector-readiness").textContent).toContain("Ready to merge");
    const prLink = screen.getByRole("link", { name: /PR #12/ });
    expect(prLink.getAttribute("href")).toBe("https://example.com/org/repo/pull/12");
    expect(prLink.getAttribute("rel")).toBe("noopener noreferrer");

    // Upstream and downstream jump buttons
    expect(screen.getByTestId("fkd-inspector-deps").textContent).toContain("1 upstream · 1 downstream");
    fireEvent.click(screen.getByRole("button", { name: /feat\/beta/ }));
    expect(onJump).toHaveBeenCalledWith("feat-b");

    // Unsafe URL is never rendered as an <a> link
    rerender(
      <DagNodeInspector
        node={{
          ...NODES[1]!,
          pr_url: "javascript:alert(1)",
        }}
      />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("PR #12")).toBeTruthy();
  });
});

describe("WaveProgressGrid", () => {
  it("renders overall completion progress and wave cards", () => {
    render(<WaveProgressGrid waves={WAVES} />);
    expect(screen.getByTestId("fkd-waves-pct").textContent).toBe("75%");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("75");
    expect(screen.getByText("Wave 1")).toBeTruthy();
    expect(screen.getByText("Wave 2")).toBeTruthy();
  });
});

describe("MergeDagBoard", () => {
  it("composes filter bar, DAG canvas, inspector, wave progress, and live polling toolbar", async () => {
    const fetcher = vi.fn(async () => ({
      nodes: NODES,
      edges: EDGES,
      waves: WAVES,
      title: "Live Board",
    }));

    const { container } = render(
      <MergeDagBoard fetcher={fetcher} pollIntervalMs={5000} theme={themes.harbor} />,
    );

    await waitFor(() => {
      expect(screen.getByText("Live Board")).toBeTruthy();
    });

    // Open-only default hides feat-merged
    expect(container.querySelector('[data-node-id="feat-merged"]')).toBeNull();
    expect(container.querySelector('[data-node-id="feat-a"]')).not.toBeNull();

    // Clicking node updates inspector & path highlight
    fireEvent.click(container.querySelector('[data-node-id="feat-a"]')!);
    expect(screen.getByTestId("fkd-inspector-readiness").textContent).toContain("Ready to merge");
    expect(container.querySelector('[data-node-id="feat-b"]')?.classList.contains("is-on-path")).toBe(true);

    // Switching to All reveals merged node
    fireEvent.click(screen.getByRole("button", { name: /All \(\+1 merged\)/ }));
    expect(container.querySelector('[data-node-id="feat-merged"]')).not.toBeNull();

    // Pause toggles button label
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByRole("button", { name: "Resume" })).toBeTruthy();
  });
});
