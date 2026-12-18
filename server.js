const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const STATE_FILE = path.join(__dirname, 'state.json');

const DEFAULT_CREDS = {
  y: { l: 'yoshlar', p: '777898813' },
  l: { l: 'liderlar', p: '889917747' },
  a: { l: 'AHMADALI8813', p: '00000000' }
};

const DEFAULT_NAMES = { y: 'Yoshlar', l: 'Liderlar' };
const DEFAULT_YH = ['Gulnora Nazarova', 'Hamid Raximov', 'Iroda Sobirov', 'Jasur Ergashev', 'Kamola Tursunova'];
const DEFAULT_LH = ['Ali Karimov', 'Bobur Yusupov', 'Diyorbek Toshmatov', 'Eldor Abdullayev', 'Farrux Mirzayev'];

function cleanText(v, max) {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

function cleanInt(v) {
  const n = Number(v);
  if (!isFinite(n) || n < 0) return 0;
  return Math.min(Math.floor(n), 1000000000);
}

function cleanStats(s) {
  s = s && typeof s === 'object' ? s : {};
  return { oz: cleanInt(s.oz), tj: cleanInt(s.tj), qr: cleanInt(s.qr), lid: cleanInt(s.lid), usp: cleanInt(s.usp) };
}

function cleanList(v) {
  if (!Array.isArray(v)) return [];
  const out = [];
  for (let i = 0; i < v.length && out.length < 100; i++) {
    const name = cleanText(v[i], 60);
    if (name && out.indexOf(name) === -1) out.push(name);
  }
  return out;
}

function cleanNat(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.keys(raw).forEach(function (k) {
    if (k.length > 80) return;
    out[k] = cleanStats(raw[k]);
  });
  return out;
}

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pw), salt, 32).toString('hex');
  return { salt: salt, hash: hash };
}

function verifyPassword(pw, cred) {
  if (!cred || !cred.salt || !cred.hash) return false;
  if (typeof pw !== 'string' || !pw) return false;
  const a = crypto.scryptSync(pw, cred.salt, 32);
  const b = Buffer.from(cred.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function cleanCreds(rawCreds) {
  const out = {};
  ['y', 'l', 'a'].forEach(function (role) {
    const src = rawCreds && rawCreds[role] && typeof rawCreds[role] === 'object' ? rawCreds[role] : {};
    const login = cleanText(src.l, 60) || DEFAULT_CREDS[role].l;
    let h;
    if (src.p) h = hashPassword(cleanText(src.p, 120));
    else if (src.salt && src.hash) h = { salt: String(src.salt), hash: String(src.hash) };
    else h = hashPassword(DEFAULT_CREDS[role].p);
    out[role] = { l: login, salt: h.salt, hash: h.hash };
  });
  return out;
}

function defaultState() {
  return {
    creds: cleanCreds(null),
    nom: { y: DEFAULT_NAMES.y, l: DEFAULT_NAMES.l },
    tg: { tok: '', cid: '' },
    yH: DEFAULT_YH.slice(),
    lH: DEFAULT_LH.slice(),
    nat: {}
  };
}

function loadState() {
  try {
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return {
      creds: cleanCreds(raw.creds),
      nom: {
        y: cleanText(raw.nom && raw.nom.y, 40) || DEFAULT_NAMES.y,
        l: cleanText(raw.nom && raw.nom.l, 40) || DEFAULT_NAMES.l
      },
      tg: {
        tok: cleanText(raw.tg && raw.tg.tok, 200),
        cid: cleanText(raw.tg && raw.tg.cid, 60)
      },
      yH: cleanList(raw.yH),
      lH: cleanList(raw.lH),
      nat: cleanNat(raw.nat)
    };
  } catch (e) {
    return defaultState();
  }
}

let state = loadState();

let saveTimer = null;
function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function () {
    fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2), function (err) {
      if (err) console.error('State saqlashda xato:', err);
    });
  }, 150);
}

function publicState() {
  return {
    nom: state.nom,
    yH: state.yH,
    lH: state.lH,
    nat: state.nat,
    tg: { enabled: !!(state.tg.tok && state.tg.cid), cid: state.tg.cid }
  };
}

function broadcastState() {
  io.emit('state:full', publicState());
}

const SESSION_TTL = 12 * 60 * 60 * 1000;
const sessions = new Map();

function createSession(role) {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, { role: role, exp: Date.now() + SESSION_TTL });
  return token;
}

function getSession(token) {
  if (typeof token !== 'string' || !token) return null;
  const s = sessions.get(token);
  if (!s) return null;
  if (s.exp < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return s;
}

function requireRole(payload, roles) {
  const s = getSession(payload && payload.token);
  if (!s || roles.indexOf(s.role) === -1) return null;
  return s;
}

function ackOf(ack) {
  return typeof ack === 'function' ? ack : function () {};
}

async function sendTelegram(text) {
  const url = 'https://api.telegram.org/bot' + state.tg.tok + '/sendMessage';
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: state.tg.cid, text: text })
  });
  const data = await res.json().catch(function () { return {}; });
  if (data && data.ok) return { ok: true };
  return { ok: false, err: (data && data.description) || 'Xato' };
}

