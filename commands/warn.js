import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbPath = path.join(__dirname, "../database/warnings.json");

function loadDatabase() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, "{}");
  }

  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

export default {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Give a warning to a server member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)

    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Select the member.")
        .setRequired(true)
    )

    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Warning reason.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser("user");
    const reason = interaction.options.getString("reason");

    if (user.bot) {
      return interaction.reply({
        content: "You cannot warn a bot.",
        ephemeral: true
      });
    }

    if (user.id === interaction.user.id) {
      return interaction.reply({
        content: "You cannot warn yourself.",
        ephemeral: true
      });
    }

    const now = new Date();

    const date = now.toLocaleDateString("en-GB", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Africa/Cairo"
    });

    const time = now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Africa/Cairo"
    });

    const database = loadDatabase();

    const key = `${interaction.guild.id}:${user.id}`;

    database[key] ??= [];

    database[key].push({
      reason,
      moderator: interaction.user.id,
      at: now.toISOString(),
      guildId: interaction.guild.id
    });

    fs.writeFileSync(
      dbPath,
      JSON.stringify(database, null, 2)
    );

    // Server warning message
    const serverEmbed = new EmbedBuilder()
      .setColor(0xED4245)
      .setTitle("⚠️ Member Warning")
      .setThumbnail(user.displayAvatarURL())
      .addFields(
        {
          name: "👤 Member",
          value: `${user} (\`${user.tag}\`)`,
          inline: false
        },
        {
          name: "📝 Reason",
          value: reason,
          inline: false
        },
        {
          name: "🛡️ Moderator",
          value: `${interaction.user}`,
          inline: true
        },
        {
          name: "📅 Date",
          value: date,
          inline: true
        },
        {
          name: "🕒 Time",
          value: time,
          inline: true
        }
      )
      .setFooter({
        text: "RECON • Moderation System"
      })
      .setTimestamp(now);

    await interaction.reply({
      embeds: [serverEmbed]
    });

    // Private warning message
    const dmEmbed = new EmbedBuilder()
      .setColor(0xED4245)
      .setTitle("⚠️ You Have Received a Warning")
      .setDescription(
        `You have received a warning in **${interaction.guild.name}**.`
      )
      .addFields(
        {
          name: "📝 Warning Reason",
          value: reason,
          inline: false
        },
        {
          name: "🏠 Server",
          value: interaction.guild.name,
          inline: true
        },
        {
          name: "🛡️ Moderator",
          value: interaction.user.tag,
          inline: true
        },
        {
          name: "📅 Day & Date",
          value: date,
          inline: false
        },
        {
          name: "🕒 Time",
          value: time,
          inline: true
        }
      )
      .setFooter({
        text: "RECON • Please follow the server rules."
      })
      .setTimestamp(now);

    try {
      await user.send({
        embeds: [dmEmbed]
      });
    } catch (error) {
      await interaction.followUp({
        content: `⚠️ Warning saved, but I couldn't send a DM to ${user}.`,
        ephemeral: true
      });
    }
  }
};
