import { Message, EmbedBuilder } from "discord.js";
import { isSupportedImageType, downloadImage } from "../services/image-downloader.js";
import { parseExif } from "../services/exif-parser.js";
import { formatCreepyEmbed } from "../utils/format.js";

export async function handleMessageImages(message: Message): Promise<void> {
  const imageAttachments = message.attachments.filter((att) => {
    const ct = att.contentType ?? "";
    return isSupportedImageType(ct);
  });

  if (imageAttachments.size === 0) return;

  const results = await Promise.allSettled(
    imageAttachments.map(async (attachment) => {
      const download = await downloadImage(
        attachment.url,
        attachment.contentType ?? "",
        attachment.size,
        attachment.name
      );

      if ("error" in download) return null;

      const exif = await parseExif(download.buffer);
      if (!exif) return null;

      const hasUsefulData =
        exif.dateTimeOriginal != null ||
        exif.createDate != null ||
        exif.latitude != null ||
        exif.cameraMake != null ||
        exif.cameraModel != null;

      if (!hasUsefulData) return null;

      return formatCreepyEmbed(exif, download.filename, message.createdAt);
    })
  );

  const embeds = results
    .filter(
      (r): r is PromiseFulfilledResult<EmbedBuilder> =>
        r.status === "fulfilled" && r.value != null
    )
    .map((r) => r.value);

  for (const embed of embeds) {
    await message.reply({ embeds: [embed] });
  }
}
