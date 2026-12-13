import { PDFDocument } from "pdf-lib";

export type PdfTags = {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  date: string;
};

const dateValue = (value: Date | undefined): string =>
  value && !Number.isNaN(value.getTime()) ? value.toISOString().slice(0, 10) : "";

export async function readPdf(bytes: Uint8Array): Promise<PdfTags> {
  const document = await PDFDocument.load(bytes, { updateMetadata: false });
  return {
    title: document.getTitle() ?? "",
    author: document.getAuthor() ?? "",
    subject: document.getSubject() ?? "",
    keywords: document.getKeywords() ?? "",
    creator: document.getCreator() ?? "",
    producer: document.getProducer() ?? "",
    date: dateValue(document.getCreationDate()),
  };
}

export async function writePdf(bytes: Uint8Array, tags: PdfTags): Promise<Uint8Array> {
  const document = await PDFDocument.load(bytes, { updateMetadata: false });
  document.setTitle(tags.title.trim());
  document.setAuthor(tags.author.trim());
  document.setSubject(tags.subject.trim());
  document.setKeywords(
    tags.keywords.trim()
      ? tags.keywords
          .split(/[,;]+/)
          .map((value) => value.trim())
          .filter(Boolean)
      : [],
  );
  document.setCreator(tags.creator.trim());
  document.setProducer(tags.producer.trim());
  if (tags.date.trim()) {
    const date = new Date(`${tags.date.trim()}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) throw new Error("Use a date like 2026-01-31.");
    document.setCreationDate(date);
    document.setModificationDate(date);
  }
  return document.save();
}
