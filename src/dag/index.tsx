/**
 * Optional React adapter for interactive merge-DAG UI (`@bsommers/framekit/dag`).
 * Needs React; styles are in `@bsommers/framekit/dag.css`.
 */
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import type { FramekitTheme } from "../core/themes.js";
import { hasOwn } from "../core/css.js";
import {
  DAG_LAYOUT_OPTIONS,
  computeDependencyPath,
  createDagCamera,
  createLivePoller,
  dagCssVars,
  dagEdgeKey,
  defaultDagFilter,
  deriveMergeReadiness,
  filterDagNodes,
  hasNodePr,
  layoutMergeDag,
  lookupStatusMeta,
  prBadgeText,
  safeCssColor,
  safeHttpUrl,
  summarizeWaves,
  type DagCamera,
  type DagCameraOptions,
  type DagCameraState,
  type DagEdge,
  type DagFilterState,
  type DagLayoutKind,
  type DagLayoutOptions,
  type DagNode,
  type DagPinchSnapshot,
  type DagPoint,
  type DagViewMode,
  type DagWave,
  type LivePollerSnapshot,
} from "./core.js";

export * from "./core.js";

type Styled = { className?: string; style?: CSSProperties };
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  startTx: number;
  startTy: number;
  moved: boolean;
}

interface NodeDragState {
  nodeId: string;
  pointerId: number;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  moved: boolean;
}

interface TooltipState {
  node: DagNode;
  x: number;
  y: number;
}

export interface DagCanvasProps extends Styled {
  nodes: readonly DagNode[];
  edges: readonly DagEdge[];
  selectedNodeId?: string | null;
  onSelectNode?: (id: string | null) => void;
  layoutOptions?: DagLayoutOptions;
  /** Controlled graph layout mode. */
  layoutKind?: DagLayoutKind;
  /** Initial graph layout mode when uncontrolled (default `"layered-lr"`). */
  defaultLayoutKind?: DagLayoutKind;
  onLayoutKindChange?: (kind: DagLayoutKind) => void;
  /** Allow dragging individual nodes to reposition them (default `true`). */
  draggableNodes?: boolean;
  /** Controlled locked board-pinned node anchors. */
  pinnedAnchors?: Readonly<Record<string, DagPoint>>;
  /** Called whenever nodes are pinned, unpinned, or cleared. */
  onPinnedAnchorsChange?: (next: Record<string, DagPoint>) => void;
  /** Imperative request to home camera onto a node (increment `seq` to re-trigger). */
  focusNodeRequest?: { nodeId: string; seq: number } | null;
  cameraOptions?: DagCameraOptions;
  title?: ReactNode;
  emptyMessage?: string;
  showHint?: boolean;
  showToolbar?: boolean;
  initialAutoFit?: boolean;
}

function PrBadges({
  node,
  stopPropagation = false,
}: {
  node: DagNode;
  stopPropagation?: boolean;
}) {
  const text = prBadgeText(node);
  if (!text) return <span className="fkd-muted">—</span>;
  const url = safeHttpUrl(node.pr_url);
  return (
    <span className="fkd-pr-group">
      {url ? (
        <a
          className="fkd-badge fkd-st-pr fkd-pr-link"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
        >
          {text} &#8599;
        </a>
      ) : (
        <span className="fkd-badge fkd-st-pr">{text}</span>
      )}
      {node.pr_draft && <span className="fkd-badge fkd-st-draft">DRAFT</span>}
      {node.pr_conflict && <span className="fkd-badge fkd-st-conflict">CONFLICT</span>}
    </span>
  );
}

/**
 * Responsive SVG DAG canvas with pan/zoom camera, 2-pointer pinch, keyboard navigation,
 * zone frames, PR badges, and hover/click selection. Preserves camera across live re-renders.
 */
