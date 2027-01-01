/**
 * Framework-free interactive merge-DAG core (`@bsommers/framekit/dag-core`).
 * Zero React dependency — usable in vanilla JS, Vue, Solid, Svelte, or React.
 */
import { hasOwn, isSafeCssValue } from "../core/css.js";
import { mixHex, type FramekitTheme } from "../core/themes.js";
import type { StyleObject } from "../core/types.js";

export type DagViewMode = "open" | "prs" | "all";
export type DagNodeKind = "base" | "tag" | "branch" | "stream" | "integration" | (string & {});
export type DagLayoutKind = "layered-lr" | "layered-tb" | "force" | "radial" | "lanes";

export const DAG_LAYOUT_OPTIONS: readonly { id: DagLayoutKind; label: string }[] = [
  { id: "layered-lr", label: "Layered LR" },
  { id: "layered-tb", label: "Layered TB" },
  { id: "force", label: "Force" },
  { id: "radial", label: "Radial" },
  { id: "lanes", label: "Swimlanes" },
];

export interface DagAgentInfo {
  id: string;
  label: string;
  badge?: string;
  color?: string;
  source?: string;
}

export interface DagAgentMeta {
  id: string;
  label: string;
  badge: string;
  color: string;
}

export interface DagVerifyStage {
  name: string;
  status: string;
  secs?: number | null;
}

export interface DagVerifyInfo {
  status: string;
  summary?: string;
  stages?: readonly DagVerifyStage[];
}

export interface DagNode {
  id: string;
  label: string;
  kind?: DagNodeKind;
  ref?: string;
  sha?: string;
  full_sha?: string;
  merge_base?: string;
  subject?: string;
  author?: string;
  note?: string;
  status?: string;
  ahead?: number;
  behind?: number;
  dirty_count?: number;
  worktree?: string | null;
  merged?: boolean;
  private?: boolean;
  /** Optional custom zone key for grouping nodes inside a labeled frame. */
  zone?: string;
  /** Optional explicit column/layer index. */
  lane?: number;
  committer_ts?: number;
  has_pr?: boolean;
  pr_open?: boolean;
  pr?: string | number | null;
  pr_number?: number | null;
  pr_url?: string | null;
  pr_title?: string | null;
  pr_base?: string | null;
  pr_draft?: boolean;
  pr_conflict?: boolean;
  agent?: DagAgentInfo | null;
  verify?: DagVerifyInfo | null;
}

export interface DagEdge {
  from: string;
  to: string;
  kind?: string;
  merged?: boolean;
  label?: string;
}

export interface DagBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface DagZone {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  nodeIds: string[];
  tone: "warning" | "accent" | "neutral";
}

export interface DagNodePosition {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  column: number;
  row: number;
  /** True when the node is locked by `pinnedAnchors`. */
  pinned?: boolean;
}

