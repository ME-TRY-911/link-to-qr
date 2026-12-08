export interface CompressedImageResult {
  dataUrl: string;
  mimeType: 'image/jpeg' | 'image/webp' | 'image/png';
  width: number;
  height: number;
  sizeBytes: number;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode selected image. Please try a JPG, PNG, or WebP file.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Resizes and compresses a user-selected image file so it fits comfortably
 * inside Firestore's 1MB document limit while preserving crisp visual clarity.
 */
export async function compressCustomPhoto(
  file: File,
  options: { maxDimension?: number; maxBytes?: number } = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 1280;
  const maxBytes = options.maxBytes ?? 620_000;

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  let targetW = img.naturalWidth || img.width || 800;
  let targetH = img.naturalHeight || img.height || 800;

  if (targetW > maxDimension || targetH > maxDimension) {
    const scale = maxDimension / Math.max(targetW, targetH);
    targetW = Math.max(1, Math.round(targetW * scale));
    targetH = Math.max(1, Math.round(targetH * scale));
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available in this browser.');
  }

  // Try progressive quality and dimension steps until under maxBytes
  const qualities = [0.86, 0.74, 0.62, 0.48];
  const scaleSteps = [1, 0.78, 0.6];

  for (const scaleMult of scaleSteps) {
    const w = Math.max(1, Math.round(targetW * scaleMult));
    const h = Math.max(1, Math.round(targetH * scaleMult));
    canvas.width = w;
    canvas.height = h;

    // White backing prevents black background when converting transparent PNGs to JPEG
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    for (const q of qualities) {
      const jpegUrl = canvas.toDataURL('image/jpeg', q);
      if (jpegUrl.length <= maxBytes) {
        return {
          dataUrl: jpegUrl,
          mimeType: 'image/jpeg',
          width: w,
          height: h,
          sizeBytes: jpegUrl.length,
        };
      }
    }
  }

  // Final guaranteed compact export
  const finalW = Math.max(1, Math.round(targetW * 0.45));
  const finalH = Math.max(1, Math.round(targetH * 0.45));
  canvas.width = finalW;
  canvas.height = finalH;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, finalW, finalH);
  ctx.drawImage(img, 0, 0, finalW, finalH);

  const fallbackUrl = canvas.toDataURL('image/jpeg', 0.42);
  return {
    dataUrl: fallbackUrl,
    mimeType: 'image/jpeg',
    width: finalW,
    height: finalH,
    sizeBytes: fallbackUrl.length,
  };
}

export interface PreparedVideoResult {
  dataUrl: string;
  mimeType: 'video/mp4' | 'video/webm';
  sizeBytes: number;
}

/**
 * Validates and encodes a short video clip (MP4/WebM) for Firestore-backed Video QR sharing.
 * Files larger than ~650KB cannot fit in a 1MB Firestore document and should be linked via URL.
 */
export async function prepareCustomVideo(file: File): Promise<PreparedVideoResult> {
  const allowedMime: 'video/mp4' | 'video/webm' =
    file.type === 'video/webm' ? 'video/webm' : 'video/mp4';

  if (file.type !== 'video/mp4' && file.type !== 'video/webm') {
    throw new Error('Only MP4 or WebM video files can be uploaded directly. For other formats or large videos, paste a Google Drive or YouTube link below.');
  }

  // Raw 660KB becomes ~880KB in base64 (safely under Firestore 1MB doc cap)
  if (file.size > 660_000) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(`Selected video is ${mb} MB (direct upload limit is 650 KB for fast QR loading). Upload it to Google Drive or YouTube and paste the link below!`);
  }

  const dataUrl = await readFileAsDataUrl(file);
  if (dataUrl.length > 910_000) {
    throw new Error('Video file is slightly too large for direct upload. Please paste a Google Drive or YouTube link below.');
  }

  return {
    dataUrl,
    mimeType: allowedMime,
    sizeBytes: dataUrl.length,
  };
}
