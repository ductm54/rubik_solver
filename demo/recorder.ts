/**
 * Records the camera while a solve is timed. Everything stays in the browser: the clip is a Blob
 * the page keeps in IndexedDB, nothing is uploaded.
 */
import { pickClipType } from '../src/timer/recording';

export class SolveRecorder {
  private stream: MediaStream | null = null;
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private seq = 0;
  /** True from `start()` until `stop()` or `discard()`. */
  recording = false;

  constructor(private video: HTMLVideoElement) {}

  static get supported() {
    return typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  }

  get cameraOn() {
    return this.stream !== null;
  }

  /** Opens the camera and shows it in the preview. Throws if the camera is refused. */
  async openCamera() {
    if (this.stream) return;
    const seq = ++this.seq;
    const got = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    if (seq !== this.seq) {
      // Closed, or opened again, while the permission prompt was up.
      got.getTracks().forEach((t) => t.stop());
      return;
    }
    this.stream = got;
    this.video.srcObject = got;
    await this.video.play().catch(() => {});
  }

  closeCamera() {
    this.seq++;
    this.discard();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.video.srcObject = null;
  }

  /** Starts a clip; does nothing if the camera is off or one is already running. */
  start() {
    if (!this.stream || this.recording) return;
    this.chunks = [];
    const mimeType = pickClipType((m) => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(this.stream, { ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: 2_000_000 });
    rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    rec.start(1000);
    this.rec = rec;
    this.recording = true;
  }

  /** Ends the clip and returns it (null if none was running). */
  stop(): Promise<Blob | null> {
    const rec = this.rec;
    if (!rec || !this.recording) return Promise.resolve(null);
    this.recording = false;
    this.rec = null;
    return new Promise((resolve) => {
      rec.onstop = () => resolve(this.chunks.length ? new Blob(this.chunks, { type: rec.mimeType }) : null);
      rec.stop();
    });
  }

  /** Throws the running clip away (a false start, a cancelled solve). */
  discard() {
    if (!this.recording) return;
    void this.stop();
  }
}
