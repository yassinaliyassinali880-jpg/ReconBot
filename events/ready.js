import { Events, ActivityType } from "discord.js";
export default { name: Events.ClientReady, once: true, execute(client) {
  console.log(`${client.user.tag} is online.`);
  client.user.setPresence({ activities: [{ name: "/help", type: ActivityType.playing }], status: "online" });
}};
