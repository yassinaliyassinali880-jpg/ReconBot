import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("purge")
    .setDescription("Delete recent messages.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(option =>
      option
        .setName("amount")
        .setDescription("Number of messages (1-100).")
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true)
    ),

  async execute(interaction) {
    const amount = interaction.options.getInteger("amount");

    if (!interaction.channel || !interaction.channel.isTextBased()) {
      return interaction.reply({
        content: "This command can only be used in a text channel.",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const deleted = await interaction.channel.bulkDelete(amount, true);

      const now = new Date();

      const date = now.toLocaleDateString("en-GB", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Africa/Cairo"
      });

      const time = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZone: "Africa/Cairo"
      });

      const embed = new EmbedBuilder()
        .setColor(0x8B5CF6)
        .setTitle("🧹 Messages Purged")
        .setDescription(
          "The message cleanup operation has been completed successfully."
        )
        .addFields(
          {
            name: "📊 Deleted Messages",
            value: `\`${deleted.size}\``,
            inline: true
          },
          {
            name: "📨 Requested Amount",
            value: `\`${amount}\``,
            inline: true
          },
          {
            name: "📁 Channel",
            value: `${interaction.channel}`,
            inline: true
          },
          {
            name: "🛡️ Moderator",
            value: `${interaction.user}`,
            inline: true
          },
          {
            name: "📅 Date",
            value: date,
            inline: true
          },
          {
            name: "🕒 Time",
            value: time,
            inline: true
          }
        )
        .setFooter({
          text: "RECON • Moderation System"
        })
        .setTimestamp(now);

      await interaction.editReply({
        embeds: [embed]
      });

    } catch (error) {
      console.error("Purge Error:", error);

      await interaction.editReply({
        content: "Failed to delete messages. Check my permissions and channel settings."
      });
    }
  }
};
