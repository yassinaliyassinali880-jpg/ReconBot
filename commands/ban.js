import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a server member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)

    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Member to ban.")
        .setRequired(true)
    )

    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Reason for the ban.")
        .setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser("user");
    const reason =
      interaction.options.getString("reason") || "No reason provided.";

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) {
      return interaction.reply({
        content: "This member is not in the server.",
        ephemeral: true
      });
    }

    if (!member.bannable) {
      return interaction.reply({
        content: "I cannot ban this member. Check my permissions and role position.",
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

    // تنفيذ الحظر
    try {
      await interaction.guild.members.ban(user.id, {
        reason: `${reason} | Moderator: ${interaction.user.tag}`
      });
    } catch (error) {
      console.error("Ban Error:", error);

      return interaction.reply({
        content: "Failed to ban this member.",
        ephemeral: true
      });
    }

    // رسالة الحظر في السيرفر
    const serverEmbed = new EmbedBuilder()
      .setColor(0xED4245)
      .setTitle("🔨 Member Banned")
      .setThumbnail(user.displayAvatarURL())
      .addFields(
        {
          name: "👤 Member",
          value: `${user} (\`${user.tag}\`)`,
          inline: false
        },
        {
          name: "📝 Reason",
          value: reason,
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
        }
      )
      .setFooter({
        text: "RECON • Moderation System"
      })
      .setTimestamp(now);

    await interaction.reply({
      embeds: [serverEmbed]
    });

    // رسالة الحظر في الخاص
    const dmEmbed = new EmbedBuilder()
      .setColor(0xED4245)
      .setTitle("🔨 You Have Been Banned")
      .setDescription(
        `You have been banned from **${interaction.guild.name}**.`
      )
      .addFields(
        {
          name: "📝 Ban Reason",
          value: reason,
          inline: false
        },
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

    try {
      await user.send({
        embeds: [dmEmbed]
      });
    } catch (error) {
      await interaction.followUp({
        content: `⚠️ ${user} was banned, but I couldn't send them a DM.`,
        ephemeral: true
      });
    }
  }
};
