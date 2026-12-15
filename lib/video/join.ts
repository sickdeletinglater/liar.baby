import { chooseVideoMime, waitForMetadata } from "./media";
import { drawFrameContain } from "./mark";

export type ClipInfo = { duration: number; width: number; height: number };

export function evenSize(value: number): number {
  return Math.max(2, Math.round(value / 2) * 2);
}

/** Read the length and size of a clip without keeping the element around. */
export async function readClipInfo(url: string): Promise<ClipInfo> {
  const video = document.createElement("video");
  video.preload = "metadata";
  video.muted = true;
  video.playsInline = true;
  video.src = url;
  try {
    await waitForMetadata(video);
    return {
      duration: Number.isFinite(video.duration) ? video.duration : 0,
      width: video.videoWidth,
      height: video.videoHeight,
    };
  } finally {
    video.removeAttribute("src");
    video.load();
  }
}

export type JoinOptions = {
  urls: string[];
  width: number;
  height: number;
  onProgress?: (seconds: number, total: number) => void;
  onClip?: (index: number) => void;
};

/**
 * Play each clip in turn onto one canvas and record the result.
 * The audio of every clip goes through one AudioContext into the recording.
 */
export async function recordJoin({
  urls,
  width,
  height,
  onProgress,
  onClip,
}: JoinOptions): Promise<Blob> {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("This browser cannot record video.");
  }
  if (!urls.length) throw new Error("Add at least one clip first.");

  const canvas = document.createElement("canvas");
  canvas.width = evenSize(width);
  canvas.height = evenSize(height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  context.fillStyle = "#000000";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const elements: HTMLVideoElement[] = [];
  try {
    for (const url of urls) {
      const video = document.createElement("video");
      video.preload = "auto";
      video.playsInline = true;
      video.src = url;
      await waitForMetadata(video);
      elements.push(video);
    }
  } catch (cause) {
    for (const video of elements) video.removeAttribute("src");
    throw cause instanceof Error
      ? cause
      : new Error("One of the clips could not be read by this browser.");
  }

  const total = elements.reduce(
    (sum, video) => sum + (Number.isFinite(video.duration) ? video.duration : 0),
    0,
  );

  const stream = canvas.captureStream(0);
  const canvasTrack = stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack | undefined;

  const audio = new AudioContext();
  const destination = audio.createMediaStreamDestination();
  const audioTrack = destination.stream.getAudioTracks()[0];
  if (audioTrack) stream.addTrack(audioTrack);

  const mime = chooseVideoMime(Boolean(audioTrack));
  const recorder = mime
    ? new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 8_000_000,
        audioBitsPerSecond: audioTrack ? 128_000 : undefined,
      })
    : new MediaRecorder(stream);

  const chunks: Blob[] = [];
  let stopped = false;

  const cleanup = () => {
    for (const video of elements) {
      video.pause();
      video.removeAttribute("src");
    }
    for (const track of stream.getTracks()) track.stop();
    destination.disconnect();
    void audio.close();
  };

  return new Promise<Blob>((resolve, reject) => {
    let failure: Error | null = null;

    const fail = (error: Error) => {
      if (failure) return;
      failure = error;
      if (recorder.state !== "inactive") recorder.stop();
      else {
        cleanup();
        reject(error);
      }
    };

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    recorder.onerror = () => {
      fail(new Error("The recorder stopped before the joined video was complete."));
    };

    recorder.onstop = () => {
      cleanup();
      if (failure) {
        reject(failure);
        return;
      }
      const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
      if (!blob.size) {
        reject(new Error("The joined video came out empty. Try the join again."));
        return;
      }
      resolve(blob);
    };

    void (async () => {
      try {
        if (audio.state === "suspended") await audio.resume();
        let elapsed = 0;
        recorder.start(100);

        for (let index = 0; index < elements.length; index += 1) {
          if (stopped) break;
          const video = elements[index];
          onClip?.(index);

          const source = audio.createMediaElementSource(video);
          source.connect(destination);

          video.muted = false;
          video.currentTime = 0;
          await video.play();

          await new Promise<void>((done) => {
            let lastTime = -1;
            let still = 0;
            const timer = window.setInterval(() => {
              if (stopped) {
                window.clearInterval(timer);
                done();
                return;
              }
              drawFrameContain(context, video, canvas.width, canvas.height);
              canvasTrack?.requestFrame();
              const length = Number.isFinite(video.duration) ? video.duration : 0;
              onProgress?.(elapsed + Math.min(video.currentTime, length || video.currentTime), total);

              if (video.currentTime > lastTime + 0.01) {
                lastTime = video.currentTime;
                still = 0;
              } else {
                still += 1;
              }

              if (video.ended) {
                window.clearInterval(timer);
                done();
              } else if (still > 300) {
                window.clearInterval(timer);
                done();
              }
            }, 1000 / 30);
          });

          elapsed += Number.isFinite(video.duration) ? video.duration : video.currentTime;
          video.pause();
          source.disconnect();
        }

        stopped = true;
        if (recorder.state !== "inactive") recorder.stop();
        else cleanup();
      } catch (cause) {
        stopped = true;
        fail(cause instanceof Error ? cause : new Error("The clips could not be joined."));
      }
    })();
  });
}
