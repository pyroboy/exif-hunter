import exifr from "exifr";

export interface ExifData {
  // Timestamps
  dateTimeOriginal?: Date;
  createDate?: Date;

  // GPS
  latitude?: number;
  longitude?: number;
  altitude?: number;

  // Camera
  cameraMake?: string;
  cameraModel?: string;
  software?: string;

  // Settings
  focalLength?: number;
  aperture?: number;
  iso?: number;
  exposureTime?: number;

  // Image
  width?: number;
  height?: number;
  orientation?: number;
}

export async function parseExif(buffer: Buffer): Promise<ExifData | null> {
  try {
    const raw = await exifr.parse(buffer, {
      gps: true,
      tiff: true,
      exif: true,
    });

    if (!raw) return null;

    return {
      dateTimeOriginal: raw.DateTimeOriginal ?? undefined,
      createDate: raw.CreateDate ?? undefined,
      latitude: raw.latitude ?? undefined,
      longitude: raw.longitude ?? undefined,
      altitude: raw.GPSAltitude ?? undefined,
      cameraMake: raw.Make ?? undefined,
      cameraModel: raw.Model ?? undefined,
      software: raw.Software ?? undefined,
      focalLength: raw.FocalLength ?? undefined,
      aperture: raw.FNumber ?? undefined,
      iso: raw.ISO ?? undefined,
      exposureTime: raw.ExposureTime ?? undefined,
      width: raw.ImageWidth ?? raw.ExifImageWidth ?? undefined,
      height: raw.ImageHeight ?? raw.ExifImageHeight ?? undefined,
      orientation: raw.Orientation ?? undefined,
    };
  } catch {
    return null;
  }
}
