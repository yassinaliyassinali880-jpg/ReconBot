import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("removerole")
    .setDescription("Remove a role from a member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)

    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Select a member.")
        .setRequired(true)
    )

    .addRoleOption(option =>
      option
        .setName("role")
        .setDescription("Select a role.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser("user");
    const role = interaction.options.getRole("role");

    const member = await interaction.guild.members
      .fetch(user.id)
      .catch(() => null);

    if (!member) {
      return interaction.reply({
        content: "This member is not in the server.",
        ephemeral: true
      });
    }

    if (role.id === interaction.guild.id || !role.editable) {
      return interaction.reply({
        content: "I cannot manage this role. Check my role position.",
        ephemeral: true
      });
    }

    if (!member.roles.cache.has(role.id)) {
      return interaction.reply({
        content: "This member does not have this role.",
        ephemeral: true
      });
    }

    if (!member.manageable) {
      return interaction.reply({
        content: "I cannot manage this member. Check my role position.",
        ephemeral: true
      });
    }

    try {
      await member.roles.remove(
        role,
        `Role removed by ${interaction.user.tag}`
      );
    } catch (error) {
      console.error("Remove Role Error:", error);

      return interaction.reply({
        content: "Failed to remove this role.",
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

    const embed = new EmbedBuilder()
      .setColor(0xED4245)
      .setAuthor({
        name: "RECON • ROLE MANAGEMENT",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle("➖ Role Removed")
      .setThumbnail(user.displayAvatarURL())
      .setDescription(
        "A role has been successfully removed from a server member."
      )
      .addFields(
        {
          name: "👤 Member",
          value: `${user} (\`${user.tag}\`)`,
          inline: false
        },
        {
          name: "🎭 Removed Role",
          value: `${role}`,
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

    await interaction.reply({
      embeds: [embed]
    });
  }
};
