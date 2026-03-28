import { EmbedBuilder } from "discord.js";
import type { ExifData } from "../services/exif-parser.js";

/**
 * Standard EXIF embed for the /exif slash command.
 */
export function formatExifEmbed(
  exif: ExifData,
  filename: string,
  messageTimestamp: Date
): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle("EXIF Metadata")
    .setColor(0x2b82d4)
    .setFooter({ text: `File: ${filename}` });

  addLocationField(embed, exif);
  addCameraField(embed, exif);
  addSettingsField(embed, exif);
  addTimestampField(embed, exif, messageTimestamp);
  addResolutionField(embed, exif);

  return embed;
}

/**
 * Creepy auto-response embed for messageCreate image detection.
 * Presents the EXIF data in an unsettling "I know where you are" style.
 */
export function formatCreepyEmbed(
  exif: ExifData,
  filename: string,
  messageTimestamp: Date
): EmbedBuilder {
  const embed = new EmbedBuilder().setColor(0x8b0000);

  const lines: string[] = [];

  // GPS — the creepiest part
  if (exif.latitude != null && exif.longitude != null) {
    const lat = exif.latitude.toFixed(6);
    const lon = exif.longitude.toFixed(6);
    const mapUrl = `https://www.google.com/maps?q=${lat},${lon}`;

    embed.setTitle("I know where you took this.");
    lines.push(`**${lat}, ${lon}**`);
    lines.push(`[I can see it on a map.](${mapUrl})`);

    if (exif.altitude != null) {
      lines.push(`${exif.altitude.toFixed(1)}m above sea level.`);
    }
    lines.push("");
  } else {
    embed.setTitle("Interesting photo...");
  }

  // Camera device
  if (exif.cameraMake || exif.cameraModel) {
    const device = [exif.cameraMake, exif.cameraModel]
      .filter(Boolean)
      .join(" ");
    lines.push(`Taken with a **${device}**.`);
    if (exif.software) {
      lines.push(`Running ${exif.software}.`);
    }
    lines.push("");
  }

  // Timestamp + freshness
  const takenDate = exif.dateTimeOriginal ?? exif.createDate;
  if (takenDate) {
    const freshness = getCreepyFreshness(messageTimestamp, takenDate);
    lines.push(`**${formatDateTime(takenDate)}**`);
    lines.push(freshness);
    lines.push("");
  }

  // Camera settings
  const settings = formatSettingsLine(exif);
  if (settings) {
    lines.push(`\`${settings}\``);
    lines.push("");
  }

  // Resolution
  if (exif.width != null && exif.height != null) {
    const megapixels = ((exif.width * exif.height) / 1_000_000).toFixed(1);
    lines.push(
      `${exif.width} x ${exif.height} pixels. ${megapixels} megapixels of detail.`
    );
  }

  embed.setDescription(lines.join("\n"));
  embed.setFooter({ text: `${filename} | EXIF Hunter` });

  return embed;
}

// --- Shared helpers ---

function addLocationField(embed: EmbedBuilder, exif: ExifData): void {
  if (exif.latitude == null || exif.longitude == null) {
    embed.addFields({
      name: "Location",
      value: "GPS data not available",
      inline: false,
    });
    return;
  }

  const lat = exif.latitude.toFixed(6);
  const lon = exif.longitude.toFixed(6);
  const mapUrl = `https://www.google.com/maps?q=${lat},${lon}`;
  let locationValue = `${lat}, ${lon}\n[View on Google Maps](${mapUrl})`;
  if (exif.altitude != null) {
    locationValue += `\nAltitude: ${exif.altitude.toFixed(1)}m`;
  }
  embed.addFields({ name: "Location", value: locationValue, inline: false });
}

function addCameraField(embed: EmbedBuilder, exif: ExifData): void {
  const cameraParts: string[] = [];
  if (exif.cameraMake) cameraParts.push(exif.cameraMake);
  if (exif.cameraModel) cameraParts.push(exif.cameraModel);
  if (cameraParts.length === 0) return;

  let cameraValue = cameraParts.join(" ");
  if (exif.software) cameraValue += `\nSoftware: ${exif.software}`;
  embed.addFields({ name: "Camera", value: cameraValue, inline: true });
}

function addSettingsField(embed: EmbedBuilder, exif: ExifData): void {
  const line = formatSettingsLine(exif);
  if (!line) return;
  embed.addFields({ name: "Settings", value: line, inline: true });
}

function addTimestampField(
  embed: EmbedBuilder,
  exif: ExifData,
  messageTimestamp: Date
): void {
  const takenDate = exif.dateTimeOriginal ?? exif.createDate;
  if (!takenDate) return;

  const freshness = getFreshness(messageTimestamp, takenDate);
  embed.addFields({
    name: "Taken",
    value: `${takenDate.toISOString()}\n${freshness}`,
    inline: true,
  });
}

function addResolutionField(embed: EmbedBuilder, exif: ExifData): void {
  if (exif.width == null || exif.height == null) return;
  embed.addFields({
    name: "Resolution",
    value: `${exif.width} x ${exif.height}`,
    inline: true,
  });
}

function formatSettingsLine(exif: ExifData): string | null {
  const parts: string[] = [];
  if (exif.aperture != null) parts.push(`f/${exif.aperture}`);
  if (exif.iso != null) parts.push(`ISO ${exif.iso}`);
  if (exif.exposureTime != null) {
    const exposure =
      exif.exposureTime < 1
        ? `1/${Math.round(1 / exif.exposureTime)}s`
        : `${exif.exposureTime}s`;
    parts.push(exposure);
  }
  if (exif.focalLength != null) parts.push(`${exif.focalLength}mm`);
  return parts.length > 0 ? parts.join(" | ") : null;
}

function formatDateTime(date: Date): string {
  return date.toISOString().replace("T", " ").replace(/\.\d+Z$/, " UTC");
}

function getFreshness(messageTime: Date, photoTime: Date): string {
  const deltaSec = (messageTime.getTime() - photoTime.getTime()) / 1000;

  if (deltaSec < 0) return "Taken in the future?";
  if (deltaSec < 60) return "Just taken";
  if (deltaSec < 3600)
    return `Taken ${Math.round(deltaSec / 60)} minutes ago`;
  if (deltaSec < 86400)
    return `Taken ${Math.round(deltaSec / 3600)} hours ago`;

  const days = Math.round(deltaSec / 86400);
  if (days === 1) return "Taken yesterday";
  return `Taken ${days} days ago`;
}

function getCreepyFreshness(messageTime: Date, photoTime: Date): string {
  const deltaSec = (messageTime.getTime() - photoTime.getTime()) / 1000;

  if (deltaSec < 0) return "Wait... this hasn't happened yet.";
  if (deltaSec < 60) return "You literally just took this.";
  if (deltaSec < 300)
    return `That was only ${Math.round(deltaSec / 60)} minutes ago. Still there?`;
  if (deltaSec < 3600)
    return `${Math.round(deltaSec / 60)} minutes ago. I hope you've moved since then.`;
  if (deltaSec < 86400) {
    const hours = Math.round(deltaSec / 3600);
    return `${hours} hour${hours !== 1 ? "s" : ""} ago. Were you alone?`;
  }

  const days = Math.round(deltaSec / 86400);
  if (days === 1) return "Yesterday. Interesting timing to share this now.";
  if (days < 30) return `${days} days ago. Why share this now?`;
  if (days < 365)
    return `${Math.round(days / 30)} months old. What made you dig this up?`;
  return `Over ${Math.round(days / 365)} year${Math.round(days / 365) !== 1 ? "s" : ""} old. You've been holding onto this.`;
}
