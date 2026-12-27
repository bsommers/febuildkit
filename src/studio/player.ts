import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface QueueItem {
  id: string;
  src: string;
  title: string;
  seconds?: number;
}

export interface AudioTap {
  mix: AnalyserNode;
  left: AnalyserNode;
  right: AnalyserNode;
}

export interface AudioPlayer {
  queue: readonly QueueItem[];
  current?: QueueItem;
  index: number;
  playing: boolean;
  time: number;
  duration: number;
  volume: number;
  error?: string;
  /** Analysers for meters and visualizers. Undefined until the first play. */
  tap?: AudioTap;
  load(queue: readonly QueueItem[], index: number): void;
  toggle(): void;
  seek(seconds: number): void;
  next(): void;
  previous(): void;
  setVolume(volume: number): void;
}

/** One audio element, one queue, and a Web Audio tap. Browsers need a click before `load` or `toggle`. */
export function useAudioPlayer(): AudioPlayer {
  const audio = useMemo(() => (typeof Audio === "undefined" ? undefined : new Audio()), []);
  const graph = useRef<{ context: AudioContext; gain: GainNode } | undefined>(undefined);
  const [tap, setTap] = useState<AudioTap>();
  const [queue, setQueue] = useState<readonly QueueItem[]>([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setLevel] = useState(0.9);
  const [error, setError] = useState<string>();
  const place = useRef({ queue, index, volume });
  place.current = { queue, index, volume };

  const start = useCallback(async () => {
    if (!audio) return;
    if (!graph.current && typeof AudioContext !== "undefined") {
      const context = new AudioContext();
      const source = context.createMediaElementSource(audio);
      const split = context.createChannelSplitter(2);
      const analyser = (size: number) => {
        const node = context.createAnalyser();
        node.fftSize = size;
        node.smoothingTimeConstant = 0.8;
        return node;
      };
      const made = { mix: analyser(4096), left: analyser(1024), right: analyser(1024) };
      const gain = context.createGain();
      gain.gain.value = place.current.volume;
      source.connect(made.mix);
      source.connect(split);
      split.connect(made.left, 0);
      split.connect(made.right, 1);
      source.connect(gain).connect(context.destination);
      graph.current = { context, gain };
      setTap(made);
    }
    try {
      await graph.current?.context.resume();
      await audio.play();
    } catch (cause) {
      // A newer load() aborts the pending play(); that is not a failure.
      if ((cause as Error).name !== "AbortError") setError((cause as Error).message);
    }
  }, [audio]);

  const load = useCallback(
    (items: readonly QueueItem[], at: number) => {
      const item = items[at];
      if (!audio || !item) return;
      setQueue(items);
      setIndex(at);
      setTime(0);
      setDuration(item.seconds ?? 0);
      setError(undefined);
      audio.src = item.src;
      void start();
    },
    [audio, start],
  );

  const next = useCallback(() => {
    const p = place.current;
    if (p.index + 1 < p.queue.length) load(p.queue, p.index + 1);
  }, [load]);

  const seek = useCallback(
    (seconds: number) => {
      if (!audio || !audio.src) return;
      audio.currentTime = Math.max(0, Math.min(seconds, audio.duration || seconds));
      setTime(audio.currentTime);
    },
    [audio],
  );

  const previous = useCallback(() => {
    const p = place.current;
    if ((audio?.currentTime ?? 0) > 3 || p.index <= 0) seek(0);
    else load(p.queue, p.index - 1);
  }, [audio, load, seek]);

  const toggle = useCallback(() => {
    if (!audio?.src) return;
    if (audio.paused) void start();
    else audio.pause();
  }, [audio, start]);

  const setVolume = useCallback((v: number) => {
    const level = Math.max(0, Math.min(1, v));
    setLevel(level);
    if (graph.current) graph.current.gain.gain.value = level;
  }, []);

  useEffect(() => {
    if (!audio) return;
    const on = (name: string, fn: () => void) => {
      audio.addEventListener(name, fn);
      return () => audio.removeEventListener(name, fn);
    };
    const off = [
      on("play", () => setPlaying(true)),
      on("pause", () => setPlaying(false)),
      on("timeupdate", () => setTime(audio.currentTime)),
      on("durationchange", () => Number.isFinite(audio.duration) && setDuration(audio.duration)),
      on("ended", next),
      on("error", () => setError("This track could not be loaded.")),
    ];
    return () => off.forEach((f) => f());
  }, [audio, next]);

  useEffect(
    () => () => {
      audio?.pause();
    },
    [audio],
  );

  return {
    queue, index, playing, time, duration, volume, load, toggle, seek, next, previous, setVolume,
    ...(queue[index] ? { current: queue[index] } : {}),
    ...(tap ? { tap } : {}),
    ...(error ? { error } : {}),
  };
}
