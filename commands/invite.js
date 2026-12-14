import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  AttachmentBuilder
} from "discord.js";

import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const bannerPath = path.join(
  __dirname,
  "../assets/recon-banner.png"
);

const inviteURL =
  "https://discord.com/oauth2/authorize?client_id=1529563534047052037&scope=bot%20applications.commands&permissions=0";

export default {
  data: new SlashCommandBuilder()
    .setName("invite")
    .setDescription("Get the official Recon bot invite link."),

  async execute(interaction) {
    const banner = new AttachmentBuilder(bannerPath, {
      name: "recon-banner.png"
    });

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setAuthor({
        name: "RECON • OFFICIAL",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle("✨ RECON BOT")
      .setDescription(
        "Welcome to **Recon Official**!\n\n" +
        "Invite Recon to your Discord server and enjoy a powerful " +
        "collection of advanced server management features."
      )
      .addFields(
        {
          name: "🛡️ Security",
          value: "Advanced server protection.",
          inline: true
        },
        {
          name: "⚙️ Management",
          value: "Complete server management.",
          inline: true
        },
        {
          name: "✨ Commands",
          value: "Various useful commands.",
          inline: true
        },
        {
          name: "📊 Levels",
          value: "XP and ranking system.",
          inline: true
        },
        {
          name: "💰 Credits",
          value: "Server economy system.",
          inline: true
        },
        {
          name: "🔄 Updates",
          value: "Continuous improvements.",
          inline: true
        }
      )
      .setImage("attachment://recon-banner.png")
      .setFooter({
        text: "RECON • POWERFUL • RELIABLE • ADVANCED"
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Invite Recon")
        .setEmoji("➕")
        .setStyle(ButtonStyle.Link)
        .setURL(inviteURL)
    );

    await interaction.reply({
      embeds: [embed],
      components: [row],
      files: [banner]
    });
  }
};
