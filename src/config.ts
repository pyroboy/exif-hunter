import "dotenv/config";

export const config = {
  discordToken: process.env.DISCORD_TOKEN ?? "",
  discordClientId: process.env.DISCORD_CLIENT_ID ?? "",
  discordGuildId: process.env.DISCORD_GUILD_ID ?? "",
  maxImageSizeMb: Number(process.env.MAX_IMAGE_SIZE_MB ?? 25),
  timestampToleranceSec: Number(process.env.TIMESTAMP_TOLERANCE_SEC ?? 60),
  logLevel: process.env.LOG_LEVEL ?? "info",
} as const;

export function validateConfig(): void {
  if (!config.discordToken) {
    throw new Error("DISCORD_TOKEN is required");
  }
  if (!config.discordClientId) {
    throw new Error("DISCORD_CLIENT_ID is required");
  }
}
