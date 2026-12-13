import type { Tool } from "@/lib/tools";

export const featuredTools: Tool[] = [
  {
    slug: "file-converter",
    name: "File Converter",
    seoTitle: "File Converter – Images, Audio, Video and PDF",
    tagline: "Drop any file and pick a new format.",
    description:
      "Drop an image, an audio file, a video or a PDF. The tool reads the file type, offers the formats that fit, and converts on your device. Images become PNG, JPG, WebP or AVIF, audio becomes MP3 or WAV, video becomes GIF, and PDF pages become images.",
    category: "files",
    also: ["image", "audio", "video"],
    keywords: [
      "file converter",
      "convert a file",
      "mp3 to wav",
      "wav to mp3",
      "mp4 to gif",
      "pdf to png",
      "image converter",
      "any file converter",
    ],
    faq: [
      {
        q: "Which files does it take?",
        a: "Images, audio, video and PDF. The tool reads the type from the file, so you do not pick a converter first.",
      },
      {
        q: "Which formats can I get?",
        a: "Images: PNG, JPG, WebP and AVIF when the browser can write it. Audio: MP3 at 128, 192 or 320 kbps, and WAV. Video: GIF. PDF: PNG or JPG pages.",
      },
      {
        q: "Is my file uploaded?",
        a: "No. The conversion runs in the tab. Your file stays on this device.",
      },
      {
        q: "Why is a long video slow to turn into a GIF?",
        a: "Each frame is drawn and encoded in the tab, and the tool caps a GIF at 120 frames. Lower the frame rate or the width for a faster run.",
      },
    ],
  },
  {
    slug: "background-remover",
    name: "Background Remover",
    seoTitle: "Background Remover – AI Transparent PNG",
    tagline: "Remove the background from an image.",
    description:
      "Remove a background with the RMBG-1.4 model. The model downloads once, then cuts the subject out of the image. Save a transparent PNG.",
    category: "image",
    keywords: [
      "background remover",
      "remove background",
      "transparent png",
      "image background eraser",
      "cutout tool",
    ],
    faq: [
      {
        q: "Which image formats work?",
        a: "PNG, JPG and WebP. The result is always a PNG with an alpha channel.",
      },
      {
        q: "Why does the first run take longer?",
        a: "The browser downloads the RMBG-1.4 model on first use. Later runs use the cached model and start faster.",
      },
      {
        q: "Is the PNG really transparent?",
        a: "Yes. Removed pixels are fully transparent. The checkerboard is just the preview backdrop.",
      },
      {
        q: "Does this use my GPU?",
        a: "It tries WebGPU first, then falls back to WebAssembly, so an older graphics card still works.",
      },
    ],
  },
  {
    slug: "image-converter",
    name: "Image Converter",
    seoTitle: "Image Converter – PNG, JPG, WebP and AVIF",
    tagline: "Convert images between PNG, JPG, WebP and AVIF.",
    description:
      "Convert PNG, JPG, WebP and AVIF images. Set quality and size, rename files and download the results.",
    category: "image",
    keywords: [
      "image converter",
      "png to jpg",
      "jpg to webp",
      "webp converter",
      "convert image online",
    ],
    faq: [
      {
        q: "Which formats can I convert to?",
        a: "PNG, JPG, WebP and AVIF. AVIF only shows up if your browser can encode it.",
      },
      {
        q: "Does conversion change the image size?",
        a: "JPG and WebP lose detail at low quality, so files shrink. PNG is lossless and often comes out bigger than the source.",
      },
      {
        q: "Can I only rename a file?",
        a: "Yes. Pick Keep original, change the name, and it saves again without a new encode.",
      },
    ],
  },
  {
    slug: "image-compressor",
    name: "Image Compressor",
    seoTitle: "Image Compressor and Resizer – Reduce Image Size",
    tagline: "Resize and compress an image, then download it.",
    description:
      "Compress and resize JPG, PNG and WebP images. Compare the original and new file size, then download the smaller file.",
    category: "image",
    keywords: [
      "image compressor",
      "compress image",
      "resize image",
      "reduce image size",
      "webp compressor",
    ],
    faq: [
      {
        q: "How much can I reduce the file size?",
        a: "Usually 50–90% at WebP quality 0.75 and 1600 px wide. Very detailed photos move less.",
      },
      {
        q: "Does compression remove EXIF data?",
        a: "Yes. The canvas export writes a fresh file, so EXIF and GPS go with it.",
      },
      {
        q: "What happens to transparent PNGs?",
        a: "PNG stays lossless. JPG paints transparent areas white. Use PNG or WebP if you need the alpha.",
      },
    ],
  },
  {
    slug: "qr-code",
    name: "QR Code Generator",
    seoTitle: "QR Code Generator – Free PNG and SVG QR Codes",
    tagline: "Make a QR code and download it as PNG or SVG.",
    description:
      "Generate a QR code from any text or URL. Set colors, size and error correction, then download a PNG or SVG. Free, no signup, no expiry.",
    category: "image",
    keywords: [
      "qr code generator",
      "free qr code",
      "url to qr code",
      "qr code png",
      "qr code svg",
    ],
    faq: [
      {
        q: "Do the QR codes expire?",
        a: "No. The text lives in the code. Nothing here expires, and we do not keep a copy.",
      },
      {
        q: "Which error correction level should I use?",
        a: "M is fine for screens. Go Q or H if the code might get dirty, covered, or printed small.",
      },
      {
        q: "Can I use the code in print?",
        a: "Yes. Take the SVG, keep the background light, and leave the margin around the code alone.",
      },
    ],
  },
  {
    slug: "base64",
    name: "Base64 Encoder / Decoder",
    seoTitle: "Base64 Encoder and Decoder – Text and Files",
    tagline: "Encode text or files to Base64, or decode Base64.",
    description:
      "Encode UTF-8 text and files to Base64, or decode Base64 to text and download the result. Copy or save the output.",
    category: "text",
    keywords: [
      "base64 encoder",
      "base64 decoder",
      "base64 to text",
      "file to base64",
      "data url",
    ],
    faq: [
      {
        q: "Does Base64 encrypt my data?",
        a: "No. It is an encoding, and anyone can reverse it. Use it to move data, not to hide it.",
      },
      {
        q: "Why does the output look different for files?",
        a: "File mode gives you raw Base64. Turn on the data URL prefix when you need the file type in the string.",
      },
      {
        q: "Is there a size limit?",
        a: "Nothing hard-coded, but huge files eat memory and stall the tab. Under 20 MB is comfortable.",
      },
    ],
  },
  {
    slug: "binary-text",
    name: "Binary ↔ Text Converter",
    seoTitle: "Binary to Text Converter – UTF-8 Binary Translator",
    tagline: "Convert text to binary and binary back to text.",
    description:
      "Convert text to binary and binary to text with full UTF-8 support. Check the input, copy the result and see the byte count instantly.",
    category: "text",
    keywords: [
      "binary to text",
      "text to binary",
      "binary translator",
      "utf-8 binary converter",
      "binary decoder",
    ],
    faq: [
      {
        q: "How is text turned into binary?",
        a: "Each character becomes UTF-8 bytes and each byte becomes eight bits, with spaces between them so it is readable.",
      },
      {
        q: "Why do accented letters give more than 8 bits?",
        a: "ASCII is one byte. Accented letters and most non-Latin characters take two to four bytes. Each byte still prints as eight bits.",
      },
      {
        q: "What makes a binary input invalid?",
        a: "Anything other than 0 and 1, a length that is not a multiple of 8, or bytes that are not valid UTF-8. It points at the first problem.",
      },
    ],
  },
  {
    slug: "case-converter",
    name: "Case Converter",
    seoTitle: "Case Converter – camelCase, snake_case and Title Case",
    tagline: "Change text to upper, lower, title, camel, snake or kebab case.",
    description:
      "Convert text case: UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case and kebab-case. Copy any result.",
    category: "text",
    keywords: [
      "case converter",
      "camelcase converter",
      "snake case",
      "title case converter",
      "uppercase lowercase",
    ],
    faq: [
      {
        q: "Does it keep my line breaks?",
        a: "Yes for upper, lower, title and sentence case. Programming cases flatten it into one line by design.",
      },
      {
        q: "How are words detected?",
        a: "Spaces, underscores, hyphens, dots, slashes and camel humps. Acronyms stay in one piece.",
      },
      {
        q: "Does it keep punctuation?",
        a: "Yes. Punctuation stays where it is, and only the letters change case.",
      },
    ],
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    seoTitle: "JSON Formatter and Validator – Format, Minify, Check",
    tagline: "Format, minify and validate JSON.",
    description:
      "Format or minify JSON. Find syntax errors fast, sort keys, and copy or download the clean result.",
    category: "developer",
    keywords: [
      "json formatter",
      "json validator",
      "json beautifier",
      "minify json",
      "json pretty print",
    ],
    faq: [
      {
        q: "Does it accept comments or JSON5?",
        a: "No. It parses strict JSON, so a comment or a single quote shows up as a syntax error.",
      },
      {
        q: "Does formatting change the data?",
        a: "No. Only whitespace moves. Keys keep their order unless Sort keys is on.",
      },
      {
        q: "Why is my JSON invalid?",
        a: "Trailing commas and single quotes are the usual suspects. The parser's message includes the position.",
      },
    ],
  },
  {
    slug: "url-encoder",
    name: "URL Encoder / Decoder",
    seoTitle: "URL Encoder and Decoder – Percent Encoding",
    tagline: "Encode or decode a URL.",
    description:
      "Encode and decode URLs and query values with percent encoding. Use component or full URL mode, copy the result and check the output at once.",
    category: "developer",
    keywords: [
      "url encoder",
      "url decoder",
      "percent encoding",
      "encode uri component",
      "url escape",
    ],
    faq: [
      {
        q: "Component or Full URL: which one?",
        a: "Component for a single value such as a search term. Full URL when you have a complete address and want : / ? and & kept.",
      },
      {
        q: "Why does a space become %20?",
        a: "A space is not legal in a URL, so it becomes %20. In a query string, + often means the same thing.",
      },
      {
        q: "Does decoding fix broken URLs?",
        a: "It reverses valid escapes. A stray % or a broken byte gets an error instead of quietly corrupting the string.",
      },
    ],
  },
  {
    slug: "color-converter",
    name: "Color Converter",
    seoTitle: "Color Converter – HEX, RGB and HSL",
    tagline: "Convert a color between HEX, RGB and HSL.",
    description:
      "Convert a HEX, RGB or HSL color to the other formats. Copy each value, preview the color and check contrast against black and white text.",
    category: "developer",
    keywords: [
      "color converter",
      "hex to rgb",
      "rgb to hsl",
      "hex to hsl",
      "color picker converter",
    ],
    faq: [
      {
        q: "Which HEX formats can I paste?",
        a: "Three, four, six and eight digits, with or without the #. Alpha survives in the eight-digit output.",
      },
      {
        q: "What does the contrast ratio mean?",
        a: "It compares the color with black or white text. 4.5:1 passes AA for body text, 7:1 passes AAA.",
      },
      {
        q: "Can I paste a colour name?",
        a: "Hex, rgb() and hsl() values work. A name such as tomato is not parsed.",
      },
    ],
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    seoTitle: "UUID v4 Generator – Random UUIDs",
    tagline: "Generate random UUIDs.",
    description:
      "Generate one or many random UUID v4 values. Use upper case, braces or no hyphens, then copy or download the list. Values come from a secure random source.",
    category: "security",
    keywords: [
      "uuid generator",
      "guid generator",
      "uuid v4",
      "random uuid",
      "generate uuid",
    ],
    faq: [
      {
        q: "Are the UUIDs random and unique?",
        a: "They come from the browser's secure random source. A collision is theoretically possible and practically never happens.",
      },
      {
        q: "What is a v4 UUID?",
        a: "122 random bits, plus fixed version and variant bits. It is the default for database keys and request IDs.",
      },
      {
        q: "Can I make v7 UUIDs?",
        a: "This generator makes v4 only. A v7 value needs a timestamp prefix, which this tool does not add.",
      },
    ],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    seoTitle: "Password Generator – Strong Random Passwords",
    tagline: "Generate random passwords.",
    description:
      "Generate strong passwords with your chosen length and character sets. See the entropy and copy the result.",
    category: "security",
    keywords: [
      "password generator",
      "strong password",
      "random password",
      "secure password generator",
      "password strength",
    ],
    faq: [
      {
        q: "Is this password generator safe?",
        a: "The crypto API picks the characters, so every password comes from a secure random source.",
      },
      {
        q: "How long should a password be?",
        a: "16 characters is a good floor for anything that matters. Add length before you add symbols.",
      },
      {
        q: "What does the entropy value mean?",
        a: "It is the count of random bits. Each bit doubles the guesses an attacker needs. 80+ is solid, 128+ is overkill for most logins.",
      },
    ],
  },
  {
    slug: "word-counter",
    name: "Word Counter",
    seoTitle: "Word Counter – Words, Characters and Reading Time",
    tagline: "Count words and characters, and see reading time.",
    description:
      "Count words, characters, sentences, paragraphs and lines as you type. See reading time, speaking time and the most used words.",
    category: "text",
    keywords: [
      "word counter",
      "character counter",
      "reading time",
      "word count",
      "text stats",
    ],
    faq: [
      {
        q: "Can I paste a long document?",
        a: "Yes. The counts update as you type or paste, chapter, essay or whole article.",
      },
      {
        q: "How is reading time calculated?",
        a: "At 200 words a minute. Speaking time uses 150 words a minute.",
      },
      {
        q: "What counts as a word?",
        a: "A run of non-space characters.",
      },
    ],
  },
  {
    slug: "text-diff",
    name: "Text Diff",
    seoTitle: "Text Diff – Compare Two Texts Line by Line",
    tagline: "Compare two texts and see every changed line.",
    description:
      "Compare two texts line by line. See added and removed lines with numbers, copy a patch and download the result.",
    category: "text",
    keywords: [
      "text diff",
      "compare text",
      "diff checker",
      "text comparison",
      "patch",
    ],
    faq: [
      {
        q: "Does it compare words or lines?",
        a: "Lines. Changed words are not highlighted in this version.",
      },
      {
        q: "What is the patch format?",
        a: "Added lines start with +, removed lines with -, and the rest with two spaces.",
      },
      {
        q: "Is there a size limit?",
        a: "Very large inputs fall back to a wholesale replace above the diff table limit.",
      },
    ],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    seoTitle: "Regex Tester – Test Regular Expressions",
    tagline: "Test a pattern and see every match.",
    description:
      "Test regular expressions against your own text. Toggle flags, see every match and its capture groups, and copy the results.",
    category: "developer",
    keywords: [
      "regex tester",
      "regular expression",
      "regex online",
      "regex matches",
      "regex groups",
    ],
    faq: [
      {
        q: "Which flags can I use?",
        a: "g, i, m, s and u.",
      },
      {
        q: "Are matches limited?",
        a: "The list stops at 500 matches so the tab stays responsive.",
      },
      {
        q: "Why does an empty pattern show no matches?",
        a: "An empty pattern is treated as no pattern.",
      },
    ],
  },
  {
    slug: "http-status",
    name: "HTTP Status Codes",
    seoTitle: "HTTP Status Codes – Searchable Reference",
    tagline: "Search HTTP codes and their meanings.",
    description:
      "Look up HTTP status codes from 100 to 511. Search by code, name or meaning, and read what each one says.",
    category: "developer",
    keywords: ["http status codes", "http status", "status code list", "404", "500"],
    faq: [
      {
        q: "Can I copy a code with its meaning?",
        a: "Yes. Each row shows the code, the name and the meaning together, so you can select the line and paste it.",
      },
      {
        q: "Which codes are included?",
        a: "Common 1xx, 2xx, 3xx, 4xx and 5xx codes. It is a reference, not a full registry.",
      },
      {
        q: "Can I search by meaning?",
        a: "Yes. Type a code, a name or a word from the meaning.",
      },
    ],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    seoTitle: "JWT Decoder – Inspect a Token",
    tagline: "Read a JWT.",
    description:
      "Decode a JWT header and payload. See issued, expiry and not-before times, and copy each part. The signature is not verified.",
    category: "developer",
    keywords: ["jwt decoder", "jwt", "decode jwt", "json web token", "token inspector"],
    faq: [
      {
        q: "Does this verify the token?",
        a: "No. It decodes the header and payload. The signature is shown but not checked.",
      },
      {
        q: "Why can I read a JWT without a key?",
        a: "The header and payload are base64url encoded, not encrypted.",
      },
      {
        q: "What do exp and nbf mean?",
        a: "exp is the expiry time and nbf is the not-before time, in seconds since the Unix epoch.",
      },
    ],
  },
  {
    slug: "meta-tag-generator",
    name: "Meta Tag Generator",
    seoTitle: "Meta Tag Generator – SEO and Social Tags",
    tagline: "Generate meta tags for a page.",
    description:
      "Build title, description, canonical, Open Graph and Twitter tags for a page. Copy the tags into your HTML head. No account.",
    category: "developer",
    keywords: [
      "meta tag generator",
      "open graph",
      "twitter cards",
      "seo tags",
      "html meta tags",
    ],
    faq: [
      {
        q: "Where do I put the tags?",
        a: "Inside the head of your HTML page.",
      },
      {
        q: "Do empty fields appear?",
        a: "No. Only filled fields are added.",
      },
      {
        q: "Are the values escaped?",
        a: "Yes. Quotes and angle brackets are escaped for HTML attributes.",
      },
    ],
  },
  {
    slug: "px-to-rem",
    name: "PX to REM Converter",
    seoTitle: "PX to REM Converter – Pixel to Rem Calculator",
    tagline: "Convert pixels to rem and back.",
    description:
      "Convert pixels to rem and rem to pixels with a custom root size. Copy the result or use the quick reference.",
    category: "developer",
    keywords: ["px to rem", "rem to px", "pixel converter", "rem calculator", "css units"],
    faq: [
      {
        q: "What root size should I use?",
        a: "16px is the browser default. Use your project's root size if it is different.",
      },
      {
        q: "How many decimals?",
        a: "Up to four, with trailing zeros removed.",
      },
      {
        q: "Does it handle decimals?",
        a: "Yes. Use a dot or a comma.",
      },
    ],
  },
  {
    slug: "contrast-checker",
    name: "Contrast Checker",
    seoTitle: "Contrast Checker – WCAG AA and AAA Test",
    tagline: "Check text and background contrast.",
    description:
      "Check the contrast between text and background colors. See the ratio and AA or AAA results for normal and large text.",
    category: "developer",
    keywords: [
      "contrast checker",
      "wcag contrast",
      "color contrast",
      "aa aaa",
      "accessibility",
    ],
    faq: [
      {
        q: "What ratio passes AA?",
        a: "4.5:1 for normal text and 3:1 for large text.",
      },
      {
        q: "What ratio passes AAA?",
        a: "7:1 for normal text and 4.5:1 for large text.",
      },
      {
        q: "Which colors can I enter?",
        a: "Three or six digit hex values.",
      },
    ],
  },
  {
    slug: "audio-editor",
    name: "Audio Editor",
    seoTitle: "Audio Editor – Pitch, Speed, Bass and Treble",
    tagline: "Change pitch, speed, tone and trim audio.",
    description:
      "Edit audio. Change pitch and speed separately, adjust bass, treble and volume, trim the ends, add fades and download a WAV.",
    category: "audio",
    keywords: [
      "audio editor",
      "pitch shifter",
      "speed changer",
      "bass boost",
      "treble",
      "audio trimmer",
    ],
    faq: [
      {
        q: "Does pitch keep the same speed?",
        a: "Yes. Pitch and speed are separate controls.",
      },
      {
        q: "What formats can I open?",
        a: "Anything your browser can decode, usually MP3, WAV, M4A, AAC and OGG.",
      },
      {
        q: "What do I get back?",
        a: "A 16-bit PCM WAV file with the pitch, speed, tone, volume, fades and trim you set.",
      },
    ],
  },
  {
    slug: "metadata-changer",
    name: "File Metadata Changer",
    seoTitle: "File Metadata Changer – Edit Images, Audio and PDF Tags",
    tagline: "Edit image, audio and PDF metadata.",
    description:
      "Change title, artist, album, cover art, description, author, copyright and other tags in JPG, PNG, PDF, MP3, FLAC and WAV files. Image pixels, audio and PDF pages stay in place.",
    category: "image",
    keywords: [
      "metadata changer",
      "exif editor",
      "png metadata",
      "jpg metadata",
      "image metadata",
      "mp3 metadata",
      "flac metadata",
      "audio tags",
      "cover art",
      "pdf metadata",
    ],
    faq: [
      {
        q: "Which files can I change?",
        a: "JPG, PNG, PDF, MP3, FLAC and WAV. Formats with no supported metadata editor are left unchanged.",
      },
      {
        q: "Does it change the image or audio?",
        a: "No. It changes the metadata block. Image pixels, audio and PDF pages stay in place.",
      },
      {
        q: "Can I change cover art?",
        a: "Yes, for MP3 and FLAC. WAV and PDF have no standard cover field.",
      },
    ],
  },
  {
    slug: "spotify-isrc",
    name: "Spotify ISRC and UPC",
    seoTitle: "Spotify ISRC and UPC Lookup – Get the Code From a Link",
    tagline: "Find the ISRC and album UPC of a Spotify track or album.",
    description:
      "Paste a Spotify track or album link to get its codes from the Spotify API. A track gives an ISRC and the UPC of its album. An album gives its UPC. You can also paste an ISRC or a UPC to find the track or album. One button copies a code.",
    category: "audio",
    keywords: [
      "spotify isrc",
      "spotify upc",
      "isrc lookup",
      "upc lookup",
      "spotify link to isrc",
      "music isrc finder",
    ],
    faq: [
      {
        q: "What is an ISRC?",
        a: "An ISRC is a short code that names one recording. Shops and rights systems use it to tell two versions of the same song apart.",
      },
      {
        q: "What is a UPC?",
        a: "A UPC is the barcode of a release, such as an album or a single. ISRC is per recording, UPC is per release.",
      },
      {
        q: "Where do the codes come from?",
        a: "From the Spotify API. They are the codes Spotify holds for that track or album.",
      },
      {
        q: "Why is there no code?",
        a: "Spotify has no code for every podcast, very new release or some albums. Try the link of the album instead.",
      },
    ],
  },
  {
    slug: "timestamp-converter",
    name: "Unix Timestamp Converter",
    seoTitle: "Unix Timestamp Converter – Unix Time to Date and Back",
    tagline: "Change a Unix timestamp into a date, or a date into a timestamp.",
    description:
      "Convert Unix time to a date and a date back to Unix time. Shows ISO 8601, UTC, your local time and a relative time such as 3 hours ago. Seconds and milliseconds both work.",
    category: "developer",
    keywords: [
      "unix timestamp converter",
      "epoch converter",
      "timestamp to date",
      "date to timestamp",
      "unix time",
      "iso 8601",
    ],
    faq: [
      {
        q: "Does it use seconds or milliseconds?",
        a: "Both. A 10 digit number is read as seconds and a 13 digit number as milliseconds. You can set the unit yourself.",
      },
      {
        q: "Which time zone is the result?",
        a: "The page shows UTC and the time zone of your computer. Unix time itself has no time zone.",
      },
      {
        q: "Can I convert a date to Unix time?",
        a: "Yes. Paste a date and time, and the page shows the matching Unix value in both units.",
      },
    ],
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    seoTitle: "Hash Generator – SHA-1, SHA-256, SHA-384 and SHA-512",
    tagline: "Make a SHA hash of some text.",
    description:
      "Hash text with SHA-1, SHA-256, SHA-384 or SHA-512. Copy any result. Good for checksums and for comparing two pieces of text.",
    category: "security",
    keywords: [
      "hash generator",
      "sha256 generator",
      "sha1 hash",
      "sha512",
      "checksum tool",
      "text hash",
    ],
    faq: [
      {
        q: "Which hash should I use?",
        a: "SHA-256 for most work. SHA-1 is old and weak, so use it only to match an old checksum.",
      },
      {
        q: "Can I use this for passwords?",
        a: "No. A fast hash is easy to guess in bulk. Password storage needs a slow hash such as Argon2 or bcrypt.",
      },
      {
        q: "Can I check a known value?",
        a: "Yes. The SHA-256 of an empty input is e3b0c44298fc1c149afbf4c8996fb924, which is a quick test of the tool.",
      },
    ],
  },
  {
    slug: "slug-generator",
    name: "URL Slug Generator",
    seoTitle: "URL Slug Generator – Clean Slugs From Any Text",
    tagline: "Turn a title into a clean URL slug.",
    description:
      "Make a URL slug from a title or a sentence. Set the separator, drop accents and small words, and set a maximum length. Copy the slug in a click.",
    category: "text",
    keywords: [
      "slug generator",
      "url slug",
      "seo slug",
      "permalink generator",
      "url friendly text",
    ],
    faq: [
      {
        q: "What is a slug?",
        a: "The last part of a web address that names the page, such as best-laptops-2026.",
      },
      {
        q: "Why drop the accents?",
        a: "Some systems do not read accented letters well in a web address. Removing them keeps the link safe to share.",
      },
      {
        q: "Does it change my text?",
        a: "No. It only makes the slug from your text. The original stays as you typed it.",
      },
    ],
  },
  {
    slug: "csv-json",
    name: "CSV to JSON Converter",
    seoTitle: "CSV to JSON Converter – and JSON to CSV",
    tagline: "Convert CSV to JSON, or JSON to CSV.",
    description:
      "Convert CSV to JSON and JSON to CSV. It reads quoted fields, commas, semicolons and tabs, so files from a spreadsheet work as they are. Copy or download the result.",
    category: "developer",
    keywords: [
      "csv to json",
      "json to csv",
      "convert csv",
      "spreadsheet to json",
      "csv converter",
    ],
    faq: [
      {
        q: "Does it keep the numbers as numbers?",
        a: "CSV has no types, so every value becomes text in the JSON. Change the fields you need to numbers after the convert.",
      },
      {
        q: "Can it read my delimiter?",
        a: "Yes. It checks for comma, semicolon and tab and picks the one your file uses.",
      },
      {
        q: "Can I convert a file with a header row?",
        a: "Yes. The header row becomes the JSON keys, and JSON to CSV writes a header row back out.",
      },
    ],
  },
  {
    slug: "tap-tempo",
    name: "Tap Tempo",
    seoTitle: "Tap Tempo – Find the BPM of a Song",
    tagline: "Tap along to a song and get its BPM.",
    description:
      "Tap the button in time with a song and the page shows the tempo in beats per minute. It averages your last eight taps and starts again after a short pause.",
    category: "audio",
    keywords: ["tap tempo", "bpm finder", "find bpm", "tempo counter", "beat counter"],
    faq: [
      {
        q: "How many taps do I need?",
        a: "Four or more. More taps make the average steadier.",
      },
      {
        q: "Why did the count reset?",
        a: "A pause of more than 2.5 seconds starts a new count, so a missed beat does not spoil the result.",
      },
      {
        q: "What is a typical tempo?",
        a: "Pop and rock sit near 90 to 130 BPM. Hip-hop often runs slower, and drum and bass near 174.",
      },
    ],
  },
];
