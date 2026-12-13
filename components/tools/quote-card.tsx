"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Note, Segmented, Slider } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { CARD_SIZES, drawQuoteCard } from "@/lib/social/cards";
import { baseName, downloadBlob } from "@/lib/utils";

type Background = "solid" | "gradient" | "image";

export default function QuoteCard() {
  const [text, setText] = useState("Simplicity is the soul of efficiency.");
  const [author, setAuthor] = useState("Austin Freeman");
  const [sizeId, setSizeId] = useState(CARD_SIZES[0].id);
  const [background, setBackground] = useState<Background>("gradient");
  const [colour, setColour] = useState("#ff6a4d");
  const [colourTwo, setColourTwo] = useState("#3b1d10");
  const [scale, setScale] = useState(100);
  const [imageName, setImageName] = useState("");
  const [error, setError] = useState("");

  const bitmap = useRef<ImageBitmap | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = CARD_SIZES.find((item) => item.id === sizeId) ?? CARD_SIZES[0];

  useEffect(
    () => () => {
      bitmap.current?.close();
      bitmap.current = null;
    },
    [],
  );

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    drawQuoteCard(element, {
      text,
      author,
      width: size.width,
      height: size.height,
      background,
      colour,
      colourTwo,
      image: background === "image" ? bitmap.current : null,
      scale: scale / 100,
    });
  }, [text, author, size, background, colour, colourTwo, scale]);

  async function addImage(files: File[]) {
    const file = files[0];
    if (!file) return;
    try {
      const decoded = await decodeImage(file);
      bitmap.current?.close();
      bitmap.current = decoded;
      setImageName(file.name);
      setBackground("image");
      setError("");
      const element = canvas.current;
      if (element) {
        drawQuoteCard(element, {
          text,
          author,
          width: size.width,
          height: size.height,
          background: "image",
          colour,
          colourTwo,
          image: decoded,
          scale: scale / 100,
        });
      }
    } catch {
      setError("This image could not be read. Try a PNG or JPG file.");
    }
  }

  async function download() {
    const element = canvas.current;
    if (!element) return;
    try {
      const blob = await canvasToBlob(element, "image/png");
      downloadBlob(blob, `${baseName(imageName) || "quote"}-card.png`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image could not be saved.");
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="flex items-center justify-center rounded-lg border border-line bg-panel-2 p-4">
          <canvas
            ref={canvas}
            aria-label="Quote card preview"
            className="max-h-[520px] w-auto max-w-full rounded shadow-sm"
          />
        </div>

        <div className="flex flex-col gap-4">
          <Field label="Quote">
            <textarea
              className="field min-h-24 text-sm"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </Field>
          <Field label="Author">
            <input
              type="text"
              className="field text-sm"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
            />
          </Field>
          <Field label="Size">
            <select
              className="field"
              value={sizeId}
              onChange={(event) => setSizeId(event.target.value)}
            >
              {CARD_SIZES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>

          <div className="space-y-2">
            <span className="label">Background</span>
            <Segmented
              label="Background"
              value={background}
              onChange={setBackground}
              options={[
                { value: "solid", label: "Solid" },
                { value: "gradient", label: "Gradient" },
                { value: "image", label: "Image" },
              ]}
            />
          </div>

          {background === "image" ? (
            <DropZone
              accept={IMAGE_ACCEPT}
              onFiles={(files) => void addImage(files)}
              compact
              title="Drop a background image"
              hint={imageName || "PNG or JPG"}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Colour">
                <input
                  type="color"
                  className="field h-10 p-1"
                  value={colour}
                  onChange={(event) => setColour(event.target.value)}
                />
              </Field>
              {background === "gradient" ? (
                <Field label="Second colour">
                  <input
                    type="color"
                    className="field h-10 p-1"
                    value={colourTwo}
                    onChange={(event) => setColourTwo(event.target.value)}
                  />
                </Field>
              ) : null}
            </div>
          )}

          <Slider
            label="Text size"
            value={scale}
            min={60}
            max={140}
            onChange={setScale}
            display={`${scale}%`}
          />

          <button type="button" className="btn btn-primary" onClick={() => void download()}>
            Download PNG
          </button>

          {error ? <Note>{error}</Note> : null}
        </div>
      </div>
    </div>
  );
}
