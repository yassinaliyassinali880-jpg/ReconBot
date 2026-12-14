import {
  SlashCommandBuilder,
  EmbedBuilder
} from "discord.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const warningsPath = path.join(__dirname, "../database/warnings.json");

function getWarningsCount(guildId, userId) {
  if (!fs.existsSync(warningsPath)) return 0;

  try {
    const database = JSON.parse(
      fs.readFileSync(warningsPath, "utf8")
    );

    return database[`${guildId}:${userId}`]?.length || 0;
  } catch {
    return 0;
  }
}

export default {
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Show detailed information about a server member.")
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Select a member.")
        .setRequired(false)
    ),

  async execute(interaction) {
    const user =
      interaction.options.getUser("user") || interaction.user;

    let member;

    try {
      member = await interaction.guild.members.fetch(user.id);
    } catch {
      return interaction.reply({
        content: "Unable to find this member in the server.",
        ephemeral: true
      });
    }

    const status = {
      online: "🟢 Online",
      idle: "🌙 Idle",
      dnd: "🔴 Do Not Disturb",
      offline: "⚫ Offline"
    };

    const roles = member.roles.cache
      .filter(role => role.id !== interaction.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(role => role.toString());

    const rolesText = roles.length
      ? roles.join(", ").slice(0, 1000)
      : "No roles";

    const warnings = getWarningsCount(
      interaction.guild.id,
      user.id
    );

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setAuthor({
        name: "RECON • USER INFORMATION",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle(user.globalName || user.username)
      .setThumbnail(user.displayAvatarURL({ size: 1024 }))
      .setImage(user.displayAvatarURL({ size: 1024 }))
      .addFields(
        {
          name: "👤 Username",
          value: `@${user.username}`,
          inline: true
        },
        {
          name: "🆔 User ID",
          value: `\`${user.id}\``,
          inline: true
        },
        {
          name: "🤖 Account Type",
          value: user.bot ? "Bot" : "Human",
          inline: true
        },
        {
          name: "📅 Account Created",
          value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`,
          inline: false
        },
        {
          name: "📥 Joined Server",
          value: member.joinedTimestamp
            ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`
            : "Unknown",
          inline: false
        },
        {
          name: "📡 Status",
          value: status[member.presence?.status] || "⚫ Unknown",
          inline: true
        },
        {
          name: "⚠️ Warnings",
          value: `\`${warnings}\``,
          inline: true
        },
        {
          name: `🎭 Roles (${roles.length})`,
          value: rolesText,
          inline: false
        }
      )
      .setFooter({
        text: "RECON • USER SYSTEM"
      })
      .setTimestamp();

    await interaction.reply({
      embeds: [embed]
    });
  }
};
