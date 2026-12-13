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
];
