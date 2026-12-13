import { captureVideoStream, chooseVideoMime, seekVideo } from "./media";

export type RecordClipOptions = {
  video: HTMLVideoElement;
  start: number;
  end: number;
  audio: boolean;
  onProgress?: (seconds: number) => void;
};

export type RecordCanvasOptions = RecordClipOptions & {
  width: number;
  height: number;
  speed?: number;
  draw: (
    context: CanvasRenderingContext2D,
    video: HTMLVideoElement,
    width: number,
    height: number,
  ) => void;
};

export async function recordCanvasClip({
  video,
  start,
  end,
  audio,
  width,
  height,
  speed = 1,
  draw,
  onProgress,
}: RecordCanvasOptions): Promise<Blob> {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("This browser cannot record video.");
  }
  if (!(end > start + 0.05)) {
    throw new Error("Choose a range of at least 0.1 seconds.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.round(width));
  canvas.height = Math.max(2, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");

  video.pause();
  await seekVideo(video, start);
  const previousMuted = video.muted;
  const previousRate = video.playbackRate;
  const previousTime = video.currentTime;
  video.muted = !audio;
  video.playbackRate = speed;

  const stream = canvas.captureStream(0);
  const canvasTrack = stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack | undefined;
  const captured = audio ? captureVideoStream(video) : null;
  for (const track of captured?.getAudioTracks() ?? []) stream.addTrack(track);
  const hasAudio = audio && stream.getAudioTracks().length > 0;

  const mime = chooseVideoMime(hasAudio);
  const recorder = mime
    ? new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 8_000_000,
        audioBitsPerSecond: hasAudio ? 128_000 : undefined,
      })
    : new MediaRecorder(stream);

  const chunks: Blob[] = [];
  let frame = 0;
  let finished = false;
  let failure: Error | null = null;

  const cleanup = () => {
    window.clearInterval(frame);
    video.pause();
    video.muted = previousMuted;
    video.playbackRate = previousRate;
    for (const track of stream.getTracks()) track.stop();
    for (const track of captured?.getTracks() ?? []) track.stop();
  };

  return new Promise<Blob>((resolve, reject) => {
    const fail = (error: Error) => {
      if (failure) return;
      failure = error;
      if (recorder.state !== "inactive") recorder.stop();
      else {
        cleanup();
        reject(error);
      }
    };

    const finish = () => {
      finished = true;
      if (recorder.state === "inactive") return;
      try {
        recorder.requestData();
      } catch {
        // Some browsers throw when there is nothing buffered yet.
      }
      recorder.stop();
    };

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    recorder.onerror = () => {
      fail(new Error("The recorder stopped before the export was complete."));
    };

    recorder.onstop = () => {
      cleanup();
      video.currentTime = previousTime;
      if (failure) {
        reject(failure);
        return;
      }
      const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
      if (!blob.size) {
        reject(new Error("The video export came out empty. Try the export again."));
        return;
      }
      resolve(blob);
    };

    const tick = () => {
      if (finished) return;
      draw(context, video, canvas.width, canvas.height);
      canvasTrack?.requestFrame();
      onProgress?.(Math.max(0, video.currentTime - start));
      if (video.ended || video.currentTime >= end - 0.03) finish();
    };

    // A timer, not animation frames: browsers pause rendering work in a background tab,
    // and the export would stall with the video half recorded.
    frame = window.setInterval(tick, 33);

    try {
      recorder.start(100);
      draw(context, video, canvas.width, canvas.height);
      canvasTrack?.requestFrame();
      void video
        .play()
        .then(() => {
          tick();
        })
        .catch((cause) => {
          fail(
            cause instanceof Error ? cause : new Error("The video could not start playing."),
          );
        });
    } catch (cause) {
      fail(cause instanceof Error ? cause : new Error("The video could not be recorded."));
    }
  });
}

export async function recordClip({
  video,
  start,
  end,
  audio,
  onProgress,
}: RecordClipOptions): Promise<Blob> {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("This browser cannot record video.");
  }
  if (!(end > start + 0.05)) {
    throw new Error("Choose a range of at least 0.1 seconds.");
  }

  const stream = captureVideoStream(video);
  if (!audio) {
    for (const track of stream.getAudioTracks()) {
      stream.removeTrack(track);
      track.stop();
    }
  }

  const mime = chooseVideoMime(audio);
  const recorder = mime
    ? new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 8_000_000,
        audioBitsPerSecond: audio ? 128_000 : undefined,
      })
    : new MediaRecorder(stream);

  const chunks: Blob[] = [];
  const previousMuted = video.muted;

  video.pause();
  await seekVideo(video, start);
  video.muted = !audio;

  return new Promise<Blob>((resolve, reject) => {
    let frame = 0;
    let finished = false;
    let failure: Error | null = null;

    const cleanup = () => {
      window.clearInterval(frame);
      video.pause();
      video.muted = previousMuted;
      for (const track of stream.getTracks()) track.stop();
    };

    const fail = (error: Error) => {
      if (failure) return;
      failure = error;
      if (recorder.state !== "inactive") {
        recorder.stop();
      } else {
        cleanup();
        reject(error);
      }
    };

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    recorder.onerror = () => {
      fail(new Error("The recorder stopped before the clip was complete."));
    };

    recorder.onstop = () => {
      cleanup();
      if (failure) {
        reject(failure);
        return;
      }
      resolve(new Blob(chunks, { type: recorder.mimeType || "video/webm" }));
    };

    const tick = () => {
      if (finished) return;
      if (video.ended || video.currentTime >= end - 0.03) {
        finished = true;
        if (recorder.state !== "inactive") {
          recorder.stop();
        } else {
          cleanup();
          resolve(new Blob(chunks, { type: recorder.mimeType || "video/webm" }));
        }
        return;
      }
      onProgress?.(Math.max(0, video.currentTime - start));
    };

    try {
      recorder.start(100);
      frame = window.setInterval(tick, 100);
      void video
        .play()
        .then(() => {
          tick();
        })
        .catch((cause) => {
          fail(
            cause instanceof Error
              ? cause
              : new Error("The video could not start playing."),
          );
        });
    } catch (cause) {
      fail(
        cause instanceof Error
          ? cause
          : new Error("The video could not be recorded."),
      );
    }
  });
}
