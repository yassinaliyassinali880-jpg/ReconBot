import { REST, Routes } from "discord.js";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({
  path: path.join(__dirname, "env")
});

const { TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error("Missing TOKEN, CLIENT_ID or GUILD_ID in env file.");
  process.exit(1);
}

const commands = [];
const commandNames = new Set();

const commandsPath = path.join(__dirname, "commands");

if (!fs.existsSync(commandsPath)) {
  console.error("Commands folder not found!");
  process.exit(1);
}

const commandFiles = fs
  .readdirSync(commandsPath)
  .filter((file) => file.endsWith(".js"));

if (commandFiles.length === 0) {
  console.error("No command files found!");
  process.exit(1);
}

let hasErrors = false;

console.log("================================");
console.log("RECON COMMAND DEPLOYMENT");
console.log("================================");

for (const file of commandFiles) {
  try {
    const filePath = path.join(commandsPath, file);
    const commandModule = await import(pathToFileURL(filePath).href);
    const command = commandModule.default;

    if (!command?.data || !command?.execute) {
      console.error(`INVALID COMMAND: ${file}`);
      hasErrors = true;
      continue;
    }

    const json = command.data.toJSON();

    if (commandNames.has(json.name)) {
      console.error(`DUPLICATE COMMAND: /${json.name}`);
      hasErrors = true;
      continue;
    }

    commandNames.add(json.name);
    commands.push(json);

    console.log(`✅ Loaded: /${json.name}`);
  } catch (error) {
    hasErrors = true;
    console.error(`❌ Error loading ${file}:`);
    console.error(error);
  }
}

if (hasErrors) {
  console.error("================================");
  console.error("DEPLOYMENT CANCELLED!");
  console.error("Fix the errors before deploying.");
  console.error("================================");
  process.exit(1);
}

const rest = new REST({ version: "10" }).setToken(TOKEN);

try {
  console.log("--------------------------------");
  console.log(`Registering ${commands.length} commands...`);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands }
  );

  console.log("================================");
  console.log("✅ RECON COMMANDS DEPLOYED!");
  console.log(`Total commands: ${commands.length}`);
  console.log("================================");
} catch (error) {
  console.error("COMMAND DEPLOYMENT FAILED:");
  console.error(error);
  process.exit(1);
}
