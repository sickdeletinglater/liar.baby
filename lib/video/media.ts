export const VIDEO_ACCEPT =
  "video/*,.mp4,.m4v,.mov,.webm,.mkv,.avi,.ogv";

export type CapturableVideo = HTMLVideoElement & {
  captureStream?: () => MediaStream;
  mozCaptureStream?: () => MediaStream;
};

export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function waitForMetadata(video: HTMLVideoElement): Promise<void> {
  if (video.readyState >= 1 && Number.isFinite(video.duration)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      window.clearTimeout(timer);
      video.removeEventListener("loadedmetadata", onLoad);
      video.removeEventListener("error", onError);
    };
    const onLoad = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("This video could not be read."));
    };
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error("The video took too long to load."));
    }, 15000);
    video.addEventListener("loadedmetadata", onLoad);
    video.addEventListener("error", onError);
  });
}

export function seekVideo(video: HTMLVideoElement, time: number): Promise<void> {
  return waitForMetadata(video).then(
    () =>
      new Promise<void>((resolve, reject) => {
        const duration = Number.isFinite(video.duration) ? video.duration : time;
        const target = Math.max(0, Math.min(time, duration));
        if (Math.abs(video.currentTime - target) < 0.03 && video.readyState >= 2) {
          resolve();
          return;
        }
        const cleanup = () => {
          window.clearTimeout(timer);
          video.removeEventListener("seeked", onSeeked);
          video.removeEventListener("error", onError);
        };
        const onSeeked = () => {
          cleanup();
          resolve();
        };
        const onError = () => {
          cleanup();
          reject(new Error("This frame could not be read."));
        };
        const timer = window.setTimeout(() => {
          cleanup();
          reject(new Error("The video took too long to seek."));
        }, 15000);
        video.addEventListener("seeked", onSeeked);
        video.addEventListener("error", onError);
        video.currentTime = target;
      }),
  );
}

export function drawVideoFrame(
  video: HTMLVideoElement,
  maxWidth = 1920,
): HTMLCanvasElement {
  const sourceWidth = Math.max(1, video.videoWidth);
  const sourceHeight = Math.max(1, video.videoHeight);
  const scale = Math.min(1, maxWidth / sourceWidth);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(sourceWidth * scale));
  canvas.height = Math.max(1, Math.round(sourceHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  context.imageSmoothingQuality = "high";
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function captureVideoStream(video: HTMLVideoElement): MediaStream {
  const source = video as CapturableVideo;
  const stream = source.captureStream?.() ?? source.mozCaptureStream?.();
  if (!stream) throw new Error("This browser cannot capture a video element.");
  return stream;
}

export function chooseVideoMime(audio: boolean): string {
  if (typeof MediaRecorder === "undefined") return "";
  const options = audio
    ? [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ]
    : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  return options.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}
