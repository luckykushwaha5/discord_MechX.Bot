import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from "@google/generative-ai";
dotenv.config();

const token = process.env.DISCORD_TOKEN;
const geminiApiKey = process.env.GEMINI_API_KEY;

// Configure Gemini
const genAI = new GoogleGenerativeAI(geminiApiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const client = new Client({
    intents : [GatewayIntentBits.Guilds , GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
})

function splitMessage(text, maxLength = 2000) {
  const parts = [];
  for (let i = 0; i < text.length; i += maxLength) {
    parts.push(text.slice(i, i + maxLength));
  }
  return parts;
}

client.on('messageCreate', message => {
    if(message.content === '/hello'){
        message.reply({
            content : "Hello I am MechX Bot",
        })
    }
})

client.on('interactionCreate',async interaction => {
    if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'ping') {
    await interaction.reply("Pong!");
  }

  if (interaction.commandName === 'help') {
    await interaction.reply("Welcome to the MechX Bot helpdesk \n For any query please contact: luckykushwaha5@gmail.com");
  }

  if (interaction.commandName === 'commands') {
    await interaction.reply("/ping \n/help \n/commands \n/ask");
  }

  if (interaction.commandName === 'ask') {
    const userPrompt = interaction.options.getString('prompt');
    await interaction.deferReply(); // ⏳ prevents timeout (important!)

    try {
    const result = await model.generateContent(userPrompt);
    const text = result.response?.text?.() || result.text || "⚠️ Gemini gave no response.";

    // Split into safe chunks
    const chunks = splitMessage(text);

    // Send first part as editReply
    await interaction.editReply(chunks[0]);

    // If more parts exist, follow up with send
    for (let i = 1; i < chunks.length; i++) {
      await interaction.followUp(chunks[i]);
    }

  } catch (error) {
    console.error("Gemini Error:", error);
    await interaction.editReply("⚠️ Error talking to Gemini.");
  }
  }
})

client.login(token);