import { SlashCommandBuilder } from "discord.js";
export default { data: new SlashCommandBuilder().setName("help").setDescription("Show Recon command categories."),
async execute(i) { await i.reply({ embeds: [{ color: 0x5865F2, title: "Recon — Help", description: "**Moderation**: /ban /kick /timeout /untimeout /warn /purge\n**General**: /ping /help /avatar /userinfo /serverinfo\n**Levels**: /rank\n**Roles**: /addrole /removerole\n\nMore modules can be added as your server grows." }] }); } };