export interface DagPositionedEdge {
  edge: DagEdge;
  path: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DagLayoutOptions {
  layout?: DagLayoutKind;
  nodeWidth?: number;
  nodeHeight?: number;
  gapX?: number;
  gapY?: number;
  padX?: number;
  padY?: number;
  privateLabel?: string;
  zoneLabels?: Record<string, string>;
  zonePadding?: number;
  /** Optional transient dragged node coordinates (cleared on layout switch/reset). */
  pinnedPositions?: Readonly<Record<string, DagPoint>>;
  /** Locked board-pinned anchors that stay fixed across layout switches, force iterations, and live refreshes. */
  pinnedAnchors?: Readonly<Record<string, DagPoint>>;
  /** Iterations for deterministic force-directed layout (default 80). */
  forceIterations?: number;
}

export interface DagLayoutResult {
  positions: Map<string, DagNodePosition>;
  edges: DagPositionedEdge[];
  zones: DagZone[];
  bounds: DagBounds;
  width: number;
  height: number;
}

export interface DagWaveItem {
  name: string;
  status: string;
  detail?: string;
}

export interface DagWave {
  id?: string;
  title: string;
  status: string;
  done?: number;
  total?: number;
  items?: readonly DagWaveItem[];
}

export interface DagWaveSummary {
  total: number;
  done: number;
  percent: number;
  waveCount: number;
  completedWaves: number;
}

export interface DagFilterState {
  viewMode: DagViewMode;
  search: string;
  status: string;
  agent: string;
  privateOnly: boolean;
}

export interface DagFilterResult {
  nodes: DagNode[];
  hiddenMergedCount: number;
  openCount: number;
  prCount: number;
  mergedCount: number;
  privateCount: number;
}

export interface DagCameraState {
  tx: number;
  ty: number;
  scale: number;
}

export interface DagCameraOptions {
  minScale?: number;
  maxScale?: number;
  dragThreshold?: number;
  zoomStep?: number;
  panStep?: number;
  initial?: Partial<DagCameraState>;
}

export interface DagPoint {
  x: number;
  y: number;
}

export interface DagPinchSnapshot {
  dist: number;
  midX: number;
  midY: number;
  tx: number;
  ty: number;
  scale: number;
}

export interface FocusNodeCameraOptions {
  minScale?: number;
  maxScale?: number;
  targetScale?: number;
  currentScale?: number;
  padding?: number;
}

export interface DagCamera {
  readonly minScale: number;
  readonly maxScale: number;
  readonly dragThreshold: number;
  readonly zoomStep: number;
  readonly panStep: number;
  getState(): DagCameraState;
  setState(next: Partial<DagCameraState>): DagCameraState;
  clampScale(scale: number): number;
  zoomAtPoint(factor: number, sx: number, sy: number): DagCameraState;
  zoomIn(cx: number, cy: number, factor?: number): DagCameraState;
  zoomOut(cx: number, cy: number, factor?: number): DagCameraState;
  panBy(dx: number, dy: number): DagCameraState;
  fitToBounds(
    bounds: DagBounds,
    viewportWidth: number,
    viewportHeight: number,
    maxFitScale?: number,
  ): DagCameraState;
  focusNode(
    nodeBounds: Pick<DagNodePosition, "x" | "y" | "width" | "height">,
    viewportWidth: number,
    viewportHeight: number,
    options?: Omit<FocusNodeCameraOptions, "minScale" | "maxScale" | "currentScale">,
  ): DagCameraState;
  reset(bounds: DagBounds, viewportWidth: number, viewportHeight: number): DagCameraState;
  resizePreservingCenter(
    prevWidth: number,
    prevHeight: number,
    nextWidth: number,
    nextHeight: number,
  ): DagCameraState;
  exceedsDragThreshold(dx: number, dy: number): boolean;
  beginPinch(p0: DagPoint, p1: DagPoint): DagPinchSnapshot;
  updatePinch(snapshot: DagPinchSnapshot, p0: DagPoint, p1: DagPoint): DagCameraState;
  wheelFactor(deltaY: number, deltaMode?: number): number;
  toSvgTransform(): string;
  subscribe(listener: (state: DagCameraState) => void): () => void;
}

export type DagStatusTone = "success" | "accent" | "warning" | "danger" | "pr" | "neutral";

export type DagMergeReadinessKey =
  | "merged"
  | "ready_to_merge"
  | "still_to_merge"
  | "needs_rebase"
  | "verifying"
  | "blocked"
  | "wip"
  | "baseline";

export interface DagMergeReadiness {
  key: DagMergeReadinessKey;
  label: string;
  shortLabel: string;
  tone: DagStatusTone;
  className: string;
}

export interface DagDependencyPath {
  nodeIds: Set<string>;
  edgeKeys: Set<string>;
  upstreamIds: Set<string>;
  downstreamIds: Set<string>;
}

export interface DagStatusMeta {
  key: string;
  tone: DagStatusTone;
  className: string;
  label: string;
}

export type LivePollerStatus = "idle" | "live" | "paused" | "error";

export interface LivePollerSnapshot<T> {
  status: LivePollerStatus;
  data: T | null;
  error: unknown;
  intervalMs: number;
  paused: boolean;
  lastUpdatedAt: number | null;
  inFlight: boolean;
}

export interface LivePollerOptions {
  intervalMs?: number;
  minIntervalMs?: number;
  autoStart?: boolean;
}

export interface LivePoller<T> {
  start(): void;
  stop(): void;
  pause(): void;
  resume(): void;
  setIntervalMs(ms: number): void;
  refreshNow(force?: boolean): Promise<T | null>;
  getSnapshot(): LivePollerSnapshot<T>;
  subscribe(listener: (snapshot: LivePollerSnapshot<T>) => void): () => void;
}

const STATUS_META_TABLE: Readonly<Record<string, DagStatusMeta>> = {
  merged: { key: "merged", tone: "success", className: "fkd-badge fkd-st-merged", label: "merged" },
  done: { key: "done", tone: "success", className: "fkd-badge fkd-st-done", label: "done" },
  pass: { key: "pass", tone: "success", className: "fkd-badge fkd-st-pass", label: "pass" },
  active: { key: "active", tone: "accent", className: "fkd-badge fkd-st-active", label: "active" },
  in_progress: {
    key: "in_progress",
    tone: "accent",
    className: "fkd-badge fkd-st-in_progress",
    label: "in progress",
  },
  running: { key: "running", tone: "accent", className: "fkd-badge fkd-st-running", label: "running" },
  dirty: { key: "dirty", tone: "warning", className: "fkd-badge fkd-st-dirty", label: "dirty" },
  pending: { key: "pending", tone: "warning", className: "fkd-badge fkd-st-pending", label: "pending" },
  blocked: { key: "blocked", tone: "warning", className: "fkd-badge fkd-st-blocked", label: "blocked" },
  draft: { key: "draft", tone: "warning", className: "fkd-badge fkd-st-draft", label: "draft" },
  failed: { key: "failed", tone: "danger", className: "fkd-badge fkd-st-failed", label: "failed" },
  fail: { key: "fail", tone: "danger", className: "fkd-badge fkd-st-fail", label: "fail" },
  conflict: { key: "conflict", tone: "danger", className: "fkd-badge fkd-st-conflict", label: "conflict" },
  pr: { key: "pr", tone: "pr", className: "fkd-badge fkd-st-pr", label: "pr" },
  base: { key: "base", tone: "neutral", className: "fkd-badge fkd-st-base", label: "base" },
  idle: { key: "idle", tone: "neutral", className: "fkd-badge fkd-st-idle", label: "idle" },
  unknown: { key: "unknown", tone: "neutral", className: "fkd-badge fkd-st-unknown", label: "unknown" },
};

const DEFAULT_AGENT_META: Readonly<Record<string, DagAgentMeta>> = {
  human: { id: "human", label: "Human", badge: "HUMAN", color: "var(--fkd-accent)" },
  bot: { id: "bot", label: "Bot", badge: "BOT", color: "var(--fkd-purple)" },
  ci: { id: "ci", label: "CI", badge: "CI", color: "var(--fkd-green)" },
  worker: { id: "worker", label: "Worker", badge: "WORKER", color: "var(--fkd-amber)" },
};

const DONE_ITEM_STATUSES: Readonly<Record<string, true>> = {
  done: true,
  merged: true,
  pass: true,
  complete: true,
  completed: true,
};

const READINESS_META: Readonly<Record<DagMergeReadinessKey, DagMergeReadiness>> = {
  merged: {
    key: "merged",
    label: "Merged",
    shortLabel: "MERGED",
    tone: "success",
    className: "fkd-badge fkd-mr-merged",
  },
  ready_to_merge: {
    key: "ready_to_merge",
    label: "Ready to merge",
    shortLabel: "READY",
    tone: "success",
    className: "fkd-badge fkd-mr-ready_to_merge",
  },
  still_to_merge: {
    key: "still_to_merge",
    label: "Still to merge",
    shortLabel: "TO MERGE",
    tone: "pr",
    className: "fkd-badge fkd-mr-still_to_merge",
  },
  needs_rebase: {
    key: "needs_rebase",
    label: "Needs rebase / Conflict",
    shortLabel: "CONFLICT",
    tone: "danger",
    className: "fkd-badge fkd-mr-needs_rebase",
  },
  verifying: {
    key: "verifying",
    label: "Verifying",
    shortLabel: "VERIFYING",
    tone: "accent",
    className: "fkd-badge fkd-mr-verifying",
  },
  blocked: {
    key: "blocked",
    label: "Blocked / Failed",
    shortLabel: "BLOCKED",
    tone: "danger",
    className: "fkd-badge fkd-mr-blocked",
  },
  wip: {
    key: "wip",
    label: "Dirty / WIP",
    shortLabel: "WIP",
    tone: "warning",
    className: "fkd-badge fkd-mr-wip",
  },
  baseline: {
    key: "baseline",
    label: "Baseline",
    shortLabel: "BASE",
    tone: "neutral",
    className: "fkd-badge fkd-mr-baseline",
  },
};

/** Canonical edge lookup key used by `computeDependencyPath`. */
export function dagEdgeKey(edge: Pick<DagEdge, "from" | "to">): string {
  return `${edge.from}->${edge.to}`;
}

/**
 * Traverse both upstream ancestors and downstream descendants of `nodeId`.
 * Guards against cycles and returns highlighted node IDs, edge keys, and directional sets.
 */
export function computeDependencyPath(
  nodeId: string | null | undefined,
  edges: readonly DagEdge[],
): DagDependencyPath {
  const nodeIds = new Set<string>();
  const edgeKeys = new Set<string>();
  const upstreamIds = new Set<string>();
  const downstreamIds = new Set<string>();

  if (!nodeId) {
    return { nodeIds, edgeKeys, upstreamIds, downstreamIds };
  }

  const incoming = new Map<string, DagEdge[]>();
  const outgoing = new Map<string, DagEdge[]>();
  for (const e of edges) {
    let inc = incoming.get(e.to);
    if (!inc) {
      inc = [];
      incoming.set(e.to, inc);
    }
    inc.push(e);

    let out = outgoing.get(e.from);
    if (!out) {
      out = [];
      outgoing.set(e.from, out);
    }
    out.push(e);
  }

  nodeIds.add(nodeId);

  // Upstream traversal (ancestors feeding into nodeId)
  const upVisited = new Set<string>([nodeId]);
  const upQueue: string[] = [nodeId];
  while (upQueue.length > 0) {
    const cur = upQueue.shift()!;
    const incEdges = incoming.get(cur);
    if (!incEdges) continue;
    for (const e of incEdges) {
      edgeKeys.add(dagEdgeKey(e));
      if (!upVisited.has(e.from)) {
        upVisited.add(e.from);
        upstreamIds.add(e.from);
        nodeIds.add(e.from);
        upQueue.push(e.from);
      }
    }
  }

  // Downstream traversal (descendants depending on nodeId)
  const downVisited = new Set<string>([nodeId]);
  const downQueue: string[] = [nodeId];
  while (downQueue.length > 0) {
    const cur = downQueue.shift()!;
    const outEdges = outgoing.get(cur);
    if (!outEdges) continue;
    for (const e of outEdges) {
      edgeKeys.add(dagEdgeKey(e));
      if (!downVisited.has(e.to)) {
        downVisited.add(e.to);
        downstreamIds.add(e.to);
        nodeIds.add(e.to);
        downQueue.push(e.to);
      }
    }
  }

  return { nodeIds, edgeKeys, upstreamIds, downstreamIds };
}

/**
 * Derive an explicit merge-readiness badge describing whether a node is baseline, merged,
 * conflicted, blocked/failed, verifying, dirty/WIP, ready to merge, or still to merge.
 */
export function deriveMergeReadiness(node: DagNode): DagMergeReadiness {
  const st = String(node.status ?? "").trim().toLowerCase();
  const ver = String(node.verify?.status ?? "").trim().toLowerCase();

  if (node.kind === "base" || node.kind === "tag") {
    return READINESS_META.baseline;
  }
  if (node.merged || st === "merged" || st === "done") {
    return READINESS_META.merged;
  }
  if (node.pr_conflict || st === "conflict" || st === "needs_rebase") {
    return READINESS_META.needs_rebase;
  }
  if (st === "blocked" || st === "failed" || st === "fail" || ver === "fail" || ver === "failed") {
    return READINESS_META.blocked;
  }
  if (st === "running" || ver === "running") {
    return READINESS_META.verifying;
  }
  if (node.pr_draft || st === "dirty" || st === "draft" || (node.dirty_count ?? 0) > 0) {
    return READINESS_META.wip;
  }
  if (
    st === "ready" ||
    st === "ready_to_merge" ||
    ver === "pass" ||
    (isOpenPr(node) &&
      (!ver || ver === "idle") &&
      (node.behind ?? 0) === 0 &&
      st !== "pending" &&
      st !== "in_progress")
  ) {
    return READINESS_META.ready_to_merge;
  }
  return READINESS_META.still_to_merge;
}

function clamp(val: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, val));
}

