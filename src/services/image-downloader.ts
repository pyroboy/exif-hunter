import { config } from "../config.js";

const SUPPORTED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/tiff",
  "image/heic",
  "image/heif",
  "image/webp",
]);

export interface DownloadResult {
  buffer: Buffer;
  contentType: string;
  filename: string;
}

export interface DownloadError {
  error: string;
}

export function isSupportedImageType(contentType: string): boolean {
  return SUPPORTED_TYPES.has(contentType.toLowerCase());
}

export async function downloadImage(
  url: string,
  contentType: string,
  size: number,
  filename: string
): Promise<DownloadResult | DownloadError> {
  const maxBytes = config.maxImageSizeMb * 1024 * 1024;

  if (size > maxBytes) {
    return { error: `Image exceeds ${config.maxImageSizeMb}MB limit.` };
  }

  if (!isSupportedImageType(contentType)) {
    return {
      error: "Unsupported file type. Supported formats: JPEG, PNG, TIFF, HEIC, WebP.",
    };
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return { error: "Could not download the image. Try re-uploading." };
    }

    const arrayBuffer = await response.arrayBuffer();
    return {
      buffer: Buffer.from(arrayBuffer),
      contentType,
      filename,
    };
  } catch {
    return { error: "Could not download the image. Try re-uploading." };
  }
}
