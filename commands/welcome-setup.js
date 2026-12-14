import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../../database/welcome.json");

export default {
  data: new SlashCommandBuilder()
    .setName("welcome-setup")
    .setDescription("Set up the welcome system.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(option =>
      option.setName("channel")
        .setDescription("Welcome channel")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName("message")
        .setDescription("Welcome message. Use {user} and {server}.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

    db[interaction.guildId] ??= {};
    db[interaction.guildId].welcomeChannelId =
      interaction.options.getChannel("channel").id;
    db[interaction.guildId].welcomeMessage =
      interaction.options.getString("message");

    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    const embed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle("Welcome System Updated")
      .setDescription("The welcome system has been configured successfully.");

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
