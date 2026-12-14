import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from "discord.js";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../database/giveaways.json");

function loadDatabase() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, "{}");
  }

  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function saveDatabase(database) {
  fs.writeFileSync(dbPath, JSON.stringify(database, null, 2));
}

export default {
  data: new SlashCommandBuilder()
    .setName("giveaway")
    .setDescription("Create a new giveaway.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)

    .addStringOption(option =>
      option
        .setName("prize")
        .setDescription("Giveaway prize.")
        .setRequired(true)
    )

    .addIntegerOption(option =>
      option
        .setName("minutes")
        .setDescription("Giveaway duration in minutes.")
        .setMinValue(1)
        .setMaxValue(10080)
        .setRequired(true)
    )

    .addIntegerOption(option =>
      option
        .setName("winners")
        .setDescription("Number of winners.")
        .setMinValue(1)
        .setMaxValue(20)
        .setRequired(true)
    ),

  async execute(interaction) {
    const prize = interaction.options.getString("prize");
    const minutes = interaction.options.getInteger("minutes");
    const winnersCount = interaction.options.getInteger("winners");

    const endAt = Date.now() + minutes * 60 * 1000;
    const giveawayId = `${interaction.guild.id}-${Date.now()}`;

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setAuthor({
        name: "RECON • GIVEAWAY",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle("🎉 GIVEAWAY")
      .setDescription(
        `## 🎁 ${prize}\n\n` +
        "Click the button below to enter the giveaway!\n\n" +
        `🏆 **Winners:** ${winnersCount}\n` +
        `👥 **Participants:** 0\n` +
        `⏳ **Ends:** <t:${Math.floor(endAt / 1000)}:R>\n\n` +
        "Good luck everyone! 🍀"
      )
      .setFooter({
        text: "RECON • GOOD LUCK!"
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`giveaway_join_${giveawayId}`)
        .setLabel("Join Giveaway")
        .setEmoji("🎉")
        .setStyle(ButtonStyle.Success)
    );

    await interaction.reply({
      content: "Giveaway created successfully! 🎉",
      ephemeral: true
    });

    const message = await interaction.channel.send({
      embeds: [embed],
      components: [row]
    });

    const database = loadDatabase();

    database[giveawayId] = {
      guildId: interaction.guild.id,
      channelId: interaction.channel.id,
      messageId: message.id,
      prize,
      winnersCount,
      participants: [],
      endAt,
      ended: false
    };

    saveDatabase(database);

    const collector = message.createMessageComponentCollector({
      time: minutes * 60 * 1000
    });

    collector.on("collect", async button => {
      if (button.customId !== `giveaway_join_${giveawayId}`) return;

      const currentDatabase = loadDatabase();
      const giveaway = currentDatabase[giveawayId];

      if (!giveaway || giveaway.ended) {
        return button.reply({
          content: "This giveaway has ended.",
          ephemeral: true
        });
      }

      if (giveaway.participants.includes(button.user.id)) {
        return button.reply({
          content: "You already joined this giveaway!",
          ephemeral: true
        });
      }

      giveaway.participants.push(button.user.id);
      saveDatabase(currentDatabase);

      const updatedEmbed = EmbedBuilder.from(embed)
        .setDescription(
          `## 🎁 ${prize}\n\n` +
          "Click the button below to enter the giveaway!\n\n" +
          `🏆 **Winners:** ${winnersCount}\n` +
          `👥 **Participants:** ${giveaway.participants.length}\n` +
          `⏳ **Ends:** <t:${Math.floor(endAt / 1000)}:R>\n\n` +
          "Good luck everyone! 🍀"
        );

      await button.update({
        embeds: [updatedEmbed],
        components: [row]
      });
    });

    collector.on("end", async () => {
      const currentDatabase = loadDatabase();
      const giveaway = currentDatabase[giveawayId];

      if (!giveaway || giveaway.ended) return;

      giveaway.ended = true;

      const participants = [...giveaway.participants];

      const winners = [];

      while (
        winners.length < giveaway.winnersCount &&
        participants.length > 0
      ) {
        const index = Math.floor(Math.random() * participants.length);
        winners.push(participants.splice(index, 1)[0]);
      }

      saveDatabase(currentDatabase);

      const channel = await interaction.guild.channels
        .fetch(giveaway.channelId)
        .catch(() => null);

      if (!channel) return;

      const finalEmbed = new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle("🎉 GIVEAWAY ENDED")
        .setDescription(
          `🎁 **Prize:** ${giveaway.prize}\n\n` +
          `👥 **Participants:** ${giveaway.participants.length}\n` +
          `🏆 **Winners:** ${
            winners.length
              ? winners.map(id => `<@${id}>`).join(", ")
              : "No participants"
          }`
        )
        .setFooter({
          text: "RECON • GIVEAWAY SYSTEM"
        })
        .setTimestamp();

      await channel.messages.edit(giveaway.messageId, {
        embeds: [finalEmbed],
        components: []
      }).catch(() => {});

      if (winners.length > 0) {
        await channel.send({
          content:
            `🎊 Congratulations ${winners.map(id => `<@${id}>`).join(", ")}!\n` +
            `You won **${giveaway.prize}**!`
        });
      } else {
        await channel.send("The giveaway ended with no participants.");
      }
    });
  }
};
