import type { AudioTags, CoverImage } from "@/lib/audio/metadata";
import { EMPTY, type CoverState, type Fields } from "./formats";

export function audioFields(tags: AudioTags): Fields {
  return {
    ...EMPTY,
    title: tags.title,
    artist: tags.artist,
    album: tags.album,
    albumArtist: tags.albumArtist,
    year: tags.year,
    genre: tags.genre,
    comment: tags.comment,
    copyright: tags.copyright,
    track: tags.track,
    composer: tags.composer,
  };
}

export function fieldsToAudio(fields: Fields, cover: CoverState | null): AudioTags {
  return {
    title: fields.title,
    artist: fields.artist,
    album: fields.album,
    albumArtist: fields.albumArtist,
    year: fields.year,
    genre: fields.genre,
    comment: fields.comment,
    copyright: fields.copyright,
    track: fields.track,
    composer: fields.composer,
    cover: cover ? { data: cover.data, mime: cover.mime } satisfies CoverImage : null,
  };
}