function notifyTelegram(team, name, s) {
  if (!state.tg.tok || !state.tg.cid) return;
  const z = (s.oz || 0) + (s.tj || 0) + (s.qr || 0);
  const k = z > 0 ? Math.round((s.lid || 0) / z * 100) : 0;
  const jn = team === 'y' ? state.nom.y : state.nom.l;
  const jami = z + (s.lid || 0) + (s.usp || 0);
  const msg = 'Hisobot yangilandi\n\n' + name + '\nJamo: ' + jn +
    '\n\nOzbek: ' + s.oz + '\nTojik: ' + s.tj + '\nQirgiz: ' + s.qr +
    '\nZakaz: ' + z + '\n\nLid: ' + s.lid + '\nKonversiya: ' + k + '%' +
    '\nUSP: ' + s.usp + '\n\nJami: ' + jami;
  sendTelegram(msg).catch(function () {});
}

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', function (socket) {
  console.log('Yangi ulanish:', socket.id, '| Onlayn foydalanuvchilar:', io.engine.clientsCount);

  socket.emit('state:full', publicState());

  socket.on('auth:login', function (payload, ack) {
    const done = ackOf(ack);
    payload = payload && typeof payload === 'object' ? payload : {};
    const role = ['y', 'l', 'a'].indexOf(payload.role) !== -1 ? payload.role : null;
    if (!role) return done({ ok: false, err: 'Notogri panel' });
    const cred = state.creds[role];
    const login = cleanText(payload.login, 60);
    const pass = typeof payload.password === 'string' ? payload.password : '';
    if (login && login === cred.l && verifyPassword(pass, cred)) {
      return done({ ok: true, token: createSession(role), role: role });
    }
    done({ ok: false, err: 'Login yoki parol notogri' });
  });

  socket.on('state:update', function (payload) {
    if (!payload || typeof payload !== 'object') return;
    const s = requireRole(payload, ['y', 'l', 'a']);
    if (!s) return;
    const nat = payload.nat;
    if (!nat || typeof nat !== 'object') return;

    const changed = [];
    Object.keys(nat).forEach(function (id) {
      const m = /^([yl])_(.+)$/.exec(id);
      if (!m) return;
      const team = m[1], name = m[2];
      if (s.role !== 'a' && s.role !== team) return;
      const list = team === 'y' ? state.yH : state.lH;
      if (list.indexOf(name) === -1) return;
      const clean = cleanStats(nat[id]);
      if (JSON.stringify(state.nat[id] || null) === JSON.stringify(clean)) return;
      state.nat[id] = clean;
      changed.push({ team: team, name: name, stats: clean });
    });

    if (!changed.length) return;
    saveState();
    broadcastState();
    changed.forEach(function (c) { notifyTelegram(c.team, c.name, c.stats); });
  });

  socket.on('admin:names', function (payload, ack) {
    const done = ackOf(ack);
    if (!requireRole(payload, ['a'])) return done({ ok: false, err: 'Ruxsat yoq' });
    state.nom.y = cleanText(payload.y, 40) || DEFAULT_NAMES.y;
    state.nom.l = cleanText(payload.l, 40) || DEFAULT_NAMES.l;
    saveState();
    broadcastState();
    done({ ok: true });
  });

  socket.on('admin:employees', function (payload, ack) {
    const done = ackOf(ack);
    if (!requireRole(payload, ['a'])) return done({ ok: false, err: 'Ruxsat yoq' });
    const who = payload.who;
    if (who !== 'y' && who !== 'l') return done({ ok: false, err: 'Notogri jamo' });
    const list = cleanList(payload.list);
    if (who === 'y') state.yH = list; else state.lH = list;
    Object.keys(state.nat).forEach(function (id) {
      if (id.indexOf(who + '_') === 0 && list.indexOf(id.slice(2)) === -1) delete state.nat[id];
    });
    saveState();
    broadcastState();
    done({ ok: true });
  });

  socket.on('admin:creds', function (payload, ack) {
    const done = ackOf(ack);
    if (!requireRole(payload, ['a'])) return done({ ok: false, err: 'Ruxsat yoq' });
    const c = payload.creds && typeof payload.creds === 'object' ? payload.creds : {};
    for (const role of ['y', 'l', 'a']) {
      const item = c[role];
      if (!item || typeof item !== 'object') continue;
      if (typeof item.l === 'string' && item.l.trim()) {
        state.creds[role].l = cleanText(item.l, 60) || state.creds[role].l;
      }
      if (typeof item.p === 'string' && item.p) {
        if (item.p.length < 4) return done({ ok: false, err: 'Parol kamida 4 belgi bolishi kerak' });
        const h = hashPassword(item.p);
        state.creds[role].salt = h.salt;
        state.creds[role].hash = h.hash;
      }
    }
    saveState();
    done({ ok: true });
  });

  socket.on('admin:tg', function (payload, ack) {
    const done = ackOf(ack);
    if (!requireRole(payload, ['a'])) return done({ ok: false, err: 'Ruxsat yoq' });
    if (typeof payload.tok === 'string' && payload.tok.trim()) state.tg.tok = cleanText(payload.tok, 200);
    if (typeof payload.cid === 'string') state.tg.cid = cleanText(payload.cid, 60);
    saveState();
    broadcastState();
    done({ ok: true });
  });

  socket.on('admin:tgTest', function (payload, ack) {
    const done = ackOf(ack);
    if (!requireRole(payload, ['a'])) return done({ ok: false, err: 'Ruxsat yoq' });
    if (!state.tg.tok || !state.tg.cid) return done({ ok: false, err: 'Token va Chat ID kiriting!' });
    sendTelegram('Test xabar! ' + state.nom.y + ' vs ' + state.nom.l)
      .then(done)
      .catch(function () { done({ ok: false, err: 'Ulanish xatosi' }); });
  });

  socket.on('disconnect', function () {
    console.log('Ulanish uzildi:', socket.id, '| Onlayn foydalanuvchilar:', io.engine.clientsCount);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, function () {
  console.log('=================================================');
  console.log('  Jamo Reyting Tizimi serveri ishga tushdi!');
  console.log('  Manzil: http://localhost:' + PORT);
  console.log('=================================================');
});