export function DagCanvas({
  nodes,
  edges,
  selectedNodeId = null,
  onSelectNode,
  layoutOptions,
  layoutKind: controlledLayoutKind,
  defaultLayoutKind = "layered-lr",
  onLayoutKindChange,
  draggableNodes = true,
  pinnedAnchors: controlledPinnedAnchors,
  onPinnedAnchorsChange,
  focusNodeRequest = null,
  cameraOptions,
  title = "Interactive Merge DAG",
  emptyMessage = "No streams match current filters.",
  showHint = true,
  showToolbar = true,
  initialAutoFit = false,
  className,
  style,
}: DagCanvasProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");
  const defaultMarkerId = `fkd-arrow-default-${uid}`;
  const mergedMarkerId = `fkd-arrow-merged-${uid}`;

  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const cameraRef = useRef<DagCamera | null>(null);
  if (!cameraRef.current) {
    cameraRef.current = createDagCamera(cameraOptions);
  }
  const camera = cameraRef.current;

  const [camState, setCamState] = useState<DagCameraState>(() => camera.getState());
  const [autoFit, setAutoFit] = useState(initialAutoFit);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [internalLayoutKind, setInternalLayoutKind] = useState<DagLayoutKind>(
    layoutOptions?.layout ?? defaultLayoutKind,
  );
  const [draggedPositions, setDraggedPositions] = useState<Record<string, DagPoint>>({});
  const [internalPinnedAnchors, setInternalPinnedAnchors] = useState<Record<string, DagPoint>>({});
  const pendingRefitRef = useRef(false);

  const activeLayoutKind = controlledLayoutKind ?? internalLayoutKind;
  const activePinnedAnchors: Readonly<Record<string, DagPoint>> =
    controlledPinnedAnchors ?? internalPinnedAnchors;

  const hasInitialFitRef = useRef(false);
  const autoFitRef = useRef(autoFit);
  autoFitRef.current = autoFit;

  const suppressClickUntilRef = useRef(0);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStateRef = useRef<DragState | null>(null);
  const nodeDragRef = useRef<NodeDragState | null>(null);
  const pinchStartRef = useRef<DagPinchSnapshot | null>(null);

  const mergedDragged = useMemo<Record<string, DagPoint>>(
    () => ({
      ...(layoutOptions?.pinnedPositions ?? {}),
      ...draggedPositions,
    }),
    [layoutOptions?.pinnedPositions, draggedPositions],
  );

  const mergedAnchors = useMemo<Record<string, DagPoint>>(
    () => ({
      ...(layoutOptions?.pinnedAnchors ?? {}),
      ...activePinnedAnchors,
    }),
    [layoutOptions?.pinnedAnchors, activePinnedAnchors],
  );

  const layout = useMemo(
    () =>
      layoutMergeDag(nodes, edges, {
        ...layoutOptions,
        layout: activeLayoutKind,
        pinnedPositions: mergedDragged,
        pinnedAnchors: mergedAnchors,
      }),
    [nodes, edges, layoutOptions, activeLayoutKind, mergedDragged, mergedAnchors],
  );

  const depPath = useMemo(
    () => (selectedNodeId ? computeDependencyPath(selectedNodeId, edges) : null),
    [selectedNodeId, edges],
  );
  const hasPathHighlight = Boolean(depPath && depPath.nodeIds.size > 0);

  const boundsRef = useRef(layout.bounds);
  boundsRef.current = layout.bounds;

  const nodeCountRef = useRef(nodes.length);
  nodeCountRef.current = nodes.length;

  useEffect(() => camera.subscribe(setCamState), [camera]);

  const fitToView = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    camera.fitToBounds(boundsRef.current, wrap.clientWidth, wrap.clientHeight);
  }, [camera]);

  const resetView = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    camera.reset(boundsRef.current, wrap.clientWidth, wrap.clientHeight);
  }, [camera]);

  const zoomAtCenter = useCallback(
    (factor: number) => {
      const wrap = wrapRef.current;
      const w = wrap ? wrap.clientWidth : 680;
      const h = wrap ? wrap.clientHeight : 420;
      camera.zoomAtPoint(factor, w / 2, h / 2);
    },
    [camera],
  );

  // Fit once on initial load, after layout switch/reset, or when Auto-fit is enabled.
  useEffect(() => {
    if (nodes.length === 0) return;
    if (!hasInitialFitRef.current || pendingRefitRef.current) {
      hasInitialFitRef.current = true;
      pendingRefitRef.current = false;
      fitToView();
    } else if (autoFit) {
      fitToView();
    }
  }, [layout, nodes.length, autoFit, fitToView]);

  const updatePinnedAnchors = useCallback(
    (updater: (prev: Record<string, DagPoint>) => Record<string, DagPoint>) => {
      const next = updater({ ...activePinnedAnchors });
      if (controlledPinnedAnchors === undefined) {
        setInternalPinnedAnchors(next);
      }
      onPinnedAnchorsChange?.(next);
    },
    [activePinnedAnchors, controlledPinnedAnchors, onPinnedAnchorsChange],
  );

  const togglePinNode = useCallback(
    (nodeId: string) => {
      const pos = layout.positions.get(nodeId);
      updatePinnedAnchors((prev) => {
        if (hasOwn(prev, nodeId)) {
          delete prev[nodeId];
          return prev;
        }
        if (pos) {
          prev[nodeId] = { x: pos.x, y: pos.y };
        }
        return prev;
      });
      setDraggedPositions((prev) => {
        if (!hasOwn(prev, nodeId)) return prev;
        const copy = { ...prev };
        delete copy[nodeId];
        return copy;
      });
    },
    [layout.positions, updatePinnedAnchors],
  );

  const unpinAllNodes = useCallback(() => {
    updatePinnedAnchors(() => ({}));
  }, [updatePinnedAnchors]);

  const focusNodeById = useCallback(
    (nodeId: string) => {
      const pos = layout.positions.get(nodeId);
      if (!pos) return;
      const wrap = wrapRef.current;
      const vw = wrap && wrap.clientWidth >= 10 ? wrap.clientWidth : 800;
      const vh = wrap && wrap.clientHeight >= 10 ? wrap.clientHeight : 500;
      hasInitialFitRef.current = true;
      camera.focusNode(pos, vw, vh);
    },
    [camera, layout.positions],
  );

  useEffect(() => {
    if (!focusNodeRequest) return;
    focusNodeById(focusNodeRequest.nodeId);
  }, [focusNodeRequest?.nodeId, focusNodeRequest?.seq, focusNodeById]);

  const handleLayoutChange = useCallback(
    (nextKind: DagLayoutKind) => {
      if (controlledLayoutKind === undefined) {
        setInternalLayoutKind(nextKind);
      }
      // Clear transient dragged positions; locked pinnedAnchors stay fixed.
      setDraggedPositions({});
      pendingRefitRef.current = true;
      onLayoutKindChange?.(nextKind);
    },
    [controlledLayoutKind, onLayoutKindChange],
  );

  const handleResetLayout = useCallback(() => {
    setDraggedPositions({});
    pendingRefitRef.current = true;
    fitToView();
  }, [fitToView]);

  // Responsive ResizeObserver.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return;
    let prevW = wrap.clientWidth;
    let prevH = wrap.clientHeight;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.contentRect.width;
      const h = entry.contentRect.height;
      if (w < 10 || h < 10) return;
      if (!hasInitialFitRef.current && nodeCountRef.current > 0) {
        hasInitialFitRef.current = true;
        camera.fitToBounds(boundsRef.current, w, h);
      } else if (autoFitRef.current && nodeCountRef.current > 0) {
        camera.fitToBounds(boundsRef.current, w, h);
      } else if (prevW > 0 && prevH > 0) {
        camera.resizePreservingCenter(prevW, prevH, w, h);
      }
      prevW = w;
      prevH = h;
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [camera]);

  // Non-passive wheel zoom anchored at cursor coordinates.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const rect = svgRef.current?.getBoundingClientRect() ?? wrap.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const factor = camera.wheelFactor(ev.deltaY, ev.deltaMode);
      camera.zoomAtPoint(factor, x, y);
    };
    wrap.addEventListener("wheel", onWheel, { passive: false });
    return () => wrap.removeEventListener("wheel", onWheel);
  }, [camera]);

  // Fullscreen body scroll lock and global Escape handler.
  useEffect(() => {
    if (!isFullscreen) return;
    document.body.classList.add("fkd-fullscreen-open");
    wrapRef.current?.focus({ preventScroll: true });
    const onDocKey = (ev: globalThis.KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        setIsFullscreen(false);
      }
    };
    document.addEventListener("keydown", onDocKey);
    return () => {
      document.body.classList.remove("fkd-fullscreen-open");
      document.removeEventListener("keydown", onDocKey);
    };
  }, [isFullscreen]);

  const svgCoords = (clientX: number, clientY: number) => {
    const rect =
      svgRef.current?.getBoundingClientRect() ??
      wrapRef.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handlePointerDown = (ev: PointerEvent<HTMLDivElement>) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    wrapRef.current?.focus({ preventScroll: true });
    activePointersRef.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (activePointersRef.current.size === 1) {
      const st = camera.getState();
      dragStateRef.current = {
        pointerId: ev.pointerId,
        startX: ev.clientX,
        startY: ev.clientY,
        startTx: st.tx,
        startTy: st.ty,
        moved: false,
      };
    } else if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const p0 = svgCoords(pts[0]!.x, pts[0]!.y);
      const p1 = svgCoords(pts[1]!.x, pts[1]!.y);
      pinchStartRef.current = camera.beginPinch(p0, p1);
      dragStateRef.current = null;
      setIsPanning(false);
      setTooltip(null);
      suppressClickUntilRef.current = Date.now() + 300;
    }
  };

  const handleNodePointerDown = (
    ev: PointerEvent<SVGGElement>,
    nodeId: string,
    origX: number,
    origY: number,
    isPinned: boolean,
  ) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    ev.stopPropagation();
    wrapRef.current?.focus({ preventScroll: true });
    if (!draggableNodes || isPinned) return;
    nodeDragRef.current = {
      nodeId,
      pointerId: ev.pointerId,
      startX: ev.clientX,
      startY: ev.clientY,
      origX,
      origY,
      moved: false,
    };
  };

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    const nodeDrag = nodeDragRef.current;
    if (nodeDrag && nodeDrag.pointerId === ev.pointerId) {
      const dxScreen = ev.clientX - nodeDrag.startX;
      const dyScreen = ev.clientY - nodeDrag.startY;
      if (!nodeDrag.moved) {
        if (!camera.exceedsDragThreshold(dxScreen, dyScreen)) return;
        nodeDrag.moved = true;
        setDraggingNodeId(nodeDrag.nodeId);
        setTooltip(null);
        try {
          ev.currentTarget.setPointerCapture?.(ev.pointerId);
        } catch {
          // ignore unsupported synthetic pointer captures
        }
      }
      suppressClickUntilRef.current = Date.now() + 250;
      const scale = camera.getState().scale || 1;
      const nextX = Math.round((nodeDrag.origX + dxScreen / scale) * 10) / 10;
      const nextY = Math.round((nodeDrag.origY + dyScreen / scale) * 10) / 10;
      setDraggedPositions((prev) => ({
        ...prev,
        [nodeDrag.nodeId]: { x: nextX, y: nextY },
      }));
      return;
    }

    if (!activePointersRef.current.has(ev.pointerId)) return;
    activePointersRef.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const p0 = svgCoords(pts[0]!.x, pts[0]!.y);
      const p1 = svgCoords(pts[1]!.x, pts[1]!.y);
      camera.updatePinch(pinchStartRef.current, p0, p1);
      return;
    }

    const drag = dragStateRef.current;
    if (drag && drag.pointerId === ev.pointerId) {
      const dx = ev.clientX - drag.startX;
      const dy = ev.clientY - drag.startY;
      if (!drag.moved) {
        if (!camera.exceedsDragThreshold(dx, dy)) return;
        drag.moved = true;
        setIsPanning(true);
        setTooltip(null);
        try {
          ev.currentTarget.setPointerCapture?.(ev.pointerId);
        } catch {
          // ignore unsupported synthetic pointer captures
        }
      }
      suppressClickUntilRef.current = Date.now() + 250;
      camera.setState({ tx: drag.startTx + dx, ty: drag.startTy + dy });
    }
  };

  const handlePointerEnd = (ev: PointerEvent<HTMLDivElement>) => {
    const nodeDrag = nodeDragRef.current;
    if (nodeDrag && nodeDrag.pointerId === ev.pointerId) {
      if (nodeDrag.moved) {
        suppressClickUntilRef.current = Date.now() + 180;
        try {
          ev.currentTarget.releasePointerCapture?.(ev.pointerId);
        } catch {
          // ignore
        }
      }
      nodeDragRef.current = null;
      setDraggingNodeId(null);
      return;
    }

    if (!activePointersRef.current.has(ev.pointerId)) return;
    activePointersRef.current.delete(ev.pointerId);

    const drag = dragStateRef.current;
    if (drag && drag.pointerId === ev.pointerId) {
      if (drag.moved) {
        suppressClickUntilRef.current = Date.now() + 180;
        try {
          ev.currentTarget.releasePointerCapture?.(ev.pointerId);
        } catch {
          // ignore
        }
      }
      dragStateRef.current = null;
      setIsPanning(false);
    }

    if (activePointersRef.current.size < 2) {
      const wasPinch = pinchStartRef.current !== null;
      pinchStartRef.current = null;
      if (wasPinch && activePointersRef.current.size === 1) {
        const nextEntry = activePointersRef.current.entries().next().value as
          | [number, { x: number; y: number }]
          | undefined;
        if (nextEntry) {
          const st = camera.getState();
          dragStateRef.current = {
            pointerId: nextEntry[0],
            startX: nextEntry[1].x,
            startY: nextEntry[1].y,
            startTx: st.tx,
            startTy: st.ty,
            moved: true,
          };
        }
      }
    }
  };

  const handleDoubleClick = (ev: MouseEvent<HTMLDivElement>) => {
    const target = ev.target as Element | null;
    if (target?.closest?.(".fkd-node")) return;
    hasInitialFitRef.current = true;
    fitToView();
  };

  const handleCanvasClick = (ev: MouseEvent<HTMLDivElement>) => {
    if (Date.now() < suppressClickUntilRef.current) return;
    const target = ev.target as Element | null;
    if (target?.closest?.(".fkd-node")) return;
    if (selectedNodeId != null) {
      onSelectNode?.(null);
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    const step = ev.shiftKey ? camera.panStep * 2.5 : camera.panStep;
    if (ev.key === "+" || ev.key === "=") {
      ev.preventDefault();
      zoomAtCenter(camera.zoomStep);
    } else if (ev.key === "-" || ev.key === "_") {
      ev.preventDefault();
      zoomAtCenter(1 / camera.zoomStep);
    } else if (ev.key === "0") {
      ev.preventDefault();
      hasInitialFitRef.current = true;
      resetView();
    } else if (ev.key === "f" || ev.key === "F") {
      ev.preventDefault();
      hasInitialFitRef.current = true;
      fitToView();
    } else if ((ev.key === "p" || ev.key === "P") && selectedNodeId) {
      ev.preventDefault();
      togglePinNode(selectedNodeId);
    } else if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      camera.panBy(step, 0);
    } else if (ev.key === "ArrowRight") {
      ev.preventDefault();
      camera.panBy(-step, 0);
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      camera.panBy(0, step);
    } else if (ev.key === "ArrowDown") {
      ev.preventDefault();
      camera.panBy(0, -step);
    } else if (ev.key === "Escape") {
      ev.preventDefault();
      if (isFullscreen) {
        setIsFullscreen(false);
      } else if (selectedNodeId != null) {
        onSelectNode?.(null);
      }
    }
  };

  const updateTooltipPosition = (node: DagNode, clientX: number, clientY: number) => {
    const maxW = typeof window !== "undefined" ? window.innerWidth - 360 : clientX + 14;
    const maxH = typeof window !== "undefined" ? window.innerHeight - 120 : clientY + 14;
    setTooltip({
      node,
      x: Math.max(8, Math.min(maxW, clientX + 14)),
      y: Math.max(8, Math.min(maxH, clientY + 14)),
    });
  };

  const zoomPct = `${Math.round(camState.scale * 100)}%`;
  const transformAttr = `translate(${camState.tx.toFixed(2)}, ${camState.ty.toFixed(2)}) scale(${camState.scale.toFixed(4)})`;

  return (
    <section
      className={cx("fkd-panel", isFullscreen && "fkd-panel-fullscreen", className)}
      style={style}
    >
      <header className="fkd-panel-header">
        <div className="fkd-header-left">
          <h2>{title}</h2>
          <span className="fkd-muted fkd-meta">
            {nodes.length} nodes · {layout.edges.length} edges
          </span>
        </div>
        {showToolbar && (
          <div className="fkd-toolbar" role="toolbar" aria-label="DAG viewport controls">
            <select
              className="fkd-select fkd-layout-select"
              aria-label="Graph layout"
              title="Graph layout algorithm"
              value={activeLayoutKind}
              onChange={(e) => handleLayoutChange(e.target.value as DagLayoutKind)}
            >
              {DAG_LAYOUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={cx("fkd-tool-btn", Object.keys(draggedPositions).length > 0 && "is-active")}
              title="Reset dragged nodes and refit layout (keeps pinned anchors)"
              onClick={handleResetLayout}
            >
              Reset layout
            </button>
            <button
              type="button"
              className="fkd-tool-btn"
              title="Zoom out (-)"
              aria-label="Zoom out"
              onClick={() => zoomAtCenter(1 / camera.zoomStep)}
            >
              &minus;
            </button>
            <span className="fkd-zoom-readout" title="Current zoom level" data-testid="fkd-zoom-readout">
              {zoomPct}
            </span>
            <button
              type="button"
              className="fkd-tool-btn"
              title="Zoom in (+)"
              aria-label="Zoom in"
              onClick={() => zoomAtCenter(camera.zoomStep)}
            >
              +
            </button>
            <button
              type="button"
              className="fkd-tool-btn"
              title="Fit DAG to view (f)"
              onClick={() => {
                hasInitialFitRef.current = true;
                fitToView();
              }}
            >
              Fit
            </button>
            <button
              type="button"
              className="fkd-tool-btn"
              title="Reset 1:1 zoom and recenter (0)"
              onClick={() => {
                hasInitialFitRef.current = true;
                resetView();
              }}
            >
              1:1
            </button>
            <button
              type="button"
              className={cx("fkd-tool-btn", autoFit && "is-active")}
              aria-pressed={autoFit}
              title="Auto-fit DAG on live refresh"
              onClick={() => {
                setAutoFit((prev) => {
                  const next = !prev;
                  if (next) {
                    hasInitialFitRef.current = true;
                    fitToView();
                  }
                  return next;
                });
              }}
            >
              Auto-fit
            </button>
            <button
              type="button"
              className={cx("fkd-tool-btn", isFullscreen && "is-active")}
              aria-pressed={isFullscreen}
              title="Toggle fullscreen DAG (Esc to exit)"
              onClick={() => setIsFullscreen((prev) => !prev)}
            >
              {isFullscreen ? "Exit" : "Expand"}
            </button>
          </div>
        )}
      </header>

      {Object.keys(mergedAnchors).length > 0 && (
        <div
          className="fkd-pinned-bar"
          role="toolbar"
          aria-label="Pinned node bookmarks"
          data-testid="fkd-pinned-bar"
        >
          <span className="fkd-pinned-bar-title">
            Pinned ({Object.keys(mergedAnchors).length})
          </span>
          <div className="fkd-pinned-chips">
            {Object.keys(mergedAnchors).map((pid) => {
              const target = nodes.find((n) => n.id === pid);
              const chipLabel = target?.label ?? pid;
              return (
                <span
                  key={pid}
                  className={cx("fkd-pinned-chip", pid === selectedNodeId && "is-selected")}
                >
                  <button
                    type="button"
                    className="fkd-pinned-chip-go"
                    title={`Home in on ${chipLabel}`}
                    onClick={() => {
                      focusNodeById(pid);
                      onSelectNode?.(pid);
                    }}
                  >
                    &#128204; {chipLabel}
                  </button>
                  <button
                    type="button"
                    className="fkd-pinned-chip-remove"
                    aria-label={`Unpin ${chipLabel}`}
                    title={`Unpin ${chipLabel}`}
                    onClick={() => togglePinNode(pid)}
                  >
                    &times;
                  </button>
                </span>
              );
            })}
          </div>
          <button type="button" className="fkd-tool-btn" onClick={unpinAllNodes}>
            Unpin all
          </button>
        </div>
      )}

      <div
        ref={wrapRef}
        className={cx("fkd-canvas-wrap", isPanning && "is-panning")}
        tabIndex={0}
        role="region"
        aria-label="Interactive Merge DAG canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={handleCanvasClick}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
      >
        <svg
          ref={svgRef}
          className="fkd-svg"
          width="100%"
          height="100%"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <marker
              id={defaultMarkerId}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--fkd-edge-default)" />
            </marker>
            <marker
              id={mergedMarkerId}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--fkd-edge-merged)" />
            </marker>
          </defs>

          <g
            data-testid="fkd-viewport"
            className={cx(hasPathHighlight && "has-path-highlight")}
            transform={transformAttr}
          >
            {layout.zones.map((z) => (
              <g key={z.id} className={cx("fkd-zone-group", `fkd-zone-${z.tone}`)}>
                <rect className="fkd-zone-rect" x={z.x} y={z.y} width={z.width} height={z.height} />
                <text
                  className="fkd-zone-label"
                  x={z.x + 10}
                  y={z.y + 13}
                  fontSize="11"
                  fontWeight="700"
                >
                  {z.label}
                </text>
              </g>
            ))}

            {layout.edges.map((pe, idx) => {
              const e = pe.edge;
              const edgeOnPath = Boolean(depPath?.edgeKeys.has(dagEdgeKey(e)));
              const edgeCls = cx(
                "fkd-edge",
                e.merged && "is-merged",
                e.kind === "target" && !e.merged && "is-pending-target",
                hasPathHighlight && (edgeOnPath ? "is-on-path" : "is-dimmed"),
              );
              return (
                <path
                  key={`${e.from}->${e.to}-${idx}`}
                  className={edgeCls}
                  data-edge-key={dagEdgeKey(e)}
                  d={pe.path}
                  markerEnd={`url(#${e.merged ? mergedMarkerId : defaultMarkerId})`}
                />
              );
            })}

            {nodes.map((n) => {
              const p = layout.positions.get(n.id);
              if (!p) return null;
              const hasPr = hasNodePr(n);
              const prText = prBadgeText(n);
              const readiness = deriveMergeReadiness(n);
              const isPinned = hasOwn(mergedAnchors, n.id);
              const isSelected = n.id === selectedNodeId;
              const isOnPath = Boolean(depPath?.nodeIds.has(n.id));
              const isUpstream = Boolean(depPath?.upstreamIds.has(n.id));
              const isDownstream = Boolean(depPath?.downstreamIds.has(n.id));
              const isFailed = n.status === "failed" || n.verify?.status === "FAIL";
              const nodeCls = cx(
                "fkd-node",
                draggableNodes && !isPinned && "is-draggable",
                isPinned && "is-pinned",
                draggingNodeId === n.id && "is-dragging",
                isSelected && "is-selected",
                hasPathHighlight && (isOnPath ? "is-on-path" : "is-dimmed"),
                isUpstream && "is-upstream",
                isDownstream && "is-downstream",
                hasPr && "has-pr",
                n.pr_draft && "is-draft",
                n.pr_conflict && "is-conflict",
                n.private && "is-private",
                n.merged && "is-merged",
                isFailed && "is-failed",
              );

              const dotColor =
                readiness.tone === "danger"
                  ? "var(--fkd-red)"
                  : readiness.tone === "success"
                    ? "var(--fkd-green)"
                    : readiness.tone === "pr"
                      ? "var(--fkd-purple)"
                      : readiness.tone === "warning"
                        ? "var(--fkd-amber)"
                        : readiness.tone === "neutral"
                          ? "var(--fkd-text-muted)"
                          : "var(--fkd-accent)";

              const maxLabelLen = prText ? 14 : 21;
              const label =
                n.label.length > maxLabelLen ? `${n.label.slice(0, maxLabelLen - 1)}…` : n.label;
              const abText =
                n.kind === "base"
                  ? "BASE"
                  : n.kind === "tag"
                    ? "TAG"
                    : `+${n.ahead ?? 0}/-${n.behind ?? 0}`;
              const verSt = n.verify?.status ?? "IDLE";
              const verColor =
                verSt === "PASS"
                  ? "var(--fkd-green)"
                  : verSt === "FAIL"
                    ? "var(--fkd-red)"
                    : verSt === "RUNNING"
                      ? "var(--fkd-accent)"
                      : "var(--fkd-text-muted)";

              const agBadge = n.agent?.badge ?? n.agent?.label ?? "";
              const agColor = safeCssColor(n.agent?.color, "var(--fkd-border-strong)");

              const pinBtnW = isPinned ? 34 : 22;
              const pinBtnX = p.width - pinBtnW - 6;
              const prPillW = prText ? Math.min(78, Math.max(46, prText.length * 6.4 + 10)) : 0;
              const prPillX = pinBtnX - prPillW - 5;
              const prPillColor = n.pr_conflict
                ? "var(--fkd-red)"
                : n.pr_draft
                  ? "var(--fkd-amber)"
                  : "var(--fkd-purple)";
              const flagLabel = n.pr_conflict ? "CONFLICT" : n.pr_draft ? "DRAFT" : "";
              const flagColor = n.pr_conflict ? "var(--fkd-red)" : "var(--fkd-amber)";
              const flagW = flagLabel ? Math.max(44, flagLabel.length * 6.4 + 10) : 0;
              const flagX = p.width - flagW - 8;

              const readinessColor =
                readiness.tone === "success"
                  ? "var(--fkd-green)"
                  : readiness.tone === "danger"
                    ? "var(--fkd-red)"
                    : readiness.tone === "warning"
                      ? "var(--fkd-amber)"
                      : readiness.tone === "pr"
                        ? "var(--fkd-purple)"
                        : readiness.tone === "accent"
                          ? "var(--fkd-accent)"
                          : "var(--fkd-text-muted)";
              const readinessW = Math.max(44, readiness.shortLabel.length * 6.4 + 12);
              const agX = 16 + readinessW + 6;
              const agW = agBadge ? Math.max(42, agBadge.length * 6.8 + 10) : 0;

              return (
                <g
                  key={n.id}
                  className={nodeCls}
                  data-node-id={n.id}
                  data-readiness={readiness.key}
                  data-pinned={isPinned ? "true" : "false"}
                  transform={`translate(${p.x},${p.y})`}
                  onPointerDown={(ev) => handleNodePointerDown(ev, n.id, p.x, p.y, isPinned)}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    if (Date.now() < suppressClickUntilRef.current) return;
                    onSelectNode?.(n.id);
                  }}
                  onMouseEnter={(ev) => {
                    if (isPanning || draggingNodeId) return;
                    updateTooltipPosition(n, ev.clientX, ev.clientY);
                  }}
                  onMouseMove={(ev) => {
                    if (isPanning || draggingNodeId) return;
                    updateTooltipPosition(n, ev.clientX, ev.clientY);
                  }}
                  onMouseLeave={() => setTooltip(null)}
                >
                  <title>{`${n.label} — ${readiness.label}`}</title>
                  <rect className="fkd-node-box" width={p.width} height={p.height} />
                  {hasPr && (
                    <rect x={1} y={6} width={4} height={p.height - 12} rx={2} fill={prPillColor} />
                  )}
                  <circle cx={16} cy={20} r={4.5} fill={dotColor} />
                  <text
                    x={27}
                    y={24}
                    fill="var(--fkd-text)"
                    fontSize="12.5"
                    fontWeight="600"
                    className="fkd-svg-mono"
                  >
                    {label}
                  </text>
                  {prText && (
                    <>
                      <rect
                        x={prPillX}
                        y={9}
                        width={prPillW}
                        height={18}
                        rx={5}
                        fill={prPillColor}
                        fillOpacity={0.2}
                        stroke={prPillColor}
                        strokeWidth={1}
                      />
                      <text
                        x={prPillX + prPillW / 2}
                        y={21.5}
                        textAnchor="middle"
                        fill={prPillColor}
                        fontSize="10"
                        fontWeight="700"
                        className="fkd-svg-mono"
                      >
                        {prText.length > 10 ? prText.slice(0, 10) : prText}
                      </text>
                    </>
                  )}
                  <g
                    className={cx("fkd-node-pin-btn", isPinned && "is-pinned")}
                    role="button"
                    aria-label={isPinned ? `Unpin ${n.label}` : `Pin ${n.label}`}
                    data-pin-toggle={n.id}
                    onPointerDown={(ev) => ev.stopPropagation()}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      togglePinNode(n.id);
                    }}
                  >
                    <rect
                      x={pinBtnX}
                      y={9}
                      width={pinBtnW}
                      height={18}
                      rx={5}
                      fill={isPinned ? "var(--fkd-amber)" : "var(--fkd-bg)"}
                      fillOpacity={isPinned ? 0.24 : 0.75}
                      stroke={isPinned ? "var(--fkd-amber)" : "var(--fkd-border-strong)"}
                      strokeWidth={1}
                    />
                    <text
                      x={pinBtnX + pinBtnW / 2}
                      y={21}
                      textAnchor="middle"
                      fill={isPinned ? "var(--fkd-amber)" : "var(--fkd-text-muted)"}
                      fontSize="9"
                      fontWeight="700"
                      className="fkd-svg-mono"
                    >
                      {isPinned ? "PIN" : "○"}
                    </text>
                  </g>
                  <text x={16} y={44} fill="var(--fkd-text-muted)" fontSize="11" className="fkd-svg-mono">
                    {`${n.sha || "pending"}  ${abText}${n.dirty_count ? `  *${n.dirty_count}` : ""}`}
                  </text>
                  {flagLabel && (
                    <>
                      <rect
                        x={flagX}
                        y={32}
                        width={flagW}
                        height={15}
                        rx={4}
                        fill={flagColor}
                        fillOpacity={0.18}
                        stroke={flagColor}
                        strokeWidth={1}
                      />
                      <text
                        x={flagX + flagW / 2}
                        y={42.5}
                        textAnchor="middle"
                        fill={flagColor}
                        fontSize="9"
                        fontWeight="700"
                        className="fkd-svg-mono"
                      >
                        {flagLabel}
                      </text>
                    </>
                  )}
                  <g className="fkd-readiness-pill">
                    <rect
                      x={16}
                      y={58}
                      width={readinessW}
                      height={18}
                      rx={5}
                      fill={readinessColor}
                      fillOpacity={0.18}
                      stroke={readinessColor}
                      strokeWidth={1}
                    />
                    <text
                      x={16 + readinessW / 2}
                      y={70.5}
                      textAnchor="middle"
                      fill={readinessColor}
                      fontSize="9.5"
                      fontWeight="700"
                      className="fkd-svg-mono"
                    >
                      {readiness.shortLabel}
                    </text>
                  </g>
                  {agBadge && (
                    <>
                      <rect
                        x={agX}
                        y={58}
                        width={agW}
                        height={18}
                        rx={5}
                        fill={agColor}
                        fillOpacity={0.18}
                        stroke={agColor}
                        strokeWidth={1}
                      />
                      <text
                        x={agX + agW / 2}
                        y={70.5}
                        textAnchor="middle"
                        fill={agColor}
                        fontSize="9.5"
                        fontWeight="700"
                        className="fkd-svg-mono"
                      >
                        {agBadge}
                      </text>
                    </>
                  )}
                  {verSt !== "IDLE" && (
                    <text
                      x={p.width - 10}
                      y={70.5}
                      textAnchor="end"
                      fill={verColor}
                      fontSize="10.5"
                      fontWeight="700"
                      className="fkd-svg-mono"
                    >
                      {verSt}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {nodes.length === 0 && <div className="fkd-empty">{emptyMessage}</div>}
        {showHint && (
          <div className="fkd-hint" aria-hidden="true">
            Drag canvas pan · Drag nodes move · Keys: +/-/0/f/p/arrows/Esc
          </div>
        )}
      </div>

      {tooltip && (
        <div
          className="fkd-tooltip"
          role="tooltip"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="fkd-tooltip-title">{tooltip.node.label}</div>
          <div className="fkd-tooltip-readiness">
            <span className={deriveMergeReadiness(tooltip.node).className}>
              {deriveMergeReadiness(tooltip.node).label}
            </span>
          </div>
          {hasNodePr(tooltip.node) && (
            <div className="fkd-tooltip-pr">
              <PrBadges node={tooltip.node} />
              {tooltip.node.pr_title && (
                <div className="fkd-tooltip-pr-title">{tooltip.node.pr_title}</div>
              )}
            </div>
          )}
          <div className="fkd-muted fkd-tooltip-subject">
            {tooltip.node.subject || tooltip.node.note || "No commit message"}
          </div>
          <div className="fkd-tooltip-meta">
            {tooltip.node.sha || "-"} · {tooltip.node.status || "unknown"}
            {tooltip.node.agent ? ` · ${tooltip.node.agent.label}` : ""}
          </div>
        </div>
      )}
    </section>
  );
}

