// BLAST! team card game - multiplayer server
// Run: npm install && npm start   (PORT env var, default 3000)
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');
const E = require('./engine.js');

const PORT = process.env.PORT || 3000;
const PUBLIC_URL = process.env.PUBLIC_URL || ''; // optional: https://your-app.onrender.com
const INDEX = fs.readFileSync(path.join(__dirname, 'public', 'index.html'));
const AWAY_MS = 20000;          // auto-draw for a disconnected player after this long
const ROOM_TTL = 6 * 3600e3;    // forget rooms idle this long

const rooms = new Map();        // code -> {s, socks: Map(uid -> Set(ws)), seen: {uid: lastSeenMs}, touched}

function lanAddress() {
  for (const list of Object.values(os.networkInterfaces()))
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) return a.address;
  return null;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') { res.writeHead(200); return res.end('ok'); }
  if (url.pathname === '/info') {
    // QR codes must point to an address phones can reach
    const host = (req.headers.host || '').split(':')[0];
    let lan = null;
    if (PUBLIC_URL) lan = PUBLIC_URL.replace(/\/$/, '');
    else if (host === 'localhost' || host === '127.0.0.1') { const ip = lanAddress(); if (ip) lan = `http://${ip}:${PORT}`; }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ lan }));
  }
  if (url.pathname === '/' || url.pathname === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
    return res.end(INDEX);
  }
  res.writeHead(404); res.end('not found');
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 64 * 1024 });

function newCode() {
  const A = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  for (;;) { const c = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); if (!rooms.has(c)) return c; }
}

// What one player is allowed to see
function viewFor(s, uid) {
  const v = JSON.parse(JSON.stringify(s));
  const hide = () => ({ i: 0, k: '?' });
  v.bombsLeft = s.deck.filter(c => E.isBomb(c.k)).length;
  const w = s.waits[0];
  let showTop = 0;
  if (w && w.who === uid && w.t === 'arrange') showTop = w.n;
  if (w && w.who === uid && w.t === 'dig') showTop = 1;
  v.deck = s.deck.map((c, i) => (i < showTop || (c.k === 'timebomb' && s.tbUp)) ? c : hide());
  for (const [id, p] of Object.entries(v.players)) {
    if (id !== uid) p.hand = p.hand.map(c => (c.m ? c : hide()));
    else if (p.blind) p.hand = p.hand.map(c => (c.m ? c : { i: c.i, k: '?' }));
    if (p.stash) p.stash = p.stash.map(hide);
  }
  v.stash = (s.stash || []).map(hide);
  for (const x of v.waits) {
    if (x.who !== uid) { if (x.card) x.card = hide(); if (x.second) x.second = hide(); }
  }
  v.priv = s.priv && s.priv[uid] ? { [uid]: s.priv[uid] } : {};
  delete v.lastSeq;
  return v;
}

function broadcast(room) {
  room.touched = Date.now();
  for (const [uid, set] of room.socks)
    for (const ws of set) if (ws.readyState === 1) ws.send(JSON.stringify({ t: 'state', s: viewFor(room.s, uid) }));
}
function sendErr(ws, m) { if (ws.readyState === 1) ws.send(JSON.stringify({ t: 'err', m })); }

function attach(room, uid, ws) {
  if (ws.room && ws.room !== room) detach(ws);
  ws.room = room;
  if (!room.socks.has(uid)) room.socks.set(uid, new Set());
  room.socks.get(uid).add(ws);
  room.seen[uid] = Date.now();
}
function detach(ws) {
  const room = ws.room; if (!room) return;
  const set = room.socks.get(ws.uid);
  if (set) { set.delete(ws); if (!set.size) room.socks.delete(ws.uid); }
  room.seen[ws.uid] = Date.now();
  ws.room = null;
  // hand the host role to someone still connected
  if (room.s.host === ws.uid && !room.socks.has(ws.uid)) {
    const next = [...room.socks.keys()].find(u => room.s.players[u]);
    if (next) { room.s.host = next; room.s.log.push(room.s.players[next].name + ' is now the host'); broadcast(room); }
  }
}

wss.on('connection', ws => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    if (m.t === 'hello') { if (typeof m.uid === 'string' && /^[\w-]{4,40}$/.test(m.uid)) ws.uid = m.uid; return; }
    if (!ws.uid) return sendErr(ws, 'Please reload the page.');
    const now = Date.now();
    if (m.t === 'create') {
      const code = newCode();
      const room = { s: E.newGame(code, ws.uid, m.name), socks: new Map(), seen: {}, touched: now };
      rooms.set(code, room); attach(room, ws.uid, ws); broadcast(room); return;
    }
    if (m.t === 'join') {
      const code = String(m.room || '').toUpperCase();
      const room = rooms.get(code);
      if (!room) return sendErr(ws, `No game found with code "${code}". It may have ended or the server restarted.`);
      attach(room, ws.uid, ws);
      E.apply(room.s, ws.uid, { t: 'join', name: m.name }, now);
      if (room.s.host && !room.socks.has(room.s.host) && room.s.players[ws.uid]) room.s.host = ws.uid;
      E.tick(room.s, now); broadcast(room); return;
    }
    if (m.t === 'act') {
      const room = ws.room; if (!room || !m.a || typeof m.a !== 'object') return;
      room.seen[ws.uid] = now;
      try { E.apply(room.s, ws.uid, m.a, now); } catch (e) { console.error('apply failed', e); }
      E.tick(room.s, now); broadcast(room);
    }
  });
  ws.on('close', () => detach(ws));
});

// game clock: timeouts, auto-draw for players who left, cleanup
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    const s = room.s;
    let changed = false;
    try {
      changed = E.tick(s, now);
      if (s.phase === 'play' && !s.pending && !s.waits.length) {
        const cur = s.order[s.cur];
        if (cur && !room.socks.has(cur) && now - (room.seen[cur] || 0) > AWAY_MS) {
          s.log.push(s.players[cur].name + ' is away, so a card is drawn for them');
          E.apply(s, cur, { t: 'draw' }, now); E.tick(s, now); room.seen[cur] = now; changed = true;
        }
      }
    } catch (e) { console.error('tick failed', e); }
    if (changed) broadcast(room);
    if (!room.socks.size && now - room.touched > ROOM_TTL) rooms.delete(code);
  }
}, 300);

// drop dead connections
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); }
}, 30000);

server.listen(PORT, () => {
  const ip = lanAddress();
  console.log(`BLAST! server running on http://localhost:${PORT}` + (ip ? `  (same Wi-Fi: http://${ip}:${PORT})` : ''));
});
