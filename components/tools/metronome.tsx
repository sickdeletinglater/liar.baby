"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Slider, Stats } from "@/components/ui";

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD = 0.1;

export default function Metronome() {
  const [bpm, setBpm] = useState(100);
  const [beats, setBeats] = useState(4);
  const [accent, setAccent] = useState(true);
  const [volume, setVolume] = useState(60);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [tapCount, setTapCount] = useState(0);

  const context = useRef<AudioContext | null>(null);
  const timer = useRef<number | null>(null);
  const nextTime = useRef(0);
  const nextBeat = useRef(0);
  const taps = useRef<number[]>([]);
  const live = useRef(false);
  const bpmRef = useRef(bpm);
  const beatsRef = useRef(beats);
  const accentRef = useRef(accent);
  const volumeRef = useRef(volume);

  useEffect(() => {
    bpmRef.current = bpm;
    beatsRef.current = beats;
    accentRef.current = accent;
    volumeRef.current = volume;
  });

  useEffect(() => () => stop(), []);

  function click(index: number, time: number) {
    const audio = context.current;
    if (!audio) return;
    const strong = accentRef.current && index === 0;
    const level = (volumeRef.current / 100) * (strong ? 0.9 : 0.4);
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = strong ? 1320 : 880;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(time);
    oscillator.stop(time + 0.06);

    const delay = Math.max(0, (time - audio.currentTime) * 1000);
    window.setTimeout(() => {
      if (live.current) setBeat(index);
    }, delay);
  }

  function schedule() {
    const audio = context.current;
    if (!audio) return;
    while (nextTime.current < audio.currentTime + SCHEDULE_AHEAD) {
      click(nextBeat.current, nextTime.current);
      nextTime.current += 60 / bpmRef.current;
      nextBeat.current = (nextBeat.current + 1) % beatsRef.current;
    }
  }

  async function start() {
    const audio = new AudioContext();
    await audio.resume();
    context.current = audio;
    nextTime.current = audio.currentTime + 0.08;
    nextBeat.current = 0;
    live.current = true;
    timer.current = window.setInterval(schedule, LOOKAHEAD_MS);
    setRunning(true);
    schedule();
  }

  function stop() {
    live.current = false;
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    void context.current?.close();
    context.current = null;
    setRunning(false);
    setBeat(-1);
  }

  function tap() {
    const now = performance.now();
    const recent = taps.current;
    if (recent.length && now - recent[recent.length - 1] > 2500) recent.length = 0;
    recent.push(now);
    if (recent.length > 9) recent.shift();
    setTapCount(recent.length);
    if (recent.length < 2) return;
    const intervals = recent.slice(1).map((time, index) => time - recent[index]);
    const average = intervals.reduce((total, value) => total + value, 0) / intervals.length;
    if (average > 0) setBpm(Math.max(40, Math.min(240, Math.round(60000 / average))));
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Tempo</p>
          <p className="mt-1 font-display text-[56px] font-bold leading-none tracking-[-0.04em] text-ink">
            {bpm}
            <span className="ml-1 text-base font-medium text-muted">BPM</span>
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: beats }, (_, index) => (
            <span
              key={index}
              aria-hidden
              className={`h-3 w-3 rounded-full transition-colors ${
                beat === index ? "bg-[var(--color-accent)]" : "bg-line"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Slider
          label="Tempo"
          value={bpm}
          min={40}
          max={240}
          step={1}
          onChange={setBpm}
          display={`${bpm} BPM`}
        />
        <Slider
          label="Volume"
          value={volume}
          min={0}
          max={100}
          step={1}
          onChange={setVolume}
          display={`${volume}%`}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="label">Beats per bar</span>
          {[2, 3, 4, 6, 8].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={beats === value}
              onClick={() => setBeats(value)}
              className={`min-h-8 w-8 rounded-lg border text-xs font-medium transition-colors ${
                beats === value
                  ? "border-accent bg-accent/15 text-ink"
                  : "border-line text-muted hover:text-ink"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
        <Check label="Accent beat one" checked={accent} onChange={setAccent} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={running ? "btn" : "btn btn-primary"}
          onClick={() => (running ? stop() : void start())}
        >
          {running ? "Stop" : "Start"}
        </button>
        <button type="button" className="btn" onClick={tap}>
          Tap tempo
        </button>
        <Stats items={[{ label: "taps", value: tapCount ? String(tapCount) : "—" }]} />
      </div>

      <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
        The clicks come from the audio clock, so the tempo stays steady. A first beat accent helps you
        find bar one.
      </p>
    </div>
  );
}
