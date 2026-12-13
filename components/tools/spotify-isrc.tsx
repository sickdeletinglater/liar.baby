"use client";

import { useState, type FormEvent } from "react";
import { CopyButton, Note } from "@/components/ui";

type Match = {
  code: string;
  label: string;
};

type Answer = {
  kind: "track" | "album";
  title: string;
  artist: string;
  matches: Match[];
};

export default function SpotifyIsrc() {
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);

  async function lookUp(event: FormEvent) {
    event.preventDefault();
    const value = link.trim();
    if (!value || busy) return;

    setBusy(true);
    setError("");
    setAnswer(null);

    try {
      const response = await fetch(`/api/spotify/lookup?url=${encodeURIComponent(value)}`);
      const data = (await response.json()) as Answer & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "The lookup did not work. Try again.");
        return;
      }
      setAnswer(data);
    } catch {
      setError("The lookup did not work. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <form onSubmit={lookUp} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          className="field flex-1"
          value={link}
          onChange={(event) => setLink(event.target.value)}
          placeholder="Spotify link, ISRC or UPC"
          aria-label="Spotify track or album link, ISRC or UPC"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className="btn btn-primary shrink-0" disabled={busy || !link.trim()}>
          {busy ? "Looking up" : "Find the code"}
        </button>
      </form>

      <p className="mt-2 text-[12px] leading-relaxed text-muted">
        A track link or an ISRC finds a track. An album link or a UPC finds an album.
      </p>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      {answer ? (
        <div className="mt-5">
          <p className="text-[13px] text-muted">
            {answer.kind === "track" ? "Track" : "Album"}:{" "}
            <span className="text-ink">{answer.title || "unknown"}</span>
            {answer.artist ? <span className="text-muted"> by {answer.artist}</span> : null}
          </p>

          {answer.matches.length ? (
            <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
              {answer.matches.map((match) => (
                <li key={match.label} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
                  <span className="w-20 shrink-0 text-[11px] uppercase tracking-wide text-muted">
                    {match.label}
                  </span>
                  <p className="min-w-0 flex-1 font-mono text-[13px] text-ink">{match.code}</p>
                  <CopyButton value={match.code} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3">
              <Note>
                Spotify has no code for this link. Podcasts and some new releases have no ISRC or UPC.
              </Note>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
