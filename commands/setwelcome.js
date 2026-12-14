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

export default {
  data: new SlashCommandBuilder()
    .setName("setwelcome")
    .setDescription("Set the welcome channel.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(option =>
      option
        .setName("channel")
        .setDescription("Select the welcome channel.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const channel = interaction.options.getChannel("channel");

    if (!channel.isTextBased() || channel.isDMBased()) {
      return interaction.reply({
        content: "Please select a text channel in this server.",
        ephemeral: true
      });
    }

    const database = loadDatabase();

    database[interaction.guild.id] ??= {};
    database[interaction.guild.id].welcomeChannel = channel.id;

    fs.writeFileSync(dbPath, JSON.stringify(database, null, 2));

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setTitle("Welcome System Updated")
      .setDescription(
        `The welcome channel has been successfully configured.\n\n` +
        `**Channel:** ${channel}\n` +
        `**Status:** Enabled`
      )
      .setThumbnail(interaction.client.user.displayAvatarURL())
      .setFooter({ text: "RECON • Welcome System" })
      .setTimestamp();

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });
  }
};
