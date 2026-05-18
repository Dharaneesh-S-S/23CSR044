const API_URL = 'http://4.224.186.213/evaluation-service/notifications';

const WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

async function fetchNotifications(apiKey) {
  const headers = {
    'x-api-key': apiKey,
    Accept: 'application/json',
  };

  const res = await fetch(API_URL, { method: 'GET', headers, timeout: 10000 });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} - ${text}`);
  }
  return res.json();
}

function parseTimestamp(timeStamp) {
  if (!timeStamp) return null;
  const normalized = timeStamp.replace(' ', 'T');
  const d = new Date(normalized);
  if (isNaN(d)) {
    const t = Date.parse(timeStamp);
    return isNaN(t) ? null : new Date(t);
  }
  return d;
}

function scoreNotification(item) {
  const type = item?.Type;
  const weight = WEIGHTS[type] || 0;
  const timeStamp = parseTimestamp(item?.Timestamp || '');
  const tsMs = timeStamp ? timeStamp.getTime() : 0;
  const score = weight + tsMs;
  return score;
}

function topNNotifications(notifications, n = 10) {
  if (!Array.isArray(notifications)) return [];
  const scored = notifications.map((itm) => ({ score: scoreNotification(itm), item: itm }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, n).map((s) => s.item);
}

async function main() {
  const argv = process.argv;
  if (argv.length < 3) {
    return;
  }
  const apiKey = argv[2];
  console.log('Fetching notifications from', API_URL);
  const data = await fetchNotifications(apiKey);
  const notifications = (data && typeof data === 'object') ? data.notifications : null;
  if (!notifications || !Array.isArray(notifications) || notifications.length === 0) {
    console.log('No notifications found in response or invalid response format.');
    return;
  }
  const top = topNNotifications(notifications, 10);
  console.log(`\nTop ${top.length} notifications:`);
  top.forEach((n, i) => {
    console.log(`${i + 1}. [${n.Type}] ${n.Message} (ID: ${n.ID}) - ${n.Timestamp}`);
  });
}

main().catch((err) => {
  console.error('Error:', err.message || err);
  process.exit(1);
});
