/**
 * Downloading a replay as a video.
 *
 * The simulator draws the fight into one canvas, so a replay video is that canvas's own stream
 * recorded while playback runs. The browser muxes it, which keeps this dependency-free. MP4 is
 * preferred; Firefox has no MP4 MediaRecorder profile, so WebM is the fallback there.
 */

export const REPLAY_VIDEO_MP4_MIME_TYPES = [
  'video/mp4;codecs=avc1.42E01E',
  'video/mp4;codecs=avc1',
  'video/mp4',
] as const;
export const REPLAY_VIDEO_WEBM_MIME_TYPES = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'] as const;
export const REPLAY_VIDEO_MIME_TYPES = [...REPLAY_VIDEO_MP4_MIME_TYPES, ...REPLAY_VIDEO_WEBM_MIME_TYPES] as const;

export type ReplayVideoContainer = 'mp4' | 'webm';

export const REPLAY_VIDEO_FRAME_RATE = 60;
/** Generous enough that a busy scene keeps its detail; the canvas is often frozen at 60fps. */
export const REPLAY_VIDEO_BITS_PER_SECOND = 12_000_000;

/** The first video type this browser can encode, MP4 before WebM, or null when it can record neither. */
export function pickReplayVideoMimeType(
  isTypeSupported: (type: string) => boolean = (type) =>
    typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type),
): string | null {
  return REPLAY_VIDEO_MIME_TYPES.find((type) => isTypeSupported(type)) ?? null;
}

/** The container the recorded MIME type produces, which decides the download's extension. */
export function replayVideoContainer(mimeType: string): ReplayVideoContainer {
  return mimeType.startsWith('video/mp4') ? 'mp4' : 'webm';
}

/** `boss-simulator-replay-20251205-221500.mp4`, local time, so two downloads never collide. */
export function replayVideoFileName(date = new Date(), container: ReplayVideoContainer = 'mp4'): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    '-',
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join('');
  return `boss-simulator-replay-${stamp}.${container}`;
}

/** Hands the finished recording to the browser's download flow. */
export function downloadVideoBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  // The download reads the blob after the click returns; releasing the URL immediately can race it.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** The canvas the fight is drawn into, in either renderer. */
export function getReplayVideoCanvas(doc: Document = document): HTMLCanvasElement | null {
  return doc.querySelector<HTMLCanvasElement>('canvas[data-replay-capture]');
}
