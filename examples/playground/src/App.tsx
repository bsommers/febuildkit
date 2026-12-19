import { useEffect, useMemo, useState } from "react";
import {
  Card,
  Chip,
  Divider,
  Frame,
  ThemeRoot,
  WidgetKitchenSink,
  elevationNames,
  getTheme,
  shapeNames,
  themes,
  variantNames,
  type ElevationName,
  type ShapeName,
  type ThemeName,
  type VariantName,
  PuzzlePiece,
  type PuzzleEdges,
} from "framekit/react";
import { PuzzleBoard } from "../../puzzle/puzzle-board";
import {
  SITE_SKINS,
  StyleSelector,
  isLightSkin,
  persistSkin,
  readStoredSkin,
} from "./StyleSelector";

const TONES = ["neutral", "primary", "success", "warning", "danger", "info", "alt"] as const;

export function App() {
  const [tone, setTone] = useState<(typeof TONES)[number]>("primary");
  const [elevation, setElevation] = useState<ElevationName>("md");
  const [variant, setVariant] = useState<VariantName>("elevated");
  const [skin, setSkin] = useState<ThemeName>(() =>
    typeof document !== "undefined" ? readStoredSkin() : "grid",
  );

  const theme = getTheme(skin);

  useEffect(() => {
    document.documentElement.setAttribute("data-skin", skin);
    document.documentElement.style.colorScheme = isLightSkin(skin)
      ? "light"
      : "dark";
    persistSkin(skin);
  }, [skin]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "framekit-site-skin" && e.newValue && e.newValue in themes) {
        setSkin(e.newValue as ThemeName);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const demoShapes = useMemo(
    () => shapeNames.filter((s) => !["ticket"].includes(s) || true),
    [],
  );

  return (
    <ThemeRoot theme={theme} style={{ minHeight: "100vh", background: "transparent" }}>
      <div className="pg">
        <header className="pg-hero">
          <div className="pg-chrome-bar">
            <StyleSelector
              label="THEME"
              value={skin}
              options={SITE_SKINS}
              swatch
              onChange={setSkin}
              aria-label="Theme / site style"
            />
          </div>
          <h1 className="pg-brand">framekit</h1>
          <p className="pg-lede">
            Live gallery wired to local source. Theme tabs match Pages skins and{" "}
            <code>themes.{skin}</code> — HUD-style picker, shared with the Pages site.
          </p>

          <div className="pg-controls">
            <StyleSelector
              label="TONE"
              value={tone}
              options={TONES}
              onChange={setTone}
            />
            <StyleSelector
              label="VARIANT"
              value={variant}
              options={variantNames}
              onChange={setVariant}
            />
            <StyleSelector
              label="ELEVATION"
              value={elevation}
              options={elevationNames}
              onChange={setElevation}
            />
          </div>
        </header>

        <section className="pg-section">
          <h2>Interactive preview</h2>
          <p>
            Active theme <code>{theme.name}</code> — hover the CTA; motion respects
            prefers-reduced-motion.
          </p>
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
              Nine sample themes: gis + HUD + five examples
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
                {shape === "puzzle" ? (
                  <PuzzlePiece
                    className="pg-sample"
                    tone={tone}
                    variant={variant === "subtle" ? "subtle" : "solid"}
                    edges={["tab", "blank", "tab", "blank"] as PuzzleEdges}
                    style={{ maxWidth: 160, margin: "0 auto" }}
                  >
                    <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                      {shape}
                    </span>
                  </PuzzlePiece>
                ) : (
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
                )}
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
          <p>Real jigsaw outlines: each edge is flat, a tab or a blank (bezier knob).</p>
          <div className="pg-row">
            {(
              [
                ["tab", "blank", "flat", "flat"],
                ["blank", "tab", "flat", "tab"],
                ["flat", "flat", "tab", "blank"],
              ] as PuzzleEdges[]
            ).map((edges, i) => (
              <PuzzlePiece key={i} edges={edges} tone={tone} size={120}>
                {["Tab", "Blank", "Mix"][i]}
              </PuzzlePiece>
            ))}
          </div>
        </section>

        <section className="pg-section">
          <h2>Puzzle board</h2>
          <p>Neighbouring tabs nest into blanks; the tone follows the selected tone.</p>
          <PuzzleBoard tone={tone} />
        </section>

        <section className="pg-section">
          <h2>Domain widgets</h2>
          <p>Multi-domain MVP pack on top of framekit surfaces.</p>
          <WidgetKitchenSink />
        </section>

        <footer className="pg-footer">
          Import <code>{`themes.${skin}`}</code> or <code>{`getTheme("${skin}")`}</code>.
          Skin syncs via <code>framekit-site-skin</code>.
        </footer>
      </div>
    </ThemeRoot>
  );
}
