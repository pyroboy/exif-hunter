import { REST, Routes } from "discord.js";
import { config, validateConfig } from "./config.js";
import { data as exifCommand } from "./commands/exif.js";
import { data as helpCommand } from "./commands/help.js";

validateConfig();

const commands = [exifCommand.toJSON(), helpCommand.toJSON()];

const rest = new REST({ version: "10" }).setToken(config.discordToken);

async function deploy() {
  const isGuild = Boolean(config.discordGuildId);

  console.log(
    `Deploying ${commands.length} slash commands ${isGuild ? `to guild ${config.discordGuildId}` : "globally"}...`
  );

  const route = isGuild
    ? Routes.applicationGuildCommands(
        config.discordClientId,
        config.discordGuildId
      )
    : Routes.applicationCommands(config.discordClientId);

  await rest.put(route, { body: commands });

  console.log(
    `Slash commands deployed successfully${isGuild ? " (guild-scoped, instant)" : " (global, may take up to 1 hour)"}.`
  );
}

deploy().catch(console.error);
