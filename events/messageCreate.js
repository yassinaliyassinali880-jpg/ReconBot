import { Events } from "discord.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
const db = path.join(dirname(fileURLToPath(import.meta.url)), "..", "database", "users.json");
export default { name: Events.MessageCreate, async execute(message) {
  if (!message.guild || message.author.bot) return;
  const data = JSON.parse(fs.readFileSync(db, "utf8"));
  const id = `${message.guild.id}:${message.author.id}`;
  const now = Date.now();
  const user = data[id] || { xp: 0, level: 0, lastXp: 0 };
  if (now - user.lastXp >= 60000) {
    user.xp += Math.floor(Math.random() * 8) + 8; user.lastXp = now;
    const needed = (user.level + 1) * 100;
    if (user.xp >= needed) { user.xp -= needed; user.level++; message.channel.send(`${message.author}, you reached level **${user.level}**!`).catch(()=>{}); }
    data[id] = user; fs.writeFileSync(db, JSON.stringify(data, null, 2));
  }
}};
