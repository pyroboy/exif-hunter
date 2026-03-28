import { Client, Events, GatewayIntentBits, Partials } from "discord.js";
import { config, validateConfig } from "./config.js";
import * as exifCommand from "./commands/exif.js";
import * as helpCommand from "./commands/help.js";
import { handleMessageImages } from "./handlers/message-image.js";

validateConfig();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Message, Partials.Channel],
});

const commands = new Map([
  [exifCommand.data.name, exifCommand],
  [helpCommand.data.name, helpCommand],
]);

client.once(Events.ClientReady, (c) => {
  console.log(`EXIF Hunter bot ready as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Error executing ${interaction.commandName}:`, error);
    const reply = {
      content: "Something went wrong. Try again.",
      ephemeral: true,
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.editReply(reply);
    } else {
      await interaction.reply(reply);
    }
  }
});

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (message.attachments.size === 0) return;

  try {
    await handleMessageImages(message);
  } catch (error) {
    console.error("Error handling message images:", error);
  }
});

client.login(config.discordToken);
