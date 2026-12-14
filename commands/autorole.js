import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../database/guilds.json");

function loadDatabase() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, "{}");
  }

  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function saveDatabase(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

export default {
  data: new SlashCommandBuilder()
    .setName("autorole")
    .setDescription("Configure automatic roles for new members and bots.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)

    .addSubcommand(sub =>
      sub
        .setName("member")
        .setDescription("Set automatic role for new members.")
        .addRoleOption(option =>
          option
            .setName("role")
            .setDescription("Select the member role.")
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub
        .setName("bot")
        .setDescription("Set automatic role for new bots.")
        .addRoleOption(option =>
          option
            .setName("role")
            .setDescription("Select the bot role.")
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub
        .setName("disable")
        .setDescription("Disable automatic role for members or bots.")
        .addStringOption(option =>
          option
            .setName("type")
            .setDescription("Select the type.")
            .setRequired(true)
            .addChoices(
              { name: "Members", value: "member" },
              { name: "Bots", value: "bot" }
            )
        )
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const database = loadDatabase();
    const guildId = interaction.guild.id;

    if (!database[guildId]) {
      database[guildId] = {};
    }

    if (subcommand === "disable") {
      const type = interaction.options.getString("type");

      if (type === "member") {
        delete database[guildId].memberRole;
      } else {
        delete database[guildId].botRole;
      }

      saveDatabase(database);

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xED4245)
            .setTitle("🔴 Auto Role Disabled")
            .setDescription(
              `Automatic role for **${type === "member" ? "Members" : "Bots"}** has been disabled.`
            )
            .setFooter({ text: "RECON • AUTO ROLE SYSTEM" })
            .setTimestamp()
        ]
      });
    }

    const role = interaction.options.getRole("role");

    if (
      role.managed ||
      role.position >= interaction.guild.members.me.roles.highest.position
    ) {
      return interaction.reply({
        content: "❌ I cannot assign this role. Move my bot role above it.",
        ephemeral: true
      });
    }

    if (subcommand === "member") {
      database[guildId].memberRole = role.id;
    } else {
      database[guildId].botRole = role.id;
    }

    saveDatabase(database);

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setTitle("✅ Auto Role Updated")
      .setDescription(
        `Successfully configured automatic role for **${subcommand === "member" ? "Members" : "Bots"}**.`
      )
      .addFields(
        { name: "🎭 Role", value: `${role}`, inline: true },
        { name: "⚙️ Type", value: subcommand === "member" ? "Members" : "Bots", inline: true },
        { name: "🛡️ Moderator", value: `${interaction.user}`, inline: true }
      )
      .setFooter({ text: "RECON • AUTO ROLE SYSTEM" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
