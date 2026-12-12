const W = 360;
const H = 640;
const SECONDS = 4;

/**
 * The opening seconds of any video as a small, silent, upright clip, made right here in the browser:
 * it is played once onto a canvas, which is recorded. About half a MB, so a server action takes it.
 */
export async function clip(file: File): Promise<Blob> {
  const type = ['video/mp4', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.src = URL.createObjectURL(file);
  try {
    await new Promise((ok, no) => {
      video.onloadeddata = ok;
      video.onerror = no;
    });
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d')!;
    const k = Math.max(W / video.videoWidth, H / video.videoHeight);
    const [w, h] = [video.videoWidth * k, video.videoHeight * k];
    const draw = () => g.drawImage(video, (W - w) / 2, (H - h) / 2, w, h);

    const rec = new MediaRecorder(c.captureStream(24), { mimeType: type, videoBitsPerSecond: 1_000_000 });
    const parts: Blob[] = [];
    rec.ondataavailable = (e) => parts.push(e.data);
    const done = new Promise((ok) => (rec.onstop = ok));
    draw();
    await video.play();
    rec.start();
    const timer = setInterval(() => {
      draw();
      if (!video.ended && video.currentTime < SECONDS) return;
      clearInterval(timer);
      rec.stop();
    }, 1000 / 24);
    await done;
    return new Blob(parts, { type });
  } finally {
    video.pause();
    URL.revokeObjectURL(video.src);
  }
}
