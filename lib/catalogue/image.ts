import type { Tool } from "@/lib/tools";

export const imageTools: Tool[] = [
  {
    slug: "image-to-ascii",
    name: "Image to ASCII Art",
    seoTitle: "Image to ASCII Art – Convert a Photo to Text Art",
    tagline: "Turn a picture into ASCII art.",
    description:
      "Convert an image to ASCII art with a character set, a column count and an invert option. Copy the result or download it as a .txt file.",
    category: "image",
    keywords: ["image to ascii", "ascii art generator", "photo to text art", "convert image to ascii", "ascii converter"],
    faq: [
      { q: "How is the art made?", a: "The image is drawn to a small canvas, each pixel becomes a brightness value, and a character set maps that value to a glyph." },
      { q: "Why does the art look squashed?", a: "Character cells are taller than they are wide, so the tool samples every second pixel row to keep the picture in proportion." },
      { q: "Can I paste the art into a comment?", a: "Yes. Copy it or download the .txt. Keep a monospace font so the columns line up." },
    ],
  },
  {
    slug: "exif-orientation",
    name: "Photo Orientation Fixer",
    seoTitle: "Photo Orientation Fixer – Bake EXIF Rotation Into Pixels",
    tagline: "Save a phone photo the right way up.",
    description:
      "Read the EXIF orientation of a photo, rotate the pixels to match and save a clean copy without the rotation tag. Handles all eight EXIF orientation values.",
    category: "image",
    keywords: ["exif orientation", "photo rotated", "fix image rotation", "iphone photo sideways", "bake exif"],
    faq: [
      { q: "Why do my photos show sideways?", a: "Phone cameras store the sensor image plus a rotation tag. Programs that ignore the tag show the photo turned." },
      { q: "Does it change the image quality?", a: "The pixels are redrawn once at full size. JPG re-encodes at the quality you pick and PNG stays lossless." },
      { q: "Is the rotation tag removed?", a: "Yes. A canvas export writes fresh pixels and no EXIF block, so nothing can rotate the photo again." },
    ],
  },
  {
    slug: "image-color-swap",
    name: "Image Colour Swap",
    seoTitle: "Image Colour Swap – Replace a Colour in a Photo",
    tagline: "Swap one colour for another.",
    description:
      "Click a pixel to pick a colour, set a tolerance and replace every matching pixel with a new colour. Preview the result and save a PNG or JPG.",
    category: "image",
    keywords: ["change colour in image", "replace color image", "color swap", "recolor image", "image color replacement"],
    faq: [
      { q: "How does tolerance work?", a: "It is the colour distance allowed around the picked pixel. A low value changes near matches, a high value catches shades and soft edges." },
      { q: "Can I pick the colour from the image?", a: "Yes. Click the preview and the pixel under the pointer becomes the source colour." },
      { q: "Does it keep transparency?", a: "Yes for PNG. JPG has no alpha channel, so transparent areas become white." },
    ],
  },
  {
    slug: "image-border",
    name: "Image Border",
    seoTitle: "Image Border – Add a Frame and Rounded Corners",
    tagline: "Put a border around an image.",
    description:
      "Add a coloured border with a chosen width and rounded corners, then save it as PNG or JPG. The preview updates as you change the values.",
    category: "image",
    keywords: ["add border to image", "image frame", "photo border", "rounded image corners", "image padding"],
    faq: [
      { q: "Does the border crop my image?", a: "No. The canvas grows, so the whole image stays and the border sits around it." },
      { q: "Can the corners be transparent?", a: "Yes in PNG. Use JPG when you need a flat file." },
      { q: "What is a useful border width?", a: "32 to 64 pixels for a web card. A print border is usually wider." },
    ],
  },
  {
    slug: "duotone",
    name: "Duotone Image",
    seoTitle: "Duotone Image – Two Colour Photo Effect",
    tagline: "Map a photo onto two colours.",
    description:
      "Turn an image into a two-colour duotone. Choose the shadow and highlight colours, then tune contrast and midtones before you save.",
    category: "image",
    keywords: ["duotone effect", "two color image", "duotone generator", "photo duotone", "gradient map image"],
    faq: [
      { q: "How are the colours applied?", a: "Each pixel's brightness becomes a position between the shadow colour and the highlight colour." },
      { q: "Does it keep detail?", a: "Yes. The result is a gradient map, not a flat tint, so the tones survive." },
      { q: "Which format should I save?", a: "PNG keeps the exact colours. JPG gives a smaller file." },
    ],
  },
  {
    slug: "image-sharpen",
    name: "Image Sharpener",
    seoTitle: "Image Sharpener – Unsharp Mask With Preview",
    tagline: "Sharpen a soft photo.",
    description:
      "Sharpen an image with an unsharp mask. Set the radius and the amount, then compare the before and after in the same view.",
    category: "image",
    keywords: ["sharpen image", "unsharp mask", "photo sharpener", "make image clearer", "increase sharpness"],
    faq: [
      { q: "What does radius do?", a: "It sets the width of the edge that gets boosted. Small values sharpen fine detail, large values add local contrast." },
      { q: "Why does a high amount look bad?", a: "Over-sharpening adds bright halos along edges. Keep the amount under about 150% for photos." },
      { q: "Is the original kept?", a: "Yes. The before view shows the untouched pixels, and the download uses the sharpened result." },
    ],
  },
  {
    slug: "pixel-art-scaler",
    name: "Pixel Art Scaler",
    seoTitle: "Pixel Art Scaler – Sharp Nearest Neighbour Upscale",
    tagline: "Scale pixel art without blur.",
    description:
      "Enlarge pixel art by whole numbers with nearest-neighbour scaling. Optionally snap the colours to a small palette and save a crisp PNG.",
    category: "image",
    keywords: ["pixel art scaler", "upscale pixel art", "nearest neighbour", "pixel art upscale", "no blur upscale"],
    faq: [
      { q: "Why nearest neighbour?", a: "Smooth scaling blurs the blocks. Nearest neighbour copies each pixel into a square, so the edges stay hard." },
      { q: "What does palette snap do?", a: "It counts the most used colours, keeps the number you choose and maps every pixel to the closest one." },
      { q: "Can I use a fractional scale?", a: "No. Fractional scaling makes uneven blocks, so the tool only uses whole numbers." },
    ],
  },
  {
    slug: "image-size-target",
    name: "Image Size Target",
    seoTitle: "Image Size Target – Compress to an Exact File Size",
    tagline: "Hit a file size limit.",
    description:
      "Compress an image to a target size in kilobytes by searching export quality, then scaling the image if quality alone is not enough. Shows the size and quality used.",
    category: "image",
    keywords: ["compress image to size", "image under 200kb", "reduce image size", "target file size", "jpeg compressor"],
    faq: [
      { q: "How does it hit the target?", a: "It binary-searches the JPG or WebP quality until the file fits, and shrinks the dimensions when the lowest quality is still too big." },
      { q: "Can the result be larger than the source?", a: "Yes, if you ask for a large target. Check the result size before you download." },
      { q: "What happens to transparency?", a: "JPG and WebP here drop alpha. Use the image compressor when you need a transparent PNG." },
    ],
  },
  {
    slug: "image-atlas",
    name: "Image Atlas",
    seoTitle: "Image Atlas – Size, Ratio, Colours and Transparency",
    tagline: "See everything about an image on one page.",
    description:
      "Open an image to see its dimensions, file size, format, aspect ratio and megapixels, plus a colour report with the average colour and the six most common colours. A transparency check tells you if the file has an alpha channel.",
    category: "image",
    keywords: [
      "image details",
      "image size checker",
      "average colour",
      "dominant colours",
      "transparent png check",
    ],
    faq: [
      {
        q: "How are the colours chosen?",
        a: "The image is drawn to a small canvas and the pixels are grouped into buckets. Similar shades count together, so the list shows the strong colours.",
      },
      {
        q: "Why is the format different from the file extension?",
        a: "The browser reads the real type from the file header. A .jpg file with PNG bytes is a PNG.",
      },
      {
        q: "How does the transparency check work?",
        a: "It looks for an alpha channel with any pixel below full opacity. A PNG can be transparent and still look solid where you did not cut it.",
      },
    ],
  },
  {
    slug: "artwork-enhancer",
    name: "Artwork Enhancer",
    seoTitle: "Artwork Enhancer – Grain, Detail and Smoothing",
    tagline: "Add grain, sharpen detail or smooth noise.",
    description:
      "Add fine grain, sharpen edges or smooth noise in artwork. Set the grain size, limit it to busy areas and download a PNG.",
    category: "image",
    keywords: [
      "artwork enhancer",
      "add grain",
      "image sharpener",
      "denoise image",
      "canvas grain",
    ],
    faq: [
      {
        q: "Which adjustments are available?",
        a: "Grain, sharpening and smoothing. Each one has its own strength control.",
      },
      {
        q: "What does the busy-area option do?",
        a: "It places more grain on detailed parts of the image and less on flat areas.",
      },
      {
        q: "Which files can I use?",
        a: "PNG, JPG and WebP. The result downloads as a PNG.",
      },
    ],
  },
  {
    slug: "base64-image-encoder",
    name: "Base64 Image Encoder",
    seoTitle: "Base64 Image Encoder – Data URI for Images",
    tagline: "Turn an image into Base64.",
    description:
      "Convert an image to a Base64 data URI or raw Base64 string. Copy it, download a text file or use it in CSS and HTML.",
    category: "image",
    keywords: [
      "base64 image",
      "image to base64",
      "data uri image",
      "base64 encoder",
      "css background base64",
    ],
    faq: [
      {
        q: "What is a data URI?",
        a: "It is the file type plus the Base64 data in one string. You can use it directly in CSS or HTML.",
      },
      {
        q: "Why is the string larger than the file?",
        a: "Base64 uses four characters for every three bytes, so the string is about one third larger.",
      },
      {
        q: "Which image formats work?",
        a: "PNG, JPG, WebP, GIF and SVG, plus any other image your browser can read.",
      },
    ],
  },
  {
    slug: "favicon-genny",
    name: "Favicon Generator",
    seoTitle: "Favicon Generator – PNG and ICO from One Image",
    tagline: "Make a favicon from an image.",
    description:
      "Crop an image and export favicon PNGs from 16 to 512 pixels, a multi-size favicon.ico and a ZIP.",
    category: "image",
    keywords: [
      "favicon generator",
      "favicon ico",
      "png favicon",
      "apple touch icon",
      "site icon",
    ],
    faq: [
      {
        q: "Which sizes are included?",
        a: "16, 32, 48, 64, 128, 180, 192 and 512 pixels square.",
      },
      {
        q: "Does the ICO have several sizes?",
        a: "Yes. The ICO holds 16, 32, 48 and 64 pixel frames.",
      },
      {
        q: "Can I use a transparent image?",
        a: "Yes. Transparent pixels stay transparent in the PNG and ICO output.",
      },
    ],
  },
  {
    slug: "image-clipper",
    name: "Image Clipper",
    seoTitle: "Image Clipper – Trim Transparent PNG Edges",
    tagline: "Trim empty edges from an image.",
    description:
      "Find the smallest rectangle with visible pixels in a transparent PNG, remove the empty edges and download the clipped file. Add padding when you need room.",
    category: "image",
    keywords: [
      "image clipper",
      "trim transparent png",
      "crop transparent edges",
      "png trimmer",
      "remove empty pixels",
    ],
    faq: [
      {
        q: "Why does it need a PNG?",
        a: "It reads the alpha channel. JPG files have no transparency to trim.",
      },
      {
        q: "What does padding do?",
        a: "It adds a transparent margin around the clipped area.",
      },
      {
        q: "Does it change the pixels?",
        a: "No. It only removes or adds transparent space around the visible content.",
      },
    ],
  },
  {
    slug: "image-deskewer",
    name: "Image De-skewer",
    seoTitle: "Image De-skewer – Straighten a Scan or Photo",
    tagline: "Straighten a scan or photo.",
    description:
      "Rotate a scan or photo in small steps until straight edges line up. Choose a transparent or white background and download a PNG.",
    category: "image",
    keywords: [
      "image deskewer",
      "straighten image",
      "rotate scan",
      "deskew photo",
      "level photo",
    ],
    faq: [
      {
        q: "Does rotation crop my image?",
        a: "No. The canvas grows so every corner stays visible.",
      },
      {
        q: "Why use a white background?",
        a: "A white fill suits scans and paper. A transparent background suits cut-outs.",
      },
      {
        q: "Which files can I open?",
        a: "PNG, JPG and WebP. The result downloads as a PNG.",
      },
    ],
  },
  {
    slug: "image-splitter",
    name: "Image Splitter",
    seoTitle: "Image Splitter – Cut an Image into Grid Tiles",
    tagline: "Split an image into a grid.",
    description:
      "Set rows and columns, preview the grid and download every tile in a ZIP. Each tile is a PNG named by row and column.",
    category: "image",
    keywords: [
      "image splitter",
      "split image",
      "image grid",
      "carousel tiles",
      "cut image into tiles",
    ],
    faq: [
      {
        q: "What happens to leftover pixels?",
        a: "The grid uses whole tiles. Pixels on the right and bottom edges are left out.",
      },
      {
        q: "What is in the ZIP?",
        a: "One PNG per tile, named row-column, inside a folder.",
      },
      {
        q: "How many tiles can I make?",
        a: "Up to 20 rows by 20 columns. A very large grid can leave tiles with no pixels.",
      },
    ],
  },
  {
    slug: "image-stitcher",
    name: "Image Stitcher",
    seoTitle: "Image Stitcher – Combine Images into a Row, Column or Grid",
    tagline: "Combine images into one.",
    description:
      "Combine two or more images into a row, column or grid. Set the target size, gap, padding, background and fit, then download a PNG.",
    category: "image",
    keywords: ["image stitcher", "combine images", "photo grid", "merge images", "collage maker"],
    faq: [
      {
        q: "Which formats can I combine?",
        a: "PNG, JPG and WebP. The result downloads as a PNG.",
      },
      {
        q: "Can I change the order?",
        a: "Yes. Use the up and down buttons beside each image.",
      },
      {
        q: "Why is the output smaller than expected?",
        a: "Very large layouts are capped at 12,000 pixels on the long edge to keep the tab responsive.",
      },
    ],
  },
  {
    slug: "image-tracer",
    name: "Image Tracer",
    seoTitle: "Image Tracer – Convert a Bitmap to SVG",
    tagline: "Turn an image into SVG.",
    description:
      "Turn a PNG, JPG or WebP into an SVG with imagetracerjs. Pick a preset, set colours, blur, stroke and scale, then download the vector.",
    category: "image",
    keywords: ["image tracer", "bitmap to svg", "vectorize image", "svg trace", "image to vector"],
    faq: [
      {
        q: "What does tracing do?",
        a: "It groups similar colours and follows their edges to build SVG paths. Flat artwork and logos work best.",
      },
      {
        q: "Can I trace a photo?",
        a: "Yes, but flat artwork, logos and icons give the cleanest vector.",
      },
      {
        q: "Why does the result look different?",
        a: "A tracer simplifies colour and shape. Lower the colour count or change the preset to get a flatter or more detailed result.",
      },
    ],
  },
  {
    slug: "paste-image",
    name: "Paste Image",
    seoTitle: "Paste Image – Save a Clipboard Image",
    tagline: "Paste an image and download it.",
    description:
      "Paste an image from the clipboard, or drop a file, then download it with its original name and type.",
    category: "image",
    keywords: ["paste image", "clipboard image", "save screenshot", "download pasted image", "image clipboard"],
    faq: [
      {
        q: "How do I paste?",
        a: "Press Ctrl+V on Windows or Linux, or Cmd+V on a Mac. You can also use the Read clipboard button.",
      },
      {
        q: "Can I drop a file instead of pasting?",
        a: "Yes. Drop an image file on the page, or use the file picker.",
      },
      {
        q: "Which formats work?",
        a: "Any image the browser can decode, usually PNG, JPG, WebP and GIF.",
      },
    ],
  },
  {
    slug: "placeholder-genny",
    name: "Placeholder Generator",
    seoTitle: "Placeholder Generator – Custom PNG and SVG Placeholders",
    tagline: "Make a placeholder image.",
    description:
      "Generate a placeholder image with custom dimensions, colours and label. Pick a preset, preview it, then download PNG or SVG.",
    category: "image",
    keywords: ["placeholder generator", "dummy image", "placeholder png", "placeholder svg", "image placeholder"],
    faq: [
      {
        q: "What is a placeholder used for?",
        a: "It fills a layout while the real image is missing. The label shows the size.",
      },
      {
        q: "Can I download an SVG?",
        a: "Yes. Switch the format to SVG and download the vector.",
      },
      {
        q: "What sizes are allowed?",
        a: "From 1 to 4096 pixels on each side.",
      },
    ],
  },
  {
    slug: "svg-optimiser",
    name: "SVG Optimiser",
    seoTitle: "SVG Optimiser – Clean and Shrink SVG Files",
    tagline: "Make an SVG file smaller.",
    description:
      "Clean an SVG without touching its shapes. Comments, metadata, empty groups, data attributes and root dimensions are removed, then the smaller file downloads.",
    category: "image",
    keywords: ["svg optimiser", "optimize svg", "compress svg", "clean svg", "svg minifier"],
    faq: [
      {
        q: "Does it change the artwork?",
        a: "No. It removes editor metadata, comments and empty groups. IDs and paint data stay.",
      },
      {
        q: "Can I clean several files?",
        a: "One file at a time. Load the next SVG in the same page to clean it.",
      },
      {
        q: "Can I paste the markup?",
        a: "Yes. Drop a file or paste the SVG into the source box.",
      },
    ],
  },
  {
    slug: "image-ditherer",
    name: "Image Ditherer",
    seoTitle: "Image Ditherer – Floyd–Steinberg and Bayer Patterns",
    tagline: "Add a dither effect to an image.",
    description:
      "Turn a photo into a limited-palette dither with Floyd–Steinberg, Atkinson, Jarvis, Stucki, Burkes, Sierra or Bayer patterns. Set levels and cell size, then download a PNG.",
    category: "image",
    keywords: [
      "image ditherer",
      "floyd steinberg",
      "bayer dither",
      "dither png",
      "retro image effect",
    ],
    faq: [
      {
        q: "Which dither patterns are included?",
        a: "Floyd–Steinberg, Atkinson, Jarvis–Judice–Ninke, Stucki, Burkes, Sierra, Sierra Lite and Bayer 2, 4 and 8.",
      },
      {
        q: "What do levels and cell size change?",
        a: "Levels set how many tones each channel can use. Cell size sets the size of each dithered block in pixels.",
      },
      {
        q: "Which image formats work?",
        a: "PNG, JPG and WebP. The result downloads as a PNG.",
      },
    ],
  },
  {
    slug: "image-masker",
    name: "Image Masker",
    seoTitle: "Image Masker – Circle, Heart and Star Alpha Masks",
    tagline: "Mask an image with a shape.",
    description:
      "Mask an image with a circle, rounded square, diamond, heart, star or triangle. Set zoom, offset, feather and invert, then download a transparent PNG.",
    category: "image",
    keywords: [
      "image masker",
      "alpha mask",
      "circle crop",
      "transparent png",
      "shape mask",
    ],
    faq: [
      {
        q: "Does the output keep transparency?",
        a: "Yes. Pixels outside the mask are transparent, unless you pick a white or black background.",
      },
      {
        q: "What does feather do?",
        a: "Feather blurs the mask edge, so the cutout fades instead of ending on a hard line.",
      },
      {
        q: "Can I move the shape?",
        a: "Yes. Use the zoom and offset sliders to place the mask over the subject.",
      },
    ],
  },
  {
    slug: "image-diff",
    name: "Image Diff",
    seoTitle: "Image Diff – Compare Two Images Pixel by Pixel",
    tagline: "Compare two images.",
    description:
      "Compare two images pixel by pixel. Use a swipe, onion skin, difference heatmap or side-by-side view, set a threshold and see the changed pixel count and bounding box.",
    category: "image",
    keywords: [
      "image diff",
      "compare images",
      "image difference",
      "pixel diff",
      "visual regression",
    ],
    faq: [
      {
        q: "What does the threshold do?",
        a: "A pixel counts as changed only when its largest channel delta is above the threshold. Raise it to ignore small compression noise.",
      },
      {
        q: "What if the images are different sizes?",
        a: "Image B is scaled to image A for the comparison. Use images of the same size for exact pixel positions.",
      },
      {
        q: "Can I compare more than two images?",
        a: "Two at a time. Load another pair after you finish the first one.",
      },
    ],
  },
  {
    slug: "substrata",
    name: "Substrata",
    seoTitle: "Substrata – Crop, Rotate and Adjust an Image",
    tagline: "Crop, rotate and tone an image, then save a PNG.",
    description:
      "A compact image editor for crop, rotation, brightness, contrast and saturation. See the result live and export a PNG. The full Substrata editor is a separate app; this page keeps a short set of tools.",
    category: "image",
    keywords: ["image editor", "crop image", "rotate image", "image brightness", "png editor"],
    faq: [
      {
        q: "Which files can I open?",
        a: "PNG, JPG, WebP and other formats your browser can decode.",
      },
      {
        q: "Does it change the original file?",
        a: "No. It creates a new PNG when you download.",
      },
      {
        q: "Is this the full Substrata editor?",
        a: "No. This is a focused crop, rotate and tone editor, not the full Substrata app.",
      },
    ],
  },
  {
    slug: "code-genny",
    name: "Barcode Generator",
    seoTitle: "Barcode Generator – Code 128, EAN, Data Matrix and More",
    tagline: "Make a barcode and download it as PNG or SVG.",
    description:
      "Generate Code 128, Code 39, EAN-13, UPC-A, Data Matrix, Aztec, PDF417 and Micro QR barcodes. Set colours, padding, scale and text, then download a PNG or SVG.",
    category: "image",
    keywords: [
      "barcode generator",
      "code 128",
      "ean 13",
      "data matrix",
      "barcode png",
    ],
    faq: [
      {
        q: "Which barcode fits my product?",
        a: "EAN-13 for retail shelves, Code 128 for internal labels, and Data Matrix or QR where space is tight.",
      },
      {
        q: "Why does EAN-13 reject my number?",
        a: "EAN-13 needs 12 or 13 digits. If the check digit is wrong, the tool tells you the correct one.",
      },
      {
        q: "Can I print the SVG?",
        a: "Yes. SVG keeps the bars sharp at any size. Keep the background light and leave the quiet zone alone.",
      },
    ],
  },
  {
    slug: "image-pixelate",
    name: "Image Pixelator",
    seoTitle: "Image Pixelator – Pixelate or Blur a Photo",
    tagline: "Pixelate or blur an image.",
    description:
      "Turn a PNG, JPG or WebP into a mosaic or add a soft blur. Set the block size or the blur radius, watch the preview and download a PNG. The effect covers the whole image.",
    category: "image",
    keywords: [
      "pixelate image",
      "blur image",
      "mosaic photo",
      "censor image",
      "pixelate photo online",
    ],
    faq: [
      {
        q: "Does it hide a face?",
        a: "A small block size leaves a face easy to guess. Use a block of 24 pixels or more and check the result at full size before you share it.",
      },
      {
        q: "Why is the output resized?",
        a: "A very large photo is scaled down to 4000 pixels on the long edge so the tab stays fast. Normal phone photos keep their size.",
      },
      {
        q: "Can I undo the blur?",
        a: "No. The new pixels are written into the PNG, so keep the original file.",
      },
    ],
  },
  {
    slug: "sprite-sheet",
    name: "Sprite Sheet Packer",
    seoTitle: "Sprite Sheet Packer – Images into a Grid with a JSON Atlas",
    tagline: "Pack many images into one sprite sheet.",
    description:
      "Drop the frames of an animation and pack them into a grid. Set the cell size, columns, gap, padding and background, reorder the frames, then download the PNG and a JSON atlas with the position of every frame.",
    category: "image",
    keywords: [
      "sprite sheet",
      "sprite atlas",
      "texture packer",
      "game sprites",
      "sprite sheet generator",
    ],
    faq: [
      {
        q: "What is in the JSON atlas?",
        a: "The sheet size and a row per image with its name and the x, y, width and height where it sits.",
      },
      {
        q: "Why is the download disabled?",
        a: "The sheet is over 8192 pixels on a side, which many engines cannot load. Use a smaller cell, fewer columns or fewer images.",
      },
      {
        q: "Are my frames scaled?",
        a: "Each frame is fitted inside its cell and keeps its ratio. A small frame is enlarged to fill the cell, so all cells line up.",
      },
    ],
  },
  {
    slug: "heic-converter",
    name: "HEIC Converter",
    seoTitle: "HEIC to JPG Converter – Turn iPhone Photos into PNG or JPEG",
    tagline: "Turn iPhone HEIC photos into PNG or JPEG.",
    description:
      "Convert HEIC and HEIF photos to PNG or JPEG in the browser. Drop several files, watch each one convert, then save them one by one or as a ZIP. No file leaves your computer.",
    category: "image",
    keywords: [
      "heic to jpg",
      "heic converter",
      "heif to png",
      "iphone photo converter",
      "convert heic",
    ],
    faq: [
      {
        q: "Why does one file fail?",
        a: "The decoder reads the HEIC format only. A renamed JPG or a file from a camera with its own raw format cannot be read. Export it as JPG from the phone instead.",
      },
      {
        q: "Is the photo uploaded?",
        a: "No. The decode runs in your browser and the file stays on your computer.",
      },
      {
        q: "PNG or JPEG?",
        a: "PNG keeps the full detail and is larger. JPEG at 90 percent is much smaller and fine for sharing.",
      },
    ],
  },
  {
    slug: "image-to-gif",
    name: "Stills to GIF",
    seoTitle: "Images to GIF – Make an Animated GIF from Stills",
    tagline: "Turn still images into an animated GIF.",
    description:
      "Drop a set of still images, put them in order, set the frame delay, the width and the fit, then build an animated GIF. Everything runs in the browser and the finished file downloads at once.",
    category: "image",
    also: ["video"],
    keywords: [
      "images to gif",
      "still to gif",
      "animated gif maker",
      "photo slideshow gif",
      "gif from pictures",
    ],
    faq: [
      {
        q: "Why is my GIF so large?",
        a: "A GIF holds 256 colours per frame, and every frame adds to the file. Lower the width, raise the delay or use fewer images.",
      },
      {
        q: "How is the frame size set?",
        a: "The width comes from the slider and the height follows the first image. Fill crops the other images, Fit adds a white border.",
      },
      {
        q: "Can it loop?",
        a: "Yes. Loop for ever repeats the frames. Switch it off to play them once.",
      },
    ],
  },
];
