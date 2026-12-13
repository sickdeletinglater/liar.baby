import type { PdfTags } from "@/lib/pdf/metadata";
import { EMPTY, type Fields } from "./formats";

export function pdfFields(tags: PdfTags): Fields {
  return {
    ...EMPTY,
    title: tags.title,
    author: tags.author,
    subject: tags.subject,
    keywords: tags.keywords,
    creator: tags.creator,
    producer: tags.producer,
    date: tags.date,
  };
}

export function fieldsToPdf(fields: Fields): PdfTags {
  return {
    title: fields.title,
    author: fields.author,
    subject: fields.subject,
    keywords: fields.keywords,
    creator: fields.creator,
    producer: fields.producer,
    date: fields.date,
  };
}
