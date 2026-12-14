import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("addrole")
    .setDescription("Add a role to a server member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Select the member.")
        .setRequired(true)
    )
    .addRoleOption(option =>
      option
        .setName("role")
        .setDescription("Select the role to assign.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser("user");
    const role = interaction.options.getRole("role");

    await interaction.deferReply();

    const member = await interaction.guild.members
      .fetch(user.id)
      .catch(() => null);

    if (!member) {
      return interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xED4245)
            .setTitle("❌ Member Not Found")
            .setDescription("This member is not in the server.")
            .setFooter({ text: "RECON • MODERATION SYSTEM" })
        ]
      });
    }

    const botMember = interaction.guild.members.me;

    if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageRoles)) {
      return interaction.editReply({
        content: "❌ You don't have permission to manage roles."
      });
    }

    if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return interaction.editReply({
        content: "❌ I need the Manage Roles permission."
      });
    }

    if (role.managed || !role.editable) {
      return interaction.editReply({
        content: "❌ I cannot assign this role. Check my role position."
      });
    }

    if (role.position >= interaction.member.roles.highest.position) {
      return interaction.editReply({
        content: "❌ You cannot assign a role equal to or higher than your highest role."
      });
    }

    if (member.roles.cache.has(role.id)) {
      return interaction.editReply({
        content: "⚠️ This member already has this role."
      });
    }

    try {
      await member.roles.add(
        role,
        `Role assigned by ${interaction.user.tag}`
      );

      const embed = new EmbedBuilder()
        .setColor(0x8B5CF6)
        .setAuthor({
          name: "RECON • MODERATION SYSTEM",
          iconURL: interaction.client.user.displayAvatarURL()
        })
        .setTitle("✅ Role Successfully Added")
        .setDescription(
          `A new role has been assigned successfully.`
        )
        .addFields(
          {
            name: "👤 Member",
            value: `${member.user}`,
            inline: true
          },
          {
            name: "🎭 Assigned Role",
            value: `${role}`,
            inline: true
          },
          {
            name: "🛡️ Moderator",
            value: `${interaction.user}`,
            inline: true
          }
        )
        .setThumbnail(member.user.displayAvatarURL({ size: 1024 }))
        .setFooter({
          text: "RECON • MODERATION SYSTEM"
        })
        .setTimestamp();

      await interaction.editReply({
        embeds: [embed]
      });

    } catch (error) {
      console.error("AddRole Error:", error);

      await interaction.editReply({
        content: "❌ Failed to assign this role. Check my permissions and role hierarchy."
      });
    }
  }
};
