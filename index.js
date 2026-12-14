import {
  Client,
  GatewayIntentBits,
  Collection,
  Partials,
  EmbedBuilder,
  REST,
  Routes
} from "discord.js";

import dotenv from "dotenv";
import { fileURLToPath, pathToFileURL } from "url";
import path, { dirname } from "path";
import fs from "fs";

const base = dirname(fileURLToPath(import.meta.url));

dotenv.config({
  path: path.join(base, "env")
});

const { TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("TOKEN, CLIENT_ID or GUILD_ID is missing from env file.");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.User
  ]
});

client.commands = new Collection();
const commandsJSON = [];

// Welcome Channel ID
const WELCOME_CHANNEL_ID = "1580698615050019097";

// Welcome System
client.on("guildMemberAdd", async (member) => {
  try {
    const channel = await member.guild.channels
      .fetch(WELCOME_CHANNEL_ID)
      .catch(() => null);

    if (!channel || !channel.isTextBased()) {
      console.log("Welcome channel not found.");
      return;
    }

    const welcomeEmbed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setAuthor({
        name: "RECON • WELCOME SYSTEM",
        iconURL: client.user.displayAvatarURL()
      })
      .setTitle("🎉 Welcome to the Server!")
      .setDescription(
        `Welcome ${member}!\n\n` +
        `We're happy to have you in **${member.guild.name}**.\n` +
        `Enjoy your stay and have fun! ✨`
      )
      .setThumbnail(
        member.user.displayAvatarURL({ size: 1024 })
      )
      .addFields(
        {
          name: "👤 Member",
          value: `${member.user.tag}`,
          inline: true
        },
        {
          name: "📊 Member Count",
          value: `\`${member.guild.memberCount}\``,
          inline: true
        },
        {
          name: "📅 Account Created",
          value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`,
          inline: true
        }
      )
      .setFooter({
        text: "RECON • ENJOY YOUR STAY"
      })
      .setTimestamp();

    await channel.send({
      content: `Welcome ${member}! 🎊`,
      embeds: [welcomeEmbed]
    });

    console.log(`Welcome message sent for ${member.user.tag}`);
  } catch (error) {
    console.error("Welcome System Error:", error);
  }
});

// Load commands directly from commands folder
const commandDir = path.join(base, "commands");

if (fs.existsSync(commandDir)) {
  const commandFiles = fs
    .readdirSync(commandDir)
    .filter((file) => file.endsWith(".js"));

  for (const file of commandFiles) {
    try {
      const mod = await import(
        pathToFileURL(path.join(commandDir, file)).href
      );

      if (mod.default?.data && mod.default?.execute) {
        client.commands.set(mod.default.data.name, mod.default);
        commandsJSON.push(mod.default.data.toJSON());

        console.log(`Loaded command: ${mod.default.data.name}`);
      }
    } catch (error) {
      console.error(`Error loading command ${file}:`, error);
    }
  }
} else {
  console.log("Commands folder not found.");
}

// Register Slash Commands on Discord
const rest = new REST({ version: "10" }).setToken(TOKEN);

try {
  console.log(`Cleaning old global commands & registering ${commandsJSON.length} guild commands...`);

  // Clear duplicate global commands
  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: [] }
  );

  // Register guild commands
  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commandsJSON }
  );

  console.log(`✅ Successfully registered ${commandsJSON.length} slash commands!`);
} catch (error) {
  console.error("❌ Failed to register slash commands:", error);
}

// Load events
const eventsDir = path.join(base, "events");

if (fs.existsSync(eventsDir)) {
  const eventFiles = fs
    .readdirSync(eventsDir)
    .filter((file) => file.endsWith(".js"));

  for (const file of eventFiles) {
    try {
      const mod = await import(
        pathToFileURL(path.join(eventsDir, file)).href
      );

      const event = mod.default;

      if (!event?.name || !event?.execute) continue;

      if (event.once) {
        client.once(event.name, (...args) =>
          event.execute(...args, client)
        );
      } else {
        client.on(event.name, (...args) =>
          event.execute(...args, client)
        );
      }

      console.log(`Loaded event: ${event.name}`);
    } catch (error) {
      console.error(`Error loading event ${file}:`, error);
    }
  }
}

client.login(TOKEN);
