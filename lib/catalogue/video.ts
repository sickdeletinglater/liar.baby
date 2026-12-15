import type { Tool } from "@/lib/tools";

export const videoTools: Tool[] = [
  {
    slug: "audio-extractor",
    name: "Audio Extractor",
    seoTitle: "Audio Extractor – Get Audio From a Video",
    tagline: "Save the audio from a video.",
    description:
      "Extract the audio from a video. The tool tries a direct decode, then captures the playing track and saves a 16-bit WAV.",
    category: "video",
    keywords: [
      "audio extractor",
      "video to audio",
      "video to wav",
      "extract audio",
      "mp4 audio",
    ],
    faq: [
      {
        q: "Which videos work?",
        a: "MP4 and WebM, plus any container your browser can decode. Rare codecs use the capture fallback.",
      },
      {
        q: "Why does the video play?",
        a: "Some video containers cannot be decoded directly. The tool plays the video once to capture its audio track.",
      },
      {
        q: "What file do I get?",
        a: "A 16-bit PCM WAV file. The original video is not changed.",
      },
    ],
  },
  {
    slug: "video-compressor",
    name: "Video Compressor",
    seoTitle: "Video Compressor – Shrink a Video to a Smaller File",
    tagline: "Compress a video to a smaller file.",
    description:
      "Reduce a video's file size with a resolution cap and a bitrate preset. The video is re-recorded to WebM at the new resolution, then saved as a download.",
    category: "video",
    also: ["files"],
    keywords: [
      "video compressor",
      "compress video",
      "reduce video size",
      "webm compressor",
      "video size reducer",
    ],
    faq: [
      {
        q: "Why is the output WebM?",
        a: "The browser's MediaRecorder encodes WebM. The file plays in modern browsers and uploads to most services.",
      },
      {
        q: "Why does it take about the video length?",
        a: "The tool plays the video and records it in real time. Keep the tab open until it finishes.",
      },
      {
        q: "Which video files can I open?",
        a: "MP4, WebM and MOV files that the browser can play. Some codecs, such as HEVC, may not decode.",
      },
    ],
  },
  {
    slug: "auto-subtitle",
    name: "Auto Subtitle",
    seoTitle: "Auto Subtitle – Transcribe Audio and Video",
    tagline: "Turn speech into subtitles.",
    description:
      "Transcribe audio or video to subtitles with Whisper Base. The model downloads once, then you can edit the cues before you download them.",
    category: "video",
    keywords: [
      "auto subtitle",
      "speech to text",
      "whisper subtitles",
      "transcribe audio",
      "srt generator",
    ],
    faq: [
      {
        q: "How long should the file be?",
        a: "Short clips work best. Long files take a while, because every cue is transcribed one step at a time.",
      },
      {
        q: "Why is the first run slow?",
        a: "Whisper Base is about 77 MB on WebAssembly or 142 MB with WebGPU. The browser downloads it once, then reuses it.",
      },
      {
        q: "Can I edit the result?",
        a: "Yes. Change any cue text in the transcript list, then download SRT or VTT.",
      },
    ],
  },
  {
    slug: "subtitle-converter",
    name: "Subtitle Converter",
    seoTitle: "Subtitle Converter – SRT to VTT and Timing Adjust",
    tagline: "Convert subtitles and adjust the timing.",
    description:
      "Convert SRT to VTT or VTT to SRT. Shift every cue, rescale the timeline, copy the result and download the new file.",
    category: "video",
    keywords: [
      "subtitle converter",
      "srt to vtt",
      "vtt to srt",
      "shift subtitles",
      "subtitle timing",
    ],
    faq: [
      {
        q: "Which formats can I convert?",
        a: "SRT and WebVTT. Paste the text or drop an .srt or .vtt file.",
      },
      {
        q: "How does shift work?",
        a: "Enter seconds, positive or negative. Every cue moves by that amount and stops at zero.",
      },
      {
        q: "Does it change my source file?",
        a: "No. The download is a new file, and the file you loaded is not changed.",
      },
    ],
  },
  {
    slug: "subtitle-studio",
    name: "Subtitle Studio",
    seoTitle: "Subtitle Studio – Edit SRT and VTT Cues",
    tagline: "Edit subtitles.",
    description:
      "Edit subtitle cues. Change start and end times, rewrite the text, shift the track, import SRT or VTT and download a clean file.",
    category: "video",
    keywords: [
      "subtitle editor",
      "srt editor",
      "vtt editor",
      "edit subtitles",
      "subtitle timing",
    ],
    faq: [
      {
        q: "What can I edit?",
        a: "Each cue has start and end times in seconds, plus its text. You can add, duplicate and delete cues.",
      },
      {
        q: "Can I import an existing file?",
        a: "Yes. Drop an SRT or VTT file to load its cues, then edit them.",
      },
      {
        q: "Can I export SRT and VTT?",
        a: "Yes. Pick SRT or VTT before you download the edited cues.",
      },
    ],
  },
  {
    slug: "timecode-calc",
    name: "Timecode Calculator",
    seoTitle: "Timecode Calculator – Add and Subtract SMPTE Timecode",
    tagline: "Add and subtract timecodes.",
    description:
      "Add or subtract SMPTE timecodes at 23.976, 24, 25, 29.97, 30, 50, 59.94 and 60 fps. See the frame count and real time. Drop-frame is handled.",
    category: "video",
    keywords: [
      "timecode calculator",
      "smpte timecode",
      "drop frame",
      "timecode math",
      "frame rate calculator",
    ],
    faq: [
      {
        q: "Which frame rates are supported?",
        a: "23.976, 24, 25, 29.97 NDF, 29.97 DF, 30, 50, 59.94 NDF, 59.94 DF and 60.",
      },
      {
        q: "What is drop-frame?",
        a: "Drop-frame timecode skips two or four frame numbers at some minutes to match real time. The calculator follows that rule.",
      },
      {
        q: "Can the result be negative?",
        a: "Yes. Subtract a larger timecode from a smaller one and the result shows a minus sign.",
      },
    ],
  },
  {
    slug: "video-atlas",
    name: "Video Atlas",
    seoTitle: "Video Atlas – Video Details and Thumbnails",
    tagline: "See a video's size, length and key frames.",
    description:
      "Inspect a video. See its dimensions, duration and file size, preview it, and save a frame as a PNG.",
    category: "video",
    keywords: ["video atlas", "video info", "video metadata", "video thumbnails", "inspect video"],
    faq: [
      {
        q: "Can I save a frame?",
        a: "Yes. Pause on the frame you want, then save it as a PNG.",
      },
      {
        q: "Which formats work?",
        a: "MP4, WebM and any other format your browser can play.",
      },
      {
        q: "Why is the frame rate not shown?",
        a: "Browsers do not expose a reliable frame rate for every file, so this page leaves it out.",
      },
    ],
  },
  {
    slug: "frame-extractor",
    name: "Frame Extractor",
    seoTitle: "Frame Extractor – Save Stills from a Video",
    tagline: "Save still frames from a video.",
    description:
      "Extract evenly spaced still frames from a video. Preview each frame, download it as a PNG, or save the whole set as a ZIP.",
    category: "video",
    keywords: ["frame extractor", "video to image", "video screenshot", "save frame", "contact sheet"],
    faq: [
      {
        q: "How many frames can I take?",
        a: "Up to twelve frames at a time. Run it again for another set.",
      },
      {
        q: "Are the frames full size?",
        a: "Each frame keeps the video's aspect ratio and is resized to a useful preview width.",
      },
      {
        q: "Do I need to keep the tab open?",
        a: "Yes. Keep the page open until the last frame is saved.",
      },
    ],
  },
  {
    slug: "screen-recorder",
    name: "Screen Recorder",
    seoTitle: "Screen Recorder – Record Your Screen in the Browser",
    tagline: "Record your screen.",
    description:
      "Record a screen, window or tab. Add system audio or a microphone, preview the capture live, and download a WebM file. No account.",
    category: "video",
    keywords: ["screen recorder", "record screen", "screen capture", "browser recorder", "webm recorder"],
    faq: [
      {
        q: "Where does the recording go?",
        a: "It is ready to download when you stop the capture. No copy is kept after you close the page.",
      },
      {
        q: "How do I include audio?",
        a: "Turn on system audio in the browser share dialog, or enable the microphone before you start.",
      },
      {
        q: "What format is the file?",
        a: "WebM. It plays in modern browsers and most video players.",
      },
    ],
  },
  {
    slug: "video-muter",
    name: "Video Muter",
    seoTitle: "Video Muter – Remove Audio from a Video",
    tagline: "Remove the sound from a video.",
    description:
      "Remove the audio track from a video. The muted video downloads as WebM, ready to share.",
    category: "video",
    keywords: ["video muter", "remove audio", "mute video", "silent video", "video without sound"],
    faq: [
      {
        q: "Can I mute only part of a clip?",
        a: "No. This removes the whole audio track. Trim the video first if you need a shorter silent clip.",
      },
      {
        q: "What format do I get?",
        a: "WebM. The clip is re-recorded without an audio track.",
      },
      {
        q: "Why does it take as long as the video?",
        a: "The browser captures the video in real time. Keep the tab open until it finishes.",
      },
    ],
  },
  {
    slug: "video-to-gif",
    name: "Video to GIF",
    seoTitle: "Video to GIF – Make a Looping GIF",
    tagline: "Turn a video clip into a looping GIF.",
    description:
      "Make a GIF from a video. Pick the range, frame rate and width, then download the looping file.",
    category: "video",
    keywords: ["video to gif", "gif maker", "convert video to gif", "animated gif", "clip to gif"],
    faq: [
      {
        q: "How long should the clip be?",
        a: "Short clips work best. This tool caps the result at 120 frames.",
      },
      {
        q: "Can I change the GIF size?",
        a: "Yes. Choose a width from 160 to 640 pixels; the height keeps the video aspect ratio.",
      },
      {
        q: "Where can I use the GIF?",
        a: "Anywhere that shows an image: chats, docs and websites. The download is a standard GIF.",
      },
    ],
  },
  {
    slug: "video-trimmer",
    name: "Video Trimmer",
    seoTitle: "Video Trimmer – Cut a Clip",
    tagline: "Cut a video to the part you need.",
    description:
      "Trim a video. Set the start and end points, preview the range, and download a WebM clip.",
    category: "video",
    keywords: ["video trimmer", "trim video", "cut video", "video cutter", "clip video"],
    faq: [
      {
        q: "Does trimming change the source?",
        a: "No. The source file is untouched and the clip is a new download.",
      },
      {
        q: "What format is the clip?",
        a: "WebM. The browser records the selected range in real time.",
      },
      {
        q: "Can I trim audio too?",
        a: "Yes. The clip keeps the source audio when the browser can capture it.",
      },
    ],
  },
  {
    slug: "video-rotate",
    name: "Video Rotator",
    seoTitle: "Video Rotator – Rotate or Flip a Video",
    tagline: "Rotate or flip a video.",
    description:
      "Turn a video by 90, 180 or 270 degrees, or flip it across either axis, then export a new WebM. The export keeps the audio.",
    category: "video",
    keywords: ["video rotator", "rotate video", "flip video", "video sideways", "rotate mp4"],
    faq: [
      {
        q: "How long does the export take?",
        a: "About the length of the video. The page plays the clip once and records the turned frames in real time.",
      },
      {
        q: "Will the quality drop?",
        a: "The video is re-recorded as WebM, so a small change in quality is possible. Keep the tab open for the whole export.",
      },
      {
        q: "Does it keep the sound?",
        a: "Yes, when the browser can capture the audio track.",
      },
    ],
  },
  {
    slug: "video-speed",
    name: "Video Speed Changer",
    seoTitle: "Video Speed Changer – Slow Down or Speed Up a Video",
    tagline: "Slow down or speed up a video.",
    description:
      "Export a video at 0.25× to 4× its speed and keep the audio in time. The new length is shown before you start.",
    category: "video",
    keywords: ["video speed", "slow motion video", "speed up video", "playback speed", "video rate"],
    faq: [
      {
        q: "Does the audio stay in sync?",
        a: "Yes. The audio and video come from the same element, so they are recorded together at the new rate.",
      },
      {
        q: "Will the pitch change?",
        a: "Browsers keep the pitch by default. The audio plays faster or slower without shifting up or down.",
      },
      {
        q: "Can I speed up only part of the video?",
        a: "No. Trim the part you want first, then change its speed.",
      },
    ],
  },
  {
    slug: "video-crop",
    name: "Video Cropper",
    seoTitle: "Video Cropper – Crop a Video to Any Ratio",
    tagline: "Crop a video to the frame you need.",
    description:
      "Pick a ratio such as 1:1, 9:16 or 16:9, then set the crop size and position. The box on the preview shows the frame, and the export keeps the audio.",
    category: "video",
    keywords: ["video cropper", "crop video", "vertical video", "9:16 crop", "video frame"],
    faq: [
      {
        q: "Which ratios are included?",
        a: "Square, 4:5, 9:16, 16:9 and the source ratio, with a size and position you control.",
      },
      {
        q: "Why are the output sizes even numbers?",
        a: "Video encoders work best with even frame sizes, so the cropped size is rounded to the nearest even number.",
      },
      {
        q: "Is anything uploaded?",
        a: "No. The video is cropped and recorded in the page.",
      },
    ],
  },
  {
    slug: "webcam-recorder",
    name: "Webcam Recorder",
    seoTitle: "Webcam Recorder – Record Video from Your Camera",
    tagline: "Record a clip from your webcam.",
    description:
      "Preview a camera, choose the device and turn the microphone on or off, then record, pause and download the clip. Nothing is uploaded.",
    category: "video",
    keywords: ["webcam recorder", "record webcam", "camera recorder", "video recorder", "webm webcam"],
    faq: [
      {
        q: "What format is the recording?",
        a: "WebM in most browsers, or MP4 where the browser supports it. The download button shows the extension.",
      },
      {
        q: "Can I switch the camera?",
        a: "Yes. Allow access once, then pick another camera from the list. The preview restarts with the new device.",
      },
      {
        q: "Can I pause the recording?",
        a: "Yes. Pause stops the clock and the capture until you resume.",
      },
    ],
  },
  {
    slug: "video-joiner",
    name: "Video Joiner",
    seoTitle: "Video Joiner – Put Clips Together in One File",
    tagline: "Join several clips into one video.",
    description:
      "Drop two or more clips, put them in the order you want and record them onto one canvas. The result keeps the audio of every clip and downloads as one file.",
    category: "video",
    keywords: [
      "video joiner",
      "join videos",
      "merge video clips",
      "combine videos",
      "video concatenator",
    ],
    faq: [
      {
        q: "How long does a join take?",
        a: "About as long as the clips. The clips play in the page and are recorded as they run, so leave the tab open.",
      },
      {
        q: "What file do I get?",
        a: "WebM in most browsers. The picture is redrawn on a canvas, so it is a new encode, not a copy of the original files.",
      },
      {
        q: "Why does a clip fail to load?",
        a: "The browser cannot decode its codec. MP4 with H.264 and WebM usually work. Convert the clip first if it will not open.",
      },
    ],
  },
  {
    slug: "video-watermark",
    name: "Video Watermark",
    seoTitle: "Video Watermark – Add Text or a Logo to a Video",
    tagline: "Put text or a logo on a video.",
    description:
      "Add a line of text or a PNG logo to a video. Pick one of nine positions, then set the size, opacity, margin and rotation. The mark is drawn on every frame and the sound stays in.",
    category: "video",
    keywords: [
      "video watermark",
      "add logo to video",
      "watermark video",
      "text on video",
      "brand video",
    ],
    faq: [
      {
        q: "Does the video keep its sound?",
        a: "Yes. The audio track is recorded with the new picture.",
      },
      {
        q: "Can I move the mark?",
        a: "Yes. Pick any of the nine positions and set the margin. A corner with a small margin is hard to crop out.",
      },
      {
        q: "Is the export instant?",
        a: "No. The video is re-encoded in real time, so a two minute clip takes about two minutes and saves as WebM.",
      },
    ],
  },
];