export interface DagFilterBarProps extends Styled {
  value: DagFilterState;
  onChange: (next: DagFilterState) => void;
  counts?: {
    open?: number;
    prs?: number;
    merged?: number;
    privateCount?: number;
  };
  statuses?: readonly string[];
  agents?: readonly { id: string; label: string; count?: number }[];
  searchPlaceholder?: string;
  privateLabel?: string;
}

const DEFAULT_STATUSES = [
  "active",
  "in_progress",
  "dirty",
  "merged",
  "failed",
  "blocked",
  "pending",
] as const;

/** Filter bar with Open Only / PRs Only / All (+N merged) pills, search, status and agent selects. */
export function DagFilterBar({
  value,
  onChange,
  counts,
  statuses = DEFAULT_STATUSES,
  agents = [],
  searchPlaceholder = "Search branches, PRs, commits, agents, notes...",
  privateLabel = "Private only",
  className,
  style,
}: DagFilterBarProps) {
  const setMode = (viewMode: DagViewMode) => onChange({ ...value, viewMode });
  const openCount = counts?.open;
  const prCount = counts?.prs ?? 0;
  const mergedCount = counts?.merged ?? 0;
  const showPrivateToggle = (counts?.privateCount ?? 0) > 0 || value.privateOnly;

  return (
    <section className={cx("fkd-filter-bar", className)} style={style} aria-label="DAG filters">
      <div className="fkd-view-pills" role="group" aria-label="Branch scope filter">
        <button
          type="button"
          className={cx("fkd-view-pill", value.viewMode === "open" && "is-active")}
          data-view="open"
          aria-pressed={value.viewMode === "open"}
          onClick={() => setMode("open")}
        >
          {openCount !== undefined ? `Open Only (${openCount})` : "Open Only"}
        </button>
        <button
          type="button"
          className={cx("fkd-view-pill", value.viewMode === "prs" && "is-active")}
          data-view="prs"
          aria-pressed={value.viewMode === "prs"}
          onClick={() => setMode("prs")}
        >
          {prCount > 0 ? `PRs Only (${prCount})` : "PRs Only"}
        </button>
        <button
          type="button"
          className={cx("fkd-view-pill", value.viewMode === "all" && "is-active")}
          data-view="all"
          aria-pressed={value.viewMode === "all"}
          onClick={() => setMode("all")}
        >
          {`All (+${mergedCount} merged)`}
        </button>
      </div>

      <input
        type="search"
        className="fkd-input"
        aria-label="Search nodes"
        placeholder={searchPlaceholder}
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value })}
      />

      <select
        className="fkd-select"
        aria-label="Filter by status"
        value={value.status}
        onChange={(e) => onChange({ ...value, status: e.target.value })}
      >
        <option value="">All statuses</option>
        {statuses.map((st) => (
          <option key={st} value={st}>
            {lookupStatusMeta(st).label}
          </option>
        ))}
      </select>

      <select
        className="fkd-select"
        aria-label="Filter by agent"
        value={value.agent}
        onChange={(e) => onChange({ ...value, agent: e.target.value })}
      >
        <option value="">All agents</option>
        {agents.map((a) => (
          <option key={a.id} value={a.id}>
            {a.count !== undefined ? `${a.label} (${a.count})` : a.label}
          </option>
        ))}
      </select>

      {showPrivateToggle && (
        <label className="fkd-checkbox-label">
          <input
            type="checkbox"
            checked={value.privateOnly}
            onChange={(e) => onChange({ ...value, privateOnly: e.target.checked })}
          />
          {privateLabel}
        </label>
      )}
    </section>
  );
}

