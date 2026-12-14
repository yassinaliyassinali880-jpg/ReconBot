
import {
  Events,
  EmbedBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder
} from "discord.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pendingTransfers } from "../handlers/transferStore.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../database/credits.json");

function getDatabase() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, "{}");
  }

  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function saveDatabase(db) {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

export default {
  name: Events.InteractionCreate,

  async execute(interaction) {
    try {

      // =========================
      // Slash Commands
      // =========================

      if (interaction.isChatInputCommand()) {
        const command = interaction.client.commands.get(
          interaction.commandName
        );

        if (!command) return;

        await command.execute(interaction, interaction.client);
        return;
      }

      // =========================
      // Transfer Confirmation Button
      // =========================

      if (
        interaction.isButton() &&
        interaction.customId === "recon_transfer_confirm"
      ) {
        const transfer = pendingTransfers.get(interaction.user.id);

        if (!transfer) {
          return interaction.reply({
            content: "This transfer has expired or does not exist.",
            ephemeral: true
          });
        }

        if (Date.now() > transfer.expiresAt) {
          pendingTransfers.delete(interaction.user.id);

          return interaction.reply({
            content: "Your verification code has expired.",
            ephemeral: true
          });
        }

        const modal = new ModalBuilder()
          .setCustomId("recon_transfer_modal")
          .setTitle("Verify Credits Transfer");

        const codeInput = new TextInputBuilder()
          .setCustomId("recon_transfer_code_input")
          .setLabel("Enter your 6-digit verification code")
          .setPlaceholder("000000")
          .setStyle(TextInputStyle.Short)
          .setMinLength(6)
          .setMaxLength(6)
          .setRequired(true);

        modal.addComponents(
          new ActionRowBuilder().addComponents(codeInput)
        );

        await interaction.showModal(modal);
        return;
      }

      // =========================
      // Transfer Verification
      // =========================

      if (
        interaction.isModalSubmit() &&
        interaction.customId === "recon_transfer_modal"
      ) {
        const transfer = pendingTransfers.get(interaction.user.id);

        if (!transfer) {
          return interaction.reply({
            content: "This transfer has expired or does not exist.",
            ephemeral: true
          });
        }

        if (Date.now() > transfer.expiresAt) {
          pendingTransfers.delete(interaction.user.id);

          return interaction.reply({
            content: "Your verification code has expired.",
            ephemeral: true
          });
        }

        const enteredCode = interaction.fields.getTextInputValue(
          "recon_transfer_code_input"
        );

        // Check verification code

        if (enteredCode !== transfer.code) {
          transfer.attempts++;

          if (transfer.attempts >= 3) {
            pendingTransfers.delete(interaction.user.id);

            return interaction.reply({
              content: "Too many incorrect attempts. Transfer cancelled.",
              ephemeral: true
            });
          }

          return interaction.reply({
            content: `Incorrect code. Attempts remaining: ${3 - transfer.attempts}`,
            ephemeral: true
          });
        }

        // Read database

        const db = getDatabase();

        const senderKey = `${transfer.guildId}:${transfer.senderId}`;
        const receiverKey = `${transfer.guildId}:${transfer.receiverId}`;

        const senderBalance = Number(db[senderKey] || 0);

        if (senderBalance < transfer.amount) {
          pendingTransfers.delete(interaction.user.id);

          return interaction.reply({
            content: "Insufficient Credits. Transfer cancelled.",
            ephemeral: true
          });
        }

        // Update balances

        db[senderKey] = senderBalance - transfer.amount;

        db[receiverKey] =
          Number(db[receiverKey] || 0) + transfer.amount;

        saveDatabase(db);

        // Prevent duplicate transfers

        pendingTransfers.delete(interaction.user.id);

        // Success embed

        const successEmbed = new EmbedBuilder()
          .setColor(0x57F287)
          .setTitle("Transfer Successful!")
          .setDescription(
            `You successfully transferred **${transfer.amount.toLocaleString()} Credits**.\n\n` +
            `**Recipient:** <@${transfer.receiverId}>\n` +
            `**Remaining Balance:** ${db[senderKey].toLocaleString()} Credits`
          )
          .setTimestamp();

        await interaction.reply({
          embeds: [successEmbed],
          ephemeral: true
        });

        // Send notification to recipient

        const recipient = await interaction.client.users.fetch(
          transfer.receiverId
        ).catch(() => null);

        if (recipient) {
          const receivedEmbed = new EmbedBuilder()
            .setColor(0x57F287)
            .setTitle("Credits Received!")
            .setDescription(
              `You have received **${transfer.amount.toLocaleString()} Credits**!\n\n` +
              `**From:** <@${transfer.senderId}>\n` +
              `**Amount:** ${transfer.amount.toLocaleString()} Credits`
            )
            .setTimestamp();

          await recipient.send({
            embeds: [receivedEmbed]
          }).catch(() => null);
        }

        // Send notification to sender

        const sender = await interaction.client.users.fetch(
          transfer.senderId
        ).catch(() => null);

        if (sender) {
          await sender.send({
            embeds: [
              new EmbedBuilder()
                .setColor(0x57F287)
                .setTitle("Transfer Completed!")
                .setDescription(
                  `You sent **${transfer.amount.toLocaleString()} Credits** to <@${transfer.receiverId}>.`
                )
                .setTimestamp()
            ]
          }).catch(() => null);
        }

        return;
      }

    } catch (error) {
      console.error("Interaction Error:", error);

      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({
          content: "An unexpected error occurred.",
          ephemeral: true
        }).catch(() => null);
      }
    }
  }
};

