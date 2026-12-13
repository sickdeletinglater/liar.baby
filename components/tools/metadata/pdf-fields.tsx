import { Field } from "@/components/ui";
import type { Fields } from "./formats";

export function PdfFields({
  fields,
  onChange,
}: {
  fields: Fields;
  onChange: (key: keyof Fields, value: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Title">
        <input className="field" value={fields.title} onChange={(event) => onChange("title", event.target.value)} placeholder="Document title." />
      </Field>
      <Field label="Author">
        <input className="field" value={fields.author} onChange={(event) => onChange("author", event.target.value)} placeholder="Document author." />
      </Field>
      <Field label="Subject">
        <input className="field" value={fields.subject} onChange={(event) => onChange("subject", event.target.value)} placeholder="Document subject." />
      </Field>
      <Field label="Keywords">
        <input className="field" value={fields.keywords} onChange={(event) => onChange("keywords", event.target.value)} placeholder="one, two, three" />
      </Field>
      <Field label="Creator">
        <input className="field" value={fields.creator} onChange={(event) => onChange("creator", event.target.value)} placeholder="Creator app." />
      </Field>
      <Field label="Producer">
        <input className="field" value={fields.producer} onChange={(event) => onChange("producer", event.target.value)} placeholder="PDF producer." />
      </Field>
      <Field label="Date">
        <input className="field" value={fields.date} onChange={(event) => onChange("date", event.target.value)} placeholder="2026-01-31" />
      </Field>
    </div>
  );
}
