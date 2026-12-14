import { Events, EmbedBuilder } from "discord.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../database/welcome.json");

export default {
  name: Events.GuildMemberRemove,

  async execute(member) {
    if (!fs.existsSync(dbPath)) return;

    const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    const settings = db[member.guild.id];

    if (!settings?.goodbyeChannelId) return;

    const channel = await member.guild.channels
      .fetch(settings.goodbyeChannelId)
      .catch(() => null);

    if (!channel?.isTextBased()) return;

    const message = (settings.goodbyeMessage || "Goodbye {user}!")
      .replaceAll("{user}", member.user.username)
      .replaceAll("{server}", member.guild.name);

    const embed = new EmbedBuilder()
      .setColor(0xED4245)
      .setTitle("Goodbye!")
      .setDescription(message)
      .setThumbnail(member.user.displayAvatarURL())
      .setTimestamp();

    await channel.send({ embeds: [embed] }).catch(() => null);
  }
};
