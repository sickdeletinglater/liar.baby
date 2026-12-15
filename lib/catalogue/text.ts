import type { Tool } from "@/lib/tools";

export const textTools: Tool[] = [
  {
    slug: "html-entities",
    name: "HTML Entity Converter",
    seoTitle: "HTML Entity Converter – Encode and Decode Entities",
    tagline: "Turn text into HTML entities and back.",
    description:
      "Encode text so it is safe inside HTML: named entities for the common marks and numeric ones for everything else. Decode named, decimal and hex entities back to text, then copy either result.",
    category: "text",
    keywords: [
      "html entity converter",
      "encode html",
      "decode html entities",
      "escape html",
      "named entities",
    ],
    faq: [
      {
        q: "Which characters are encoded?",
        a: "The five that matter in markup (& < > \" ') always, and every non-ASCII character as a numeric entity.",
      },
      {
        q: "What happens to an entity the tool does not know?",
        a: "It stays as written, so nothing is lost when you decode a page with a rare named entity.",
      },
      {
        q: "Should I use named or numeric entities?",
        a: "Named ones are easier to read. Numeric ones work in every encoding, so use them when the page charset is not UTF-8.",
      },
    ],
  },
  {
    slug: "lorem-ipsum",
    name: "Lorem Ipsum Generator",
    seoTitle: "Lorem Ipsum Generator – Placeholder Text in Paragraphs",
    tagline: "Make placeholder text for a layout.",
    description:
      "Generate placeholder text by paragraph or by word count, in classic Latin or plain English, with or without the opening “Lorem ipsum dolor sit amet”. Copy the text or download it as a .txt file.",
    category: "text",
    keywords: [
      "lorem ipsum generator",
      "placeholder text",
      "dummy text",
      "filler text",
      "dummy paragraphs",
    ],
    faq: [
      {
        q: "What is lorem ipsum?",
        a: "Filler text from a Latin text by Cicero. It has a normal mix of letters, so a layout looks like a real page.",
      },
      {
        q: "Why is it Latin?",
        a: "Readers stop reading real words and start judging the text. Latin keeps their eyes on the layout instead.",
      },
      {
        q: "How many paragraphs can I make?",
        a: "Up to 20 paragraphs, and word mode goes from 5 to 1000 words in one block.",
      },
    ],
  },
  {
    slug: "rhyme-finder",
    name: "Rhyme Finder",
    seoTitle: "Rhyme Finder – Perfect and Near Rhymes",
    tagline: "Find perfect and near rhymes.",
    description:
      "Type a word and find perfect or near rhymes from a built-in list of common English words. Click a result to search again.",
    category: "text",
    keywords: ["rhyme finder", "perfect rhyme", "near rhyme", "rhyming words", "poetry helper"],
    faq: [
      {
        q: "How large is the word list?",
        a: "It has a few hundred common words. It is a quick writing aid, not a complete pronunciation dictionary.",
      },
      {
        q: "What is a near rhyme?",
        a: "A near rhyme shares the last vowel sound but not every sound after it.",
      },
      {
        q: "Does it work for other languages?",
        a: "No. The list holds English words, and near rhymes follow English vowel sounds.",
      },
    ],
  },
  {
    slug: "recipe-table",
    name: "Recipe Table",
    seoTitle: "Recipe Table – Scale a Recipe for Any Serving",
    tagline: "Scale ingredients from one serving count to another.",
    description:
      "Paste an ingredient list and scale it to a new serving count. The table shows each original amount and the scaled amount, with fractions kept readable.",
    category: "text",
    keywords: ["recipe scaler", "recipe table", "serving converter", "scale recipe", "cooking"],
    faq: [
      {
        q: "Which ingredient format works?",
        a: "Put one ingredient on each line, starting with the amount. For example: 2 cups flour, 1/2 tsp salt, 3 eggs.",
      },
      {
        q: "Can I use fractions?",
        a: "Yes. It accepts 1/2, 1 1/2 and decimal amounts.",
      },
      {
        q: "What happens to 'to taste' items?",
        a: "Lines without an amount are kept as written and are not scaled.",
      },
    ],
  },
  {
    slug: "markdown-writer",
    name: "Text Scratchpad",
    seoTitle: "Text Scratchpad – Markdown Editor with Preview",
    tagline: "Write and preview Markdown.",
    description:
      "Write and preview Markdown. The draft saves as you type, with word and line counts, copy and Markdown download.",
    category: "text",
    keywords: [
      "text scratchpad",
      "markdown editor",
      "markdown preview",
      "online notepad",
      "markdown notes",
    ],
    faq: [
      {
        q: "Where is my draft saved?",
        a: "In this browser's storage, so the draft is still there when you open the page again.",
      },
      {
        q: "Can I use HTML in the Markdown?",
        a: "HTML is shown as text and is not run. Links, lists, headings, quotes, code and common inline styles work.",
      },
      {
        q: "Does closing the tab delete it?",
        a: "No. The draft stays until you clear it or clear this site's data.",
      },
    ],
  },
  {
    slug: "text-reverser",
    name: "Text Reverser",
    seoTitle: "Text Reverser – Reverse Text, Words and Lines",
    tagline: "Reverse text by character, word or line, or flip it upside down.",
    description:
      "Reverse text by character, word order or line order, and turn it upside down with real flipped characters. Copy any result in one click.",
    category: "text",
    keywords: [
      "text reverser",
      "reverse text",
      "backwards text",
      "upside down text",
      "flip text",
    ],
    faq: [
      {
        q: "What does upside down do?",
        a: "It swaps letters for look-alike flipped characters, such as ɐ for a, and reverses the order. Letters such as l and o stay the same.",
      },
      {
        q: "Does it keep line breaks?",
        a: "Character and upside-down mode keep them. Word mode reverses each line and keeps the line order.",
      },
      {
        q: "Can I copy a result?",
        a: "Yes. Every row has its own copy button, so you take only the version you need.",
      },
    ],
  },
  {
    slug: "find-replace",
    name: "Find and Replace",
    seoTitle: "Find and Replace – Bulk Text Replacement",
    tagline: "Replace text in bulk, with case, word and regex options.",
    description:
      "Find and replace text in a large block, with match case, whole word and regular expression options. See the match count, then copy or download the result.",
    category: "text",
    keywords: [
      "find and replace",
      "bulk replace",
      "text replacement",
      "regex replace",
      "search and replace",
    ],
    faq: [
      {
        q: "Can I use a regular expression?",
        a: "Yes. Turn on Regular expression and the find field is read as a pattern with the global and case flags.",
      },
      {
        q: "What does whole word do?",
        a: "It adds word boundaries, so cat does not match inside category.",
      },
      {
        q: "Does the result update as I type?",
        a: "Yes. The result and the match count follow the fields with no button to press.",
      },
    ],
  },
  {
    slug: "line-sorter",
    name: "Line Sorter",
    seoTitle: "Line Sorter – Sort, Dedupe and Shuffle Lines",
    tagline: "Sort lines, remove duplicates and shuffle a list.",
    description:
      "Sort a list of lines alphabetically, by length or by number, remove duplicates and drop blank lines. Shuffle the order or copy and download the cleaned list.",
    category: "text",
    keywords: [
      "line sorter",
      "sort lines",
      "remove duplicates",
      "shuffle list",
      "alphabetical sorter",
    ],
    faq: [
      {
        q: "Which sort orders are there?",
        a: "A to Z, Z to A, by length and by number. Number mode reads the first number in each line.",
      },
      {
        q: "Does it remove duplicates?",
        a: "Only when Remove duplicates is on. The first copy of a line is kept, and the count shows how many went.",
      },
      {
        q: "What does Shuffle do?",
        a: "It writes a random order back into the editor, so you can check it and then copy or sort the result.",
      },
    ],
  },
  {
    slug: "read-aloud",
    name: "Read Text Aloud",
    seoTitle: "Read Text Aloud – Browser Text to Speech",
    tagline: "Read text aloud with the browser voices.",
    description:
      "Read pasted text aloud with the voices on your device. Pick a voice, set rate, pitch and volume, and follow the sentence that is being spoken.",
    category: "text",
    keywords: [
      "read aloud",
      "text to speech",
      "tts",
      "speech synthesis",
      "screen reader",
    ],
    faq: [
      {
        q: "Which voices do I get?",
        a: "The voices that your browser and operating system provide. The list changes from device to device.",
      },
      {
        q: "Can I follow along?",
        a: "Yes. The text is read one sentence at a time and the current sentence is highlighted. Click any sentence to start there.",
      },
      {
        q: "Why is nothing spoken?",
        a: "Some browsers load the voice list late, and some need a click before sound is allowed. Press Play again after the voices appear.",
      },
    ],
  },
  {
    slug: "invisible-characters",
    name: "Invisible Character Cleaner",
    seoTitle: "Invisible Character Cleaner – Find Hidden Marks",
    tagline: "Find and remove hidden characters from pasted text.",
    description:
      "Find zero-width marks, no-break spaces, soft hyphens, byte order marks and control characters in pasted text. Clean them out, then copy or download the result.",
    category: "text",
    keywords: [
      "invisible characters",
      "zero width space",
      "hidden characters",
      "remove nbsp",
      "clean text",
    ],
    faq: [
      {
        q: "Which characters are found?",
        a: "Zero-width marks, no-break and other special spaces, soft hyphens, byte order marks, direction marks and control characters.",
      },
      {
        q: "What does cleaning change?",
        a: "Hidden marks are removed and special spaces become a normal space. Line breaks stay as they are.",
      },
      {
        q: "Why do hidden marks matter?",
        a: "They break search and copy, and a zero-width space inside code can stop it from working.",
      },
    ],
  },
  {
    slug: "markdown-table",
    name: "Markdown Table Builder",
    seoTitle: "Markdown Table Builder – Make a Table From Rows",
    tagline: "Turn pasted rows into a clean Markdown table.",
    description:
      "Paste rows from a spreadsheet, CSV or an existing table and get a Markdown table with even columns and your chosen alignment. Copy or download the Markdown.",
    category: "text",
    keywords: [
      "markdown table",
      "markdown table generator",
      "csv to markdown",
      "table formatter",
      "markdown builder",
    ],
    faq: [
      {
        q: "Which separators work?",
        a: "Tabs from a spreadsheet, commas from CSV, and pipes from an existing Markdown table.",
      },
      {
        q: "Can I turn off the header?",
        a: "Yes. Uncheck First row is the header and the first row becomes data with numbered column names.",
      },
      {
        q: "How is alignment set?",
        a: "Pick left, centre or right for each column. The separator row gets the matching colons.",
      },
    ],
  },
  {
    slug: "number-to-words",
    name: "Number to Words",
    seoTitle: "Number to Words – Write Numbers in English",
    tagline: "Write a number out in English words.",
    description:
      "Write an integer or decimal number in English words, with a cheque style that shows the cents as 50/100. Copy the result for an invoice or a cheque.",
    category: "text",
    keywords: [
      "number to words",
      "number in words",
      "number to text",
      "cheque amount in words",
      "spell number",
    ],
    faq: [
      {
        q: "How large a number works?",
        a: "Up to 15 digits, so below one quadrillion. Decimals are read digit by digit after point.",
      },
      {
        q: "What is cheque style?",
        a: "It writes the whole units and the cents as 50/100, which is the usual form on a cheque.",
      },
      {
        q: "Is the wording British or American?",
        a: "British style, with and after hundreds: one hundred and twenty-three.",
      },
    ],
  },
  {
    slug: "readability",
    name: "Readability Checker",
    seoTitle: "Readability Checker – Flesch Score and Word Frequency",
    tagline: "Score how easy your text is to read.",
    description:
      "Score a block of text with Flesch reading ease, the Flesch-Kincaid grade and Gunning fog. See the average sentence length, the syllables per word, the longest sentence and the most used words, with a report you can copy.",
    category: "text",
    keywords: [
      "readability checker",
      "flesch reading ease",
      "flesch kincaid grade",
      "gunning fog index",
      "word frequency",
      "reading level",
    ],
    faq: [
      {
        q: "What does a Flesch score of 60 mean?",
        a: "A score near 60 to 70 is plain English for a general reader. A higher score is easier, and a lower score needs more schooling.",
      },
      {
        q: "How is a syllable counted?",
        a: "By a spelling rule: a group of vowels is one syllable, and a silent e at the end is dropped. A rare word can be off by one.",
      },
      {
        q: "Why do the word counts differ from my editor?",
        a: "The checker counts groups of letters and numbers, so a hyphenated word counts once and a number counts as a word.",
      },
    ],
  },
  {
    slug: "emoji-picker",
    name: "Emoji Picker",
    seoTitle: "Emoji Picker – Search and Copy Any Emoji",
    tagline: "Search emoji by name and copy one in a click.",
    description:
      "Search a list of common emoji by name or keyword, filter by group and click the one you need to copy it. The list covers smileys, people, animals, food, travel, objects, symbols and flags.",
    category: "text",
    keywords: [
      "emoji picker",
      "emoji search",
      "copy emoji",
      "emoji list",
      "emoji keyboard",
      "emoji names",
    ],
    faq: [
      {
        q: "How do I copy an emoji?",
        a: "Click it. The emoji goes to your clipboard, and a short line confirms the copy.",
      },
      {
        q: "Why are there no skin tone versions?",
        a: "The list keeps one form of each emoji so the search stays simple. Your system keyboard has the skin tone variants.",
      },
      {
        q: "Does it work on old systems?",
        a: "A very old system may show an empty box for a newer emoji. The copy still holds the right character.",
      },
    ],
  },
  {
    slug: "random-picker",
    name: "Random Picker",
    seoTitle: "Random Picker – Names, Dice and Numbers",
    tagline: "Pick a name, roll dice or draw random numbers.",
    description:
      "Pick one or more names from a list, roll a set of dice and draw numbers from a range. Every result comes from the browser's secure random source, with an option to avoid repeats.",
    category: "text",
    also: ["calculator"],
    keywords: [
      "random picker",
      "random name picker",
      "dice roller",
      "random number generator",
      "raffle picker",
      "pick a winner",
    ],
    faq: [
      {
        q: "Is the pick fair?",
        a: "Yes. It uses crypto.getRandomValues and throws away values that would bias the range, so each item has the same chance.",
      },
      {
        q: "Can I pick several names without a repeat?",
        a: "Yes. Set how many you need and keep No repeats on. The names are shuffled and taken from the top.",
      },
      {
        q: "Which dice can I roll?",
        a: "Any die from 2 to 100 sides, up to 20 dice at once, with the total shown beside the individual results.",
      },
    ],
  },
];
