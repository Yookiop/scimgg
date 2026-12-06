// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import {
  getReplayVideoCanvas,
  pickReplayVideoMimeType,
  REPLAY_VIDEO_MIME_TYPES,
  REPLAY_VIDEO_WEBM_MIME_TYPES,
  replayVideoContainer,
  replayVideoFileName,
} from '../replayVideo';

describe('replay video download', () => {
  it('prefers MP4 and picks the first profile the browser can encode', () => {
    const supported = [REPLAY_VIDEO_MIME_TYPES[1]];
    expect(pickReplayVideoMimeType((type) => supported.includes(type as never))).toBe(REPLAY_VIDEO_MIME_TYPES[1]);
  });

  it('falls back to WebM when the browser has no MP4 profile', () => {
    const webm = REPLAY_VIDEO_WEBM_MIME_TYPES[1];
    expect(pickReplayVideoMimeType((type) => type === webm)).toBe(webm);
  });

  it('reports no video type when the browser cannot record either container', () => {
    expect(pickReplayVideoMimeType(() => false)).toBeNull();
  });

  it('names the container from the recorded MIME type', () => {
    expect(replayVideoContainer('video/mp4;codecs=avc1.42E01E')).toBe('mp4');
    expect(replayVideoContainer('video/webm;codecs=vp9')).toBe('webm');
  });

  it('stamps the file name in local time so two downloads do not collide', () => {
    const date = new Date(2025, 11, 5, 22, 15, 0);
    expect(replayVideoFileName(date)).toBe('boss-simulator-replay-20251205-221500.mp4');
    expect(replayVideoFileName(date, 'webm')).toBe('boss-simulator-replay-20251205-221500.webm');
  });

  it('finds the game canvas by its capture marker', () => {
    const canvas = document.createElement('canvas');
    canvas.dataset.replayCapture = '';
    document.body.append(canvas);
    try {
      expect(getReplayVideoCanvas(document)).toBe(canvas);
    } finally {
      canvas.remove();
    }
  });
});
