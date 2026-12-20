// bot.js
const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const SOCIAL_PATTERNS = [
  { platform: 'twitter',   re: /https?:\/\/(?:www\.)?(?:twitter|x)\.com\/([A-Za-z0-9_]+)/gi },
  { platform: 'instagram', re: /https?:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9_.]+)/gi },
  { platform: 'tiktok',    re: /https?:\/\/(?:www\.)?tiktok\.com\/@([A-Za-z0-9_.]+)/gi },
  { platform: 'youtube',   re: /https?:\/\/(?:www\.)?youtube\.com\/@([A-Za-z0-9_.-]+)/gi },
];

function extractLinks(text) {
  const found = [];
  for (const { platform, re } of SOCIAL_PATTERNS) {
    let m;
    re.lastIndex = 0;
    while ((m = re.exec(text)) !== null) {
      found.push({ platform, handle: m[1], url: m[0] });
    }
  }
  return found;
}

function loadStore(path = 'links.json') {
  if (!fs.existsSync(path)) return { seen: {}, links: [] };
  return JSON.parse(fs.readFileSync(path, 'utf8'));
}

function saveStore(store, path = 'links.json') {
  fs.writeFileSync(path, JSON.stringify(store, null, 2));
}

async function scanChannel(channel) {
  const store = loadStore();
  let lastId = null;
  let total = 0;

  while (true) {
    const batch = await channel.messages.fetch({ limit: 100, before: lastId ?? undefined });
    if (batch.size === 0) break;
    for (const msg of batch.values()) {
      const links = extractLinks(msg.content);
      for (const l of links) {
        const key = `${l.platform}:${l.handle.toLowerCase()}`;
        if (!store.seen[key]) {
          store.seen[key] = true;
          store.links.push({ ...l, sourceChannel: channel.name, addedAt: new Date().toISOString() });
          total++;
        }
      }
    }
    lastId = batch.last().id;
    console.log(`Scanned ${batch.size} messages, total new links: ${total}`);
  }
  saveStore(store);
  console.log(`Done. Total links in store: ${store.links.length}`);
  return total;
}

client.once('ready', async () => {
  console.log(`Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(process.env.GUILD_ID);
  if (!guild) return console.error('Guild not found');
  for (const channel of guild.channels.cache.values()) {
    if (channel.isTextBased() && channel.name.includes('social')) { // adjust to your channel naming
      console.log(`Scanning #${channel.name} ...`);
      await scanChannel(channel);
    }
  }
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);