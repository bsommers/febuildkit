import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { themeCssVars, themes } from "../src/core/index.js";
import {
  LyricScroller,
  TrackList,
  WaveformSeek,
  activeLine,
  bandLevels,
  formatClock,
  paletteTheme,
  parseLrc,
  spreadLyrics,
  studioCssVars,
} from "../src/studio/index.js";
import { registerVisualizer, visualizers } from "../src/studio/visualizers.js";

function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe("studio engine", () => {
  it("formats time and survives bad input", () => {
    expect(formatClock(445.2)).toBe("7:25");
    expect(formatClock(NaN)).toBe("0:00");
  });

  it("parses LRC, including repeated stamps", () => {
    expect(parseLrc("[ti:x]\n[00:10.50]b\n[00:01.00][00:20.00]a")).toEqual([
      { at: 1, text: "a" },
      { at: 10.5, text: "b" },
      { at: 20, text: "a" },
    ]);
  });

  it("spreads untimed words inside the track", () => {
    const lines = spreadLyrics("[Verse]\nshort\na considerably longer line\n\nend", 100);
    expect(lines).toHaveLength(4);
    expect(lines[0]!.at).toBe(lines[1]!.at);
    expect(lines[3]!.at - lines[2]!.at).toBeGreaterThan(lines[2]!.at - lines[1]!.at);
    expect(lines[3]!.at).toBeLessThan(92);
    expect([activeLine(lines, 0), activeLine(lines, 99)]).toEqual([-1, 3]);
  });

  it("puts a tone in the right band", () => {
    const bins = new Uint8Array(2048);
    bins[Math.round(1000 / (24000 / 2048))] = 255;
    const levels = bandLevels(bins, 32);
    const hit = levels.indexOf(1);
    expect(40 * 350 ** (hit / 32)).toBeLessThan(1010);
    expect(40 * 350 ** ((hit + 1) / 32)).toBeGreaterThan(990);
  });

  it.each([
    [["#1f4d4a", "#4a6478", "#f4ecd8", "#e8912d"]],
    [["#ffffff", "#ffff00"]],
    [["#000000", "#1a0033"]],
    [["#808080"]],
  ])("makes a readable theme from %j", (colors) => {
    const t = paletteTheme("album", colors);
    expect(() => themeCssVars(t)).not.toThrow();
    expect(contrast(t.ink, t.canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.ink, t.panel)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.mutedText, t.panel)).toBeGreaterThanOrEqual(4.5);
  });

  it("rejects colours that are not hex", () => {
    expect(() => paletteTheme("x", ["red;}"])).toThrow(TypeError);
  });

  it("maps every theme to studio variables", () => {
    for (const t of Object.values(themes)) {
      for (const v of Object.values(studioCssVars(t))) expect(v).toMatch(/^#[0-9a-f]{3,6}$/i);
    }
  });
});

describe("studio widgets", () => {
  it("seeks by keyboard and clamps", () => {
    const seek = vi.fn();
    render(<WaveformSeek time={2} duration={100} onSeek={seek} />);
    const bar = screen.getByRole("slider");
    fireEvent.keyDown(bar, { key: "ArrowLeft" });
    fireEvent.keyDown(bar, { key: "ArrowRight" });
    expect(seek.mock.calls).toEqual([[0], [7]]);
    expect(bar.getAttribute("aria-valuetext")).toBe("0:02 of 1:40");
  });

  it("marks the active lyric and jumps on click", () => {
    const seek = vi.fn();
    render(<LyricScroller lines={[{ at: 1, text: "one" }, { at: 5, text: "two" }]} time={6} onSeek={seek} />);
    expect(screen.getByText("two").getAttribute("aria-current")).toBe("true");
    fireEvent.click(screen.getByText("one"));
    expect(seek).toHaveBeenCalledWith(1);
  });

  it("picks tracks", () => {
    const pick = vi.fn();
    render(<TrackList tracks={[{ id: "a", title: "Reel", seconds: 61 }]} playing={false} onPick={pick} />);
    fireEvent.click(screen.getByText("Reel"));
    expect(pick).toHaveBeenCalledWith(0);
  });
});

describe("visualizers", () => {
  const fake = () =>
    new Proxy({} as Record<string, unknown>, {
      get: (o, k) => o[k as string] ?? (() => ({ addColorStop() {} })),
      set: (o, k, v) => ((o[k as string] = v), true),
    }) as unknown as CanvasRenderingContext2D;

  it.each(Object.keys(visualizers))("%s draws loud and silent frames", (id) => {
    const memory = {};
    for (const [time, level] of [[0, 0], [0.1, 255], [0.2, 120]] as const) {
      visualizers[id]!.draw(
        fake(),
        {
          width: 600, height: 300, time, sampleRate: 48000,
          freq: new Uint8Array(2048).fill(level),
          wave: new Uint8Array(4096).fill(128),
          colors: { accent: "#0ff", accent2: "#f0f", ink: "#fff", canvas: "#000" },
        },
        memory,
      );
    }
  });

  it("registers new ones and rejects bad ids", () => {
    registerVisualizer("mine", { label: "Mine", draw() {} });
    expect(visualizers.mine!.label).toBe("Mine");
    expect(() => registerVisualizer("__proto__", { label: "x", draw() {} })).toThrow();
    delete visualizers.mine;
  });
});
