import { Client, GatewayIntentBits, REST, Routes, ActivityType, Events, MessageFlags } from "discord.js";
import "dotenv/config";
/*------------------------------
Discord bot
*/ //----------------------------

console.log("Starting discord bot");
// Client

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.MessageContent,
		GatewayIntentBits.GuildMembers,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.GuildModeration,
		GatewayIntentBits.GuildPresences
	]
});
client.login(process.env.TOKEN);
export { client };