/** Allow only safe `http:` or `https:` URLs without control characters. */
export function safeHttpUrl(url: string | null | undefined): string {
  const s = String(url ?? "").trim();
  if (!s || /[\u0000-\u001f\u007f]/.test(s)) return "";
  return /^https?:\/\/[^\s]+$/i.test(s) ? s : "";
}

/** Validate a CSS color value before interpolating into inline styles or SVG attributes. */
export function safeCssColor(color: string | null | undefined, fallback = "var(--fkd-border-strong)"): string {
  if (typeof color !== "string") return fallback;
  const trimmed = color.trim();
  if (!trimmed || !isSafeCssValue(trimmed)) return fallback;
  return trimmed;
}

/** Safe lookup for status badge metadata using `Object.hasOwn`. */
export function lookupStatusMeta(status: string | null | undefined): DagStatusMeta {
  const normalized = String(status ?? "unknown")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_");
  if (hasOwn(STATUS_META_TABLE, normalized)) {
    return STATUS_META_TABLE[normalized]!;
  }
  return STATUS_META_TABLE.unknown!;
}

/** Safe lookup for agent display metadata using `Object.hasOwn`. */
export function lookupAgentMeta(
  agentId: string | null | undefined,
  registry?: Readonly<Record<string, DagAgentMeta>>,
): DagAgentMeta | undefined {
  const key = String(agentId ?? "").trim().toLowerCase();
  if (!key) return undefined;
  if (registry && hasOwn(registry, key)) {
    const entry = registry[key]!;
    return {
      ...entry,
      color: safeCssColor(entry.color, "var(--fkd-accent)"),
    };
  }
  if (hasOwn(DEFAULT_AGENT_META, key)) {
    return DEFAULT_AGENT_META[key]!;
  }
  return undefined;
}

export function hasNodePr(node: DagNode | null | undefined): boolean {
  return Boolean(node && (node.has_pr || node.pr_open || node.pr_number != null || node.pr != null));
}

export function isOpenPr(node: DagNode | null | undefined): boolean {
  return Boolean(node && (node.pr_open || (hasNodePr(node) && !node.merged)));
}

export function prBadgeText(node: DagNode | null | undefined): string {
  if (!node) return "";
  if (node.pr_number != null) return `PR #${node.pr_number}`;
  if (node.pr != null && String(node.pr).trim() !== "") {
    const raw = String(node.pr).trim();
    return /^PR\b/i.test(raw) ? raw : `PR ${raw}`;
  }
  return "";
}

export function defaultDagFilter(overrides?: Partial<DagFilterState>): DagFilterState {
  return {
    viewMode: "open",
    search: "",
    status: "",
    agent: "",
    privateOnly: false,
    ...overrides,
  };
}

function isOpenBranchNode(node: DagNode): boolean {
  return (
    node.kind === "base" ||
    node.kind === "tag" ||
    node.kind === "integration" ||
    isOpenPr(node) ||
    !node.merged
  );
}

/**
 * Filter DAG nodes using open-branch-first semantics by default.
 * `"open"` hides merged nodes while keeping base/tag/integration/open/PR nodes.
 */
export function filterDagNodes(
  nodes: readonly DagNode[],
  filter: Partial<DagFilterState> = {},
): DagFilterResult {
  const f = defaultDagFilter(filter);
  const mode: DagViewMode = f.viewMode === "prs" || f.viewMode === "all" ? f.viewMode : "open";
  const q = f.search.trim().toLowerCase();
  const st = f.status.trim().toLowerCase();
  const ag = f.agent.trim().toLowerCase();

  let mergedCount = 0;
  let openCount = 0;
  let prCount = 0;
  let privateCount = 0;

  for (const n of nodes) {
    if (n.merged) mergedCount++;
    if (n.private) privateCount++;
    if (isOpenPr(n)) prCount++;
    if (n.kind !== "base" && n.kind !== "tag" && !n.merged) openCount++;
  }

  let hiddenMergedCount = 0;
  const filtered: DagNode[] = [];

  for (const n of nodes) {
    if (mode === "prs") {
      if (!hasNodePr(n)) {
        if (n.merged) hiddenMergedCount++;
        continue;
      }
    } else if (mode === "open") {
      if (!isOpenBranchNode(n)) {
        if (n.merged) hiddenMergedCount++;
        continue;
      }
    }

    if (f.privateOnly && !n.private) continue;
    if (st && String(n.status ?? "").trim().toLowerCase() !== st) continue;
    if (ag && (!n.agent || String(n.agent.id ?? "").trim().toLowerCase() !== ag)) continue;

    if (q) {
      const hay = [
        n.id,
        n.label,
        n.ref,
        n.sha,
        n.full_sha,
        n.subject,
        n.author,
        n.note,
        n.pr,
        n.pr_title,
        n.pr_number != null ? `#${n.pr_number}` : "",
        n.agent ? `${n.agent.label} ${n.agent.id}` : "",
        n.verify?.summary ?? "",
      ]
        .filter((v) => v != null && String(v) !== "")
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) continue;
    }

    filtered.push(n);
  }

  return {
    nodes: filtered,
    hiddenMergedCount,
    openCount,
    prCount,
    mergedCount,
    privateCount,
  };
}

function zoneKeyOf(node: DagNode): string | null {
  if (node.zone && node.zone.trim()) return node.zone.trim();
  if (node.private) return "private";
  return null;
}

/**
 * Compute a smooth cubic Bézier SVG edge path between two positioned node rectangles.
 * Supports horizontal (LR), vertical (TB), or automatic port selection for free/dragged layouts.
 */
