import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  type Attachment,
} from "discord.js";
import { downloadImage } from "../services/image-downloader.js";
import { parseExif } from "../services/exif-parser.js";
import { formatExifEmbed } from "../utils/format.js";

export const data = new SlashCommandBuilder()
  .setName("exif")
  .setDescription("Extract EXIF metadata from an uploaded photo")
  .addAttachmentOption((opt) =>
    opt
      .setName("image")
      .setDescription("The image to analyze")
      .setRequired(true)
  );

export async function execute(
  interaction: ChatInputCommandInteraction
): Promise<void> {
  const attachment = interaction.options.getAttachment("image", true);

  await interaction.deferReply();

  const result = await processAttachment(attachment, interaction.createdAt);

  if (typeof result === "string") {
    await interaction.editReply(result);
    return;
  }

  await interaction.editReply({ embeds: [result] });
}

async function processAttachment(attachment: Attachment, messageTime: Date) {
  const contentType = attachment.contentType ?? "";

  const download = await downloadImage(
    attachment.url,
    contentType,
    attachment.size,
    attachment.name
  );

  if ("error" in download) {
    return download.error;
  }

  const exif = await parseExif(download.buffer);

  if (!exif) {
    return "No EXIF metadata found in this image. It may have been stripped by the platform or app that created it.";
  }

  return formatExifEmbed(exif, download.filename, messageTime);
}
