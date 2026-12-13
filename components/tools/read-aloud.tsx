"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Field, Note, Slider, Stats } from "@/components/ui";
import { cn } from "@/lib/utils";

const SAMPLE =
  "Small tools for small jobs. Paste any text, pick a voice and press play. The browser reads it aloud, one sentence at a time.";

function splitSentences(text: string): string[] {
  return (
    text
      .match(/[^.!?\n]+[.!?]*\s*/g)
      ?.map((sentence) => sentence.trim())
      .filter(Boolean) ?? []
  );
}

export default function ReadAloud() {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [text, setText] = useState(SAMPLE);
  const [voiceName, setVoiceName] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [active, setActive] = useState(-1);

  const queue = useRef<string[]>([]);
  const cursor = useRef(0);
  const run = useRef(0);

  const sentences = useMemo(() => splitSentences(text), [text]);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const minutes = words ? Math.max(1, Math.round(words / 180)) : 0;

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const load = () => {
      const list = synth.getVoices();
      if (!list.length) return;
      setVoices(list);
      setVoiceName((current) => current || list[0].name);
    };
    load();
    synth.addEventListener("voiceschanged", load);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      synth.cancel();
    };
  }, [supported]);

  function speakNext(token: number) {
    if (!supported) return;
    const synth = window.speechSynthesis;
    if (token !== run.current) return;
    if (cursor.current >= queue.current.length) {
      setStatus("idle");
      setActive(-1);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(queue.current[cursor.current]);
    const voice = voices.find((item) => item.name === voiceName);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    utterance.onend = () => {
      if (token !== run.current) return;
      cursor.current += 1;
      speakNext(token);
    };
    utterance.onerror = () => {
      if (token !== run.current) return;
      setStatus("idle");
      setActive(-1);
    };
    setActive(cursor.current);
    synth.speak(utterance);
  }

  function speak(start: number) {
    if (!supported || !sentences.length) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    run.current += 1;
    queue.current = sentences;
    cursor.current = start;
    setStatus("playing");
    speakNext(run.current);
  }

  function toggle() {
    if (!supported) return;
    const synth = window.speechSynthesis;
    if (status === "playing") {
      synth.pause();
      setStatus("paused");
      return;
    }
    if (status === "paused") {
      synth.resume();
      setStatus("playing");
      return;
    }
    speak(0);
  }

  function stop() {
    if (!supported) return;
    run.current += 1;
    window.speechSynthesis.cancel();
    setStatus("idle");
    setActive(-1);
  }

  return (
    <div className="card p-5 sm:p-6">
      {!supported ? (
        <Note>This browser does not support speech output. Try Chrome, Edge or Safari.</Note>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="label">Text</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => {
              stop();
              setText(SAMPLE);
            }}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => {
              stop();
              setText("");
            }}
            disabled={!text}
          >
            Clear
          </button>
        </div>
      </div>

      <textarea
        className="field mt-1.5 min-h-32 resize-y text-sm leading-relaxed"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste text here."
        aria-label="Text to read aloud"
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Voice" hint={voices.length ? `${voices.length} available` : "no voices"}>
          <select
            className="field"
            value={voiceName}
            onChange={(event) => setVoiceName(event.target.value)}
            disabled={!voices.length}
          >
            {voices.length ? (
              voices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang})
                </option>
              ))
            ) : (
              <option value="">No voices found</option>
            )}
          </select>
        </Field>

        <div className="flex flex-col justify-end">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn min-h-10 flex-1"
              onClick={toggle}
              disabled={!supported || !sentences.length}
            >
              {status === "playing" ? "Pause" : status === "paused" ? "Resume" : "Play"}
            </button>
            <button
              type="button"
              className="btn min-h-10 flex-1"
              onClick={stop}
              disabled={status === "idle"}
            >
              Stop
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        <Slider label="Rate" value={rate} min={0.5} max={2} step={0.05} onChange={setRate} display={`${rate.toFixed(2)}×`} />
        <Slider label="Pitch" value={pitch} min={0} max={2} step={0.05} onChange={setPitch} display={pitch.toFixed(2)} />
        <Slider label="Volume" value={volume} min={0} max={1} step={0.05} onChange={setVolume} display={`${Math.round(volume * 100)}%`} />
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "sentences", value: String(sentences.length) },
            { label: "words", value: String(words) },
            { label: "about", value: minutes ? `${minutes} min` : "—" },
          ]}
        />
      </div>

      <div className="mt-5">
        <p className="label">Sentences</p>
        <ol className="mt-2 max-h-[320px] space-y-1 overflow-y-auto">
          {sentences.map((sentence, index) => (
            <li key={`${index}-${sentence.slice(0, 12)}`}>
              <button
                type="button"
                onClick={() => speak(index)}
                disabled={!supported}
                className={cn(
                  "w-full rounded-xl px-3 py-2 text-left text-[13px] leading-relaxed transition-colors",
                  index === active ? "bg-accent/15 text-ink" : "text-muted hover:bg-[var(--color-hover)] hover:text-ink",
                )}
              >
                <span className="mr-2 font-mono text-[10px] text-muted">{index + 1}</span>
                {sentence}
              </button>
            </li>
          ))}
          {!sentences.length ? <li className="text-[13px] text-muted">Nothing to read yet.</li> : null}
        </ol>
      </div>
    </div>
  );
}
