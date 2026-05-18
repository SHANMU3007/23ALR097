import fs from 'fs';
import path from 'path';

const API = 'http://4.224.186.213/evaluation-service/notifications';
const TOP_N = process.env.TOP_N ? Number(process.env.TOP_N) : 10;

async function fetchNotifications() {
  const res = await fetch(API, {
    headers: {
      'Authorization': `Bearer ${process.env.AUTH_TOKEN || ''}`
    }
  });
  if (!res.ok) throw new Error(`Failed to fetch notifications: ${res.status}`);
  return res.json();
}

function prioritize(notifications) {
  const weight = { Placement: 3, Result: 2, Event: 1 };
  return notifications.sort((a, b) => {
    const wa = weight[a.Type] || 0;
    const wb = weight[b.Type] || 0;
    if (wb - wa !== 0) return wb - wa;
    return new Date(b.Timestamp) - new Date(a.Timestamp);
  });
}

async function run() {
  try {
    const data = await fetchNotifications();
    const items = data.notifications || [];
    const prioritized = prioritize(items);
    const top = prioritized.slice(0, TOP_N);
    const outDir = path.resolve(process.cwd(), 'output');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, 'top_notifications.json');
    fs.writeFileSync(outPath, JSON.stringify(top, null, 2));
    console.log(`Saved top ${top.length} notifications to ${outPath}`);
    console.table(top.map(n => ({ ID: n.ID, Type: n.Type, Message: n.Message, Timestamp: n.Timestamp })));
  } catch (err) {
    console.error(err.message || err);
    process.exitCode = 1;
  }
}

run();
