const MAX_SIDE = 2_000;
const QUALITY = 0.84;

/** Phone photos and posters are far larger than any screen needs, so they are made smaller before they are sent. */
export const shrinkImage = async (file: File): Promise<File> => {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', QUALITY)
  );
  if (!blob || blob.size >= file.size) return file;
  const type = blob.type;
  return new File([blob], type === 'image/webp' ? 'picture.webp' : 'picture.png', { type });
};
