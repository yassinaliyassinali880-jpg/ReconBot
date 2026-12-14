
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
    .setName("goodbye-setup")
    .setDescription("Set up the goodbye system.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(option =>
      option.setName("channel")
        .setDescription("Goodbye channel")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName("message")
        .setDescription("Goodbye message. Use {user} and {server}.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

    db[interaction.guildId] ??= {};
    db[interaction.guildId].goodbyeChannelId =
      interaction.options.getChannel("channel").id;
    db[interaction.guildId].goodbyeMessage =
      interaction.options.getString("message");

    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    const embed = new EmbedBuilder()
      .setColor(0xED4245)
      .setTitle("Goodbye System Updated")
      .setDescription("The goodbye system has been configured successfully.");

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
