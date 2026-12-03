/** Video of a solve: which format the browser can record, and what the saved clip is called. */

/** Best first: WebM where it is supported (Chrome, Firefox), MP4 elsewhere (Safari). */
export const CLIP_TYPES = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];

/** The first of `CLIP_TYPES` the browser can record, or '' to let it choose. */
export function pickClipType(isSupported: (mime: string) => boolean): string {
  return CLIP_TYPES.find((m) => isSupported(m)) ?? '';
}

/** File name for a downloaded clip: `solve-2026-12-03-12.34.webm`. */
export function clipFileName(time: string, date: number, mime: string): string {
  const day = new Date(date).toISOString().slice(0, 10);
  const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
  return `solve-${day}-${time.replace(/[^\w.+-]/g, '')}.${ext}`;
}