export function computeEdgePath(
  p1: Pick<DagNodePosition, "x" | "y" | "width" | "height">,
  p2: Pick<DagNodePosition, "x" | "y" | "width" | "height">,
  orientation: "horizontal" | "vertical" | "auto" = "horizontal",
): { path: string; x1: number; y1: number; x2: number; y2: number } {
  if (orientation === "horizontal") {
    const x1 = p1.x + p1.width;
    const y1 = p1.y + p1.height / 2;
    const x2 = p2.x;
    const y2 = p2.y + p2.height / 2;
    const dx = Math.max(40, Math.abs(x2 - x1) * 0.5);
    return {
      path: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
      x1,
      y1,
      x2,
      y2,
    };
  }

  if (orientation === "vertical") {
    const x1 = p1.x + p1.width / 2;
    const y1 = p1.y + p1.height;
    const x2 = p2.x + p2.width / 2;
    const y2 = p2.y;
    const dy = Math.max(36, Math.abs(y2 - y1) * 0.5);
    return {
      path: `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`,
      x1,
      y1,
      x2,
      y2,
    };
  }

  const c1x = p1.x + p1.width / 2;
  const c1y = p1.y + p1.height / 2;
  const c2x = p2.x + p2.width / 2;
  const c2y = p2.y + p2.height / 2;
  const dcx = c2x - c1x;
  const dcy = c2y - c1y;

  if (Math.abs(dcx) >= Math.abs(dcy)) {
    const rightward = dcx >= 0;
    const x1 = rightward ? p1.x + p1.width : p1.x;
    const y1 = c1y;
    const x2 = rightward ? p2.x : p2.x + p2.width;
    const y2 = c2y;
    const dx = Math.max(36, Math.abs(x2 - x1) * 0.5);
    const c1 = rightward ? x1 + dx : x1 - dx;
    const c2 = rightward ? x2 - dx : x2 + dx;
    return {
      path: `M ${x1} ${y1} C ${c1} ${y1}, ${c2} ${y2}, ${x2} ${y2}`,
      x1,
      y1,
      x2,
      y2,
    };
  }

  const downward = dcy >= 0;
  const x1 = c1x;
  const y1 = downward ? p1.y + p1.height : p1.y;
  const x2 = c2x;
  const y2 = downward ? p2.y : p2.y + p2.height;
  const dy = Math.max(36, Math.abs(y2 - y1) * 0.5);
  const c1 = downward ? y1 + dy : y1 - dy;
  const c2 = downward ? y2 - dy : y2 + dy;
  return {
    path: `M ${x1} ${y1} C ${x1} ${c1}, ${x2} ${c2}, ${x2} ${y2}`,
    x1,
    y1,
    x2,
    y2,
  };
}

function swimlaneKeyOf(node: DagNode): { id: string; order: number; defaultLabel: string; tone: DagZone["tone"] } {
  if (node.private || (node.zone && node.zone.trim())) {
    const zk = zoneKeyOf(node) ?? "private";
    return {
      id: zk,
      order: zk === "private" ? 4 : 4.5,
      defaultLabel: zk === "private" ? "PRIVATE TRACK" : zk.toUpperCase(),
      tone: zk === "private" ? "warning" : "accent",
    };
  }
  if (node.kind === "base" || node.kind === "tag") {
    return { id: "lane-base", order: 0, defaultLabel: "BASELINE", tone: "neutral" };
  }
  if (node.kind === "integration") {
    return { id: "lane-integration", order: 3, defaultLabel: "INTEGRATION", tone: "accent" };
  }
  if (isOpenPr(node)) {
    return { id: "lane-prs", order: 1, defaultLabel: "OPEN PRS", tone: "accent" };
  }
  return { id: "lane-branches", order: 2, defaultLabel: "OPEN BRANCHES", tone: "neutral" };
}

/**
 * Deterministic merge-DAG layout engine supporting 5 standard graph layouts:
 * - `layered-lr` (default): left-to-right topological columns with open PRs sorted to top lanes
 * - `layered-tb`: top-to-bottom hierarchical DAG with vertical Bézier edges
 * - `force`: deterministic seeded spring/repulsion force-directed layout
 * - `radial`: concentric rings ordered by topological depth from base
 * - `lanes`: grouped horizontal swimlanes (Base, Open PRs, Open Branches, Integration, Private)
 *
 * Respects optional `pinnedPositions` overrides for user-dragged nodes and dynamically
 * routes curved cubic Bézier edges and zone bounding boxes around final rectangles.
 */
