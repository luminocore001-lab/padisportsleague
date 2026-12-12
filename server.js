'use strict';

/**
 * PADI CRICKET LEAGUE — server
 * Zero-dependency Node.js server: static site + JSON API + admin panel + player portal.
 *
 *   npm start            -> http://localhost:3000
 *   Admin panel          -> http://localhost:3000/admin
 *
 * Admin credentials (override with environment variables):
 *   ADMIN_USER=manikandan   ADMIN_PASS=padi2026
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const buildSeed = require('./seed');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOAD_DIR = path.join(PUBLIC_DIR, 'uploads');
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const ADMIN_USER = process.env.ADMIN_USER || 'manikandan';
const ADMIN_PASS = process.env.ADMIN_PASS || 'padi2026';
const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;
const MAX_BODY = 12 * 1024 * 1024;

const ROLES = ['Batter', 'Bowler', 'All-Rounder', 'Wicket-Keeper'];
const COLLECTIONS = [
  'banners',
  'heroSlides',
  'results',
  'points',
  'performers',
  'sponsors',
  'matches',
  'teams',
];

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function hashPassword(password, salt) {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), useSalt, 64).toString('hex');
  return `${useSalt}:${derived}`;
}

function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored.includes(':')) return false;
  const [salt] = stored.split(':');
  const candidate = hashPassword(password, salt);
  const a = Buffer.from(candidate);
  const b = Buffer.from(stored);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function loadDb() {
  if (fs.existsSync(DB_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (err) {
      console.error('[db] Could not parse data/db.json — starting from seed.', err.message);
    }
  }
  const db = buildSeed();
  for (const player of db.players || []) {
    if (player.password) {
      player.passwordHash = hashPassword(player.password);
      delete player.password;
    }
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  console.log('[db] Created data/db.json with starter content.');
  return db;
}

let db = loadDb();

function saveDb() {
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

/* ------------------------------------------------------------------ */
/* Sessions                                                           */
/* ------------------------------------------------------------------ */

const sessions = new Map();

function createSession(payload) {
  const sid = crypto.randomBytes(24).toString('hex');
  sessions.set(sid, { ...payload, expires: Date.now() + SESSION_TTL });
  return sid;
}

function getSession(req) {
  const cookies = parseCookies(req.headers.cookie || '');
  const sid = cookies.pcl_session;
  if (!sid) return null;
  const session = sessions.get(sid);
  if (!session) return null;
  if (session.expires < Date.now()) {
    sessions.delete(sid);
    return null;
  }
  return { sid, ...session };
}

function destroySession(req) {
  const cookies = parseCookies(req.headers.cookie || '');
  if (cookies.pcl_session) sessions.delete(cookies.pcl_session);
}

function parseCookies(header) {
  const out = {};
  for (const chunk of header.split(';')) {
    const idx = chunk.indexOf('=');
    if (idx === -1) continue;
    out[chunk.slice(0, idx).trim()] = decodeURIComponent(chunk.slice(idx + 1).trim());
  }
  return out;
}

function sessionCookie(sid) {
  return `pcl_session=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL / 1000)}`;
}

function clearCookie() {
  return 'pcl_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0';
}

setInterval(() => {
  const now = Date.now();
  for (const [sid, session] of sessions) {
    if (session.expires < now) sessions.delete(sid);
  }
}, 10 * 60 * 1000).unref();

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function sendFile(res, filePath, cache) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': cache || 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

function readJson(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('Request body too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function cleanString(value, max = 400) {
  if (typeof value !== 'string') return '';
  return value.replace(/\u0000/g, '').trim().slice(0, max);
}

function cleanValue(value) {
  if (typeof value === 'string') return value.slice(0, 5000);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.map(cleanValue);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(value)) {
      if (['__proto__', 'constructor', 'prototype'].includes(key)) continue;
      out[key] = cleanValue(val);
    }
    return out;
  }
  return null;
}

function uid(prefix) {
  return `${prefix}-${crypto.randomBytes(5).toString('hex')}`;
}

function generatePlayerCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const pick = (n) =>
    Array.from({ length: n }, () => alphabet[crypto.randomInt(alphabet.length)]).join('');
  let code;
  do {
    code = `PCL-${pick(4)}-${pick(4)}`;
  } while (db.players.some((p) => p.code === code));
  return code;
}

function safeEqual(a, b) {
  const left = crypto.createHash('sha256').update(String(a)).digest();
  const right = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(left, right);
}

