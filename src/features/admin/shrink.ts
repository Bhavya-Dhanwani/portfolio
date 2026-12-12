const W = 1600;
const H = 1000;

/** Any picture as the 16:10 JPEG the gallery wall wants: cropped from the top, light enough to send. */
export async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; // JPEG has no transparency
  g.fillRect(0, 0, W, H);
  const k = Math.max(W / img.width, H / img.height);
  g.drawImage(img, (W - img.width * k) / 2, 0, img.width * k, img.height * k);
  const jpeg = (quality: number) => new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), 'image/jpeg', quality));
  const fine = await jpeg(0.9);
  return fine.size < 900_000 ? fine : jpeg(0.6); // a server action takes 1 MB
}
