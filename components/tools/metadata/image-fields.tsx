import { Field } from "@/components/ui";
import type { Fields } from "./formats";

export function ImageFields({
  kind,
  fields,
  onChange,
}: {
  kind: "jpeg" | "png";
  fields: Fields;
  onChange: (key: keyof Fields, value: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Description" className="sm:col-span-2">
        <textarea
          className="field min-h-20 resize-y"
          value={fields.description}
          onChange={(event) => onChange("description", event.target.value)}
          placeholder="A short description of the image."
        />
      </Field>
      <Field label="Author">
        <input
          className="field"
          value={fields.author}
          onChange={(event) => onChange("author", event.target.value)}
          placeholder="Your name or studio."
        />
      </Field>
      <Field label="Copyright">
        <input
          className="field"
          value={fields.copyright}
          onChange={(event) => onChange("copyright", event.target.value)}
          placeholder="© 2026 Your name."
        />
      </Field>
      <Field label="Software">
        <input
          className="field"
          value={fields.software}
          onChange={(event) => onChange("software", event.target.value)}
          placeholder="App or camera name."
        />
      </Field>
      <Field label="Date">
        <input
          className="field"
          value={fields.date}
          onChange={(event) => onChange("date", event.target.value)}
          placeholder={kind === "jpeg" ? "2026:01:01 12:00:00" : "2026-01-01"}
        />
      </Field>
    </div>
  );
}
