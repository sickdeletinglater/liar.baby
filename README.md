# liar tools

The open source tool code behind **[liar.baby](https://liar.baby)**. Around 200 small browser tools
for images, audio, video, PDFs, text, colour, code and numbers.

Most tools run fully in the browser. A file you open stays on your device, and there is no account
and no upload step. A few download and lookup tools use a server route; those are marked in the
source.

This repository contains the tools only. The public marketing page, the entry check and the deploy
files live in a separate private project.

---

## Contents

- [Why this exists](#why-this-exists)
- [Stack](#stack)
- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Scripts](#scripts)
- [Environment](#environment)
- [Repository layout](#repository-layout)
- [How a tool works](#how-a-tool-works)
- [Add a tool](#add-a-tool)
- [Working on the code](#working-on-the-code)
- [Contributing](#contributing)
- [Report a bug or a security issue](#report-a-bug-or-a-security-issue)
- [License](#license)

---

## Why this exists

Most file tools ask you to upload a private file to an unknown server. Many ask for an account
first. These tools do the work in the tab with canvas, Web Audio, WebCodecs, WebAssembly and web
workers, so the file never leaves the device.

The rules the code follows:

- **Local first.** A tool must work with no network after the page loads, unless it is a download
  or lookup tool that says so.
- **No account, no tracking, no ads.**
- **One screen, one job.** Open a tool, set the options, get the file.
- **Small dependencies.** Add a package only when the browser cannot do the job alone.

## Stack

| Part | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript, strict |
| Media | Canvas, Web Audio, WebCodecs, web workers |
| Helpers | `pdf-lib`, `pdfjs-dist`, `fflate`, `exifr`, `jszip`, `@huggingface/transformers` |

## Requirements

- Node.js 20.9 or newer
- npm 10 or newer

## Quick start

```bash
git clone https://github.com/sickdeletinglater/liar.baby.git
cd liar.baby
npm ci
npm run dev
```

Open <http://127.0.0.1:3000>. The home page sends you to the tool list at `/tools`.

Before you open a pull request, run both checks:

```bash
npm run typecheck
npm run build
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on `http://127.0.0.1:3000` |
| `npm run build` | Build for production |
| `npm start` | Serve the production build |
| `npm run typecheck` | Run `tsc --noEmit` |

There is no linter and no test suite yet. `typecheck` and `build` are the checks that must pass.

## Environment

Most tools need no configuration. The server routes do:

```bash
# Media download tools: both binaries must be on PATH,
# or set YT_DLP_PATH and FFMPEG_PATH.
yt-dlp
ffmpeg

# Spotify lookup route
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
```

Put the keys in `.env.local`. They stay on the server. Never add a `NEXT_PUBLIC_` prefix to a
secret.

## Repository layout

```
app/
  tools/page.tsx        the tool list, with search and filters
  tools/[slug]/page.tsx one page per tool, built from the catalogue
  api/download/         server route for the media download tools
  api/spotify/lookup/   server route for the Spotify lookup tool
  layout.tsx            bare shell: fonts and styles only
components/
  tools/                one screen per tool, loaded on demand
  ui/                   shared parts: fields, drop zone, cards, search, tool shell
lib/
  catalogue/            tool metadata, one file per kind
  audio/ video/ image/  the real work for each kind
  pdf/ text/ dev/ colour/ print/ typography/ calc/ download/
types/                  type stubs for untyped packages
public/data/            data files some tools read at runtime
```

## Shared parts

`components/ui` holds the parts every tool reuses:

- `Field`, `Slider`, `Check`, `Segmented` for input
- `DropZone` for a file input
- `CopyButton`, `Stats`, `Note` for output and hints
- `ToolCard`, `ToolSearch`, `ToolsBrowser` for the catalogue
- `ToolMount` loads the screen for a slug


## How a tool works

1. `lib/catalogue/<kind>.ts` holds the metadata: name, summary, category, keywords and the FAQ
   shown under the tool.
2. `lib/catalogue/index.ts` joins all kinds into one list. The library and the `/tools` page read
   that list, and `generateStaticParams` builds one page per tool.
3. `components/ui/tool-mount.tsx` maps a slug to its screen with `next/dynamic`, so the browser
   only downloads the code for the tool you open.
4. `components/tools/<slug>.tsx` is the screen itself.
5. `lib/<kind>/` holds the plain functions the screen calls. Keep the heavy work outside React.

## Add a tool

A new tool is five small changes.

**1. Write the screen.** Create `components/tools/my-tool.tsx` with a default export.

```tsx
"use client";

import { useState } from "react";

export default function MyTool() {
  const [value, setValue] = useState("");

  return (
    <section>
      <input value={value} onChange={(event) => setValue(event.target.value)} />
    </section>
  );
}
```

**2. Put the logic in `lib/`.** Add `lib/text/my-tool.ts` for anything that is not React: parsing,
conversion, file handling. Pure functions are easy to check and easy to reuse.

**3. Register the screen.** Add one line to `components/ui/tool-mount.tsx`:

```ts
"my-tool": dynamic(() => import("../tools/my-tool"), { loading, ssr: false }),
```

**4. Add the metadata.** Add one object to the right file in `lib/catalogue/`:

```ts
{
  slug: "my-tool",
  name: "My Tool",
  seoTitle: "My Tool – Short description",
  tagline: "One line that says what it does.",
  description: "Two or three sentences. What goes in, what comes out, what runs where.",
  category: "text",
  keywords: ["my tool", "another search phrase"],
  faq: [
    { q: "A common question?", a: "A short, honest answer." },
    { q: "Another?", a: "Another short answer." },
  ],
},
```

**5. Check it.**

```bash
npm run dev      # open /tools/my-tool
npm run typecheck
npm run build
```

Guidelines for a tool that gets merged:

- It works on a phone as well as on a desktop.
- It handles a bad input with a clear message, not a crash.
- Big files do not freeze the page; use a worker or a stream.
- The file is never sent to a server unless the tool is clearly a server tool.
- Labels and messages use plain words. No jargon.
- It follows the look of the other tools: `clay`, `chip`, `btn` and the shared field parts in
  `components/ui`.

## Working on the code

- TypeScript runs in strict mode. Do not use `any`; write the type or infer it.
- Keep components small. Put the work in `lib/` and keep the screen thin.
- Prefer the browser API to a package. If you need a package, say why in the pull request.
- Use the existing helpers in `lib/utils.ts` and `components/ui` before you add a new one.
- Comment the odd parts, not the obvious ones.

## Contributing

Pull requests are welcome, and so are bug reports and tool ideas. You do not need to be a Next.js
expert to help.

**Good first contributions**

- Fix a wrong result or a confusing message in one tool.
- Add a missing file format or an option that people ask for.
- Improve keyboard support, labels or contrast.
- Add a test case or a note to the README.

**Send a pull request**

1. Open an issue first for a new tool or a large change, so no work is wasted.
2. Fork the repository and make a branch: `git switch -c fix/case-converter-empty-input`.
3. Make one focused change. Do not mix a fix with a refactor.
4. Run `npm run typecheck` and `npm run build`.
5. Write the pull request in two parts: what changed, and why. Add a screenshot or a short clip
   for a visible change.
6. Respond to review notes with a new commit. Do not force push over a review.

**Commit messages** are short and in the imperative mood:

```
add webp output to the image converter
fix empty input in the case converter
update the json formatter keywords
```

**What is likely to be declined**

- A tool that uploads a file by default.
- A new dependency that does what the browser already does.
- Analytics, tracking pixels, ads or popups.
- A redesign of the shared parts in the same pull request as a tool fix.

By taking part you agree to keep the discussion civil and useful. Attack the code, not the person.

## Report a bug or a security issue

- **Bug or tool idea:** open an issue. Say which tool, what you did, what you expected and what
  happened. A sample file helps.
- **Security problem:** do not open a public issue. Contact the maintainer through the GitHub
  profile of this repository and give the steps to reproduce. You get an answer before any public
  write up.

## License

There is no license file in this repository yet, so the default copyright rules apply. Ask the
maintainer before you reuse the code in another product. A license will be added before that
changes.
