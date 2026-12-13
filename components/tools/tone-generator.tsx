"use client";

import { useEffect, useRef, useState } from "react";
import { Field, Segmented, Slider } from "@/components/ui";
import { audioContext } from "@/lib/audio/tools";
import { downloadBlob } from "@/lib/utils";
import { encodeWav } from "@/lib/audio/wav";

type Wave = "sine" | "square" | "triangle" | "sawtooth" | "noise";
type Length = "1" | "2" | "5";

const RATE = 44100;

/** One period of the chosen wave, in the range -1 to 1. */
function sample(wave: Wave, phase: number): number {
  switch (wave) {
    case "square":
      return phase < 0.5 ? 1 : -1;
    case "triangle":
      return 4 * Math.abs(phase - 0.5) - 1;
    case "sawtooth":
      return 2 * (phase - Math.floor(phase + 0.5));
    case "noise":
      return Math.random() * 2 - 1;
    default:
      return Math.sin(phase * Math.PI * 2);
  }
}

export default function ToneGenerator() {
  const [wave, setWave] = useState<Wave>("sine");
  const [frequency, setFrequency] = useState(440);
  const [volume, setVolume] = useState(30);
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState<Length>("2");

  const context = useRef<AudioContext | null>(null);
  const source = useRef<OscillatorNode | AudioBufferSourceNode | null>(null);
  const gain = useRef<GainNode | null>(null);

  function stop() {
    try {
      source.current?.stop();
    } catch {
      source.current = null;
    }
    source.current?.disconnect();
    gain.current?.disconnect();
    source.current = null;
    gain.current = null;
    setPlaying(false);
  }

  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (gain.current && context.current) {
      gain.current.gain.setTargetAtTime(volume / 100, context.current.currentTime, 0.02);
    }
  }, [volume]);

  async function start() {
    stop();
    const ctx = audioContext();
    context.current = ctx;
    await ctx.resume();

    const level = ctx.createGain();
    level.gain.value = volume / 100;
    level.connect(ctx.destination);

    if (wave === "noise") {
      const length = Math.round(ctx.sampleRate * 2);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let index = 0; index < length; index++) data[index] = Math.random() * 2 - 1;
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.loop = true;
      node.connect(level);
      node.start();
      source.current = node;
    } else {
      const node = ctx.createOscillator();
      node.type = wave;
      node.frequency.value = frequency;
      node.connect(level);
      node.start();
      source.current = node;
    }

    gain.current = level;
    setPlaying(true);
  }

  function exportWav() {
    const length = Math.round(RATE * Number(seconds));
    const buffer = new AudioBuffer({ length, sampleRate: RATE, numberOfChannels: 1 });
    const data = buffer.getChannelData(0);
    const step = frequency / RATE;
    const fade = Math.round(RATE * 0.01);
    let phase = 0;

    for (let index = 0; index < length; index++) {
      const value = sample(wave, phase) * (volume / 100);
      const edge = Math.min(1, index / fade, (length - index - 1) / fade);
      data[index] = value * Math.max(0, edge);
      phase += step;
      if (phase >= 1) phase -= Math.floor(phase);
    }

    downloadBlob(encodeWav(buffer), `tone-${wave}-${wave === "noise" ? "white" : frequency}hz.wav`);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="space-y-5">
        <Field label="Waveform">
          <Segmented
            label="Waveform"
            value={wave}
            onChange={(value) => {
              setWave(value);
              if (playing) void start();
            }}
            options={[
              { value: "sine", label: "Sine" },
              { value: "square", label: "Square" },
              { value: "triangle", label: "Triangle" },
              { value: "sawtooth", label: "Saw" },
              { value: "noise", label: "Noise" },
            ]}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Slider
            label="Frequency"
            value={frequency}
            min={20}
            max={20000}
            step={1}
            onChange={(value) => {
              setFrequency(value);
              const node = source.current;
              if (node && "frequency" in node && context.current) {
                node.frequency.setTargetAtTime(value, context.current.currentTime, 0.01);
              }
            }}
            display={wave === "noise" ? "not used" : `${frequency} Hz`}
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={playing ? "btn btn-primary" : "btn btn-primary"}
            onClick={() => (playing ? stop() : void start())}
          >
            {playing ? "Stop" : "Play tone"}
          </button>
          <span className="text-xs text-muted">
            {wave === "noise" ? "White noise" : `${wave} at ${frequency} Hz`}
          </span>
        </div>

        <div className="rounded-xl border border-line bg-[var(--color-sunken)] p-3">
          <div className="flex flex-wrap items-center gap-3">
            <Field label="WAV length">
              <Segmented
                label="WAV length"
                value={seconds}
                onChange={setSeconds}
                options={[
                  { value: "1", label: "1 s" },
                  { value: "2", label: "2 s" },
                  { value: "5", label: "5 s" },
                ]}
              />
            </Field>
            <button type="button" className="btn btn-ghost ml-auto text-xs" onClick={exportWav}>
              Download WAV
            </button>
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
            44.1 kHz, mono. The volume setting is applied to the file.
          </p>
        </div>
      </div>
    </div>
  );
}
