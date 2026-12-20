// opener.js
const fs = require('fs');
const { exec } = require('child_process');

const store = JSON.parse(fs.readFileSync('links.json', 'utf8'));
const queue = store.links.filter(l => !l.followed); // resume from unfollowed
const GAP_MS = 15000;

function openUrl(url) {
  const cmd = process.platform === 'darwin' ? `open "${url}"`
            : process.platform === 'win32' ? `start "" "${url}"`
            : `xdg-open "${url}"`;
  exec(cmd);
}

(async () => {
  for (let i = 0; i < queue.length; i++) {
    const item = queue[i];
    console.log(`[${i + 1}/${queue.length}] Opening ${item.platform}: ${item.url}`);
    openUrl(item.url);
    if (i < queue.length - 1) {
      console.log(`Waiting ${GAP_MS / 1000}s ...`);
      await new Promise(r => setTimeout(r, GAP_MS));
    }
  }
})();