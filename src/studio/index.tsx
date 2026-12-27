/** Optional music studio widgets. Needs React; styles are in `@bsommers/framekit/studio.css`. */
import {
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { activeLine, formatClock, type LyricLine } from "./engine.js";
import type { AudioPlayer, AudioTap } from "./player.js";
import type { VisualizerDef } from "./visualizers.js";

export * from "./engine.js";
export { useAudioPlayer, type AudioPlayer, type AudioTap, type QueueItem } from "./player.js";
export type { VisualFrame, VisualizerDef } from "./visualizers.js";

type Styled = { className?: string; style?: CSSProperties };
const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

/** Panel with HUD corner brackets. */
export function StudioPanel({
  title,
  actions,
  children,
  className,
  style,
}: { title?: ReactNode; actions?: ReactNode; children?: ReactNode } & Styled) {
  return (
    <section className={cx("fks-panel", className)} style={style}>
      {(title || actions) && (
        <header className="fks-panel-head">
          <h2>{title}</h2>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function AlbumArt({
  src,
  alt,
  playing = false,
  onClick,
  className,
  style,
}: { src: string; alt: string; playing?: boolean; onClick?: () => void } & Styled) {
  const image = <img src={src} alt={alt} loading="lazy" draggable={false} />;
  const name = cx("fks-art", playing && "is-playing", className);
  return onClick ? (
    <button type="button" className={name} style={style} onClick={onClick}>
      {image}
    </button>
  ) : (
    <div className={name} style={style}>
      {image}
    </div>
  );
}

const ICONS = {
  play: "M7 4l13 8-13 8z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  next: "M5 4l10 8-10 8zM16 4h3v16h-3z",
  previous: "M19 4L9 12l10 8zM5 4h3v16H5z",
} as const;

function Control({
  icon,
  label,
  onClick,
  disabled,
  big,
}: {
  icon: keyof typeof ICONS;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  big?: boolean;
}) {
  return (
    <button
      type="button"
      className={cx("fks-control", big && "is-big")}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={ICONS[icon]} fill="currentColor" />
      </svg>
    </button>
  );
}

export function Transport({ player }: { player: AudioPlayer }) {
  const idle = !player.current;
  return (
    <div className="fks-transport" role="group" aria-label="Playback">
      <Control icon="previous" label="Previous track" onClick={player.previous} disabled={idle} />
      <Control
        big
        icon={player.playing ? "pause" : "play"}
        label={player.playing ? "Pause" : "Play"}
        onClick={player.toggle}
        disabled={idle}
      />
      <Control
        icon="next"
        label="Next track"
        onClick={player.next}
        disabled={idle || player.index >= player.queue.length - 1}
      />
    </div>
  );
}

/** Seek bar drawn from peaks (0..1). Works as a plain bar when peaks are missing. */
export function WaveformSeek({
  peaks = [],
  time,
  duration,
  marks = [],
  onSeek,
}: {
  peaks?: readonly number[];
  time: number;
  duration: number;
  marks?: readonly { at: number; label: string }[];
  onSeek: (seconds: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const share = duration > 0 ? Math.min(1, time / duration) : 0;
  const seekTo = (e: PointerEvent) => {
    const box = ref.current?.getBoundingClientRect();
    if (box && box.width > 0) onSeek(((e.clientX - box.left) / box.width) * duration);
  };
  const keys = (e: KeyboardEvent) => {
    const jump: Record<string, number> = {
      ArrowLeft: time - 5,
      ArrowRight: time + 5,
      Home: 0,
      End: duration,
    };
    const to = jump[e.key];
    if (to === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    onSeek(Math.max(0, Math.min(duration, to)));
  };
  const bars = peaks.length ? peaks : [0.08];
  const path = bars
    .map((p, i) => {
      const h = Math.max(0.03, p) * 48;
      return `M${i + 0.5} ${50 - h}V${50 + h}`;
    })
    .join("");
  const wave = (name: string) => (
    <svg className={name} viewBox={`0 0 ${bars.length} 100`} preserveAspectRatio="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth={peaks.length ? 0.62 : 1} fill="none" />
    </svg>
  );
  return (
    <div
      ref={ref}
      className="fks-wave"
      role="slider"
      tabIndex={0}
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(time)}
      aria-valuetext={`${formatClock(time)} of ${formatClock(duration)}`}
      onKeyDown={keys}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        seekTo(e);
      }}
      onPointerMove={(e) => e.buttons === 1 && seekTo(e)}
    >
      {wave("fks-wave-base")}
      <div className="fks-wave-done" style={{ clipPath: `inset(0 ${(1 - share) * 100}% 0 0)` }}>
        {wave("fks-wave-fill")}
      </div>
      {marks.map((m) => (
        <i key={m.at} className="fks-wave-mark" title={m.label} style={{ left: `${(m.at / duration) * 100}%` }} />
      ))}
      <b className="fks-wave-head" style={{ left: `${share * 100}%` }} />
    </div>
  );
}

export function VolumeFader({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <label className="fks-fader">
      <span>Vol</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        aria-label="Volume"
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

/** Keeps running briefly after a pause so meters and bars fall instead of freezing. */
function useFrames(active: boolean, draw: () => void) {
  const latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    let left = active ? Infinity : 90;
    let id = 0;
    const tick = () => {
      latest.current();
      if (--left > 0) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active]);
}

/** Stereo level meter, -48 dB to 0 dB. */
export function LevelMeter({ tap, active }: { tap?: AudioTap; active: boolean }) {
  const bars = [useRef<HTMLElement>(null), useRef<HTMLElement>(null)];
  useFrames(active, () => {
    [tap?.left, tap?.right].forEach((node, i) => {
      const bar = bars[i]!.current;
      if (!bar) return;
      let rms = 0;
      if (node && active) {
        const samples = new Float32Array(node.fftSize);
        node.getFloatTimeDomainData(samples);
        rms = Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length);
      }
      const db = rms > 0 ? 20 * Math.log10(rms) : -48;
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, 1 + db / 48))})`;
    });
  });
  return (
    <div className="fks-meter" aria-hidden="true">
      {["L", "R"].map((side, i) => (
        <span key={side}>
          {side}
          <em>
            <i ref={bars[i]} />
          </em>
        </span>
      ))}
    </div>
  );
}

/** Canvas host for a visualizer from `@bsommers/framekit/studio-visualizers`. */
export function Visualizer({
  tap,
  active,
  visual,
  themeKey,
  className,
  style,
}: {
  tap?: AudioTap;
  active: boolean;
  visual?: VisualizerDef;
  /** Change this when the theme changes so colours are read again. */
  themeKey?: string;
} & Styled) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const memory = useRef<Record<string, unknown>>({});
  const colors = useRef<{ accent: string; accent2: string; ink: string; canvas: string } | undefined>(undefined);
  const born = useRef(0);
  useEffect(() => {
    memory.current = {};
  }, [visual]);
  useEffect(() => {
    colors.current = undefined;
  }, [themeKey]);
  useFrames(active, () => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !visual) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = el.clientWidth;
    const height = el.clientHeight;
    if (!width || !height) return;
    if (el.width !== Math.round(width * ratio) || el.height !== Math.round(height * ratio)) {
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
    }
    if (!colors.current) {
      const css = getComputedStyle(el);
      const read = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
      colors.current = {
        accent: read("--fks-accent", "#00e5ff"),
        accent2: read("--fks-accent-2", "#ff2a9d"),
        ink: read("--fk-theme-ink", "#ffffff"),
        canvas: read("--fk-theme-canvas", "#000000"),
      };
    }
    const node = tap?.mix;
    const freq = new Uint8Array(node?.frequencyBinCount ?? 1024);
    const wave = new Uint8Array(node?.fftSize ?? 2048).fill(128);
    if (node) {
      node.getByteFrequencyData(freq);
      node.getByteTimeDomainData(wave);
    }
    const now = performance.now() / 1000;
    born.current ||= now;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    visual.draw(
      ctx,
      {
        width,
        height,
        time: now - born.current,
        freq,
        wave,
        sampleRate: node?.context.sampleRate ?? 48000,
        colors: colors.current,
      },
      memory.current,
    );
    ctx.restore();
  });
  return <canvas ref={canvas} className={cx("fks-visual", className)} style={style} aria-hidden="true" />;
}

/** Lines that follow playback. Click a line to jump to it; scrolling by hand pauses following. */
export function LyricScroller({
  lines,
  time,
  onSeek,
  label = "Lyrics",
}: {
  lines: readonly LyricLine[];
  time: number;
  onSeek?: (seconds: number) => void;
  label?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const holdUntil = useRef(0);
  const active = activeLine(lines, time);
  const hold = () => {
    holdUntil.current = Date.now() + 5000;
  };
  useEffect(() => {
    const host = box.current;
    const line = host?.children[active] as HTMLElement | undefined;
    if (!host || !line || Date.now() < holdUntil.current) return;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    host.scrollTo?.({
      top: line.offsetTop - host.clientHeight / 2 + line.clientHeight / 2,
      behavior: calm ? "auto" : "smooth",
    });
  }, [active, lines]);
  return (
    <div ref={box} className="fks-lyrics" role="region" aria-label={label} tabIndex={0} onWheel={hold} onTouchMove={hold}>
      {lines.map((line, i) => (
        <button
          type="button"
          key={`${i}-${line.at}`}
          className={cx(
            "fks-lyric",
            i === active && "is-active",
            i < active && "is-past",
            /^\[.*\]$/.test(line.text) && "is-tag",
          )}
          aria-current={i === active ? "true" : undefined}
          onClick={() => onSeek?.(line.at)}
        >
          {line.text}
        </button>
      ))}
    </div>
  );
}

export interface TrackRow {
  id: string;
  title: string;
  seconds: number;
  detail?: string;
}

export function TrackList({
  tracks,
  currentId,
  playing,
  onPick,
}: {
  tracks: readonly TrackRow[];
  currentId?: string;
  playing: boolean;
  onPick: (index: number) => void;
}) {
  return (
    <ol className="fks-tracks">
      {tracks.map((t, i) => {
        const on = t.id === currentId;
        return (
          <li key={t.id}>
            <button type="button" className={cx("fks-track", on && "is-on")} aria-current={on || undefined} onClick={() => onPick(i)}>
              <span className={cx("fks-track-no", on && playing && "is-live")}>{String(i + 1).padStart(2, "0")}</span>
              <span className="fks-track-name">
                {t.title}
                {t.detail && <small>{t.detail}</small>}
              </span>
              <time>{formatClock(t.seconds)}</time>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
