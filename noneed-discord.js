const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent // Must enable
  ]
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  const links = extractSocialLinks(message.content); // Your regex extraction function
  if (links.length) {
    // Queue links for follow processing
  }
});