export function layoutMergeDag(
  nodes: readonly DagNode[],
  edges: readonly DagEdge[],
  options: DagLayoutOptions = {},
): DagLayoutResult {
  const layoutKind: DagLayoutKind =
    options.layout === "layered-tb" ||
    options.layout === "force" ||
    options.layout === "radial" ||
    options.layout === "lanes"
      ? options.layout
      : "layered-lr";
  const nodeWidth = options.nodeWidth ?? 256;
  const nodeHeight = options.nodeHeight ?? 88;
  const gapX = options.gapX ?? 92;
  const gapY = options.gapY ?? 26;
  const padX = options.padX ?? 32;
  const padY = options.padY ?? 38;
  const zonePad = options.zonePadding ?? 16;
  const privateLabel = options.privateLabel ?? "PRIVATE TRACK";
  const zoneLabels = options.zoneLabels;
  const pinnedPositions = options.pinnedPositions;
  const pinnedAnchors = options.pinnedAnchors;

  const nodeMap = new Map<string, DagNode>(nodes.map((n) => [n.id, n]));
  const incoming = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  const validEdges: DagEdge[] = [];

  for (const e of edges) {
    if (nodeMap.has(e.from) && nodeMap.has(e.to)) {
      validEdges.push(e);
      incoming.get(e.to)!.push(e.from);
    }
  }

  // Assign column (layer) via topological longest-path depth, respecting explicit lane.
  const col = new Map<string, number>();
  for (const n of nodes) {
    if (typeof n.lane === "number" && Number.isFinite(n.lane)) {
      col.set(n.id, n.lane);
    } else if (n.kind === "base" || n.kind === "tag") {
      col.set(n.id, 0);
    }
  }

  const visiting = new Set<string>();
  function depth(id: string): number {
    const existing = col.get(id);
    if (existing !== undefined) return existing;
    if (visiting.has(id)) return 1;
    visiting.add(id);
    const parents = incoming.get(id) ?? [];
    let d = 1;
    if (parents.length > 0) {
      d = Math.max(...parents.map((p) => depth(p) + 1));
    }
    const n = nodeMap.get(id);
    if (n && n.kind === "integration" && d < 2) d = 2;
    visiting.delete(id);
    col.set(id, d);
    return d;
  }
  for (const n of nodes) depth(n.id);

  const zoneKeys = new Set<string>();
  for (const n of nodes) {
    const zk = zoneKeyOf(n);
    if (zk) zoneKeys.add(zk);
  }
  const orderedZones = Array.from(zoneKeys).sort((a, b) => {
    if (a === "private") return 1;
    if (b === "private") return -1;
    return a.localeCompare(b);
  });
  const zoneRank = new Map<string, number>(orderedZones.map((k, idx) => [k, idx + 1]));

  const compareNodes = (a: DagNode, b: DagNode): number => {
    const za = zoneKeyOf(a);
    const zb = zoneKeyOf(b);
    const ra = za ? (zoneRank.get(za) ?? 1) : 0;
    const rb = zb ? (zoneRank.get(zb) ?? 1) : 0;
    if (ra !== rb) return ra - rb;

    if (a.kind === "base" && b.kind !== "base") return -1;
    if (b.kind === "base" && a.kind !== "base") return 1;
    if (a.kind === "tag" && b.kind !== "tag") return -1;
    if (b.kind === "tag" && a.kind !== "tag") return 1;

    const aPr = isOpenPr(a) ? 1 : 0;
    const bPr = isOpenPr(b) ? 1 : 0;
    if (aPr !== bPr) return bPr - aPr;
    if (aPr && bPr && Boolean(a.pr_draft) !== Boolean(b.pr_draft)) {
      return a.pr_draft ? 1 : -1;
    }

    if (Boolean(a.merged) !== Boolean(b.merged)) return a.merged ? 1 : -1;

    const tsDiff = (b.committer_ts ?? 0) - (a.committer_ts ?? 0);
    if (tsDiff !== 0) return tsDiff;

    return a.id.localeCompare(b.id);
  };

  const byCol = new Map<number, DagNode[]>();
  for (const n of nodes) {
    const c = col.get(n.id) ?? 0;
    const list = byCol.get(c);
    if (list) list.push(n);
    else byCol.set(c, [n]);
  }
  const sortedCols = Array.from(byCol.keys()).sort((a, b) => a - b);
  const colIndex = new Map<number, number>(sortedCols.map((c, idx) => [c, idx]));

  const positions = new Map<string, DagNodePosition>();
  const laneGroups = new Map<
    string,
    { id: string; order: number; label: string; tone: DagZone["tone"]; nodes: DagNode[] }
  >();

  if (layoutKind === "layered-lr") {
    for (const c of sortedCols) {
      const list = [...byCol.get(c)!].sort(compareNodes);
      const ci = colIndex.get(c)!;
      const x = padX + ci * (nodeWidth + gapX);
      list.forEach((n, rowIdx) => {
        const y = padY + rowIdx * (nodeHeight + gapY);
        positions.set(n.id, { id: n.id, x, y, width: nodeWidth, height: nodeHeight, column: ci, row: rowIdx });
      });
    }
  } else if (layoutKind === "layered-tb") {
    const tbGapX = Math.max(36, Math.round(gapX * 0.45));
    const tbGapY = Math.max(64, gapY * 2 + 20);
    for (const c of sortedCols) {
      const list = [...byCol.get(c)!].sort(compareNodes);
      const ci = colIndex.get(c)!;
      const y = padY + ci * (nodeHeight + tbGapY);
      list.forEach((n, rowIdx) => {
        const x = padX + rowIdx * (nodeWidth + tbGapX);
        positions.set(n.id, { id: n.id, x, y, width: nodeWidth, height: nodeHeight, column: ci, row: rowIdx });
      });
    }
  } else if (layoutKind === "radial") {
    const sortedAll = [...nodes].sort((a, b) => {
      const ca = colIndex.get(col.get(a.id) ?? 0) ?? 0;
      const cb = colIndex.get(col.get(b.id) ?? 0) ?? 0;
      if (ca !== cb) return ca - cb;
      return compareNodes(a, b);
    });
    const rings = new Map<number, DagNode[]>();
    for (const n of sortedAll) {
      const ringIdx = colIndex.get(col.get(n.id) ?? 0) ?? 0;
      const r = rings.get(ringIdx);
      if (r) r.push(n);
      else rings.set(ringIdx, [n]);
    }
    const rawCoords = new Map<string, { x: number; y: number; ring: number; idx: number }>();
    const minStepR = Math.max(nodeWidth + 72, nodeHeight + 170);
    let prevRadius = 0;

    for (const ringIdx of Array.from(rings.keys()).sort((a, b) => a - b)) {
      const list = rings.get(ringIdx)!;
      if (ringIdx === 0 && list.length === 1) {
        rawCoords.set(list[0]!.id, { x: 0, y: 0, ring: 0, idx: 0 });
        prevRadius = 0;
        continue;
      }
      const arcPerNode = nodeWidth + 56;
      const minRadiusForCount = (list.length * arcPerNode) / (2 * Math.PI);
      const radius = Math.max(prevRadius + minStepR, minRadiusForCount);
      prevRadius = radius;
      list.forEach((n, idx) => {
        const angle = -Math.PI / 2 + (idx / list.length) * Math.PI * 2;
        rawCoords.set(n.id, {
          x: Math.cos(angle) * radius - nodeWidth / 2,
          y: Math.sin(angle) * radius - nodeHeight / 2,
          ring: ringIdx,
          idx,
        });
      });
    }

    let rMinX = Infinity;
    let rMinY = Infinity;
    for (const pt of rawCoords.values()) {
      rMinX = Math.min(rMinX, pt.x);
      rMinY = Math.min(rMinY, pt.y);
    }
    const shiftX = Number.isFinite(rMinX) ? padX - rMinX : 0;
    const shiftY = Number.isFinite(rMinY) ? padY - rMinY : 0;
    for (const [id, pt] of rawCoords) {
      positions.set(id, {
        id,
        x: Math.round((pt.x + shiftX) * 10) / 10,
        y: Math.round((pt.y + shiftY) * 10) / 10,
        width: nodeWidth,
        height: nodeHeight,
        column: pt.ring,
        row: pt.idx,
      });
    }
  } else if (layoutKind === "force") {
    const ordered = [...nodes].sort((a, b) => {
      const ca = col.get(a.id) ?? 0;
      const cb = col.get(b.id) ?? 0;
      if (ca !== cb) return ca - cb;
      return compareNodes(a, b);
    });
    const idxById = new Map<string, number>(ordered.map((n, i) => [n.id, i]));
    const goldenAngle = 2.399963229728653;
    const pts = ordered.map((n, i) => {
      const ci = colIndex.get(col.get(n.id) ?? 0) ?? 0;
      const anchor = pinnedAnchors && hasOwn(pinnedAnchors, n.id) ? pinnedAnchors[n.id] : undefined;
      if (anchor && Number.isFinite(anchor.x) && Number.isFinite(anchor.y)) {
        return { id: n.id, col: ci, x: anchor.x, y: anchor.y, locked: true };
      }
      const r = 120 + Math.sqrt(i + 1) * 95;
      return {
        id: n.id,
        col: ci,
        x: ci * (nodeWidth + 64) + Math.cos(i * goldenAngle) * r * 0.45,
        y: Math.sin(i * goldenAngle) * r,
        locked: false,
      };
    });

    const iterations = Math.max(10, Math.min(200, Math.round(options.forceIterations ?? 80)));
    const idealLen = nodeWidth + 84;
    const minSepX = nodeWidth + 40;
    const minSepY = nodeHeight + 34;

    for (let iter = 0; iter < iterations; iter++) {
      const dispX = new Float64Array(pts.length);
      const dispY = new Float64Array(pts.length);
      const temp = 42 * (1 - iter / iterations) + 2;

      // Pairwise box-aware repulsion
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          let dx = pts[i]!.x - pts[j]!.x;
          let dy = pts[i]!.y - pts[j]!.y;
          if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) {
            dx = (i - j) * 0.5;
            dy = 1;
          }
          const overlapX = minSepX - Math.abs(dx);
          const overlapY = minSepY - Math.abs(dy);
          const dist = Math.hypot(dx, dy) + 0.01;
          let rep = (idealLen * idealLen * 0.25) / dist;
          if (overlapX > 0 && overlapY > 0) {
            rep += Math.max(overlapX, overlapY) * 1.4;
          }
          const fx = (dx / dist) * rep;
          const fy = (dy / dist) * rep;
          dispX[i] = dispX[i]! + fx;
          dispY[i] = dispY[i]! + fy;
          dispX[j] = dispX[j]! - fx;
          dispY[j] = dispY[j]! - fy;
        }
      }

      // Spring attraction along edges
      for (const e of validEdges) {
        const si = idxById.get(e.from);
        const ti = idxById.get(e.to);
        if (si === undefined || ti === undefined || si === ti) continue;
        const dx = pts[ti]!.x - pts[si]!.x;
        const dy = pts[ti]!.y - pts[si]!.y;
        const dist = Math.hypot(dx, dy) + 0.01;
        const force = (dist - idealLen) * 0.14;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        dispX[si] = dispX[si]! + fx;
        dispY[si] = dispY[si]! + fy;
        dispX[ti] = dispX[ti]! - fx;
        dispY[ti] = dispY[ti]! - fy;
      }

      // Gentle directional & vertical centering anchor (locked anchors never move)
      for (let i = 0; i < pts.length; i++) {
        if (pts[i]!.locked) continue;
        const targetX = pts[i]!.col * (nodeWidth + 78);
        dispX[i] = dispX[i]! + (targetX - pts[i]!.x) * 0.04;
        dispY[i] = dispY[i]! - pts[i]!.y * 0.015;

        const mag = Math.hypot(dispX[i]!, dispY[i]!);
        if (mag > 0.001) {
          const step = Math.min(mag, temp);
          pts[i]!.x += (dispX[i]! / mag) * step;
          pts[i]!.y += (dispY[i]! / mag) * step;
        }
      }
    }

    const hasLockedForce = pts.some((p) => p.locked);
    let fMinX = Infinity;
    let fMinY = Infinity;
    for (const p of pts) {
      fMinX = Math.min(fMinX, p.x);
      fMinY = Math.min(fMinY, p.y);
    }
    const shiftX = !hasLockedForce && Number.isFinite(fMinX) ? padX - fMinX : 0;
    const shiftY = !hasLockedForce && Number.isFinite(fMinY) ? padY - fMinY : 0;
    pts.forEach((p, idx) => {
      positions.set(p.id, {
        id: p.id,
        x: p.locked ? p.x : Math.round((p.x + shiftX) * 10) / 10,
        y: p.locked ? p.y : Math.round((p.y + shiftY) * 10) / 10,
        width: nodeWidth,
        height: nodeHeight,
        column: p.col,
        row: idx,
        pinned: p.locked || undefined,
      });
    });
  } else {
    // Swimlanes layout
    for (const n of nodes) {
      const laneInfo = swimlaneKeyOf(n);
      const customLabel =
        zoneLabels && hasOwn(zoneLabels, laneInfo.id)
          ? zoneLabels[laneInfo.id]
          : laneInfo.id === "private"
            ? privateLabel
            : laneInfo.defaultLabel;
      const existing = laneGroups.get(laneInfo.id);
      if (existing) existing.nodes.push(n);
      else {
        laneGroups.set(laneInfo.id, {
          id: laneInfo.id,
          order: laneInfo.order,
          label: customLabel ?? laneInfo.defaultLabel,
          tone: laneInfo.tone,
          nodes: [n],
        });
      }
    }

    const sortedLanes = Array.from(laneGroups.values()).sort((a, b) =>
      a.order !== b.order ? a.order - b.order : a.id.localeCompare(b.id),
    );
    const laneHeader = 28;
    const laneGapY = 58;
    const laneGapX = Math.max(44, Math.round(gapX * 0.55));
    let curY = padY + laneHeader;

    sortedLanes.forEach((lane, laneIdx) => {
      lane.nodes.sort((a, b) => {
        const ca = col.get(a.id) ?? 0;
        const cb = col.get(b.id) ?? 0;
        if (ca !== cb) return ca - cb;
        return compareNodes(a, b);
      });
      lane.nodes.forEach((n, idx) => {
        const x = padX + idx * (nodeWidth + laneGapX);
        positions.set(n.id, {
          id: n.id,
          x,
          y: curY,
          width: nodeWidth,
          height: nodeHeight,
          column: idx,
          row: laneIdx,
        });
      });
      curY += nodeHeight + laneGapY;
    });
  }

  // Apply transient dragged overrides first, then locked pinned anchors (which always win).
  if (pinnedPositions) {
    for (const [id, pos] of positions) {
      if (hasOwn(pinnedPositions, id)) {
        const dragged = pinnedPositions[id];
        if (dragged && Number.isFinite(dragged.x) && Number.isFinite(dragged.y)) {
          positions.set(id, { ...pos, x: dragged.x, y: dragged.y });
        }
      }
    }
  }
  if (pinnedAnchors) {
    for (const [id, pos] of positions) {
      if (hasOwn(pinnedAnchors, id)) {
        const anchor = pinnedAnchors[id];
        if (anchor && Number.isFinite(anchor.x) && Number.isFinite(anchor.y)) {
          positions.set(id, { ...pos, x: anchor.x, y: anchor.y, pinned: true });
        }
      }
    }
  }

  let minX = Infinity;
  let minY = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;

  for (const p of positions.values()) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    bMaxX = Math.max(bMaxX, p.x + p.width);
    bMaxY = Math.max(bMaxY, p.y + p.height);
  }

  // Compute zone bounding boxes.
  const zones: DagZone[] = [];
  if (layoutKind === "lanes") {
    const sortedLanes = Array.from(laneGroups.values()).sort((a, b) =>
      a.order !== b.order ? a.order - b.order : a.id.localeCompare(b.id),
    );
    for (const lane of sortedLanes) {
      const memberIds: string[] = [];
      let zMinX = Infinity;
      let zMinY = Infinity;
      let zMaxX = -Infinity;
      let zMaxY = -Infinity;
      for (const n of lane.nodes) {
        const p = positions.get(n.id);
        if (!p) continue;
        memberIds.push(n.id);
        zMinX = Math.min(zMinX, p.x);
        zMinY = Math.min(zMinY, p.y);
        zMaxX = Math.max(zMaxX, p.x + p.width);
        zMaxY = Math.max(zMaxY, p.y + p.height);
      }
      if (memberIds.length === 0 || !Number.isFinite(zMinX)) continue;
      const headerBand = 16;
      const zx = zMinX - zonePad;
      const zy = zMinY - zonePad - headerBand;
      const zw = zMaxX - zMinX + zonePad * 2;
      const zh = zMaxY - zMinY + zonePad * 2 + headerBand;
      zones.push({
        id: lane.id,
        label: lane.label,
        x: zx,
        y: zy,
        width: zw,
        height: zh,
        nodeIds: memberIds,
        tone: lane.tone,
      });
      minX = Math.min(minX, zx);
      minY = Math.min(minY, zy);
      bMaxX = Math.max(bMaxX, zx + zw);
      bMaxY = Math.max(bMaxY, zy + zh);
    }
  } else {
    for (const zk of orderedZones) {
      const memberIds: string[] = [];
      let zMinX = Infinity;
      let zMinY = Infinity;
      let zMaxX = -Infinity;
      let zMaxY = -Infinity;

      for (const n of nodes) {
        if (zoneKeyOf(n) !== zk) continue;
        const p = positions.get(n.id);
        if (!p) continue;
        memberIds.push(n.id);
        zMinX = Math.min(zMinX, p.x);
        zMinY = Math.min(zMinY, p.y);
        zMaxX = Math.max(zMaxX, p.x + p.width);
        zMaxY = Math.max(zMaxY, p.y + p.height);
      }

      if (memberIds.length === 0 || !Number.isFinite(zMinX)) continue;
      const headerBand = 14;
      const zx = zMinX - zonePad;
      const zy = zMinY - zonePad - headerBand;
      const zw = zMaxX - zMinX + zonePad * 2;
      const zh = zMaxY - zMinY + zonePad * 2 + headerBand;

      const customLabel = zoneLabels && hasOwn(zoneLabels, zk) ? zoneLabels[zk] : undefined;
      const label = customLabel ?? (zk === "private" ? privateLabel : zk.toUpperCase());

      zones.push({
        id: zk,
        label,
        x: zx,
        y: zy,
        width: zw,
        height: zh,
        nodeIds: memberIds,
        tone: zk === "private" ? "warning" : "accent",
      });

      minX = Math.min(minX, zx);
      minY = Math.min(minY, zy);
      bMaxX = Math.max(bMaxX, zx + zw);
      bMaxY = Math.max(bMaxY, zy + zh);
    }
  }

  // Curved cubic Bézier SVG edge paths dynamically routed between final node rectangles.
  const hasPins = Boolean(
    (pinnedPositions && Object.keys(pinnedPositions).length > 0) ||
      (pinnedAnchors && Object.keys(pinnedAnchors).length > 0),
  );
  const positionedEdges: DagPositionedEdge[] = [];
  for (const e of validEdges) {
    const p1 = positions.get(e.from);
    const p2 = positions.get(e.to);
    if (!p1 || !p2) continue;
    const isEndpointPinned =
      hasPins &&
      Boolean(
        (pinnedPositions && (hasOwn(pinnedPositions, e.from) || hasOwn(pinnedPositions, e.to))) ||
          (pinnedAnchors && (hasOwn(pinnedAnchors, e.from) || hasOwn(pinnedAnchors, e.to))),
      );
    const orientation: "horizontal" | "vertical" | "auto" = isEndpointPinned
      ? "auto"
      : layoutKind === "layered-lr"
        ? "horizontal"
        : layoutKind === "layered-tb"
          ? "vertical"
          : "auto";
    const routed = computeEdgePath(p1, p2, orientation);
    positionedEdges.push({ edge: e, ...routed });
  }

  const width = Math.max(680, (Number.isFinite(bMaxX) ? bMaxX : 0) + padX + 20);
  const height = Math.max(320, (Number.isFinite(bMaxY) ? bMaxY : 0) + padY + 20);
  const bounds: DagBounds = Number.isFinite(minX)
    ? { minX, minY, maxX: bMaxX, maxY: bMaxY }
    : { minX: 0, minY: 0, maxX: width, maxY: height };

  return { positions, edges: positionedEdges, zones, bounds, width, height };
}

