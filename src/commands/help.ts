import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  SlashCommandBuilder,
} from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("exif-help")
  .setDescription("Learn how to use EXIF Hunter");

export async function execute(
  interaction: ChatInputCommandInteraction
): Promise<void> {
  const embed = new EmbedBuilder()
    .setTitle("EXIF Hunter")
    .setDescription("Extract EXIF metadata from your photos.")
    .setColor(0x2b82d4)
    .addFields(
      {
        name: "/exif",
        value: "Upload a photo to extract its EXIF metadata including GPS location, camera info, and settings.",
      },
      {
        name: "Tips",
        value:
          "- Upload the **original** photo file for best results\n" +
          "- Screenshots and photos forwarded from other apps often have EXIF stripped\n" +
          "- Supported formats: JPEG, PNG, TIFF, HEIC, WebP",
      }
    );

  await interaction.reply({ embeds: [embed], ephemeral: true });
}
