import type { Tool } from "@/lib/tools";

export const nerdTools: Tool[] = [
  {
    slug: "braille-converter",
    name: "Braille Converter",
    seoTitle: "Braille Converter – Text to Unicode Braille",
    tagline: "Translate text to braille and back.",
    description:
      "Convert text to grade 1 Unicode braille and decode braille back to text. Use the dot keyboard, copy the result or download it.",
    category: "nerd",
    keywords: [
      "braille converter",
      "text to braille",
      "unicode braille",
      "braille translator",
      "grade 1 braille",
    ],
    faq: [
      {
        q: "Which braille standard is used?",
        a: "Unified English Braille, grade 1. The output uses one Unicode cell per letter.",
      },
      {
        q: "Can I type braille without a keyboard?",
        a: "Yes. Switch to To text and use the six dot buttons, then insert the cell.",
      },
      {
        q: "Can I copy the braille text?",
        a: "Yes. Copy the result, or download it as a text file.",
      },
    ],
  },
  {
    slug: "ipa-transcriber",
    name: "IPA Transcription",
    seoTitle: "IPA Transcription – English to IPA",
    tagline: "Turn English text into IPA.",
    description:
      "Transcribe English text to the International Phonetic Alphabet. Common words use a pronunciation dictionary; other words use a marked estimate.",
    category: "nerd",
    keywords: [
      "ipa transcription",
      "english to ipa",
      "phonetic transcription",
      "international phonetic alphabet",
      "pronunciation guide",
    ],
    faq: [
      {
        q: "Which accent is used?",
        a: "The dictionary follows General American. Stress marks show primary and secondary stress.",
      },
      {
        q: "Why are some words marked as a guess?",
        a: "The bundled dictionary does not have every word. Those words use a spelling-based estimate.",
      },
      {
        q: "Can I copy the IPA?",
        a: "Yes. Copy the whole transcription, or download it as a text file.",
      },
    ],
  },
  {
    slug: "morse-code",
    name: "Morse Code",
    seoTitle: "Morse Code – Encode, Decode and Listen",
    tagline: "Translate text to Morse code and hear it.",
    description:
      "Encode text to Morse code or decode dots and dashes back to text. Set the speed and play the code as an audio tone.",
    category: "nerd",
    keywords: [
      "morse code",
      "morse translator",
      "morse encoder",
      "morse decoder",
      "morse audio",
    ],
    faq: [
      {
        q: "How do I separate words?",
        a: "Use a space between letters and a slash between words. The decoder also accepts long pauses.",
      },
      {
        q: "What does WPM mean?",
        a: "Words per minute. A higher value makes the dots, dashes and gaps shorter.",
      },
      {
        q: "Which characters are supported?",
        a: "Letters, digits and common punctuation. A character with no Morse form is skipped.",
      },
    ],
  },
  {
    slug: "nato-phonetic",
    name: "NATO Phonetic",
    seoTitle: "NATO Phonetic – Spell Words with the NATO Alphabet",
    tagline: "Spell text with Alfa, Bravo, Charlie and the rest.",
    description:
      "Encode text and digits with the NATO phonetic alphabet, or decode NATO words back to text. Copy or download the result.",
    category: "nerd",
    keywords: [
      "nato phonetic",
      "nato alphabet",
      "phonetic spelling",
      "alfa bravo",
      "radio alphabet",
    ],
    faq: [
      {
        q: "Which words are used?",
        a: "The standard NATO alphabet, from Alfa and Bravo to Zulu, plus the digits Zero to Nine.",
      },
      {
        q: "Can I decode a spelled call sign?",
        a: "Yes. Switch to Decode and paste the NATO words. A slash marks a space.",
      },
      {
        q: "Can I copy the result?",
        a: "Yes. Copy the spelled text, or download it as a text file.",
      },
    ],
  },
  {
    slug: "shavian-transliterator",
    name: "Shavian Transliterator",
    seoTitle: "Shavian Transliterator – English and Shavian",
    tagline: "Write English in the Shavian alphabet and read it back.",
    description:
      "Transliterate English text to the Shavian alphabet and convert Shavian back to English. Common words use a bundled dictionary; the rest use a phonetic estimate.",
    category: "nerd",
    keywords: [
      "shavian",
      "shavian transliterator",
      "shavian alphabet",
      "english to shavian",
      "shavian to english",
    ],
    faq: [
      {
        q: "What is the Shavian alphabet?",
        a: "A phonetic alphabet for English with one letter per sound. It was devised by Ronald Kingsley Read.",
      },
      {
        q: "Why do some words use a phonetic guess?",
        a: "The bundled core dictionary covers common words. Rare words use a spelling-based estimate.",
      },
      {
        q: "Can I go back to English?",
        a: "Yes. Switch to To English and paste Shavian text. The tool picks the most common word for each spelling.",
      },
    ],
  },
  {
    slug: "runes",
    name: "Runic Transliterator",
    seoTitle: "Runic Transliterator – Latin to Elder Futhark",
    tagline: "Write Latin text in Elder Futhark runes and read it back.",
    description:
      "Transliterate Latin text into Elder Futhark runes, with the common digraphs th, ng and ei as single runes. Convert runes back to Latin and copy either result.",
    category: "nerd",
    keywords: [
      "runic translator",
      "elder futhark",
      "runes",
      "latin to runes",
      "rune converter",
    ],
    faq: [
      {
        q: "Which runes are used?",
        a: "Elder Futhark, the older Germanic rune row. Each Latin letter maps to the closest rune sound.",
      },
      {
        q: "Why do c, q, v, w and y share runes?",
        a: "Elder Futhark has fewer letters than the Latin alphabet. Sharing runes is the usual convention for those sounds.",
      },
      {
        q: "Is the way back exact?",
        a: "No. Several Latin letters share one rune, so a rune can only give a best guess.",
      },
    ],
  },
  {
    slug: "molar-mass",
    name: "Molar Mass Calculator",
    seoTitle: "Molar Mass Calculator – From a Chemical Formula",
    tagline: "Get the molar mass and element breakdown from a formula.",
    description:
      "Parse a chemical formula with brackets, multipliers and hydrates, then show its molar mass, each element count and the percentage by mass.",
    category: "nerd",
    keywords: [
      "molar mass calculator",
      "molecular weight",
      "molar mass",
      "chemical formula mass",
      "chemistry calculator",
    ],
    faq: [
      {
        q: "Does it read brackets?",
        a: "Yes. Round, square and curly brackets work, with a multiplier after the closing bracket.",
      },
      {
        q: "How do hydrates work?",
        a: "Use a dot or a star before the water part, as in CuSO4·5H2O. The number in front multiplies the whole group.",
      },
      {
        q: "Which atomic weights are used?",
        a: "Standard atomic weights, rounded. Very rare synthetic elements use their mass number.",
      },
    ],
  },
  {
    slug: "roman-numerals",
    name: "Roman Numeral Converter",
    seoTitle: "Roman Numeral Converter – Numbers and Numerals",
    tagline: "Turn a number into a Roman numeral and back.",
    description:
      "Convert a whole number from 1 to 3999 into a Roman numeral, or read a numeral back to a number. The page shows each step of the build and rejects forms the rules do not allow, such as IIII or VX.",
    category: "nerd",
    also: ["text"],
    keywords: [
      "roman numeral converter",
      "roman numerals",
      "number to roman",
      "roman to number",
      "latin numerals",
      "roman numeral chart",
    ],
    faq: [
      {
        q: "Why does it stop at 3999?",
        a: "The standard letters reach MMMCMXCIX, which is 3999. A larger value needs a bar over a letter, and this page does not use that form.",
      },
      {
        q: "Why is IIII rejected?",
        a: "A symbol may repeat at most three times, so 4 is IV. Clock faces often print IIII, but that is a clock convention, not the rule.",
      },
      {
        q: "Which pairs may subtract?",
        a: "I before V or X, X before L or C, and C before D or M. Nothing else subtracts, so VX and IL are not valid.",
      },
    ],
  },
  {
    slug: "hex-dump",
    name: "Hex Dump Viewer",
    seoTitle: "Hex Dump Viewer – Bytes as Hex and ASCII",
    tagline: "See the bytes of any text or file as hex and text.",
    description:
      "Dump the bytes of pasted text or a dropped file as offset, hex and ASCII, the same shape as xxd. Set the bytes per line and the offset base, then copy or download the dump.",
    category: "nerd",
    also: ["developer"],
    keywords: [
      "hex dump",
      "hex viewer",
      "binary viewer",
      "xxd online",
      "byte inspector",
      "hex editor view",
    ],
    faq: [
      {
        q: "What is the first column?",
        a: "The byte position at the start of the row, in hex by default. Switch to decimal if you count bytes in base ten.",
      },
      {
        q: "Why do some characters show as a dot?",
        a: "The text column holds printable characters only. A byte below 32 or above 126 shows as a dot so the columns stay even.",
      },
      {
        q: "How large a file works?",
        a: "Up to 2 MB. A larger file is stopped with a message, because a huge dump makes the tab slow.",
      },
    ],
  },
  {
    slug: "ascii-table",
    name: "ASCII Table",
    seoTitle: "ASCII Table – Codes, Hex, Binary and Entities",
    tagline: "Look up any ASCII or Latin-1 code.",
    description:
      "Look up every ASCII code from 0 to 127 and the Latin-1 range from 160 to 255. Each row shows decimal, hex, octal, binary, the character, its HTML entity and a name, with a search and a click to copy.",
    category: "nerd",
    keywords: [
      "ascii table",
      "ascii codes",
      "ascii chart",
      "hex codes",
      "html entities list",
      "character codes",
    ],
    faq: [
      {
        q: "Why are codes 128 to 159 missing?",
        a: "That block has no standard characters. Codepages such as Windows-1252 put different symbols there, so a table cannot show one answer.",
      },
      {
        q: "What is the difference between ASCII and Latin-1?",
        a: "ASCII covers English letters, digits and punctuation in 0 to 127. Latin-1 adds accents and symbols for Western European text from 160 to 255.",
      },
      {
        q: "What does a click copy?",
        a: "The character itself. For a control code it copies the hex form, such as 0x0A, because the character cannot be pasted as text.",
      },
    ],
  },
];