/**
 * Compute the exact `{ tx, ty, scale }` camera transform to center and home in on a specific node.
 */
export function focusNodeCamera(
  nodeBounds: Pick<DagNodePosition, "x" | "y" | "width" | "height">,
  viewport: { width: number; height: number },
  options: FocusNodeCameraOptions = {},
): DagCameraState {
  const minScale = options.minScale ?? 0.15;
  const maxScale = options.maxScale ?? 4.0;
  const pad = Math.max(0, options.padding ?? 48);
  const vw = Math.max(1, viewport.width);
  const vh = Math.max(1, viewport.height);
  const nw = Math.max(1, nodeBounds.width);
  const nh = Math.max(1, nodeBounds.height);

  const availW = Math.max(40, vw - pad * 2);
  const availH = Math.max(40, vh - pad * 2);
  const maxFitScale = Math.min(availW / nw, availH / nh);
  const desiredScale =
    options.targetScale !== undefined && Number.isFinite(options.targetScale)
      ? options.targetScale
      : Math.max(options.currentScale ?? 1, 1.05);
  const boundedDesired =
    options.targetScale !== undefined ? desiredScale : Math.min(desiredScale, Math.max(minScale, maxFitScale));
  const scale = clamp(boundedDesired, minScale, maxScale);

  const cx = nodeBounds.x + nw / 2;
  const cy = nodeBounds.y + nh / 2;
  return {
    scale,
    tx: vw / 2 - cx * scale,
    ty: vh / 2 - cy * scale,
  };
}