export interface DagNodeInspectorProps extends Styled {
  node: DagNode | null | undefined;
  /** Optional full node list so dependency path chips display readable labels. */
  nodes?: readonly DagNode[];
  /** Optional edge list so upstream/downstream dependency path links are shown. */
  edges?: readonly DagEdge[];
  /** Called when clicking an upstream or downstream node link in the inspector. */
  onSelectNode?: (id: string) => void;
  /** Whether the inspected node is currently pinned to the board. */
  isPinned?: boolean;
  /** Toggle pin/unpin on the inspected node. */
  onTogglePin?: (id: string) => void;
  /** Center/home the DAG camera onto the inspected node. */
  onFocusNode?: (id: string) => void;
  title?: ReactNode;
  emptyMessage?: string;
}

/** Node detail drawer/panel showing merge readiness, pin/home-in actions, dependency links, SHA, delta, safe PR link, agent, worktree, dirty count, verify badge, and note. */
export function DagNodeInspector({
  node,
  nodes = [],
  edges = [],
  onSelectNode,
  isPinned = false,
  onTogglePin,
  onFocusNode,
  title = "Node Inspector",
  emptyMessage = "Click any node in the DAG to inspect commit, worktree, agent, and verification details.",
  className,
  style,
}: DagNodeInspectorProps) {
  const statusMeta = node ? lookupStatusMeta(node.status) : null;
  const readiness = node ? deriveMergeReadiness(node) : null;
  const verifyMeta = node?.verify ? lookupStatusMeta(node.verify.status) : null;
  const agentColor = node?.agent ? safeCssColor(node.agent.color, "var(--fkd-accent)") : "";

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const depPath = useMemo(
    () => (node && edges.length > 0 ? computeDependencyPath(node.id, edges) : null),
    [node, edges],
  );
  const upstreamList = useMemo(
    () => (depPath ? Array.from(depPath.upstreamIds) : []),
    [depPath],
  );
  const downstreamList = useMemo(
    () => (depPath ? Array.from(depPath.downstreamIds) : []),
    [depPath],
  );

  return (
    <aside className={cx("fkd-panel fkd-inspector", className)} style={style}>
      <header className="fkd-panel-header">
        <h2>{title}</h2>
        {node && (
          <span className="fkd-muted fkd-meta">
            {node.kind || "branch"}
            {node.private ? " · private" : ""}
          </span>
        )}
      </header>
      <div className="fkd-panel-body">
        {!node ? (
          <div className="fkd-inspector-empty">{emptyMessage}</div>
        ) : (
          <>
            <div className="fkd-inspector-head">
              <strong className="fkd-inspector-label">{node.label}</strong>
              {statusMeta && <span className={statusMeta.className}>{node.status || "unknown"}</span>}
            </div>
            {readiness && (
              <div className="fkd-inspector-readiness" data-testid="fkd-inspector-readiness">
                <span className="fkd-muted fkd-meta">Merge status:</span>
                <span className={readiness.className}>{readiness.label}</span>
              </div>
            )}
            {(onTogglePin || onFocusNode) && (
              <div className="fkd-inspector-actions">
                {onTogglePin && (
                  <button
                    type="button"
                    className={cx("fkd-tool-btn", isPinned && "is-active")}
                    aria-pressed={isPinned}
                    onClick={() => onTogglePin(node.id)}
                  >
                    {isPinned ? "Unpin node" : "Pin node"}
                  </button>
                )}
                {onFocusNode && (
                  <button
                    type="button"
                    className="fkd-tool-btn"
                    onClick={() => onFocusNode(node.id)}
                  >
                    Home in
                  </button>
                )}
              </div>
            )}
            <dl className="fkd-kv-list">
              <dt>Ref</dt>
              <dd>{node.ref || "—"}</dd>
              {hasNodePr(node) && (
                <>
                  <dt>PR</dt>
                  <dd>
                    <PrBadges node={node} />
                  </dd>
                </>
              )}
              {node.pr_title && (
                <>
                  <dt>PR Title</dt>
                  <dd className="fkd-sans">{node.pr_title}</dd>
                </>
              )}
              {node.pr_base && (
                <>
                  <dt>PR Base</dt>
                  <dd>{node.pr_base}</dd>
                </>
              )}
              <dt>SHA</dt>
              <dd>{node.full_sha || node.sha || "-"}</dd>
              <dt>Subject</dt>
              <dd className="fkd-sans">{node.subject || "-"}</dd>
              <dt>Author</dt>
              <dd className="fkd-sans">{node.author || "-"}</dd>
              <dt>Delta</dt>
              <dd>
                +{node.ahead ?? 0} / -{node.behind ?? 0}
                {node.merge_base ? ` (base ${node.merge_base})` : ""}
              </dd>
              <dt>Worktree</dt>
              <dd>{node.worktree || "—"}</dd>
              <dt>Dirty</dt>
              <dd>{node.dirty_count ?? 0} files</dd>
              <dt>Agent</dt>
              <dd>
                {node.agent ? (
                  <span
                    className="fkd-badge"
                    style={{ color: agentColor, borderColor: agentColor }}
                  >
                    {node.agent.label}
                    {node.agent.source ? ` (${node.agent.source})` : ""}
                  </span>
                ) : (
                  "—"
                )}
              </dd>
              <dt>Verify</dt>
              <dd>
                {node.verify && verifyMeta ? (
                  <span className={verifyMeta.className}>
                    {node.verify.summary || node.verify.status}
                  </span>
                ) : (
                  <span className="fkd-badge fkd-st-idle">IDLE</span>
                )}
              </dd>
              {node.note && (
                <>
                  <dt>Note</dt>
                  <dd className="fkd-sans">{node.note}</dd>
                </>
              )}
            </dl>

            {(upstreamList.length > 0 || downstreamList.length > 0) && (
              <div className="fkd-dep-section" data-testid="fkd-inspector-deps">
                <div className="fkd-dep-summary">
                  Dependency path: {upstreamList.length} upstream · {downstreamList.length} downstream
                </div>
                {upstreamList.length > 0 && (
                  <div className="fkd-dep-group">
                    <span className="fkd-muted fkd-meta">Upstream</span>
                    <div className="fkd-dep-links">
                      {upstreamList.map((id) => {
                        const target = nodeById.get(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            className="fkd-dep-chip"
                            onClick={() => onSelectNode?.(id)}
                          >
                            &larr; {target?.label ?? id}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {downstreamList.length > 0 && (
                  <div className="fkd-dep-group">
                    <span className="fkd-muted fkd-meta">Downstream</span>
                    <div className="fkd-dep-links">
                      {downstreamList.map((id) => {
                        const target = nodeById.get(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            className="fkd-dep-chip"
                            onClick={() => onSelectNode?.(id)}
                          >
                            {target?.label ?? id} &rarr;
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {node.verify?.stages && node.verify.stages.length > 0 && (
              <div className="fkd-stage-list">
                {node.verify.stages.map((stage) => {
                  const stageMeta = lookupStatusMeta(stage.status);
                  return (
                    <div key={stage.name} className="fkd-stage-row">
                      <span>{stage.name}</span>
                      <span className={stageMeta.className}>
                        {stage.status}
                        {stage.secs != null ? ` ${stage.secs}s` : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

export interface WaveProgressGridProps extends Styled {
  waves: readonly DagWave[];
  title?: ReactNode;
}

/** Overall completion bar + wave status cards. */
export function WaveProgressGrid({
  waves,
  title = "Waves Progress",
  className,
  style,
}: WaveProgressGridProps) {
  const summary = useMemo(() => summarizeWaves(waves), [waves]);

  if (waves.length === 0) return null;

  return (
    <section className={cx("fkd-panel", className)} style={style}>
      <header className="fkd-panel-header">
        <h2>{title}</h2>
        <span className="fkd-pill" data-testid="fkd-waves-pct">
          {summary.percent}%
        </span>
      </header>
      <div className="fkd-panel-body">
        <div
          className="fkd-progress-track"
          role="progressbar"
          aria-label="Wave completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.percent}
        >
          <div className="fkd-progress-fill" style={{ width: `${summary.percent}%` }} />
        </div>
        <div className="fkd-waves-grid">
          {waves.map((wave, idx) => {
            const waveMeta = lookupStatusMeta(wave.status);
            const items = wave.items ?? [];
            const waveTotal = wave.total ?? items.length;
            const waveDone = wave.done ?? 0;
            return (
              <div key={wave.id ?? `${wave.title}-${idx}`} className="fkd-wave-card">
                <div className="fkd-wave-head">
                  <strong>{wave.title}</strong>
                  <span className={waveMeta.className}>
                    {wave.status} ({waveDone}/{waveTotal})
                  </span>
                </div>
                {items.length > 0 && (
                  <ul className="fkd-wave-items">
                    {items.map((item, itemIdx) => {
                      const itemMeta = lookupStatusMeta(item.status);
                      return (
                        <li key={`${item.name}-${itemIdx}`}>
                          <span>
                            {item.name}
                            {item.detail && <span className="fkd-muted"> — {item.detail}</span>}
                          </span>
                          <span className={itemMeta.className}>{item.status}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export interface MergeDagBoardData {
  nodes: readonly DagNode[];
  edges: readonly DagEdge[];
  waves?: readonly DagWave[];
  title?: string;
}

export interface MergeDagBoardProps extends Styled {
  nodes?: readonly DagNode[];
  edges?: readonly DagEdge[];
  waves?: readonly DagWave[];
  fetcher?: (force: boolean) => Promise<MergeDagBoardData>;
  pollIntervalMs?: number;
  autoPoll?: boolean;
  title?: ReactNode;
  initialFilter?: Partial<DagFilterState>;
  layoutKind?: DagLayoutKind;
  defaultLayoutKind?: DagLayoutKind;
  onLayoutKindChange?: (kind: DagLayoutKind) => void;
  draggableNodes?: boolean;
  layoutOptions?: DagLayoutOptions;
  cameraOptions?: DagCameraOptions;
  theme?: FramekitTheme;
  onSelectNode?: (node: DagNode | null) => void;
}

const INTERVAL_OPTIONS = [1000, 2500, 5000, 10000] as const;

/**
 * Composed drop-in merge-DAG board combining optional live polling controls,
 * filter bar, interactive DAG canvas, node inspector, and wave progress grid.
 */
export function MergeDagBoard({
  nodes: propNodes = [],
  edges: propEdges = [],
  waves: propWaves = [],
  fetcher,
  pollIntervalMs = 2500,
  autoPoll = true,
  title = "Interactive Merge DAG",
  initialFilter,
  layoutKind,
  defaultLayoutKind,
  onLayoutKindChange,
  draggableNodes,
  layoutOptions,
  cameraOptions,
  theme,
  onSelectNode,
  className,
  style,
}: MergeDagBoardProps) {
  const [filter, setFilter] = useState<DagFilterState>(() => defaultDagFilter(initialFilter));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pinnedAnchors, setPinnedAnchors] = useState<Record<string, DagPoint>>({});
  const [focusRequest, setFocusRequest] = useState<{ nodeId: string; seq: number } | null>(null);
  const [pollSnap, setPollSnap] = useState<LivePollerSnapshot<MergeDagBoardData> | null>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const pollerRef = useRef<ReturnType<typeof createLivePoller<MergeDagBoardData>> | null>(null);

  useEffect(() => {
    if (!fetcher) {
      pollerRef.current?.stop();
      pollerRef.current = null;
      setPollSnap(null);
      return;
    }
    const poller = createLivePoller<MergeDagBoardData>(
      (force) => fetcherRef.current!(force),
      { intervalMs: pollIntervalMs },
    );
    pollerRef.current = poller;
    setPollSnap(poller.getSnapshot());
    const unsub = poller.subscribe(setPollSnap);
    if (autoPoll) poller.start();
    return () => {
      unsub();
      poller.stop();
      pollerRef.current = null;
    };
  }, [Boolean(fetcher), autoPoll, pollIntervalMs]);

  const allNodes = pollSnap?.data?.nodes ?? propNodes;
  const allEdges = pollSnap?.data?.edges ?? propEdges;
  const allWaves = pollSnap?.data?.waves ?? propWaves;
  const resolvedTitle = pollSnap?.data?.title ?? title;

  const filtered = useMemo(() => filterDagNodes(allNodes, filter), [allNodes, filter]);

  // In PRs Only mode, include base node as DAG anchor when PR nodes are present.
  const canvasNodes = useMemo(() => {
    if (filter.viewMode === "prs" && filtered.nodes.length > 0) {
      const baseNode = allNodes.find((n) => n.kind === "base");
      if (baseNode && !filtered.nodes.some((n) => n.id === baseNode.id)) {
        return [baseNode, ...filtered.nodes];
      }
    }
    return filtered.nodes;
  }, [allNodes, filtered.nodes, filter.viewMode]);

  const agents = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const n of allNodes) {
      if (!n.agent?.id) continue;
      const key = n.agent.id;
      const existing = map.get(key);
      if (existing) existing.count++;
      else map.set(key, { id: key, label: n.agent.label || key, count: 1 });
    }
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [allNodes]);

  const selectedNode = useMemo(
    () => (selectedId ? allNodes.find((n) => n.id === selectedId) ?? null : null),
    [allNodes, selectedId],
  );

  const handleSelectNode = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      const found = id ? allNodes.find((n) => n.id === id) ?? null : null;
      onSelectNode?.(found);
    },
    [allNodes, onSelectNode],
  );

  const handleBoardTogglePin = useCallback(
    (id: string) => {
      setPinnedAnchors((prev) => {
        const copy = { ...prev };
        if (hasOwn(copy, id)) {
          delete copy[id];
          return copy;
        }
        const computed = layoutMergeDag(canvasNodes, allEdges, {
          ...layoutOptions,
          layout: layoutKind ?? defaultLayoutKind ?? layoutOptions?.layout,
          pinnedAnchors: prev,
        });
        const pos = computed.positions.get(id);
        if (pos) copy[id] = { x: pos.x, y: pos.y };
        return copy;
      });
    },
    [canvasNodes, allEdges, layoutOptions, layoutKind, defaultLayoutKind],
  );

  const handleFocusNode = useCallback((id: string) => {
    setFocusRequest((prev) => ({ nodeId: id, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const mergedStyle = useMemo<CSSProperties | undefined>(() => {
    if (!theme) return style;
    return { ...(dagCssVars(theme) as CSSProperties), ...style };
  }, [theme, style]);

  const liveStatusLabel =
    pollSnap?.status === "error"
      ? "OFFLINE"
      : pollSnap?.paused
        ? "PAUSED"
        : pollSnap?.status === "live"
          ? "LIVE"
          : "IDLE";

  return (
    <div className={cx("fkd-board", className)} style={mergedStyle}>
      {fetcher && pollSnap && (
        <div className="fkd-live-bar" role="region" aria-label="Live refresh controls">
          <span
            className={cx(
              "fkd-pill",
              pollSnap.status === "live" && "is-live",
              pollSnap.paused && "is-paused",
              pollSnap.status === "error" && "is-error",
            )}
          >
            <span className="fkd-dot" aria-hidden="true" />
            {liveStatusLabel}
          </span>
          {pollSnap.lastUpdatedAt && (
            <span className="fkd-pill">
              {new Date(pollSnap.lastUpdatedAt).toLocaleTimeString()}
            </span>
          )}
          <div className="fkd-live-actions">
            <select
              className="fkd-select"
              aria-label="Auto-refresh interval"
              value={String(pollSnap.intervalMs)}
              onChange={(e) => pollerRef.current?.setIntervalMs(Number(e.target.value))}
            >
              {INTERVAL_OPTIONS.map((ms) => (
                <option key={ms} value={String(ms)}>
                  {ms / 1000}s
                </option>
              ))}
              {!INTERVAL_OPTIONS.includes(pollSnap.intervalMs as (typeof INTERVAL_OPTIONS)[number]) && (
                <option value={String(pollSnap.intervalMs)}>{pollSnap.intervalMs / 1000}s</option>
              )}
            </select>
            <button
              type="button"
              className="fkd-btn"
              onClick={() => {
                if (pollSnap.paused) pollerRef.current?.resume();
                else pollerRef.current?.pause();
              }}
            >
              {pollSnap.paused ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              className="fkd-btn fkd-btn-primary"
              onClick={() => void pollerRef.current?.refreshNow(true)}
            >
              Refresh
            </button>
          </div>
        </div>
      )}

      <DagFilterBar
        value={filter}
        onChange={setFilter}
        counts={{
          open: filtered.openCount,
          prs: filtered.prCount,
          merged: filtered.mergedCount,
          privateCount: filtered.privateCount,
        }}
        agents={agents}
      />

      <div className="fkd-layout">
        <DagCanvas
          nodes={canvasNodes}
          edges={allEdges}
          selectedNodeId={selectedId}
          onSelectNode={handleSelectNode}
          layoutKind={layoutKind}
          defaultLayoutKind={defaultLayoutKind}
          onLayoutKindChange={onLayoutKindChange}
          draggableNodes={draggableNodes}
          pinnedAnchors={pinnedAnchors}
          onPinnedAnchorsChange={setPinnedAnchors}
          focusNodeRequest={focusRequest}
          layoutOptions={layoutOptions}
          cameraOptions={cameraOptions}
          title={resolvedTitle}
          emptyMessage={
            filter.viewMode === "prs"
              ? "No open pull requests match current filters."
              : "No streams match current filters."
          }
        />
        <DagNodeInspector
          node={selectedNode}
          nodes={allNodes}
          edges={allEdges}
          onSelectNode={handleSelectNode}
          isPinned={Boolean(selectedNode && hasOwn(pinnedAnchors, selectedNode.id))}
          onTogglePin={handleBoardTogglePin}
          onFocusNode={handleFocusNode}
        />
      </div>

      <WaveProgressGrid waves={allWaves} />
    </div>
  );
}
