import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("untimeout")
    .setDescription("Remove a member's timeout.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Select a member.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser("user");

    const member = await interaction.guild.members
      .fetch(user.id)
      .catch(() => null);

    if (!member) {
      return interaction.reply({
        content: "This member is not in the server.",
        ephemeral: true
      });
    }

    if (!member.communicationDisabledUntilTimestamp) {
      return interaction.reply({
        content: "This member does not have an active timeout.",
        ephemeral: true
      });
    }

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

    try {
      await member.timeout(
        null,
        `Timeout removed by ${interaction.user.tag}`
      );
    } catch (error) {
      console.error("Untimeout Error:", error);

      return interaction.reply({
        content: "Failed to remove this member's timeout.",
        ephemeral: true
      });
    }

    const dmEmbed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle("✅ Your Timeout Has Been Removed")
      .setDescription(
        `Your timeout has been removed in **${interaction.guild.name}**.`
      )
      .addFields(
        {
          name: "🏠 Server",
          value: interaction.guild.name,
          inline: true
        },
        {
          name: "🛡️ Moderator",
          value: interaction.user.tag,
          inline: true
        },
        {
          name: "📅 Day & Date",
          value: date,
          inline: false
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

    let dmSent = true;

    try {
      await user.send({ embeds: [dmEmbed] });
    } catch {
      dmSent = false;
    }

    const serverEmbed = new EmbedBuilder()
      .setColor(0x57F287)
      .setAuthor({
        name: "RECON • MODERATION SYSTEM",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle("✅ Timeout Removed")
      .setThumbnail(user.displayAvatarURL())
      .setDescription(
        "A member's timeout has been successfully removed."
      )
      .addFields(
        {
          name: "👤 Member",
          value: `${user} (\`${user.tag}\`)`,
          inline: false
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
        },
        {
          name: "📩 Private Message",
          value: dmSent ? "Sent successfully 🟢" : "Could not send 🔴",
          inline: true
        }
      )
      .setFooter({
        text: "RECON • Moderation System"
      })
      .setTimestamp(now);

    await interaction.reply({
      embeds: [serverEmbed]
    });
  }
};