/**
 * Headless pan/zoom camera state controller for SVG/canvas DAG viewports.
 * Preserves transform cleanly across live data refreshes.
 */
export function createDagCamera(options: DagCameraOptions = {}): DagCamera {
  const minScale = options.minScale ?? 0.15;
  const maxScale = options.maxScale ?? 4.0;
  const dragThreshold = options.dragThreshold ?? 4;
  const zoomStep = options.zoomStep ?? 1.2;
  const panStep = options.panStep ?? 60;

  let state: DagCameraState = {
    tx: options.initial?.tx ?? 0,
    ty: options.initial?.ty ?? 0,
    scale: clamp(options.initial?.scale ?? 1, minScale, maxScale),
  };

  const listeners = new Set<(s: DagCameraState) => void>();

  function emit(): DagCameraState {
    const snap = { ...state };
    for (const fn of listeners) fn(snap);
    return snap;
  }

  function clampScale(scale: number): number {
    if (!Number.isFinite(scale)) return state.scale;
    return clamp(scale, minScale, maxScale);
  }

  function setState(next: Partial<DagCameraState>): DagCameraState {
    const tx = next.tx !== undefined && Number.isFinite(next.tx) ? next.tx : state.tx;
    const ty = next.ty !== undefined && Number.isFinite(next.ty) ? next.ty : state.ty;
    const scale = next.scale !== undefined ? clampScale(next.scale) : state.scale;
    state = { tx, ty, scale };
    return emit();
  }

  function zoomAtPoint(factor: number, sx: number, sy: number): DagCameraState {
    if (!Number.isFinite(factor) || factor <= 0) return { ...state };
    const prevScale = state.scale;
    const nextScale = clampScale(prevScale * factor);
    if (Math.abs(nextScale - prevScale) < 1e-6) return { ...state };
    const ratio = nextScale / prevScale;
    state = {
      tx: sx - (sx - state.tx) * ratio,
      ty: sy - (sy - state.ty) * ratio,
      scale: nextScale,
    };
    return emit();
  }

  function zoomIn(cx: number, cy: number, factor = zoomStep): DagCameraState {
    return zoomAtPoint(factor, cx, cy);
  }

  function zoomOut(cx: number, cy: number, factor = zoomStep): DagCameraState {
    return zoomAtPoint(1 / factor, cx, cy);
  }

  function panBy(dx: number, dy: number): DagCameraState {
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return { ...state };
    state = { ...state, tx: state.tx + dx, ty: state.ty + dy };
    return emit();
  }

  function fitToBounds(
    bounds: DagBounds,
    viewportWidth: number,
    viewportHeight: number,
    maxFitScale = 1.0,
  ): DagCameraState {
    if (viewportWidth < 10 || viewportHeight < 10) return { ...state };
    const bw = Math.max(1, bounds.maxX - bounds.minX);
    const bh = Math.max(1, bounds.maxY - bounds.minY);
    const pad = Math.min(36, Math.floor(Math.min(viewportWidth, viewportHeight) * 0.08));
    const availW = Math.max(40, viewportWidth - pad * 2);
    const availH = Math.max(40, viewportHeight - pad * 2);
    const nextScale = clampScale(Math.min(availW / bw, availH / bh, maxFitScale));
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;
    state = {
      scale: nextScale,
      tx: viewportWidth / 2 - cx * nextScale,
      ty: viewportHeight / 2 - cy * nextScale,
    };
    return emit();
  }

  function focusNode(
    nodeBounds: Pick<DagNodePosition, "x" | "y" | "width" | "height">,
    viewportWidth: number,
    viewportHeight: number,
    focusOpts: Omit<FocusNodeCameraOptions, "minScale" | "maxScale" | "currentScale"> = {},
  ): DagCameraState {
    if (viewportWidth < 10 || viewportHeight < 10) return { ...state };
    state = focusNodeCamera(
      nodeBounds,
      { width: viewportWidth, height: viewportHeight },
      { ...focusOpts, minScale, maxScale, currentScale: state.scale },
    );
    return emit();
  }

  function reset(bounds: DagBounds, viewportWidth: number, viewportHeight: number): DagCameraState {
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;
    const scale = clampScale(1);
    state = {
      scale,
      tx: viewportWidth / 2 - cx * scale,
      ty: viewportHeight / 2 - cy * scale,
    };
    return emit();
  }

  function resizePreservingCenter(
    prevWidth: number,
    prevHeight: number,
    nextWidth: number,
    nextHeight: number,
  ): DagCameraState {
    if (prevWidth <= 0 || prevHeight <= 0 || nextWidth < 10 || nextHeight < 10) {
      return { ...state };
    }
    return panBy((nextWidth - prevWidth) / 2, (nextHeight - prevHeight) / 2);
  }

  function exceedsDragThreshold(dx: number, dy: number): boolean {
    return Math.hypot(dx, dy) >= dragThreshold;
  }

  function beginPinch(p0: DagPoint, p1: DagPoint): DagPinchSnapshot {
    return {
      dist: Math.max(1, Math.hypot(p1.x - p0.x, p1.y - p0.y)),
      midX: (p0.x + p1.x) / 2,
      midY: (p0.y + p1.y) / 2,
      tx: state.tx,
      ty: state.ty,
      scale: state.scale,
    };
  }

  function updatePinch(snapshot: DagPinchSnapshot, p0: DagPoint, p1: DagPoint): DagCameraState {
    const curDist = Math.max(1, Math.hypot(p1.x - p0.x, p1.y - p0.y));
    const curMidX = (p0.x + p1.x) / 2;
    const curMidY = (p0.y + p1.y) / 2;
    const nextScale = clampScale(snapshot.scale * (curDist / snapshot.dist));
    const wx = (snapshot.midX - snapshot.tx) / snapshot.scale;
    const wy = (snapshot.midY - snapshot.ty) / snapshot.scale;
    state = {
      scale: nextScale,
      tx: curMidX - wx * nextScale,
      ty: curMidY - wy * nextScale,
    };
    return emit();
  }

  function wheelFactor(deltaY: number, deltaMode = 0): number {
    let dy = deltaY;
    if (deltaMode === 1) dy *= 16;
    else if (deltaMode === 2) dy *= 400;
    return clamp(Math.exp(-dy * 0.0018), 0.65, 1.5);
  }

  function toSvgTransform(): string {
    return `translate(${state.tx.toFixed(2)}, ${state.ty.toFixed(2)}) scale(${state.scale.toFixed(4)})`;
  }

  function subscribe(listener: (s: DagCameraState) => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  return {
    minScale,
    maxScale,
    dragThreshold,
    zoomStep,
    panStep,
    getState: () => ({ ...state }),
    setState,
    clampScale,
    zoomAtPoint,
    zoomIn,
    zoomOut,
    panBy,
    fitToBounds,
    focusNode,
    reset,
    resizePreservingCenter,
    exceedsDragThreshold,
    beginPinch,
    updatePinch,
    wheelFactor,
    toSvgTransform,
    subscribe,
  };
}

/**
 * Configurable live auto-refresh poller with pause/resume, interval updates, and subscriber notifications.
 */
export function createLivePoller<T>(
  fetcher: (force: boolean) => Promise<T>,
  options: LivePollerOptions = {},
): LivePoller<T> {
  const minIntervalMs = Math.max(100, options.minIntervalMs ?? 500);
  let intervalMs = Math.max(minIntervalMs, options.intervalMs ?? 2500);
  let running = false;
  let paused = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let snapshot: LivePollerSnapshot<T> = {
    status: "idle",
    data: null,
    error: null,
    intervalMs,
    paused: false,
    lastUpdatedAt: null,
    inFlight: false,
  };

  const listeners = new Set<(snap: LivePollerSnapshot<T>) => void>();

  function emit(): void {
    const copy = { ...snapshot };
    for (const fn of listeners) fn(copy);
  }

  function clearTimer(): void {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function scheduleNext(): void {
    clearTimer();
    if (running && !paused) {
      timerId = setTimeout(() => {
        void refreshNow(false);
      }, intervalMs);
    }
  }

  async function refreshNow(force = true): Promise<T | null> {
    clearTimer();
    snapshot = { ...snapshot, inFlight: true };
    emit();
    try {
      const data = await fetcher(force);
      snapshot = {
        ...snapshot,
        data,
        error: null,
        lastUpdatedAt: Date.now(),
        inFlight: false,
        status: paused ? "paused" : "live",
      };
      emit();
      return data;
    } catch (error) {
      snapshot = {
        ...snapshot,
        error,
        inFlight: false,
        status: "error",
      };
      emit();
      return null;
    } finally {
      scheduleNext();
    }
  }

  function start(): void {
    if (running) return;
    running = true;
    paused = false;
    snapshot = { ...snapshot, paused: false };
    void refreshNow(false);
  }

  function stop(): void {
    running = false;
    clearTimer();
    snapshot = { ...snapshot, status: "idle", inFlight: false };
    emit();
  }

  function pause(): void {
    paused = true;
    clearTimer();
    snapshot = { ...snapshot, paused: true, status: "paused" };
    emit();
  }

  function resume(): void {
    paused = false;
    snapshot = { ...snapshot, paused: false, status: running ? "live" : "idle" };
    emit();
    if (running) {
      scheduleNext();
    }
  }

  function setIntervalMs(ms: number): void {
    if (!Number.isFinite(ms)) return;
    intervalMs = Math.max(minIntervalMs, Math.round(ms));
    snapshot = { ...snapshot, intervalMs };
    emit();
    scheduleNext();
  }

  function subscribe(listener: (snap: LivePollerSnapshot<T>) => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  if (options.autoStart) {
    start();
  }

  return {
    start,
    stop,
    pause,
    resume,
    setIntervalMs,
    refreshNow,
    getSnapshot: () => ({ ...snapshot }),
    subscribe,
  };
}

/** Compute total/done/percent completion across waves. */
export function summarizeWaves(waves: readonly DagWave[]): DagWaveSummary {
  let total = 0;
  let done = 0;
  let completedWaves = 0;

  for (const w of waves) {
    const items = w.items ?? [];
    const waveTotal =
      typeof w.total === "number" && Number.isFinite(w.total) && w.total >= 0
        ? w.total
        : items.length;
    const waveDone =
      typeof w.done === "number" && Number.isFinite(w.done) && w.done >= 0
        ? Math.min(waveTotal, w.done)
        : items.filter((it) => {
            const key = String(it.status ?? "").trim().toLowerCase();
            return hasOwn(DONE_ITEM_STATUSES, key);
          }).length;

    total += waveTotal;
    done += waveDone;

    const statusKey = String(w.status ?? "").trim().toLowerCase();
    if ((waveTotal > 0 && waveDone >= waveTotal) || hasOwn(DONE_ITEM_STATUSES, statusKey)) {
      completedWaves++;
    }
  }

  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return {
    total,
    done,
    percent: clamp(percent, 0, 100),
    waveCount: waves.length,
    completedWaves,
  };
}

/** Map a `FramekitTheme` to `--fkd-*` CSS custom properties consumed by `@bsommers/framekit/dag.css`. */
export function dagCssVars(theme: FramekitTheme): StyleObject {
  const tone = (name: string) =>
    hasOwn(theme.tones, name) ? theme.tones[name]! : theme.tones.neutral!;
  const primary = tone("primary");
  const success = tone("success");
  const warning = tone("warning");
  const danger = tone("danger");
  const alt = tone("alt");
  const neutral = tone("neutral");

  const bgCard = mixHex(theme.panel, theme.canvas, 0.85);
  const bgHover = mixHex(primary.solid, theme.panel, 0.12);
  const border = mixHex(neutral.border, theme.panel, 0.72);
  const borderStrong = mixHex(primary.border, neutral.border, 0.5);

  return {
    "--fkd-bg": theme.canvas,
    "--fkd-bg-elev": theme.panel,
    "--fkd-bg-card": bgCard,
    "--fkd-bg-card-hover": bgHover,
    "--fkd-border": border,
    "--fkd-border-strong": borderStrong,
    "--fkd-text": theme.ink,
    "--fkd-text-muted": theme.mutedText,
    "--fkd-accent": primary.solid,
    "--fkd-green": success.solid,
    "--fkd-amber": warning.solid,
    "--fkd-red": danger.solid,
    "--fkd-purple": alt.solid,
    "--fkd-edge-default": mixHex(theme.mutedText, theme.panel, 0.65),
    "--fkd-edge-merged": success.solid,
    "--fkd-mono": theme.fonts.mono,
    "--fkd-sans": theme.fonts.sans,
  };
}