function storeImage(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl) return '';
  if (/^(\/uploads\/|\/assets\/)/.test(dataUrl)) return dataUrl;
  const match = dataUrl.match(/^data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw Object.assign(new Error('Please upload a PNG, JPG or WEBP image.'), { status: 400 });
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 3 * 1024 * 1024) {
    throw Object.assign(new Error('Image must be smaller than 3 MB.'), { status: 400 });
  }
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const name = `img-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buffer);
  return `/uploads/${name}`;
}

function safePlayer(player) {
  if (!player) return null;
  const team = player.teamId ? db.teams.find((t) => t.id === player.teamId) : null;
  return {
    id: player.id,
    name: player.name,
    email: player.email,
    phone: player.phone,
    role: player.role,
    battingStyle: player.battingStyle,
    bowlingStyle: player.bowlingStyle,
    photo: player.photo,
    code: player.code,
    status: player.status,
    teamId: player.teamId || '',
    team: team ? { id: team.id, name: team.name, logo: team.logo, color: team.color } : null,
    createdAt: player.createdAt,
  };
}

function publicTeams() {
  const approved = db.players.filter((p) => p.status === 'approved');
  return db.teams.map((team) => ({
    ...team,
    playerCount: approved.filter((p) => p.teamId === team.id).length,
    roster: approved
      .filter((p) => p.teamId === team.id)
      .map((p) => ({
        id: p.id,
        name: p.name,
        role: p.role,
        photo: p.photo,
        battingStyle: p.battingStyle || '',
        bowlingStyle: p.bowlingStyle || '',
      })),
  }));
}

function sortByStart(list) {
  return [...list].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
}

function publicSite() {
  const now = Date.now();
  const upcoming = sortByStart(db.matches.filter((m) => m.status === 'upcoming'));
  const teams = publicTeams();
  return {
    settings: db.settings,
    banners: db.banners.filter((b) => b.active !== false),
    heroSlides: db.heroSlides.filter((s) => s.active !== false),
    results: db.results,
    points: [...db.points].sort((a, b) => Number(b.pts) - Number(a.pts) || Number(b.nrr) - Number(a.nrr)),
    performers: db.performers,
    sponsors: db.sponsors,
    matches: db.matches,
    nextMatch: upcoming[0] || null,
    upcoming,
    teams,
    league: {
      teamCount: teams.length,
      playerCount: db.players.filter((p) => p.status === 'approved').length,
      registeredCount: db.players.length,
      nextMatchIn: upcoming[0] ? new Date(upcoming[0].date).getTime() - now : null,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Rate limiting (login / register)                                    */
/* ------------------------------------------------------------------ */

const attempts = new Map();

function tooManyAttempts(req) {
  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = attempts.get(ip) || { count: 0, reset: now + 10 * 60 * 1000 };
  if (record.reset < now) {
    record.count = 0;
    record.reset = now + 10 * 60 * 1000;
  }
  record.count += 1;
  attempts.set(ip, record);
  return record.count > 40;
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

async function handleApi(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api', ...]
  const route = `${req.method} ${parts.slice(1).join('/')}`;
  const session = getSession(req);

  const requireAdmin = () => {
    if (!session || session.role !== 'admin') {
      sendJson(res, 401, { error: 'Admin login required.' });
      return false;
    }
    return true;
  };

  /* ---------------- public ---------------- */

  if (route === 'GET site') {
    return sendJson(res, 200, publicSite());
  }

  if (route === 'GET me') {
    if (!session) return sendJson(res, 200, { user: null });
    if (session.role === 'admin') {
      return sendJson(res, 200, { user: { kind: 'admin', name: ADMIN_USER } });
    }
    const player = db.players.find((p) => p.id === session.playerId);
    return sendJson(res, 200, { user: player ? { kind: 'player', ...safePlayer(player) } : null });
  }

  if (route === 'POST register') {
    if (tooManyAttempts(req)) return sendJson(res, 429, { error: 'Too many attempts. Try again in a few minutes.' });
    if (db.settings.registrationOpen === false) {
      return sendJson(res, 403, { error: 'Player registrations are closed for this season.' });
    }
    const body = await readJson(req);
    const name = cleanString(body.name, 60);
    const email = cleanString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const role = cleanString(body.role, 30);
    const phone = cleanString(body.phone, 20);
    const battingStyle = cleanString(body.battingStyle, 40);
    const bowlingStyle = cleanString(body.bowlingStyle, 40);

    if (name.length < 3) return sendJson(res, 400, { error: 'Please enter your full name.' });
    if (!/^[a-z0-9._%+-]+@gmail\.com$/.test(email)) {
      return sendJson(res, 400, { error: 'Registration needs a Gmail address (example@gmail.com).' });
    }
    if (password.length < 8) return sendJson(res, 400, { error: 'Password must be at least 8 characters.' });
    if (!ROLES.includes(role)) return sendJson(res, 400, { error: 'Choose a valid playing role.' });
    if (db.players.some((p) => p.email === email)) {
      return sendJson(res, 409, { error: 'An account already exists with this Gmail. Please log in.' });
    }

    let photo = '';
    try {
      photo = storeImage(body.photo);
    } catch (err) {
      return sendJson(res, err.status || 400, { error: err.message });
    }

    const player = {
      id: uid('player'),
      name,
      email,
      phone,
      role,
      battingStyle,
      bowlingStyle,
      photo,
      code: generatePlayerCode(),
      status: 'pending',
      teamId: '',
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.players.push(player);
    saveDb();

    const sid = createSession({ role: 'player', playerId: player.id });
    res.setHeader('Set-Cookie', sessionCookie(sid));
    return sendJson(res, 201, { player: safePlayer(player), code: player.code });
  }

  if (route === 'POST login') {
    if (tooManyAttempts(req)) return sendJson(res, 429, { error: 'Too many attempts. Try again in a few minutes.' });
    const body = await readJson(req);
    const email = cleanString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const player = db.players.find((p) => p.email === email);
    if (!player || !verifyPassword(password, player.passwordHash)) {
      return sendJson(res, 401, { error: 'Wrong email or password.' });
    }
    const sid = createSession({ role: 'player', playerId: player.id });
    res.setHeader('Set-Cookie', sessionCookie(sid));
    return sendJson(res, 200, { player: safePlayer(player) });
  }

  if (route === 'POST logout') {
    destroySession(req);
    res.setHeader('Set-Cookie', clearCookie());
    return sendJson(res, 200, { ok: true });
  }

  /* ---------------- admin auth ---------------- */

  if (route === 'POST admin/login') {
    if (tooManyAttempts(req)) return sendJson(res, 429, { error: 'Too many attempts. Try again in a few minutes.' });
    const body = await readJson(req);
    const user = cleanString(body.user, 60);
    const pass = typeof body.password === 'string' ? body.password : '';
    if (!safeEqual(user, ADMIN_USER) || !safeEqual(pass, ADMIN_PASS)) {
      return sendJson(res, 401, { error: 'Wrong admin username or password.' });
    }
    const sid = createSession({ role: 'admin' });
    res.setHeader('Set-Cookie', sessionCookie(sid));
    return sendJson(res, 200, { ok: true, user: ADMIN_USER });
  }

  if (route === 'POST admin/logout') {
    destroySession(req);
    res.setHeader('Set-Cookie', clearCookie());
    return sendJson(res, 200, { ok: true });
  }

  /* ---------------- admin data ---------------- */

  if (route === 'GET admin/data') {
    if (!requireAdmin()) return;
    return sendJson(res, 200, {
      settings: db.settings,
      banners: db.banners,
      heroSlides: db.heroSlides,
      results: db.results,
      points: db.points,
      performers: db.performers,
      sponsors: db.sponsors,
      matches: db.matches,
      teams: db.teams,
      players: db.players.map((p) => {
        const { passwordHash, ...rest } = p;
        return { ...rest, team: db.teams.find((t) => t.id === p.teamId) || null };
      }),
    });
  }

  if (route === 'POST admin/settings') {
    if (!requireAdmin()) return;
    const body = await readJson(req);
    const incoming = body.settings && typeof body.settings === 'object' ? body.settings : body;
    const next = { ...db.settings };
    for (const key of [
      'siteName', 'shortName', 'tagline', 'season', 'founder', 'founded',
      'venue', 'email', 'phone', 'address', 'registrationOpen',
    ]) {
      if (key in incoming) next[key] = cleanValue(incoming[key]);
    }
    if (incoming.social && typeof incoming.social === 'object') {
      next.social = { ...(next.social || {}), ...cleanValue(incoming.social) };
    }
    if (incoming.about && typeof incoming.about === 'object') {
      const about = { ...(next.about || {}), ...cleanValue(incoming.about) };
      if (!Array.isArray(about.stats)) about.stats = [];
      about.stats = about.stats
        .filter((s) => s && typeof s === 'object')
        .map((s) => ({ label: cleanString(s.label, 40), value: cleanString(s.value, 20) }));
      next.about = about;
    }
    db.settings = next;
    saveDb();
    return sendJson(res, 200, { settings: db.settings });
  }

  if (parts[1] === 'admin' && parts[2] === 'save' && req.method === 'POST') {
    if (!requireAdmin()) return;
    const collection = parts[3];
    if (!COLLECTIONS.includes(collection)) return sendJson(res, 404, { error: 'Unknown collection.' });
    const body = await readJson(req);
    const item = cleanValue(body.item || body);
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return sendJson(res, 400, { error: 'Invalid item.' });
    }
    const list = db[collection];
    if (item.id) {
      const index = list.findIndex((row) => row.id === item.id);
      if (index === -1) return sendJson(res, 404, { error: 'Item not found.' });
      list[index] = { ...list[index], ...item, id: list[index].id };
      saveDb();
      return sendJson(res, 200, { item: list[index] });
    }
    const created = { ...item, id: uid(collection.slice(0, 4)) };
    list.push(created);
    saveDb();
    return sendJson(res, 201, { item: created });
  }

  if (parts[1] === 'admin' && parts[2] === 'delete' && req.method === 'POST') {
    if (!requireAdmin()) return;
    const collection = parts[3];
    const id = parts[4];
    if (!COLLECTIONS.includes(collection)) return sendJson(res, 404, { error: 'Unknown collection.' });
    const before = db[collection].length;
    db[collection] = db[collection].filter((row) => row.id !== id);
    if (db[collection].length === before) return sendJson(res, 404, { error: 'Item not found.' });
    if (collection === 'teams') {
      for (const player of db.players) {
        if (player.teamId === id) {
          player.teamId = '';
          player.status = 'pending';
        }
      }
    }
    saveDb();
    return sendJson(res, 200, { ok: true });
  }

  if (parts[1] === 'admin' && parts[2] === 'reorder' && req.method === 'POST') {
    if (!requireAdmin()) return;
    const collection = parts[3];
    const id = parts[4];
    if (!COLLECTIONS.includes(collection)) return sendJson(res, 404, { error: 'Unknown collection.' });
    const body = await readJson(req);
    const list = db[collection];
    const index = list.findIndex((row) => row.id === id);
    if (index === -1) return sendJson(res, 404, { error: 'Item not found.' });
    const target = body.direction === 'up' ? index - 1 : index + 1;
    if (target >= 0 && target < list.length) {
      [list[index], list[target]] = [list[target], list[index]];
      saveDb();
    }
    return sendJson(res, 200, { ok: true });
  }

  /* ---------------- admin players ---------------- */

  if (route === 'POST admin/upload') {
    if (!requireAdmin()) return;
    const body = await readJson(req);
    try {
      const urlPath = storeImage(body.data);
      return sendJson(res, 200, { url: urlPath });
    } catch (err) {
      return sendJson(res, err.status || 400, { error: err.message });
    }
  }

  if (route === 'POST admin/assign-code') {
    if (!requireAdmin()) return;
    const body = await readJson(req);
    const raw = [body.code, ...(Array.isArray(body.codes) ? body.codes : [])]
      .filter((value) => typeof value === 'string')
      .join(',');
    const codes = [...new Set(raw.split(/[\s,;]+/).map((code) => code.trim().toUpperCase()).filter(Boolean))];
    const teamId = cleanString(body.teamId, 80);
    if (!codes.length) return sendJson(res, 400, { error: 'Enter at least one player code.' });
    const team = db.teams.find((t) => t.id === teamId);
    if (!team) return sendJson(res, 400, { error: 'Choose a team first.' });

    const added = [];
    const missing = [];
    const alreadyInTeam = [];
    for (const code of codes) {
      const player = db.players.find((p) => p.code.toUpperCase() === code);
      if (!player) {
        missing.push(code);
        continue;
      }
      if (player.teamId === team.id) {
        alreadyInTeam.push(player.name);
        continue;
      }
      player.teamId = team.id;
      player.status = 'approved';
      added.push(player);
    }
    if (!added.length) {
      const reason = missing.length
        ? `No player found for ${missing.join(', ')}.`
        : `${alreadyInTeam.join(', ')} ${alreadyInTeam.length === 1 ? 'is' : 'are'} already in ${team.name}.`;
      return sendJson(res, missing.length ? 404 : 409, { error: reason });
    }
    saveDb();
    const notes = [];
    if (missing.length) notes.push(`Not found: ${missing.join(', ')}.`);
    if (alreadyInTeam.length) notes.push(`Already in team: ${alreadyInTeam.join(', ')}.`);
    const message = `${added.length} player${added.length === 1 ? '' : 's'} added to ${team.name}.${notes.length ? ` ${notes.join(' ')}` : ''}`;
    return sendJson(res, 200, {
      player: { ...safePlayer(added[0]), team },
      players: added.map((player) => ({ ...safePlayer(player), team })),
      added: added.length,
      missing,
      alreadyInTeam,
      message,
    });
  }

  if (route === 'POST admin/players/bulk-assign') {
    if (!requireAdmin()) return;
    const body = await readJson(req);
    const ids = Array.isArray(body.playerIds) ? [...new Set(body.playerIds.map((id) => String(id)))] : [];
    const teamId = cleanString(body.teamId, 80);
    if (!ids.length) return sendJson(res, 400, { error: 'Select at least one player.' });
    const team = db.teams.find((t) => t.id === teamId);
    if (!team) return sendJson(res, 400, { error: 'Choose a team first.' });
    let count = 0;
    for (const id of ids) {
      const player = db.players.find((p) => p.id === id);
      if (!player) continue;
      player.teamId = team.id;
      player.status = 'approved';
      count += 1;
    }
    if (!count) return sendJson(res, 404, { error: 'No matching players found.' });
    saveDb();
    return sendJson(res, 200, {
      ok: true,
      count,
      team: { id: team.id, name: team.name },
      message: `${count} player${count === 1 ? '' : 's'} added to ${team.name}.`,
    });
  }

  if (parts[1] === 'admin' && parts[2] === 'players' && parts[4] === 'assign' && req.method === 'POST') {
    if (!requireAdmin()) return;
    const player = db.players.find((p) => p.id === parts[3]);
    if (!player) return sendJson(res, 404, { error: 'Player not found.' });
    const body = await readJson(req);
    const teamId = cleanString(body.teamId, 80);
    if (!teamId) {
      player.teamId = '';
      player.status = 'pending';
      saveDb();
      return sendJson(res, 200, { player: safePlayer(player), message: 'Player removed from team.' });
    }
    const team = db.teams.find((t) => t.id === teamId);
    if (!team) return sendJson(res, 404, { error: 'Team not found.' });
    player.teamId = team.id;
    player.status = 'approved';
    saveDb();
    return sendJson(res, 200, { player: { ...safePlayer(player), team }, message: `${player.name} added to ${team.name}.` });
  }

  if (parts[1] === 'admin' && parts[2] === 'players' && parts[4] === 'status' && req.method === 'POST') {
    if (!requireAdmin()) return;
    const player = db.players.find((p) => p.id === parts[3]);
    if (!player) return sendJson(res, 404, { error: 'Player not found.' });
    const body = await readJson(req);
    player.status = body.status === 'approved' ? 'approved' : 'pending';
    if (player.status === 'pending') player.teamId = '';
    saveDb();
    return sendJson(res, 200, { player: safePlayer(player) });
  }

  if (parts[1] === 'admin' && parts[2] === 'players' && parts[3] && req.method === 'DELETE') {
    if (!requireAdmin()) return;
    const before = db.players.length;
    db.players = db.players.filter((p) => p.id !== parts[3]);
    if (db.players.length === before) return sendJson(res, 404, { error: 'Player not found.' });
    saveDb();
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: 'API route not found.' });
}

/* ------------------------------------------------------------------ */
/* Static site                                                         */
/* ------------------------------------------------------------------ */

function serveStatic(req, res, url) {
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }
  if (pathname === '/') pathname = '/index.html';
  if (pathname === '/admin/') {
    res.writeHead(301, { Location: '/admin' });
    return res.end();
  }
  if (pathname === '/admin') pathname = '/admin.html';
  const filePath = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  const cache = pathname.startsWith('/uploads/')
    ? 'public, max-age=86400'
    : 'no-cache';
  sendFile(res, filePath, cache);
}

/* ------------------------------------------------------------------ */
/* Server                                                              */
/* ------------------------------------------------------------------ */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, url);
    } catch (err) {
      const status = err.status || 500;
      if (status >= 500) console.error('[api]', err);
      if (!res.headersSent) sendJson(res, status, { error: err.message || 'Server error.' });
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end('Method not allowed');
  }

  serveStatic(req, res, url);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('');
    console.error(`  Port ${PORT} is already in use.`);
    console.error(`  The website may already be running at http://localhost:${PORT}`);
    console.error('  Open that address, or stop the other process and try again.');
    console.error('');
    console.error('  To use a different port:');
    console.error(`    $env:PORT=${PORT + 1}; npm start`);
    console.error('');
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  PADI CRICKET LEAGUE');
  console.log(`  Website      http://localhost:${PORT}`);
  console.log(`  Admin panel  http://localhost:${PORT}/admin`);
  console.log(`  Admin login  ${ADMIN_USER} / ${ADMIN_PASS === 'padi2026' ? 'padi2026 (default)' : '(from ADMIN_PASS)'}`);
  console.log('');
});
