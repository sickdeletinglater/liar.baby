# liar tools

The tool source behind [liar.baby](https://liar.baby). Each tool runs in the browser. No upload, no account.

## What is in here

```
app/
  tools/            the tool list and one page per tool
  api/              server routes for the media download tools and the Spotify lookup
  layout.tsx        bare shell: fonts and styles only
components/
  tools/            one screen per tool
  ui/               shared fields, drop zone, cards, search
lib/
  catalogue/        tool metadata, one file per kind
  audio/ video/ image/ pdf/ text/ dev/ colour/ print/ typography/ calc/ download/
types/              type stubs for untyped packages
public/data/        data files the tools read
```

This repository holds the tools only. The marketing pages, the entry check, the sitemap and the
deploy files stay out of it.

## Scripts

```bash
npm ci             # install
npm run dev        # dev server on http://127.0.0.1:3000
npm run build      # production build
npm start          # serve the production build
npm run typecheck  # tsc --noEmit
```

## Environment

The media download tools call `yt-dlp` and `ffmpeg` on the server, so both must be on `PATH`
(or set `YT_DLP_PATH` and `FFMPEG_PATH`). The Spotify lookup needs a client id and secret. Put
them in `.env.local`:

```
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
```

These stay server side. Do not add a `NEXT_PUBLIC_` prefix to them.
