const fs = require('fs');
const { URL, URLSearchParams } = require('url');
const path = require('path');
const API_URL = 'http://4.224.186.213/evaluation-service/notifications';

const WEIGHTS = { Placement: 3, Result: 2, Event: 1 };

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--mock' && args[i+1]) { out.mock = args[++i]; }
    else if (a === '--limit' && args[i+1]) { out.limit = args[++i]; }
    else if (a === '--page' && args[i+1]) { out.page = args[++i]; }
    else if (a === '--notification_type' && args[i+1]) { out.notification_type = args[++i]; }
    else if (a === '--help') { out.help = true; }
  }
  return out;
}

function score(item) {
  const type = item?.Type;
  const weight = WEIGHTS[type] || 0;
  const ts = Date.parse(item?.Timestamp || '') || 0;
  const score = weight * 1e12 + ts;
  return score;
}

function topN(notifications, n = 10) {
  const scored = notifications.map(i => ({ score: score(i), item: i }));
  scored.sort((a,b) => b.score - a.score);
  return scored.slice(0, n).map(s => s.item);
}

async function main() {
  const opts = parseArgs();
  if (opts.help) { console.log(require('fs').readFileSync(__dirname + '/README.md','utf8')); return; }

  if (!opts.mock) {
    // use the single sample data located in the UI public folder
    opts.mock = path.join(__dirname, 'ui', 'public', 'sample_notifications.json');
  }

  let data;
  try {
    const txt = fs.readFileSync(opts.mock, 'utf8');
    data = JSON.parse(txt);
  } catch (err) {
    console.error('Failed to read mock file:', opts.mock, err.message || err);
    process.exit(1);
  }

  const notifications = data.notifications || [];
  console.log(`Fetched ${notifications.length} notifications from mock file ${opts.mock}`);
  const top = topN(notifications, opts.limit ? Number(opts.limit) : 10);
  top.forEach((n, i) => console.log(`${i+1}. [${n.Type}] ${n.Message} - ${n.Timestamp}`));
}

main().catch(err => { console.error('Error:', err.message || err); process.exit(1); });
