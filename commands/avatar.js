
import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("avatar")
    .setDescription("Show a user's avatar and information.")
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Select a user.")
        .setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser("user") || interaction.user;

    const avatarURL = user.displayAvatarURL({
      extension: "png",
      size: 4096
    });

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle("User Avatar")
      .setThumbnail(avatarURL)
      .setImage(avatarURL)
      .addFields(
        {
          name: "Name",
          value: user.globalName || user.username,
          inline: true
        },
        {
          name: "Username",
          value: `@${user.username}`,
          inline: true
        },
        {
          name: "User ID",
          value: `\`${user.id}\``,
          inline: false
        }
      )
      .setFooter({
        text: `Requested by ${interaction.user.username}`
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Open Avatar")
        .setStyle(ButtonStyle.Link)
        .setURL(avatarURL)
    );

    await interaction.reply({
      embeds: [embed],
      components: [row]
    });
  }
};

