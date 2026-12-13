import type { Tool } from "@/lib/tools";

export const colourTools: Tool[] = [
  {
    slug: "colour-mix",
    name: "Colour Mixer",
    seoTitle: "Colour Mixer – Blend Two Colours in RGB or Lab",
    tagline: "Blend two colours.",
    description:
      "Mix two colours in RGB or Lab space and read the result as hex, rgb() and hsl(). A nine-step ramp shows the path between them.",
    category: "color",
    keywords: ["colour mixer", "blend colors", "color mixing tool", "lab color mix", "average color"],
    faq: [
      { q: "Which blend space should I use?", a: "RGB is the usual screen mix and matches CSS. Lab keeps the middle brighter, which suits gradients and paint palettes." },
      { q: "What does the ramp show?", a: "It shows the mix at nine points from colour A to colour B, so you can pick an intermediate step." },
      { q: "Can I type a colour name?", a: "The fields take hex values. Use the picker for any other colour." },
    ],
  },
  {
    slug: "box-shadow",
    name: "Box Shadow Generator",
    seoTitle: "Box Shadow Generator – Layered CSS Shadows",
    tagline: "Build a layered box shadow.",
    description:
      "Create a CSS box-shadow with up to four layers and set the offset, blur, spread, colour and opacity of each. Copy the finished CSS.",
    category: "color",
    keywords: ["box shadow generator", "css shadow", "box shadow css", "inset shadow", "css generator"],
    faq: [
      { q: "What does spread do?", a: "It grows or shrinks the shadow before it is blurred. A negative spread pulls the shadow in, which suits tight cards." },
      { q: "Why use several layers?", a: "Stacking two or three shadows gives a soft contact shadow plus a wide ambient one, closer to real light." },
      { q: "Can I use the value in Tailwind?", a: "Yes. Paste the box-shadow value into a class or use an arbitrary shadow value." },
    ],
  },
  {
    slug: "colour-temperature",
    name: "Colour Temperature",
    seoTitle: "Colour Temperature – Kelvin to RGB and HEX",
    tagline: "Turn kelvin into a colour.",
    description:
      "Convert a light temperature in kelvin to the RGB and hex colour of a black body, with a gradient preview and presets for common lamps.",
    category: "color",
    keywords: ["kelvin to rgb", "colour temperature", "white balance", "kelvin colour chart", "light colour"],
    faq: [
      { q: "Which kelvin is daylight?", a: "About 5600 to 6500 K. Tungsten lamps sit near 2700 to 3200 K." },
      { q: "Is this the same as white balance?", a: "It is the colour of the light source. A camera uses this value to cancel the tint." },
      { q: "Why is the colour not pure blue or red?", a: "The curve follows black-body radiation, so it never reaches full saturation at either end." },
    ],
  },
  {
    slug: "cmyk-converter",
    name: "CMYK Converter",
    seoTitle: "CMYK Converter – HEX and RGB to CMYK",
    tagline: "Convert a colour to CMYK.",
    description:
      "Convert between hex, RGB and CMYK values with a preview on white paper. Edit any value and the rest update.",
    category: "color",
    keywords: ["cmyk converter", "rgb to cmyk", "hex to cmyk", "cmyk to rgb", "print colour converter"],
    faq: [
      { q: "Is this a print-accurate conversion?", a: "No. It is a naive sRGB conversion. A press profile depends on the ink, paper and rendering intent." },
      { q: "Why do the values differ from my printer?", a: "Different profiles and black generation give different numbers for the same colour." },
      { q: "Can I convert CMYK back to hex?", a: "Yes. Edit a CMYK field and the hex, RGB and swatch follow." },
    ],
  },
  {
    slug: "colour-atlas",
    name: "Colour Atlas",
    seoTitle: "Colour Atlas – HEX, RGB, HSL and Tints",
    tagline: "See every useful value for one colour.",
    description:
      "Enter a colour and see its name, HEX, RGB, HSL and CMYK values, contrast on white and black, tints, shades and complementary colours.",
    category: "color",
    keywords: ["colour atlas", "hex to rgb", "colour converter", "tints and shades", "colour names"],
    faq: [
      { q: "Which colour formats can I enter?", a: "Hex, RGB, HSL or a CSS colour name. The picker also sets a hex value." },
      { q: "What does the contrast number mean?", a: "It compares the colour with white or black. 4.5:1 passes WCAG AA for body text." },
      { q: "What are tints and shades?", a: "Tints mix the colour with white, shades mix it with black. Both run in ten steps so you can pick a hover and a pressed state." },
    ],
  },
  {
    slug: "colorblind-sim",
    name: "Colour Blindness Simulator",
    seoTitle: "Colour Blindness Simulator – Eight Vision Types",
    tagline: "See a colour through eight colour-vision types.",
    description:
      "Compare a colour under normal vision, protanopia, deuteranopia, tritanopia, the three anomalies and achromatopsia. Copy each simulated hex value.",
    category: "color",
    keywords: ["colour blindness simulator", "colorblind test", "protanopia", "deuteranopia", "accessibility"],
    faq: [
      { q: "Are these exact simulations?", a: "No. The matrices are common approximations for design checks, not a medical test." },
      { q: "Which types are included?", a: "Normal, protanopia, deuteranopia, tritanopia, their partial forms, and full and partial achromatopsia." },
      { q: "Can I copy a simulated colour?", a: "Yes. Click any card to copy its hex value." },
    ],
  },
  {
    slug: "gradient-genny",
    name: "Gradient Generator",
    seoTitle: "Gradient Generator – CSS and PNG Export",
    tagline: "Build a linear gradient and save a PNG.",
    description:
      "Set two to six colour stops and an angle. Preview the gradient, copy the CSS, or download a 1600×900 PNG.",
    category: "color",
    keywords: ["gradient generator", "css gradient", "linear gradient", "gradient png", "colour stops"],
    faq: [
      { q: "Can I add more stops?", a: "Yes. Add up to six stops and remove any while at least two remain." },
      { q: "What size is the PNG?", a: "1600 by 900 pixels at the angle shown in the preview." },
      { q: "Where can I use the CSS?", a: "In any element's background or background-image property." },
    ],
  },
  {
    slug: "harmony-genny",
    name: "Harmony Generator",
    seoTitle: "Colour Harmony Generator – Complementary and Triadic",
    tagline: "Generate colour harmonies from a base colour.",
    description:
      "Pick a base colour and see complementary, analogous, triadic, split, tetradic, monochromatic and pentadic harmonies. Copy one colour or the full set.",
    category: "color",
    keywords: ["colour harmony", "complementary colours", "triadic colours", "colour wheel", "palette harmony"],
    faq: [
      { q: "How are the colours calculated?", a: "The hue rotates by fixed angles around the HSL colour wheel. Monochromatic keeps the hue and changes lightness." },
      { q: "Can I copy the whole harmony?", a: "Yes. Use Copy all or click any swatch." },
      { q: "Can I start from a hex value?", a: "Yes. Type a hex value, or pick a colour and read its hex code." },
    ],
  },
  {
    slug: "palette-collection",
    name: "Palette Collection",
    seoTitle: "Colour Palette Collection – Curated Palettes",
    tagline: "Browse curated five-colour palettes.",
    description:
      "A small collection of usable five-colour palettes for interfaces, posters and illustrations. Search by name or hex and copy a colour or the full palette.",
    category: "color",
    keywords: ["colour palettes", "palette collection", "curated colors", "design palette", "hex palettes"],
    faq: [
      { q: "Can I use these palettes in a project?", a: "Yes. The colours are shown as plain hex values that you can copy." },
      { q: "How do I search?", a: "Type a palette name or any hex value in the search field." },
      { q: "Are more palettes added?", a: "The collection is fixed and curated. It does not change while you use the page." },
    ],
  },
  {
    slug: "palette-extractor",
    name: "Palette Extractor",
    seoTitle: "Palette Extractor – Colours From an Image",
    tagline: "Extract a colour palette from an image.",
    description:
      "Drop an image and get its dominant colours as hex values. Set the palette size from three to ten colours, copy each one, or copy the full palette.",
    category: "color",
    keywords: ["palette extractor", "image colors", "dominant colors", "color picker image", "palette from photo"],
    faq: [
      { q: "Which image formats work?", a: "PNG, JPG, WebP and GIF, plus any other image your browser can draw." },
      { q: "Why are some colours missing?", a: "The extractor groups similar pixels. Very small details can be left out." },
      { q: "Can I choose the number of colours?", a: "Yes. Use the slider from three to ten." },
    ],
  },
  {
    slug: "palette-genny",
    name: "Palette Generator",
    seoTitle: "Palette Generator – Five Colours From a Seed",
    tagline: "Generate a five-colour palette from a seed colour.",
    description:
      "Pick a seed colour and a harmony rule. The generator builds a five-colour palette with tints and shades, ready to copy for a design project.",
    category: "color",
    keywords: ["palette generator", "colour scheme generator", "seed color", "design palette", "harmony palette"],
    faq: [
      { q: "How do I get a different palette?", a: "Change the seed, change the harmony, or press Shuffle." },
      { q: "Why are there five colours?", a: "The extra slots use tints and shades when the harmony has fewer than five colours." },
      { q: "Can I copy all five?", a: "Yes. Use Copy all, or click a single swatch." },
    ],
  },
  {
    slug: "pixel-picker",
    name: "Pixel Picker",
    seoTitle: "Pixel Picker – Pick Colours From an Image",
    tagline: "Pick and copy any pixel from an image.",
    description:
      "Drop an image, move over it to inspect pixels, and click to keep a colour. See the hex, RGB and HSL values and copy the result.",
    category: "color",
    keywords: ["pixel picker", "image colour picker", "eyedropper", "pick color from image", "hex picker"],
    faq: [
      { q: "Which image formats work?", a: "PNG, JPG, WebP and GIF, plus any other image your browser can draw." },
      { q: "What does the lens show?", a: "A magnified nine-by-nine pixel area around the pointer, with the centre marked." },
      { q: "Can I copy a colour?", a: "Yes. Click a pixel, then use Copy hex." },
    ],
  },
  {
    slug: "tailwind-shades",
    name: "Tailwind Shade Generator",
    seoTitle: "Tailwind Shade Generator – 50 to 950 Ramp",
    tagline: "Generate a colour shade ramp.",
    description:
      "Turn a base colour into an eleven-step Tailwind shade ramp. Copy each hex value, the CSS variables, or a Tailwind colour object.",
    category: "color",
    keywords: ["tailwind shades", "colour ramp", "tailwind colors", "shade generator", "css color scale"],
    faq: [
      { q: "Which steps are generated?", a: "50, 100, 200, 300, 400, 500, 600, 700, 800, 900 and 950." },
      { q: "Does it match an official Tailwind palette?", a: "No. It builds a ramp from your colour's hue and saturation." },
      { q: "Can I paste the result into Tailwind?", a: "Yes. Copy the config block into the colors section of your theme." },
    ],
  },
];
