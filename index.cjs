/*-----------------------------
Globals
*/ //----------------------------
const { Client, GatewayIntentBits, REST, Routes, ActivityType, Events, MessageFlags } = require("discord.js");
const { client } = require("./bot.mjs");
require("dotenv").config();
const { writeFile, readFile } = require("fs").promises;
const api = require("./Utils/api.cjs");
const { PrivateFunctionality } = require("./Utils/priv_private.js");
const { CommandLog, MessageLog, Log } = require("./Utils/logger.mjs");
const convert = require("convert-units");
/*-----------------------------
MySQL
*/ //----------------------------
//TODO: write init file for database
//Move database over to sqlite3
console.log("Starting SQL");
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
	host: process.env.DB_HOST,
	user: process.env.DB_USER,
	password: process.env.DB_PASS,
	database: "zenu",
	waitForConnections: true,
	connectionLimit: 10
});
const commands = [
	{ name: "ping", description: "Replies with Pong!", contexts: [0, 1, 2] },
	{
		name: "convert",
		description: "Carlotta conversion",
		contexts: [0, 1, 2],
		options: [
			{
				name: "unit",
				description: "Base unit",
				type: 3,
				required: true,
				choices: [
					{ name: "cm", value: "cm" },
					{ name: "in", value: "in" }
				]
			},
			{ name: "amount", description: "Must be a valid number", type: 10, required: true }
		]
	},
	{ name: "prompt", description: "Prompt the AI.", contexts: [0, 1, 2], options: [{ name: "prompt", description: "Your message.", type: 3, required: true }] }
];
const guild_commands = [];
const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);
client.on(Events.ClientReady, async (readyClient) => {
	try {
		console.log("Started refreshing application (/) commands.");

		await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
		await rest.put(Routes.applicationGuildCommands(client.user.id, "1087175062425178163"), { body: guild_commands });

		console.log("Successfully reloaded application (/) commands.");
	} catch (error) {
		console.error(error);
	}
	//let [rows] = await pool.query("select value from base where name = 'status'");
	//let status = rows[0].value;
	//client.user.setActivity(status, { type: ActivityType.playing });
	client.user.setPresence({ status: "idle" });
	console.log(`Zenu Online`);
	//\nStatus:${status}
});
//TODO: Carlotta conversion | 146cm
client.on(Events.InteractionCreate, async (interaction) => {
	if (!interaction.isChatInputCommand()) return;

	if (interaction.commandName === "ping") {
		await interaction.deferReply().catch(console.error);
		let start = Number(Date.now());
		let response = await fetch("https://zenu.nellium.us/api/v1/heartbeat");
		let time = Date.now() - start;
		let status = `Pong!\nAPI took: ${time}ms`;
		if (!response.ok) {
			status = `API failed to connect.`;
		}
		await interaction.followUp(status);
		await CommandLog({ cmd: "ping", user: interaction.user.id, guild: interaction.guildId, response: status });
	}
	if (interaction.commandName === "prompt") {
		let prompt = interaction.options.getString("prompt");
		let output;
		await interaction.deferReply({ flags: MessageFlags.Ephemeral }).catch(console.error);

		let url = "https://zenu.nellium.us/endpoint";
		let payload = {
			method: "POST",
			headers: { "Content-Type": "application/json", "x-api-key": process.env.API_KEY },
			body: JSON.stringify({ type: "ai", content: { prompt: prompt }, key: process.env.API_KEY })
		};
		try {
			let response = await fetch(url, payload);
			let data = await response.json();
			output = data.output;
		} catch (err) {
			console.log(err);
			output = "Error contacting API.";
		}
		await interaction.deleteReply();
		await interaction.followUp(output);
		await CommandLog({ cmd: "prompt", user: interaction.user.id, guild: interaction.guildId, args: [prompt], response: output });
	}
	if (interaction.commandName === "convert") {
		await interaction.deferReply().catch(console.error);
		let carlotta = 145;
		let unit = interaction.options.getString("unit");
		let amount = interaction.options.getNumber("amount");
		let out = convert(amount).from(unit).to("cm") / carlotta;
		await interaction.followUp(amount + " " + unit + " is equal to " + out + " Carlottas");
	}
});

client.on(Events.MessageCreate, async (message) => {
	PrivateFunctionality(message);
	if (!message.content.startsWith("`")) return;
	let args = message.content.slice(1).split(/ +/);
	let command = args.shift().toLowerCase();
});
