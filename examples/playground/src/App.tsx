import { useMemo, useState } from "react";
import {
  Card,
  Chip,
  Divider,
  Frame,
  ThemeRoot,
  WidgetKitchenSink,
  elevationNames,
  gisTheme,
  shapeNames,
  variantNames,
  type ElevationName,
  type ShapeName,
  type VariantName,
  type PuzzleEdges,
} from "framekit/react";

const TONES = ["neutral", "primary", "success", "warning", "danger", "info", "alt"] as const;

export function App() {
  const [tone, setTone] = useState<(typeof TONES)[number]>("primary");
  const [elevation, setElevation] = useState<ElevationName>("md");
  const [variant, setVariant] = useState<VariantName>("elevated");

  const demoShapes = useMemo(
    () => shapeNames.filter((s) => !["ticket"].includes(s) || true),
    [],
  );

  return (
    <ThemeRoot theme={gisTheme}>
      <div className="pg">
        <header className="pg-hero">
          <h1 className="pg-brand">framekit</h1>
          <p className="pg-lede">
            Live gallery of shapes, variants, elevations, chips, and dividers —
            wired to the local package source.
          </p>

          <div className="pg-controls">
            <label className="pg-field">
              Tone
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as (typeof TONES)[number])}
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="pg-field">
              Variant
              <select
                value={variant}
                onChange={(e) => setVariant(e.target.value as VariantName)}
              >
                {variantNames.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="pg-field">
              Elevation
              <select
                value={elevation}
                onChange={(e) => setElevation(e.target.value as ElevationName)}
              >
                {elevationNames.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>

        <section className="pg-section">
          <h2>Interactive preview</h2>
          <p>Hover the primary CTA — motion respects prefers-reduced-motion.</p>
          <div className="pg-row">
            <Frame
              as="button"
              type="button"
              interactive
              shape="pill"
              variant="solid"
              tone={tone}
              elevation={elevation}
              padding="12px 20px"
            >
              Get started
            </Frame>
            <Chip tone={tone} variant="subtle">
              chip
            </Chip>
            <Chip tone={tone} variant="outline">
              outline
            </Chip>
            <Chip tone="danger" variant="solid">
              danger
            </Chip>
          </div>
          <div style={{ marginTop: "1.25rem", maxWidth: 420 }}>
            <Divider variant="fade" label="What you get" tone={tone} />
          </div>
          <div className="pg-grid pg-grid-wide" style={{ marginTop: "1.25rem" }}>
            <Card tone={tone} interactive padding="lg">
              Shape + surface tokens from one core map
            </Card>
            <Card tone="neutral" variant="outline" elevation="sm">
              Safe CSS values; no prototype pollution
            </Card>
            <Card tone="success" variant="subtle" elevation="none">
              WCAG-checked brand themes (gis sample)
            </Card>
          </div>
        </section>

        <section className="pg-section">
          <h2>Shapes</h2>
          <p>
            All {demoShapes.length} shapes with variant <code>{variant}</code>,
            tone <code>{tone}</code>, elevation <code>{elevation}</code>.
          </p>
          <div className="pg-grid">
            {demoShapes.map((shape: ShapeName) => (
              <div className="pg-cell" key={shape}>
                <span className="pg-label">{shape}</span>
                <Frame
                  className="pg-sample"
                  shape={shape}
                  variant={variant}
                  tone={tone}
                  elevation={elevation}
                  padding="md"
                  cut={14}
                >
                  {shape}
                </Frame>
              </div>
            ))}
          </div>
        </section>

        <section className="pg-section">
          <h2>Variants</h2>
          <p>Rounded frames across every surface treatment.</p>
          <div className="pg-grid">
            {variantNames.map((v) => (
              <div className="pg-cell" key={v}>
                <span className="pg-label">{v}</span>
                <Frame
                  className="pg-sample"
                  shape="rounded"
                  variant={v}
                  tone={tone}
                  elevation="none"
                  padding="md"
                >
                  {v}
                </Frame>
              </div>
            ))}
          </div>
        </section>

        <section className="pg-section">
          <h2>Elevations</h2>
          <p>Shadow stack on elevated cards (variant shadow + elevation shadow).</p>
          <div className="pg-grid">
            {elevationNames.map((e) => (
              <div className="pg-cell" key={e}>
                <span className="pg-label">{e}</span>
                <Frame
                  className="pg-sample"
                  shape="rounded"
                  variant="elevated"
                  tone="neutral"
                  elevation={e}
                  padding="md"
                >
                  {e}
                </Frame>
              </div>
            ))}
          </div>
        </section>

        <section className="pg-section">
          <h2>Puzzle pieces</h2>
          <p>Mask-kind interlocking edges (tab / blank / flat).</p>
          <div className="pg-row">
            {(
              [
                ["tab", "blank", "flat", "flat"],
                ["blank", "tab", "flat", "tab"],
                ["flat", "flat", "tab", "blank"],
              ] as PuzzleEdges[]
            ).map((edges, i) => (
              <Frame
                key={i}
                className="pg-sample"
                shape="puzzle"
                edges={edges}
                variant="solid"
                tone={tone}
                cut={16}
                padding="lg"
                style={{ width: 120, height: 96 }}
              >
                puzzle
              </Frame>
            ))}
          </div>
        </section>

        <section className="pg-section">
          <h2>Domain widgets</h2>
          <p>Multi-domain MVP pack on top of framekit surfaces.</p>
          <WidgetKitchenSink />
        </section>

        <footer className="pg-footer">
          Local source alias → <code>src/</code>. Static build →{" "}
          <code>docs/gallery/</code>.
        </footer>
      </div>
    </ThemeRoot>
  );
}
