
import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from "discord.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomInt } from "crypto";

import { pendingTransfers } from "../handlers/transferStore.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbPath = path.join(__dirname, "../database/credits.json");

function getDatabase() {
  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

export default {
  data: new SlashCommandBuilder()
    .setName("transfer")
    .setDescription("Transfer Credits to another member.")
    .addUserOption(option =>
      option.setName("member")
        .setDescription("The receiving member.")
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName("amount")
        .setDescription("Amount of Credits.")
        .setMinValue(1)
        .setRequired(true)
    ),

  async execute(interaction) {
    const member = interaction.options.getUser("member");
    const amount = interaction.options.getInteger("amount");

    if (member.id === interaction.user.id || member.bot) {
      return interaction.reply({
        content: "Invalid recipient.",
        ephemeral: true
      });
    }

    const db = getDatabase();

    const key = `${interaction.guildId}:${interaction.user.id}`;
    const balance = db[key] || 0;

    if (balance < amount) {
      return interaction.reply({
        content: `Insufficient Credits! Your balance is ${balance} Credits.`,
        ephemeral: true
      });
    }

    if (pendingTransfers.has(interaction.user.id)) {
      return interaction.reply({
        content: "You already have a pending transfer.",
        ephemeral: true
      });
    }

    const code = String(randomInt(100000, 1000000));

    pendingTransfers.set(interaction.user.id, {
      senderId: interaction.user.id,
      receiverId: member.id,
      guildId: interaction.guildId,
      amount,
      code,
      attempts: 0,
      expiresAt: Date.now() + 300000
    });

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle("Credits Transfer")
      .setDescription(
        `Recipient: ${member}\n` +
        `Amount: **${amount} Credits**\n\n` +
        `Verification Code: **${code}**\n\n` +
        "Press the button below to enter your code."
      )
      .setFooter({
        text: "Code expires in 5 minutes."
      });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("recon_transfer_confirm")
        .setLabel("Confirm Transfer")
        .setStyle(ButtonStyle.Success)
    );

    await interaction.reply({
      embeds: [embed],
      components: [row],
      ephemeral: true
    });
  }
};
