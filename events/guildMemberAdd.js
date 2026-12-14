
import { Events, EmbedBuilder } from "discord.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../database/welcome.json");

export default {
  name: Events.GuildMemberAdd,

  async execute(member) {
    if (!fs.existsSync(dbPath)) return;

    const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    const settings = db[member.guild.id];

    if (!settings?.welcomeChannelId) return;

    const channel = await member.guild.channels
      .fetch(settings.welcomeChannelId)
      .catch(() => null);

    if (!channel?.isTextBased()) return;

    const message = (settings.welcomeMessage || "Welcome {user} to {server}!")
      .replaceAll("{user}", `${member}`)
      .replaceAll("{server}", member.guild.name);

    const embed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle("Welcome!")
      .setDescription(message)
      .setThumbnail(member.user.displayAvatarURL())
      .setFooter({ text: `Member #${member.guild.memberCount}` })
      .setTimestamp();

    await channel.send({ embeds: [embed] }).catch(() => null);
  }
};
