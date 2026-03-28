import type { ExifData } from "../services/exif-parser.js";
import { config } from "../config.js";

export interface TimestampMatchResult {
  status: "match" | "mismatch" | "no_timestamp";
  deltaSeconds?: number;
}

export function compareTimestamps(
  a: ExifData,
  b: ExifData,
  toleranceSec: number = config.timestampToleranceSec
): TimestampMatchResult {
  const timeA = a.dateTimeOriginal ?? a.createDate;
  const timeB = b.dateTimeOriginal ?? b.createDate;

  if (!timeA || !timeB) {
    return { status: "no_timestamp" };
  }

  const deltaSeconds = Math.abs(
    (timeA.getTime() - timeB.getTime()) / 1000
  );

  return {
    status: deltaSeconds <= toleranceSec ? "match" : "mismatch",
    deltaSeconds,
  };
}

export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
