import {
  SlashCommandBuilder,
  EmbedBuilder,
  MessageFlags
} from "discord.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.join(__dirname, "../database");
const dbPath = path.join(dbDir, "credits.json");

function loadDatabase() {
  try {
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    if (!fs.existsSync(dbPath)) {
      fs.writeFileSync(dbPath, "{}", "utf8");
      return {};
    }

    const raw = fs.readFileSync(dbPath, "utf8").trim();
    if (!raw) {
      fs.writeFileSync(dbPath, "{}", "utf8");
      return {};
    }

    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to load credits.json:", error);
    return {};
  }
}

export default {
  data: new SlashCommandBuilder()
    .setName("balance")
    .setDescription("Check your Credits balance."),

  async execute(interaction) {
    const db = loadDatabase();

    const key = `${interaction.guildId}:${interaction.user.id}`;
    const balance = Number(db[key]) || 0;

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle("Credits Balance")
      .setDescription(
        `${interaction.user}, your balance is **${balance.toLocaleString()} Credits**.`
      )
      .setThumbnail(interaction.user.displayAvatarURL());

    await interaction.reply({
      embeds: [embed],
      flags: MessageFlags.Ephemeral
    });
  }
};
