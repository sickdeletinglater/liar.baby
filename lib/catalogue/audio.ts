import type { Tool } from "@/lib/tools";

export const audioTools: Tool[] = [
  {
    slug: "audio-atlas",
    name: "Audio Atlas",
    seoTitle: "Audio Atlas – Waveform, Spectrogram and Loudness",
    tagline: "See a track's waveform, spectrum and loudness.",
    description:
      "Load an audio file and see its waveform, spectrogram, peak, RMS and integrated loudness.",
    category: "audio",
    keywords: [
      "audio atlas",
      "audio analyzer",
      "spectrogram",
      "waveform viewer",
      "loudness meter",
    ],
    faq: [
      {
        q: "Which audio formats work?",
        a: "MP3, WAV, FLAC, OGG and M4A, plus any other format your browser can decode.",
      },
      {
        q: "What does LUFS mean?",
        a: "It is an integrated loudness estimate based on BS.1770. Streaming services often target -14 LUFS.",
      },
      {
        q: "Why is the spectrogram blank?",
        a: "Very short files do not have enough samples for a frequency view. Longer tracks show a full spectrogram.",
      },
    ],
  },
  {
    slug: "audio-normaliser",
    name: "Audio Normaliser",
    seoTitle: "Audio Normaliser – LUFS Target and Peak Limit",
    tagline: "Normalise the volume of a track.",
    description:
      "Measure integrated loudness and peak level, choose a streaming, podcast or broadcast target, then save a normalised 16-bit WAV.",
    category: "audio",
    keywords: [
      "audio normaliser",
      "loudness normalizer",
      "lufs",
      "audio gain",
      "podcast loudness",
    ],
    faq: [
      {
        q: "Which target should I use?",
        a: "-14 LUFS suits streaming, -16 suits podcasts and -23 suits broadcast.",
      },
      {
        q: "Will it clip?",
        a: "Gain is capped so the output peak stays at or below -1 dBFS.",
      },
      {
        q: "Is the measurement exact?",
        a: "It is an integrated BS.1770 estimate. Short files and unusual material can differ from a dedicated meter.",
      },
    ],
  },
  {
    slug: "audio-trimmer",
    name: "Audio Trimmer",
    seoTitle: "Audio Trimmer – Cut Audio and Add Fades",
    tagline: "Cut a track to a range.",
    description:
      "Trim an audio file with start and end points, add fades, preview the selection and download a 16-bit WAV.",
    category: "audio",
    keywords: [
      "audio trimmer",
      "cut audio",
      "audio cutter",
      "fade audio",
      "trim mp3",
    ],
    faq: [
      {
        q: "Does it re-encode my file?",
        a: "It renders the selected range to a new 16-bit WAV. The source file is untouched.",
      },
      {
        q: "Can I hear the selection first?",
        a: "Yes. Play selection uses the browser audio engine. Trim & preview renders the final result.",
      },
      {
        q: "Are fades included in the WAV?",
        a: "Yes. Fade in and fade out are applied during the render.",
      },
    ],
  },
  {
    slug: "voice-recorder",
    name: "Voice Recorder",
    seoTitle: "Voice Recorder – Record and Download Audio",
    tagline: "Record your voice.",
    description:
      "Record from your microphone, pause and resume, watch a live level meter, then play or download each take.",
    category: "audio",
    keywords: [
      "voice recorder",
      "microphone recorder",
      "record audio",
      "browser recorder",
      "voice memo",
    ],
    faq: [
      {
        q: "Do the takes survive a reload?",
        a: "No. The list is cleared when you reload or close the page, so download each take you want to keep.",
      },
      {
        q: "Can I use another microphone?",
        a: "Yes. Allow microphone access first, then pick an input from the list.",
      },
      {
        q: "What format is the download?",
        a: "The browser picks WebM or MP4 audio. The file plays in common media players.",
      },
    ],
  },
  {
    slug: "waveform-genny",
    name: "Waveform Generator",
    seoTitle: "Waveform Generator – PNG and SVG Audio Art",
    tagline: "Make a waveform image from audio.",
    description:
      "Generate a waveform image for a player, cover or video. Pick a size, set the colours, and download a transparent PNG or SVG.",
    category: "audio",
    keywords: [
      "waveform generator",
      "audio waveform",
      "soundcloud waveform",
      "waveform png",
      "waveform svg",
    ],
    faq: [
      {
        q: "Which audio formats work?",
        a: "MP3, WAV, FLAC, OGG and M4A, plus any other format your browser can decode.",
      },
      {
        q: "Can I use the image on a cover?",
        a: "Yes. PNG and SVG are both provided. Transparent output is available.",
      },
      {
        q: "Which sizes are included?",
        a: "SoundCloud, Open Graph, Full HD and square presets, plus a custom size from 100 to 4000 pixels.",
      },
    ],
  },
  {
    slug: "tone-generator",
    name: "Tone Generator",
    seoTitle: "Tone Generator – Test Tones and WAV Download",
    tagline: "Play a test tone and save it as a WAV.",
    description:
      "Play a sine, square, triangle or sawtooth tone at any frequency from 20 Hz to 20 kHz, or white noise, and set the volume. Save 1, 2 or 5 seconds as a 44.1 kHz WAV file.",
    category: "audio",
    keywords: [
      "tone generator",
      "sine wave generator",
      "test tone",
      "frequency generator",
      "white noise wav",
    ],
    faq: [
      {
        q: "How loud should I start?",
        a: "Start with the volume low, especially with headphones. A square or sawtooth wave sounds much louder than a sine at the same level.",
      },
      {
        q: "Why download a WAV?",
        a: "A WAV keeps the samples exact, so it is a clean reference for a speaker test, an audio editor or a calibration file.",
      },
      {
        q: "Which frequency should I use?",
        a: "1 kHz is the usual reference tone. Sweep the range to find a room resonance, or test a speaker from 20 Hz up.",
      },
    ],
  },
  {
    slug: "media-downloader",
    name: "Media Downloader",
    seoTitle: "Media Downloader – YouTube, SoundCloud, TikTok and Spotify to MP3, WAV or MP4",
    tagline: "Save a link as MP3, WAV or MP4.",
    description:
      "Paste a YouTube, SoundCloud, TikTok or Spotify link and save it as MP3, WAV or MP4. Files come back clean, with no added marks or overlays. yt-dlp does the fetch on the machine that runs the app.",
    category: "audio",
    keywords: [
      "media downloader",
      "youtube to mp3",
      "soundcloud download",
      "tiktok downloader",
      "spotify to mp3",
    ],
    faq: [
      {
        q: "Is the audio lossless?",
        a: "Only if the source is. These sites stream compressed audio, so an MP3 or WAV made from it cannot add detail back. WAV keeps the decoded stream at full size. Source saves the untouched stream.",
      },
      {
        q: "Why does a Spotify link download from YouTube?",
        a: "Spotify audio is encrypted and cannot be fetched. The track name is matched on YouTube, and that copy is saved.",
      },
      {
        q: "Are there watermarks or overlays?",
        a: "No. The tool saves the media stream as served. TikTok links use the version without a mark.",
      },
      {
        q: "What does the app need?",
        a: "yt-dlp on the machine that runs the app. MP3, WAV and MP4 also need ffmpeg. The page shows the install command when either is missing.",
      },
    ],
  },
  {
    slug: "instrument-tuner",
    name: "Instrument Tuner",
    seoTitle: "Instrument Tuner – Chromatic Tuner in the Browser",
    tagline: "Tune an instrument with the mic.",
    description:
      "Play a note and see its name, octave, frequency and how many cents it is off. The needle shows sharp or flat and the level meter helps you play close enough to the mic.",
    category: "audio",
    keywords: [
      "instrument tuner",
      "chromatic tuner",
      "guitar tuner",
      "mic tuner",
      "tuner cents",
    ],
    faq: [
      {
        q: "Which instruments does it work with?",
        a: "Any steady pitched note from about 40 Hz to 2 kHz: guitar, bass, violin, ukulele, brass and woodwind.",
      },
      {
        q: "Why does the reading jump?",
        a: "A quiet or noisy room gives a weak signal. Play one clean note near the mic and the reading settles.",
      },
      {
        q: "Is my audio recorded?",
        a: "No. The mic signal is analysed in the page and never leaves the browser.",
      },
    ],
  },
  {
    slug: "silence-remover",
    name: "Silence Remover",
    seoTitle: "Silence Remover – Cut Quiet Parts from Audio",
    tagline: "Cut the quiet parts out of a recording.",
    description:
      "Find stretches below a level you choose and cut them out, or shorten them to a short gap. The waveform marks each removed part before you save a WAV.",
    category: "audio",
    keywords: [
      "silence remover",
      "remove silence",
      "trim silence",
      "audio cleanup",
      "podcast silence",
    ],
    faq: [
      {
        q: "How do I pick the threshold?",
        a: "-45 dBFS is a good start. Quiet parts show in red on the waveform, so move the slider until only the pauses are marked.",
      },
      {
        q: "Will the joins click?",
        a: "Each kept part gets a short fade at both ends, so the cuts stay quiet.",
      },
      {
        q: "What does Shorten do?",
        a: "It keeps a short gap between the loud parts instead of removing the pause completely.",
      },
    ],
  },
  {
    slug: "audio-reverser",
    name: "Audio Reverser",
    seoTitle: "Audio Reverser – Play Audio Backwards",
    tagline: "Reverse an audio file.",
    description:
      "Flip every channel of an audio file end to end, play the result and save it as a WAV.",
    category: "audio",
    keywords: [
      "reverse audio",
      "audio backwards",
      "backward sound",
      "reverse mp3",
      "reversed wav",
    ],
    faq: [
      {
        q: "Which formats can I reverse?",
        a: "Anything the browser can decode: MP3, WAV, M4A, AAC, OGG and FLAC. The download is a 16-bit WAV.",
      },
      {
        q: "Does it change the pitch?",
        a: "No. Only the order of the samples changes, so the pitch stays the same.",
      },
      {
        q: "Is the whole file reversed?",
        a: "Yes. Trim the file first if you only want to reverse part of it.",
      },
    ],
  },
  {
    slug: "audio-joiner",
    name: "Audio Joiner",
    seoTitle: "Audio Joiner – Merge Audio Files into One",
    tagline: "Join audio files into one track.",
    description:
      "Add several audio files, put them in order and join them with an optional gap. Files with a different sample rate are resampled to the highest rate before they are joined.",
    category: "audio",
    keywords: [
      "audio joiner",
      "merge audio",
      "combine mp3",
      "join wav files",
      "audio merger",
    ],
    faq: [
      {
        q: "How many files can I join?",
        a: "As many as memory allows. Each file is decoded in the page, so very long files need more memory.",
      },
      {
        q: "Can I change the order?",
        a: "Yes. Use the arrows to move a file up or down before you join them.",
      },
      {
        q: "What if the files have different rates?",
        a: "Each file is resampled to the highest sample rate in the list, so the join stays in time.",
      },
    ],
  },
  {
    slug: "stereo-channels",
    name: "Stereo Channel Tool",
    seoTitle: "Stereo Channel Tool – Swap, Split or Mix to Mono",
    tagline: "Change how the left and right channels are mixed.",
    description:
      "Swap the left and right channels, keep one side, or mix both to mono, then preview and save a WAV. Useful for fixing a backwards stereo pair or removing a sound from one side.",
    category: "audio",
    keywords: [
      "stereo channels",
      "swap left right",
      "mono mix",
      "channel splitter",
      "stereo fix",
    ],
    faq: [
      {
        q: "Why swap left and right?",
        a: "A stereo pair can be wired the wrong way round. Swapping puts the two sides back where they belong.",
      },
      {
        q: "What does left only do?",
        a: "It saves the left channel as a mono file.",
      },
      {
        q: "What file do I get?",
        a: "A 16-bit WAV at the source sample rate.",
      },
    ],
  },
  {
    slug: "metronome",
    name: "Metronome",
    seoTitle: "Metronome – Online Metronome with Tap Tempo",
    tagline: "Keep time with a click.",
    description:
      "Set the tempo from 40 to 240 BPM, choose the beats in a bar and accent the first beat. The clicks run on the audio clock, and tap tempo can find a tempo for you.",
    category: "audio",
    keywords: ["metronome", "online metronome", "tap tempo", "bpm metronome", "practice metronome"],
    faq: [
      {
        q: "How accurate is it?",
        a: "Each click is scheduled against the audio clock, so the tempo does not drift the way a timer-driven click can.",
      },
      {
        q: "Can I hear the first beat?",
        a: "Yes. Beat one gets a higher, louder click when the accent is on.",
      },
      {
        q: "Does tap tempo work with a song?",
        a: "Tap along with the song for four or more beats. The tool averages your taps, so one missed tap has less effect.",
      },
    ],
  },
  {
    slug: "audio-resampler",
    name: "Audio Resampler",
    seoTitle: "Audio Resampler – Convert Sample Rate to 44.1 or 48 kHz",
    tagline: "Change an audio file's sample rate.",
    description:
      "Resample an audio file to 8, 22.05, 44.1, 48 or 96 kHz and save a WAV at the new rate. The length stays the same, only the number of samples changes.",
    category: "audio",
    keywords: [
      "audio resampler",
      "sample rate converter",
      "44.1 to 48 khz",
      "resample audio",
      "audio sample rate",
    ],
    faq: [
      {
        q: "Which rate should I pick?",
        a: "48 kHz suits video and most modern audio work. 44.1 kHz matches CDs, and 8 or 22.05 kHz suits speech and small effects.",
      },
      {
        q: "Does resampling improve quality?",
        a: "No. A higher rate cannot add detail that is not in the file. Pick the rate your project needs.",
      },
      {
        q: "Why is the file bigger?",
        a: "A higher rate stores more samples per second, so the WAV grows in size.",
      },
    ],
  },
];
