# Interactive Merge-DAG Feature Pack

Optional loadable feature pack for visualizing live Git/PR merge DAGs, dependency paths, merge-readiness status, and wave progress.

## Exports

| Subpath | Runtime | Purpose |
| --- | --- | --- |
| `@bsommers/framekit/dag-core` | Framework-free (zero React) | Types, open-branch-first filtering, deterministic layered DAG layout, dependency-path traversal, merge-readiness derivation, headless pan/zoom camera, live poller, wave summary, `dagCssVars()` |
| `@bsommers/framekit/dag` | React (`"use client"`) | `<DagCanvas>`, `<DagFilterBar>`, `<DagNodeInspector>`, `<WaveProgressGrid>`, `<MergeDagBoard>` (also re-exports `dag-core`) |
| `@bsommers/framekit/dag.css` | CSS | Theme-compatible `--fkd-*` styles (light & dark, `ThemeRoot` / `dagCssVars`, reduced-motion aware) |

## Quick start (React)

```tsx
import "@bsommers/framekit/dag.css";
import { themes } from "@bsommers/framekit";
import { MergeDagBoard } from "@bsommers/framekit/dag";

export function MergeDashboard() {
  return (
    <MergeDagBoard
      theme={themes.harbor}
      fetcher={async (force) => {
        const res = await fetch(force ? "/api/refresh" : "/api/state", {
          method: force ? "POST" : "GET",
        });
        return res.json();
      }}
      pollIntervalMs={2500}
    />
  );
}
```

## Framework-free usage (`dag-core`)

Use `@bsommers/framekit/dag-core` in vanilla JS, Vue, Solid, or Svelte:

```ts
import {
  computeDependencyPath,
  createDagCamera,
  deriveMergeReadiness,
  filterDagNodes,
  layoutMergeDag,
} from "@bsommers/framekit/dag-core";

const { nodes } = filterDagNodes(allNodes, { viewMode: "open" });
const layout = layoutMergeDag(nodes, allEdges);
const path = computeDependencyPath(selectedId, allEdges);
const readiness = deriveMergeReadiness(nodes[0]!);
const camera = createDagCamera({ minScale: 0.15, maxScale: 4 });
camera.fitToBounds(layout.bounds, 960, 540);
```

## Interaction & UX highlights

- **Open-branch-first filtering**: `"open"` hides merged branches by default while keeping base, tag, integration, and open PR nodes; switch to `"prs"` or `"all"` in one click.
- **Multiple graph layouts & draggable nodes**: switch between `Layered LR`, `Layered TB`, `Force` (deterministic seeded), `Radial`, and `Swimlanes` via the toolbar selector, drag any node smoothly to reposition it with live edge rerouting, and click `Reset layout` to restore automatic placement.
- **Pin & home-in bookmarks**: pin any node (`PIN` badge on card, inspector `Pin node` button, or `p` shortcut when selected) to lock its position across layout switches, force iterations, and live refreshes; click any chip in the Pinned Bookmarks bar (or `Home in` in the inspector) to center the camera directly on that node and highlight its dependency path.
- **Dependency path highlighting**: clicking any node highlights all upstream ancestors and downstream descendants (nodes and curved Bézier edges) while dimming unrelated branches; click empty canvas or press `Esc` to clear.
- **Merge-readiness badges**: every node card and the inspector surface explicit merge status (`Baseline`, `Merged`, `Ready to merge`, `Still to merge`, `Verifying`, `Dirty / WIP`, `Needs rebase / Conflict`, `Blocked / Failed`).
- **Camera persistence**: pan, wheel zoom, 2-pointer touch pinch, double-click fit, and keyboard shortcuts (`+`/`-`/`0`/`f`/arrows/`Esc`) preserve transform across live polling refreshes unless `Auto-fit` is enabled.
- **Safety**: status/agent/zone lookups use `Object.hasOwn`; PR links accept only `http:` / `https:` URLs; interpolated CSS colors are validated before rendering.

Back to the [documentation hub](README.md).
