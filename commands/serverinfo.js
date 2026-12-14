import {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("Show detailed information about this server."),

  async execute(interaction) {
    const guild = interaction.guild;

    await interaction.deferReply();

    const owner = await guild.fetchOwner().catch(() => null);

    const members = await guild.members.fetch().catch(() => null);

    const bots = members
      ? members.filter(member => member.user.bot).size
      : 0;

    const humans = members
      ? members.filter(member => !member.user.bot).size
      : guild.memberCount;

    const textChannels = guild.channels.cache.filter(
      channel => channel.type === ChannelType.GuildText
    ).size;

    const voiceChannels = guild.channels.cache.filter(
      channel => channel.type === ChannelType.GuildVoice
    ).size;

    const categories = guild.channels.cache.filter(
      channel => channel.type === ChannelType.GuildCategory
    ).size;

    const verificationLevels = {
      0: "None",
      1: "Low",
      2: "Medium",
      3: "High",
      4: "Very High"
    };

    const createdDate = Math.floor(guild.createdTimestamp / 1000);

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setAuthor({
        name: "RECON • SERVER INFORMATION",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle(`🏠 ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 1024 }))
      .setDescription(
        guild.description || "Welcome to this Discord server!"
      )
      .addFields(
        {
          name: "🆔 Server ID",
          value: `\`${guild.id}\``,
          inline: false
        },
        {
          name: "👑 Server Owner",
          value: owner ? `${owner.user}` : "Unknown",
          inline: true
        },
        {
          name: "📅 Created At",
          value: `<t:${createdDate}:F>`,
          inline: true
        },
        {
          name: "👥 Total Members",
          value: `\`${guild.memberCount}\``,
          inline: true
        },
        {
          name: "👤 Humans",
          value: `\`${humans}\``,
          inline: true
        },
        {
          name: "🤖 Bots",
          value: `\`${bots}\``,
          inline: true
        },
        {
          name: "💬 Text Channels",
          value: `\`${textChannels}\``,
          inline: true
        },
        {
          name: "🔊 Voice Channels",
          value: `\`${voiceChannels}\``,
          inline: true
        },
        {
          name: "📁 Categories",
          value: `\`${categories}\``,
          inline: true
        },
        {
          name: "🚀 Server Boosts",
          value: `\`${guild.premiumSubscriptionCount || 0}\``,
          inline: true
        },
        {
          name: "🛡️ Verification Level",
          value: verificationLevels[guild.verificationLevel] || "Unknown",
          inline: true
        },
        {
          name: "🌍 Server Language",
          value: `\`${guild.preferredLocale}\``,
          inline: true
        }
      )
      .setFooter({
        text: "RECON • SERVER SYSTEM"
      })
      .setTimestamp();

    const banner = guild.bannerURL({ size: 2048 });

    if (banner) {
      embed.setImage(banner);
    }

    await interaction.editReply({
      embeds: [embed]
    });
  }
};
