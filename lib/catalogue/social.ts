import type { Tool } from "@/lib/tools";

export const socialTools: Tool[] = [
  {
    slug: "matte-genny",
    name: "Matte Generator",
    seoTitle: "Matte Generator – Square Frames for Any Image",
    tagline: "Add a background to an image.",
    description:
      "Add a blurred, solid or gradient matte to an image. Pick a ratio, width and padding, then download a PNG.",
    category: "social",
    keywords: [
      "matte generator",
      "square image",
      "blur background",
      "instagram matte",
      "image padding",
    ],
    faq: [
      {
        q: "What does the download look like?",
        a: "A PNG at the chosen ratio, with your image centred on the matte.",
      },
      {
        q: "Which matte styles can I use?",
        a: "Blur, solid colour and a two-colour gradient with a custom angle.",
      },
      {
        q: "Can I use a custom ratio?",
        a: "Yes. Pick Custom and enter the width and height of the ratio.",
      },
    ],
  },
  {
    slug: "scroll-genny",
    name: "Seamless Scroll Generator",
    seoTitle: "Seamless Scroll Generator – Carousel Splitter",
    tagline: "Split a wide image into slides.",
    description:
      "Split a wide image into 4:5 or square slides for an Instagram carousel. Fill the edges with blur or a solid colour, then download a ZIP.",
    category: "social",
    keywords: [
      "seamless scroll",
      "carousel splitter",
      "instagram carousel",
      "panorama",
      "image splitter",
    ],
    faq: [
      {
        q: "How many slides do I get?",
        a: "The image height sets the tile size. The width then sets the number of slides.",
      },
      {
        q: "What happens when the width is not exact?",
        a: "The last slide gets a blur or solid-colour edge fill. A whole number of tiles fits exactly.",
      },
      {
        q: "Which ratio should I pick?",
        a: "4:5 suits Instagram portraits. A square keeps more of the middle of a wide image.",
      },
    ],
  },
  {
    slug: "social-cropper",
    name: "Social Media Cropper",
    seoTitle: "Social Media Cropper – Platform Image Sizes",
    tagline: "Crop an image for social media.",
    description:
      "Crop one image to the right aspect ratio for each social platform. Move and zoom the crop, then download a PNG.",
    category: "social",
    keywords: [
      "social media cropper",
      "instagram crop",
      "tiktok crop",
      "youtube thumbnail",
      "image resizer",
    ],
    faq: [
      {
        q: "Which platforms are included?",
        a: "Instagram, Facebook, X, LinkedIn, TikTok, YouTube and Threads, with their common post and story shapes.",
      },
      {
        q: "Can I move the crop?",
        a: "Yes. Use the centre sliders to move the crop and the crop size slider to zoom.",
      },
      {
        q: "What file do I get?",
        a: "A PNG at the platform ratio, cut from the part of the image you choose.",
      },
    ],
  },
  {
    slug: "watermarker",
    name: "Watermarker",
    seoTitle: "Watermarker – Add a Text or Logo Watermark",
    tagline: "Add a watermark to an image.",
    description:
      "Put a text or logo watermark on an image. Set the position, size, opacity, blend mode or tiling, then download a PNG.",
    category: "social",
    keywords: [
      "watermarker",
      "add watermark",
      "photo watermark",
      "logo watermark",
      "image watermark",
    ],
    faq: [
      {
        q: "Can I use a logo?",
        a: "Yes. Switch to Image and drop a PNG logo. A transparent background gives the cleanest result.",
      },
      {
        q: "Can I tile the watermark?",
        a: "Yes. Tiling repeats the mark across the image at a diagonal.",
      },
      {
        q: "Does it change the original file?",
        a: "No. The original stays untouched and the watermarked PNG is a new download.",
      },
    ],
  },
  {
    slug: "quote-card",
    name: "Quote Card",
    seoTitle: "Quote Card Generator – Text on a Coloured Card",
    tagline: "Put a quote on a card and save a PNG.",
    description:
      "Set a quote and an author on a solid, gradient or photo background. Pick the size and text scale, then download a PNG ready to post.",
    category: "social",
    keywords: [
      "quote card",
      "quote image",
      "text on image",
      "instagram quote",
      "quote generator",
    ],
    faq: [
      {
        q: "Which sizes are included?",
        a: "Square, portrait, landscape and story sizes for common feeds.",
      },
      {
        q: "Does the text shrink if it is long?",
        a: "Yes. The quote gets smaller until it fits the card.",
      },
      {
        q: "Can I use my own background?",
        a: "Yes. Drop a PNG or JPG and the card crops it to fill.",
      },
    ],
  },
  {
    slug: "meme-genny",
    name: "Meme Generator",
    seoTitle: "Meme Generator – Top and Bottom Text",
    tagline: "Add top and bottom text to an image.",
    description:
      "Load an image and add the classic top and bottom captions with a bold outline. Adjust the text size and download a PNG.",
    category: "social",
    keywords: [
      "meme generator",
      "meme maker",
      "image macro",
      "top bottom text",
      "caption image",
    ],
    faq: [
      {
        q: "Which font is used?",
        a: "Impact when your system has it, then Arial Black as a fallback.",
      },
      {
        q: "Can I turn off uppercase?",
        a: "Yes. The uppercase box controls it.",
      },
      {
        q: "Does it upload my image?",
        a: "No. The image is drawn locally in your browser.",
      },
    ],
  },
];
