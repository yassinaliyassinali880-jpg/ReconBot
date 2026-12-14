import {
  SlashCommandBuilder,
  EmbedBuilder
} from "discord.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../database/users.json");

function loadDatabase() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, "{}");
  }

  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

export default {
  data: new SlashCommandBuilder()
    .setName("rank")
    .setDescription("Show a member's level and XP.")
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Select a member.")
        .setRequired(false)
    ),

  async execute(interaction) {
    const user =
      interaction.options.getUser("user") || interaction.user;

    const database = loadDatabase();

    const data = database[`${interaction.guild.id}:${user.id}`] || {
      xp: 0,
      level: 0
    };

    const level = data.level || 0;
    const xp = data.xp || 0;

    const requiredXP = (level + 1) * 100;

    const progress = Math.min(
      100,
      Math.floor((xp / requiredXP) * 100)
    );

    const progressBar =
      "🟪".repeat(Math.floor(progress / 10)) +
      "⬛".repeat(10 - Math.floor(progress / 10));

    const sortedUsers = Object.entries(database)
      .filter(([key]) =>
        key.startsWith(`${interaction.guild.id}:`)
      )
      .sort((a, b) => {
        const levelA = a[1].level || 0;
        const levelB = b[1].level || 0;

        if (levelA !== levelB) {
          return levelB - levelA;
        }

        return (b[1].xp || 0) - (a[1].xp || 0);
      });

    const rank = sortedUsers.findIndex(
      ([key]) =>
        key === `${interaction.guild.id}:${user.id}`
    ) + 1;

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setAuthor({
        name: "RECON • LEVEL SYSTEM",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle(`🏆 ${user.globalName || user.username}'s Rank`)
      .setThumbnail(user.displayAvatarURL({ size: 1024 }))
      .setDescription(
        `**Level Progress**\n${progressBar}\n` +
        `\`${progress}%\``
      )
      .addFields(
        {
          name: "⭐ Level",
          value: `\`${level}\``,
          inline: true
        },
        {
          name: "✨ Experience",
          value: `\`${xp} / ${requiredXP} XP\``,
          inline: true
        },
        {
          name: "🏅 Server Rank",
          value: rank ? `\`#${rank}\`` : "`Unranked`",
          inline: true
        },
        {
          name: "🎯 Remaining XP",
          value: `\`${Math.max(0, requiredXP - xp)} XP\``,
          inline: true
        }
      )
      .setFooter({
        text: "RECON • KEEP ACTIVE AND LEVEL UP"
      })
      .setTimestamp();

    await interaction.reply({
      embeds: [embed]
    });
  }
};
