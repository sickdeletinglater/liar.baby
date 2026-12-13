import { Field } from "@/components/ui";
import type { CoverState, Fields } from "./formats";

export function AudioFields({
  kind,
  fields,
  cover,
  onChange,
  onChooseCover,
  onRemoveCover,
}: {
  kind: "mp3" | "flac" | "wav";
  fields: Fields;
  cover: CoverState | null;
  onChange: (key: keyof Fields, value: string) => void;
  onChooseCover: (files: File[]) => void;
  onRemoveCover: () => void;
}) {
  const hasCover = kind === "mp3" || kind === "flac";

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Title">
        <input className="field" value={fields.title} onChange={(event) => onChange("title", event.target.value)} placeholder="Track title." />
      </Field>
      <Field label="Artist">
        <input className="field" value={fields.artist} onChange={(event) => onChange("artist", event.target.value)} placeholder="Artist name." />
      </Field>
      <Field label="Album">
        <input className="field" value={fields.album} onChange={(event) => onChange("album", event.target.value)} placeholder="Album name." />
      </Field>
      {kind !== "wav" ? (
        <Field label="Album artist">
          <input className="field" value={fields.albumArtist} onChange={(event) => onChange("albumArtist", event.target.value)} placeholder="Album artist." />
        </Field>
      ) : null}
      <Field label="Year">
        <input className="field" value={fields.year} onChange={(event) => onChange("year", event.target.value)} placeholder="2026" />
      </Field>
      <Field label="Genre">
        <input className="field" value={fields.genre} onChange={(event) => onChange("genre", event.target.value)} placeholder="Pop, rock, ambient…" />
      </Field>
      <Field label="Track">
        <input className="field" value={fields.track} onChange={(event) => onChange("track", event.target.value)} placeholder="3" />
      </Field>
      {kind !== "wav" ? (
        <Field label="Composer">
          <input className="field" value={fields.composer} onChange={(event) => onChange("composer", event.target.value)} placeholder="Composer name." />
        </Field>
      ) : null}
      <Field label="Copyright">
        <input className="field" value={fields.copyright} onChange={(event) => onChange("copyright", event.target.value)} placeholder="© 2026 Your name." />
      </Field>
      <Field label="Comment" className="sm:col-span-2">
        <textarea className="field min-h-20 resize-y" value={fields.comment} onChange={(event) => onChange("comment", event.target.value)} placeholder="A short comment." />
      </Field>
      {hasCover ? (
        <div className="sm:col-span-2">
          <span className="label">Cover image</span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {cover ? (
              <img src={cover.url} alt="Cover preview" className="h-16 w-16 rounded-lg border border-line object-cover" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-line text-[10px] text-muted">
                none
              </div>
            )}
            <label className="btn cursor-pointer px-3 py-1.5 text-xs">
              {cover ? "Replace image" : "Add image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  onChooseCover(Array.from(event.target.files ?? []));
                  event.target.value = "";
                }}
              />
            </label>
            {cover ? (
              <button type="button" className="btn btn-ghost px-2 py-1 text-xs" onClick={onRemoveCover}>
                Remove
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
