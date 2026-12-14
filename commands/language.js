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
    .setName("language")
    .setDescription("Change Recon bot language.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(option =>
      option
        .setName("language")
        .setDescription("Choose bot language.")
        .setRequired(true)
        .addChoices(
          { name: "🇪🇬 Arabic", value: "ar" },
          { name: "🇺🇸 English", value: "en" }
        )
    ),

  async execute(interaction) {
    const language = interaction.options.getString("language");

    const database = loadDatabase();

    database[interaction.guild.id] ??= {};
    database[interaction.guild.id].language = language;

    fs.writeFileSync(
      dbPath,
      JSON.stringify(database, null, 2)
    );

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setTitle(
        language === "ar"
          ? "🌐 تم تغيير لغة البوت"
          : "🌐 Bot Language Updated"
      )
      .setDescription(
        language === "ar"
          ? "تم تغيير لغة Recon بنجاح إلى **العربية**."
          : "Recon language has been successfully changed to **English**."
      )
      .addFields({
        name: language === "ar" ? "اللغة الحالية" : "Current Language",
        value: language === "ar" ? "🇪🇬 العربية" : "🇺🇸 English"
      })
      .setFooter({ text: "RECON • LANGUAGE SYSTEM" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
