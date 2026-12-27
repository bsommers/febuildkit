/**
 * Canvas visualizers, published as `@bsommers/framekit/studio-visualizers` so apps can load them on demand:
 * `const { visualizers } = await import("@bsommers/framekit/studio-visualizers")`.
 */
import { bandLevels } from "./engine.js";

export interface VisualFrame {
  width: number;
  height: number;
  /** Seconds since the visualizer mounted. */
  time: number;
  freq: Uint8Array;
  wave: Uint8Array;
  sampleRate: number;
  colors: { accent: string; accent2: string; ink: string; canvas: string };
}

export interface VisualizerDef {
  label: string;
  /** `memory` persists between frames for one mounted canvas. */
  draw(ctx: CanvasRenderingContext2D, frame: VisualFrame, memory: Record<string, unknown>): void;
}

function recall<T>(memory: Record<string, unknown>, key: string, make: () => T): T {
  return (memory[key] ??= make()) as T;
}

function glow(ctx: CanvasRenderingContext2D, color: string, blur: number) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}

const spectrum: VisualizerDef = {
  label: "Spectrum",
  draw(ctx, f, memory) {
    const count = Math.max(24, Math.min(96, Math.floor(f.width / 14)));
    const levels = bandLevels(f.freq, count, f.sampleRate);
    let peaks = recall(memory, "peaks", () => [] as number[]);
    if (peaks.length !== count) memory.peaks = peaks = new Array<number>(count).fill(0);
    const floor = f.height * 0.74;
    const step = f.width / count;
    const paint = ctx.createLinearGradient(0, floor, 0, 0);
    paint.addColorStop(0, f.colors.accent2);
    paint.addColorStop(0.7, f.colors.accent);
    levels.forEach((level, i) => {
      const x = i * step + step * 0.16;
      const w = step * 0.68;
      const h = level ** 1.4 * floor * 0.94;
      peaks[i] = Math.max(h, peaks[i]! - f.height * 0.006);
      ctx.globalAlpha = 1;
      ctx.fillStyle = paint;
      glow(ctx, f.colors.accent, 10);
      ctx.fillRect(x, floor - h, w, h);
      ctx.shadowBlur = 0;
      ctx.fillStyle = f.colors.ink;
      ctx.fillRect(x, floor - peaks[i]! - 3, w, 2);
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = paint;
      ctx.fillRect(x, floor + 3, w, h * 0.3);
    });
    ctx.globalAlpha = 1;
  },
};

const scope: VisualizerDef = {
  label: "Scope",
  draw(ctx, f) {
    // Start on a rising zero crossing so the trace holds still.
    let start = 0;
    while (start < f.wave.length / 2 && !(f.wave[start]! < 128 && f.wave[start + 1]! >= 128)) start++;
    const n = Math.floor(f.wave.length / 2);
    for (const [color, width, alpha] of [
      [f.colors.accent2, 7, 0.25],
      [f.colors.accent, 2.5, 1],
    ] as const) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const y = f.height / 2 + ((f.wave[(start + i) % f.wave.length]! - 128) / 128) * f.height * 0.85;
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo((i / (n - 1)) * f.width, y);
      }
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      glow(ctx, color, 16);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  },
};

const terrain: VisualizerDef = {
  label: "Terrain",
  draw(ctx, f, memory) {
    const cols = 48;
    const depth = 34;
    const rows = recall(memory, "rows", () => [] as number[][]);
    const last = recall(memory, "clock", () => ({ t: -1 }));
    if (f.time - last.t > 0.05) {
      last.t = f.time;
      const half = bandLevels(f.freq, cols / 2, f.sampleRate);
      rows.unshift([...[...half].reverse(), ...half]);
      rows.length = Math.min(rows.length, depth);
    }
    const horizon = f.height * 0.3;
    for (let r = rows.length - 1; r >= 0; r--) {
      const near = 1 - r / depth;
      const y = horizon + near ** 2.1 * f.height * 0.66;
      const spread = f.width * (0.32 + near * 0.95);
      ctx.beginPath();
      rows[r]!.forEach((level, c) => {
        const x = f.width / 2 + (c / (cols - 1) - 0.5) * spread;
        const top = y - level ** 1.6 * f.height * 0.34 * (0.25 + near);
        if (c === 0) ctx.moveTo(x, top);
        else ctx.lineTo(x, top);
      });
      ctx.strokeStyle = r % 6 === 0 ? f.colors.accent : f.colors.accent2;
      ctx.globalAlpha = 0.12 + near * 0.88;
      ctx.lineWidth = 0.6 + near * 1.6;
      ctx.stroke();
      ctx.lineTo(f.width / 2 + spread / 2, f.height);
      ctx.lineTo(f.width / 2 - spread / 2, f.height);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = f.colors.canvas;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
};

const tide: VisualizerDef = {
  label: "Tide",
  draw(ctx, f, memory) {
    const now = bandLevels(f.freq, 5, f.sampleRate, 60, 7000);
    const eased = recall(memory, "eased", () => [0, 0, 0, 0, 0]);
    const loud = now.reduce((a, b) => a + b, 0) / 5;
    const moon = f.height * (0.3 - loud * 0.12);
    ctx.beginPath();
    ctx.arc(f.width * 0.76, moon, f.height * (0.07 + loud * 0.05), 0, Math.PI * 2);
    ctx.fillStyle = f.colors.accent;
    glow(ctx, f.colors.accent, 40);
    ctx.fill();
    ctx.shadowBlur = 0;
    for (let i = 0; i < 5; i++) {
      eased[i] = eased[i]! + (now[i]! - eased[i]!) * 0.09;
      const base = f.height * (0.42 + i * 0.12);
      const swell = f.height * (0.012 + eased[i]! * 0.1);
      ctx.beginPath();
      ctx.moveTo(0, f.height);
      for (let x = 0; x <= f.width + 8; x += 8) {
        const p = (x / f.width) * Math.PI * (3 + i);
        const y = base + Math.sin(p + f.time * (0.5 + i * 0.16)) * swell + Math.sin(p * 2.3 - f.time * 0.7) * swell * 0.35;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(f.width, f.height);
      ctx.closePath();
      ctx.globalAlpha = 0.3 + i * 0.1;
      ctx.fillStyle = f.colors.canvas;
      ctx.fill();
      ctx.globalAlpha = 0.16 + i * 0.05;
      ctx.fillStyle = f.colors.accent2;
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = i % 2 ? f.colors.accent : f.colors.ink;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
};

export const visualizers: Record<string, VisualizerDef> = { spectrum, terrain, scope, tide };

/** Add or replace a visualizer. */
export function registerVisualizer(id: string, def: VisualizerDef): void {
  if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new TypeError(`[framekit] Bad visualizer id: ${id}`);
  visualizers[id] = def;
}
