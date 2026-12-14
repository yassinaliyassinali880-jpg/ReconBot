import {
  SlashCommandBuilder,
  EmbedBuilder
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check Recon bot performance and latency."),

  async execute(interaction) {
    const start = Date.now();

    await interaction.deferReply();

    const responseTime = Date.now() - start;
    const apiLatency = interaction.client.ws.ping;

    const uptime = interaction.client.uptime || 0;

    function formatUptime(ms) {
      const seconds = Math.floor(ms / 1000);
      const days = Math.floor(seconds / 86400);
      const hours = Math.floor((seconds % 86400) / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const remainingSeconds = seconds % 60;

      return `${days}d ${hours}h ${minutes}m ${remainingSeconds}s`;
    }

    function getStatus(ms) {
      if (ms < 100) return "🟢 Excellent";
      if (ms < 200) return "🟡 Good";
      if (ms < 400) return "🟠 Average";
      return "🔴 Slow";
    }

    const embed = new EmbedBuilder()
      .setColor(0x8B5CF6)
      .setAuthor({
        name: "RECON • SYSTEM STATUS",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle("🏓 Pong! Connection Successful")
      .setDescription(
        "Recon is running smoothly and all systems are operational."
      )
      .addFields(
        {
          name: "⚡ Response Time",
          value: `\`${responseTime}ms\`\n${getStatus(responseTime)}`,
          inline: true
        },
        {
          name: "🌐 API Latency",
          value: `\`${apiLatency}ms\`\n${getStatus(apiLatency)}`,
          inline: true
        },
        {
          name: "📡 Connection",
          value: "`Connected 🟢`",
          inline: true
        },
        {
          name: "⏱️ Uptime",
          value: `\`${formatUptime(uptime)}\``,
          inline: false
        }
      )
      .setThumbnail(interaction.client.user.displayAvatarURL())
      .setFooter({
        text: "RECON • POWERFUL • RELIABLE • ADVANCED"
      })
      .setTimestamp();

    await interaction.editReply({
      embeds: [embed]
    });
  }
};
