import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Timeout a server member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)

    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Select a member.")
        .setRequired(true)
    )

    .addIntegerOption(option =>
      option
        .setName("minutes")
        .setDescription("Timeout duration in minutes.")
        .setMinValue(1)
        .setMaxValue(40320)
        .setRequired(true)
    )

    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Reason for the timeout.")
        .setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser("user");
    const minutes = interaction.options.getInteger("minutes");
    const reason =
      interaction.options.getString("reason") || "No reason provided.";

    const member = await interaction.guild.members
      .fetch(user.id)
      .catch(() => null);

    if (!member) {
      return interaction.reply({
        content: "This member is not in the server.",
        ephemeral: true
      });
    }

    if (user.id === interaction.user.id || user.bot) {
      return interaction.reply({
        content: "You cannot timeout yourself or a bot.",
        ephemeral: true
      });
    }

    if (!member.moderatable) {
      return interaction.reply({
        content: "I cannot timeout this member. Check my permissions and role position.",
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

    const duration = minutes >= 1440
      ? `${Math.floor(minutes / 1440)} days ${Math.floor((minutes % 1440) / 60)} hours`
      : minutes >= 60
        ? `${Math.floor(minutes / 60)} hours ${minutes % 60} minutes`
        : `${minutes} minutes`;

    // Private notification
    const dmEmbed = new EmbedBuilder()
      .setColor(0xED4245)
      .setTitle("⏳ You Have Received a Timeout")
      .setDescription(
        `You have been timed out in **${interaction.guild.name}**.`
      )
      .addFields(
        {
          name: "📝 Reason",
          value: reason,
          inline: false
        },
        {
          name: "⏳ Duration",
          value: duration,
          inline: true
        },
        {
          name: "🏠 Server",
          value: interaction.guild.name,
          inline: true
        },
        {
          name: "🛡️ Moderator",
          value: interaction.user.tag,
          inline: false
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

    // Apply timeout
    try {
      await member.timeout(
        minutes * 60 * 1000,
        `${reason} | Moderator: ${interaction.user.tag}`
      );
    } catch (error) {
      console.error("Timeout Error:", error);

      return interaction.reply({
        content: "Failed to timeout this member. Check my permissions.",
        ephemeral: true
      });
    }

    // Server notification
    const serverEmbed = new EmbedBuilder()
      .setColor(0xED4245)
      .setAuthor({
        name: "RECON • MODERATION SYSTEM",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle("⏳ Member Timed Out")
      .setThumbnail(user.displayAvatarURL())
      .setDescription(
        "A member has received a timeout in this server."
      )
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
          name: "⏳ Duration",
          value: duration,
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
