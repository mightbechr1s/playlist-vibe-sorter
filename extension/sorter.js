// Spotify Playlist Sorter — runs inside open.spotify.com
// (Chrome/Edge extension MAIN-world content script, or pasted into DevTools console).
// Reorders the playlist currently open in the web player, in place.
(() => {
  'use strict';
  if (window.__spotifySorter) { window.__spotifySorter.toggle(); return; }

  const DEFAULT_BUCKETS = ['Yearning', 'Genggeng/Thirsttraps', 'Kpop'];
  const MAP_KEY = 'spotifySorter.map.v1';
  const BUCKETS_KEY = 'spotifySorter.buckets.v1';
  const AUTORELOAD_KEY = 'spotifySorter.autoReload.v1';
  const PLAYLISTS_KEY = 'spotifySorter.playlists.v1';
  const POS_KEY = 'spotifySorter.pos.v1';
  const MAX_BUCKETS = 12;
  const MAX_BACKUPS = 3;
  const MAX_SAVED = 50;
  const PL_ID_RE = /^[A-Za-z0-9]{22}$/;
  const TRACK_ROW_CAP = 5000;
  const PRESET = {
  "Adie": "Yearning",
  "Alaina Castillo": "Yearning",
  "Anthony Meneses": "Yearning",
  "Arthur Nery": "Yearning",
  "Beyoncé": "Yearning",
  "Bruno Mars": "Yearning",
  "Cesca": "Yearning",
  "Charlie Puth": "Yearning",
  "Cliff": "Yearning",
  "DENȲ": "Yearning",
  "Dionela": "Yearning",
  "Earl Agustin": "Yearning",
  "Ella Boh": "Yearning",
  "Ellie Goulding": "Yearning",
  "Evan Pak": "Yearning",
  "Evanescence": "Yearning",
  "Eyji": "Yearning",
  "IV OF SPADES": "Yearning",
  "Jolianne": "Yearning",
  "Joseph Vincent": "Yearning",
  "Just Hush": "Yearning",
  "Justin Bieber": "Yearning",
  "Kehlani": "Yearning",
  "keshi": "Yearning",
  "Kira": "Yearning",
  "Kiyo": "Yearning",
  "Larissa Lambert": "Yearning",
  "Lewis Capaldi": "Yearning",
  "Limi": "Yearning",
  "Loonie": "Yearning",
  "Luke Chiang": "Yearning",
  "Magdalena Bay": "Yearning",
  "Maroon 5": "Yearning",
  "MAX": "Yearning",
  "Max Allais": "Yearning",
  "Mayarie": "Yearning",
  "Mhir": "Yearning",
  "Midnight Blu": "Yearning",
  "mrld": "Yearning",
  "NIKI": "Yearning",
  "NOBITA": "Yearning",
  "One Direction": "Yearning",
  "Over October": "Yearning",
  "Paul Partohap": "Yearning",
  "PinkPantheress": "Yearning",
  "pryme!": "Yearning",
  "RADi": "Yearning",
  "RAYE": "Yearning",
  "Rex Orange County": "Yearning",
  "rhodessa": "Yearning",
  "Ruth B.": "Yearning",
  "Sam Smith": "Yearning",
  "Seafret": "Yearning",
  "Sugarcane": "Yearning",
  "Tatin DC": "Yearning",
  "Taylor Swift": "Yearning",
  "The Macarons Project": "Yearning",
  "TJ Monterde": "Yearning",
  "Troye Sivan": "Yearning",
  "URMINE": "Yearning",
  "William Singe": "Yearning",
  "yedira": "Yearning",
  "yuji": "Yearning",
  "Zack Tabudlo": "Yearning",
  "Zae": "Yearning",
  "ADÉLA": "Genggeng/Thirsttraps",
  "Ariana Grande": "Genggeng/Thirsttraps",
  "Chase Atlantic": "Genggeng/Thirsttraps",
  "Chris Brown": "Genggeng/Thirsttraps",
  "Chris Grey": "Genggeng/Thirsttraps",
  "Daniel Di Angelo": "Genggeng/Thirsttraps",
  "DNCE": "Genggeng/Thirsttraps",
  "Doja Cat": "Genggeng/Thirsttraps",
  "Dove Cameron": "Genggeng/Thirsttraps",
  "Drake": "Genggeng/Thirsttraps",
  "Eminem": "Genggeng/Thirsttraps",
  "Flow G": "Genggeng/Thirsttraps",
  "GAT": "Genggeng/Thirsttraps",
  "Grizzy Bub": "Genggeng/Thirsttraps",
  "groundZERO Records": "Genggeng/Thirsttraps",
  "Gwen Stefani": "Genggeng/Thirsttraps",
  "Halsey": "Genggeng/Thirsttraps",
  "HELLMERRY": "Genggeng/Thirsttraps",
  "Hev Abi": "Genggeng/Thirsttraps",
  "isq": "Genggeng/Thirsttraps",
  "Jessie J": "Genggeng/Thirsttraps",
  "John Michael Howell": "Genggeng/Thirsttraps",
  "Justine Skye": "Genggeng/Thirsttraps",
  "Katy Perry": "Genggeng/Thirsttraps",
  "La Mave": "Genggeng/Thirsttraps",
  "Lloyd": "Genggeng/Thirsttraps",
  "Marino": "Genggeng/Thirsttraps",
  "Meghan Trainor": "Genggeng/Thirsttraps",
  "Michael Bublé": "Genggeng/Thirsttraps",
  "Muse": "Genggeng/Thirsttraps",
  "Nateman": "Genggeng/Thirsttraps",
  "OLG Zak": "Genggeng/Thirsttraps",
  "Pixie Lott": "Genggeng/Thirsttraps",
  "PLVTINUM": "Genggeng/Thirsttraps",
  "RAPROJECT SIX": "Genggeng/Thirsttraps",
  "Realest Cram": "Genggeng/Thirsttraps",
  "Reed Wonder": "Genggeng/Thirsttraps",
  "Rihanna": "Genggeng/Thirsttraps",
  "Robin Thicke": "Genggeng/Thirsttraps",
  "Sabrina Carpenter": "Genggeng/Thirsttraps",
  "Sam Tinnesz": "Genggeng/Thirsttraps",
  "SCOOP DOGG": "Genggeng/Thirsttraps",
  "Shaker": "Genggeng/Thirsttraps",
  "Shawn Mendes": "Genggeng/Thirsttraps",
  "Skusta Clee": "Genggeng/Thirsttraps",
  "SuaveRenzo": "Genggeng/Thirsttraps",
  "The Pussycat Dolls": "Genggeng/Thirsttraps",
  "The Weeknd": "Genggeng/Thirsttraps",
  "Tinashe": "Genggeng/Thirsttraps",
  "Tobii": "Genggeng/Thirsttraps",
  "Tommee Profitt": "Genggeng/Thirsttraps",
  "Tory Lanez": "Genggeng/Thirsttraps",
  "Tove Lo": "Genggeng/Thirsttraps",
  "Victoria Monét": "Genggeng/Thirsttraps",
  "Yuridope": "Genggeng/Thirsttraps",
  "Zak Azoury": "Genggeng/Thirsttraps",
  "ZAYN": "Genggeng/Thirsttraps",
  "aespa": "Kpop",
  "AOA": "Kpop",
  "BABYMONSTER": "Kpop",
  "BADVILLAIN": "Kpop",
  "BAEKHYUN": "Kpop",
  "BESTie": "Kpop",
  "BTS": "Kpop",
  "Corbyn Besson": "Kpop",
  "ENHYPEN": "Kpop",
  "EXO": "Kpop",
  "fromis_9": "Kpop",
  "HAON": "Kpop",
  "HUNTR/X": "Kpop",
  "i-dle": "Kpop",
  "ILLIT": "Kpop",
  "IU": "Kpop",
  "IVE": "Kpop",
  "JAEHYUN": "Kpop",
  "JENNIE": "Kpop",
  "JIHYO": "Kpop",
  "Jimin": "Kpop",
  "Jung Kook": "Kpop",
  "KAI": "Kpop",
  "KARINA": "Kpop",
  "KATSEYE": "Kpop",
  "KISS OF LIFE": "Kpop",
  "LE SSERAFIM": "Kpop",
  "League of Legends": "Kpop",
  "Lee Hyori": "Kpop",
  "Lee Young Ji": "Kpop",
  "LEEHI": "Kpop",
  "MINNIE": "Kpop",
  "NewJeans": "Kpop",
  "Rumi": "Kpop",
  "SEULGI": "Kpop",
  "SEVENTEEN": "Kpop",
  "TAEMIN": "Kpop",
  "Trouble Maker": "Kpop",
  "We Are The Night": "Kpop",
  "YUQI": "Kpop"
};
  // TOTP secret + version from open.spotify.com's web-player bundle (eB array).
  // If Spotify rotates it, re-extract from the bundle or use window.__sp.token fallback.
  const SECRET = ',7/*F("rLJ2oxaKL^f+E1xvP@N';
  const TOTP_VER = '61';
  const API = 'https://api-partner.spotify.com/pathfinder/v2/query';
  const HASH_FETCH = '5c94045b048151be305a86df3e5c339309cbe07082e2f7975dbf14b055b06e6b';
  const HASH_MOVE = 'b907ad6b088d5bf7680fa81198996d58398c2d55dfcdf59fcc959e0be98a418a';
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ---- persisted state -----------------------------------------------------
  function loadBuckets() {
    try {
      const b = JSON.parse(localStorage.getItem(BUCKETS_KEY) || 'null');
      if (Array.isArray(b) && b.length && b.length <= MAX_BUCKETS &&
          b.every(x => typeof x === 'string' && x.trim() && x.length <= 40) &&
          new Set(b).size === b.length) return b.map(x => x.trim());
    } catch {}
    return [...DEFAULT_BUCKETS];
  }
  let buckets = loadBuckets();

  function loadStoredMap() {
    try {
      const stored = JSON.parse(localStorage.getItem(MAP_KEY) || 'null');
      if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
      const out = {};
      for (const [k, v] of Object.entries(stored)) {
        if (!k || k.length > 200) continue;
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        if (typeof v === 'string' && v.length <= 40) out[k] = v;
      }
      return out;
    } catch { return {}; }
  }
  const map = Object.assign(Object.create(null), PRESET, loadStoredMap());

  function saveMap() { try { localStorage.setItem(MAP_KEY, JSON.stringify(map)); } catch {} }
  function saveBuckets() { try { localStorage.setItem(BUCKETS_KEY, JSON.stringify(buckets)); } catch {} }
  function isBucketName(name) { return typeof name === 'string' && buckets.includes(name); }
  function backupKey(id) { return 'spotifySorter.backups.v1.' + id; }
  function legacyBackupKey(id) { return 'spotifySorter.backup.' + id; }
  function validBackup(b) {
    if (!b || !Array.isArray(b.items) || !b.items.length || b.items.length > TRACK_ROW_CAP) return false;
    const seen = new Set();
    return b.items.every(x => {
      if (!x || typeof x.uid !== 'string' || !x.uid || x.uid.length > 64 || seen.has(x.uid)) return false;
      seen.add(x.uid);
      return true;
    });
  }
  // Newest backup is last. Read-only legacy single slot is folded in on first read.
  function getBackups(id) {
    const out = [];
    try {
      const arr = JSON.parse(localStorage.getItem(backupKey(id)) || 'null');
      if (Array.isArray(arr)) for (const b of arr) if (validBackup(b)) out.push(b);
    } catch {}
    try {
      const legacy = JSON.parse(localStorage.getItem(legacyBackupKey(id)) || 'null');
      if (validBackup(legacy) && !out.some(b => b.at === legacy.at && b.items.length === legacy.items.length)) {
        out.unshift(legacy);
      }
    } catch {}
    return out.slice(-MAX_BACKUPS);
  }
  function setBackups(id, list) {
    if (!list.length) { localStorage.removeItem(backupKey(id)); localStorage.removeItem(legacyBackupKey(id)); return; }
    localStorage.setItem(backupKey(id), JSON.stringify(list.slice(-MAX_BACKUPS)));
    localStorage.removeItem(legacyBackupKey(id));
  }
  function getBackup(id) { const s = getBackups(id); return s.length ? s[s.length - 1] : null; }
  function pushBackup(id, backup) {
    if (!validBackup(backup)) throw new Error('backup invalid');
    const s = getBackups(id);
    s.push(backup);
    setBackups(id, s);
  }
  function popBackup(id) {
    const s = getBackups(id);
    s.pop();
    try { setBackups(id, s); } catch {}
  }

  function loadSavedPlaylists() {
    try {
      const raw = JSON.parse(localStorage.getItem(PLAYLISTS_KEY) || 'null');
      if (!Array.isArray(raw)) return [];
      const seen = new Set();
      const out = [];
      for (const x of raw) {
        if (!x || typeof x.id !== 'string' || !PL_ID_RE.test(x.id) || seen.has(x.id)) continue;
        seen.add(x.id);
        out.push({
          id: x.id,
          name: typeof x.name === 'string' ? x.name.slice(0, 200) : x.id,
          at: typeof x.at === 'string' ? x.at.slice(0, 40) : '',
        });
        if (out.length >= MAX_SAVED) break;
      }
      return out;
    } catch { return []; }
  }
  let savedPlaylists = loadSavedPlaylists();
  function savePlaylists() { try { localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(savedPlaylists)); } catch {} }
  function rememberPlaylist(p) {
    if (!p || !PL_ID_RE.test(p.id)) return;
    const at = new Date().toISOString();
    savedPlaylists = savedPlaylists.filter(x => x.id !== p.id);
    savedPlaylists.push({ id: p.id, name: (p.name || p.id).slice(0, 200), at });
    if (savedPlaylists.length > MAX_SAVED) savedPlaylists = savedPlaylists.slice(-MAX_SAVED);
    savePlaylists();
  }

  // Case/accent/punctuation-insensitive match, so a re-cased or differently
  // accented artist name reuses the bucket already assigned to its twin.
  function normName(s) {
    return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  function autoAssignKnown(p) {
    let changed = false;
    for (const a of new Set(p.items.filter(x => x.isTrack).map(x => x.artist || 'Unknown Artist'))) {
      if (isBucketName(map[a])) continue;
      const n = normName(a);
      if (!n) continue;
      const bucketsHit = new Set();
      for (const k of Object.keys(map)) {
        if (k === a || !isBucketName(map[k])) continue;
        if (normName(k) === n) bucketsHit.add(map[k]);
      }
      if (bucketsHit.size === 1) { map[a] = [...bucketsHit][0]; changed = true; }
    }
    if (changed) saveMap();
  }

  // ---- auth + GraphQL ------------------------------------------------------
  let tokCache = null;

  async function hotp(key, tsMs) {
    const counter = Math.floor(tsMs / 1000 / 30);
    const buf = new ArrayBuffer(8);
    const dv = new DataView(buf);
    dv.setUint32(4, counter >>> 0);
    dv.setUint32(0, Math.floor(counter / 4294967296));
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
    const off = sig[19] & 15;
    const code = ((sig[off] & 127) << 24 | sig[off + 1] << 16 | sig[off + 2] << 8 | sig[off + 3]) % 1000000;
    return String(code).padStart(6, '0');
  }

  async function mintToken() {
    const joined = SECRET.split('').map((c, i) => String(c.charCodeAt(0) ^ ((i % 33) + 9))).join('');
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(joined),
      { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']
    );
    let serverTime = null;
    try {
      const sr = await fetch('/api/server-time', { credentials: 'include' });
      const sj = await sr.json();
      const n = Number(sj.serverTime);
      if (Number.isFinite(n) && n > 0) serverTime = n;
    } catch {}
    const now = Date.now();
    const q = new URLSearchParams({
      reason: 'init',
      productType: 'web_player',
      totp: await hotp(key, now),
      totpServer: serverTime ? await hotp(key, serverTime * 1000) : 'unavailable',
      totpVer: TOTP_VER,
    });
    const r = await fetch('/api/token?' + q.toString(), { credentials: 'include' });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || typeof j.accessToken !== 'string' || j.accessToken.length < 20) {
      throw new Error('token endpoint returned ' + r.status);
    }
    return {
      token: j.accessToken,
      exp: Number(j.accessTokenExpirationTimestampMs) || Date.now() + 30 * 60000,
    };
  }

  async function getToken(force) {
    if (!force && tokCache && Date.now() < tokCache.exp - 120000) return tokCache.token;
    try {
      tokCache = await mintToken();
      return tokCache.token;
    } catch (e) {
      if (window.__sp && typeof window.__sp.token === 'string' && window.__sp.token) return window.__sp.token;
      throw e;
    }
  }

  async function pf(op, hash, variables) {
    let forced = false;
    for (let attempt = 0; attempt < 6; attempt++) {
      const token = await getToken(forced);
      const r = await fetch(API, {
        method: 'POST', mode: 'cors', credentials: 'include',
        headers: {
          'Content-Type': 'application/json;charset=UTF-8',
          'Accept': 'application/json',
          'app-platform': 'WebPlayer',
          'Authorization': 'Bearer ' + token,
        },
        body: JSON.stringify({
          variables, operationName: op,
          extensions: { persistedQuery: { version: 1, sha256Hash: hash } },
        }),
      });
      if (r.status === 429) { await sleep(1200 * (attempt + 1)); continue; }
      const text = await r.text();
      let j = null;
      try { j = JSON.parse(text); } catch {}
      if ((r.status === 401 || r.status === 403) && !forced) {
        forced = true; tokCache = null; continue;
      }
      if (!r.ok || !j || j.errors) {
        const msg = (j && j.errors && j.errors[0] && (j.errors[0].message ||
          (j.errors[0].extensions && j.errors[0].extensions.code))) || text.slice(0, 160);
        throw new Error('Spotify API ' + r.status + ': ' + msg);
      }
      return j.data;
    }
    throw new Error('Spotify kept rate-limiting (429). Wait a minute, then try again.');
  }

  async function fetchPlaylist(id) {
    const uri = 'spotify:playlist:' + id;
    let offset = 0, total = 0, name = null;
    const items = [];
    for (;;) {
      const d = await pf('fetchPlaylist', HASH_FETCH, {
        uri, offset, limit: 50,
        enableWatchFeedEntrypoint: true,
        includeEpisodeContentRatingsV2: true,
      });
      const p = d && d.playlistV2;
      if (!p || !p.content) throw new Error('Playlist not readable from this session.');
      name = p.name || name;
      total = p.content.totalCount || 0;
      const batch = p.content.items || [];
      for (const it of batch) {
        const data = it.itemV3 && it.itemV3.data;
        const entity = data && data.entityTypeTrait ? data.entityTypeTrait.type : null;
        const idt = data && data.identityTrait ? data.identityTrait : null;
        const contributors = idt && idt.contributors && idt.contributors.items ? idt.contributors.items : [];
        items.push({
          uid: it.uid,
          uri: it.uri || '',
          isTrack: entity === 'ENTITY_TYPE_TRACK',
          title: idt ? (idt.name || '') : '',
          artist: contributors.length ? (contributors[0].name || 'Unknown Artist') : null,
        });
      }
      offset += batch.length;
      if (!batch.length || offset >= total) break;
      if (items.length > 5000) throw new Error('Playlist is too large for this sorter (5000 item cap).');
    }
    return { id, name: name || id, total, items };
  }

  // ---- ordering ------------------------------------------------------------
  function artistCounts(playlist) {
    const byArtist = new Map();
    for (const it of playlist.items) {
      if (!it.isTrack) continue;
      const a = it.artist || 'Unknown Artist';
      byArtist.set(a, (byArtist.get(a) || 0) + 1);
    }
    return byArtist;
  }

  function missingArtists(playlist) {
    const byArtist = artistCounts(playlist);
    return [...byArtist.keys()].filter(a => !isBucketName(map[a]));
  }

  function buildPlan(playlist) {
    const byTracks = new Map();
    for (const it of playlist.items) {
      if (!it.isTrack) continue;
      const a = it.artist || 'Unknown Artist';
      if (!byTracks.has(a)) byTracks.set(a, []);
      byTracks.get(a).push(it);
    }
    const missing = [...byTracks.keys()].filter(a => !isBucketName(map[a]));
    if (missing.length) return { missing, groups: null };
    const groups = [];
    for (const bucket of buckets) {
      const artists = [...byTracks.keys()]
        .filter(a => map[a] === bucket)
        .sort((x, y) => x.localeCompare(y, 'en', { sensitivity: 'base' }));
      for (const artist of artists) {
        const tracks = byTracks.get(artist);
        groups.push({
          bucket, artist, count: tracks.length,
          uids: tracks.map(t => t.uid),
          titles: tracks.map(t => t.title),
        });
      }
    }
    return { missing: [], groups };
  }

  // ---- UI (closed shadow root so Spotify styles never leak in) -------------
  const host = document.createElement('div');
  host.id = 'spotify-sorter-host';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;';
  document.documentElement.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host { all: initial; }
    * { box-sizing: border-box; font-family: -apple-system, "Segoe UI", Roboto, sans-serif; }
    #pill {
      pointer-events: auto; position: fixed; right: 16px; bottom: 78px;
      background: #1ed760; color: #000; border: 0; border-radius: 999px;
      padding: 9px 16px; font-weight: 700; font-size: 13px; cursor: pointer;
      box-shadow: 0 4px 16px rgba(0,0,0,.5);
    }
    #pill:hover { background: #3be477; }
    #panel {
      pointer-events: auto; position: fixed; right: 16px; bottom: 124px;
      width: 370px; max-width: calc(100vw - 32px);
      max-height: calc(100vh - 140px); max-height: calc(100dvh - 140px);
      overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain;
      background: #181818; color: #eee; border: 1px solid #333; border-radius: 12px;
      box-shadow: 0 12px 40px rgba(0,0,0,.65); font-size: 13px;
      scrollbar-width: thin; scrollbar-color: #3a3a3a transparent;
    }
    #panel::-webkit-scrollbar, #list::-webkit-scrollbar, #liveList::-webkit-scrollbar, #prevBody::-webkit-scrollbar {
      width: 8px; height: 8px;
    }
    #panel::-webkit-scrollbar-thumb, #list::-webkit-scrollbar-thumb, #liveList::-webkit-scrollbar-thumb, #prevBody::-webkit-scrollbar-thumb {
      background: #3a3a3a; border-radius: 4px;
    }
    #panel::-webkit-scrollbar-track, #list::-webkit-scrollbar-track, #liveList::-webkit-scrollbar-track, #prevBody::-webkit-scrollbar-track {
      background: transparent;
    }
    .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 12px 14px 8px; border-bottom: 1px solid #2a2a2a; position: sticky; top: 0; z-index: 3; background: #181818; border-radius: 12px 12px 0 0; cursor: move; user-select: none; }
    [hidden] { display: none !important; }
    .title { font-weight: 700; font-size: 15px; }
    .sub { color: #9a9a9a; font-size: 12px; margin-top: 2px; max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #close { background: none; border: 0; color: #9a9a9a; font-size: 20px; line-height: 1; cursor: pointer; padding: 0 2px; }
    #close:hover { color: #fff; }
    .meta { padding: 8px 14px; color: #a7a7a7; font-size: 12px; border-bottom: 1px solid #2a2a2a; }
    .plrow { display: flex; gap: 6px; align-items: center; padding: 8px 14px; border-bottom: 1px solid #2a2a2a; }
    .plrow select { flex: 1 1 auto; min-width: 0; background: #242424; color: #eee; border: 1px solid #3a3a3a; border-radius: 5px; padding: 4px 6px; font-size: 12px; }
    .plrow select:disabled { opacity: .5; }
    a.btn { text-decoration: none; display: inline-flex; align-items: center; }
    .gb { padding: 0 14px 10px; font-size: 12px; color: #b3b3b3; line-height: 1.5; }
    .gb ol { margin: 6px 0 6px 18px; padding: 0; }
    .gb li { margin: 3px 0; }
    kbd { background: #2a2a2a; border: 1px solid #3a3a3a; border-radius: 3px; padding: 0 4px; font-size: 11px; color: #eee; }
    #liveBox { display: none; padding: 8px 14px; border-bottom: 1px solid #2a2a2a; }
    #liveBox.on { display: block; }
    .liveHead { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; color: #b3b3b3; margin-bottom: 4px; }
    #liveTitle { font-weight: 700; color: #e6e6e6; }
    .liveBar { height: 4px; background: #2a2a2a; border-radius: 2px; overflow: hidden; margin-bottom: 6px; }
    .liveFill { height: 100%; width: 0%; background: #1ed760; transition: width .18s linear; }
    #liveList { max-height: 118px; overflow-y: auto; font-size: 11px; line-height: 1.5; }
    .liveRow { display: flex; align-items: center; gap: 6px; padding: 1px 0; animation: liveIn .22s ease-out; }
    .liveRow .lb { flex: 0 0 auto; font-size: 9px; padding: 1px 4px; border-radius: 3px; background: #2a2a2a; color: #b3b3b3; }
    .liveRow .ln { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #e6e6e6; }
    .liveRow .lc { flex: 0 0 auto; color: #8a8a8a; }
    @keyframes liveIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: none; } }
    .tools { display: flex; gap: 6px; padding: 8px 14px; border-bottom: 1px solid #2a2a2a; }
    .tools input[type="search"] { flex: 1 1 50%; min-width: 0; background: #242424; color: #eee; border: 1px solid #3a3a3a; border-radius: 5px; padding: 5px 8px; font-size: 12px; }
    .tools select { flex: 1 1 50%; min-width: 0; background: #242424; color: #eee; border: 1px solid #3a3a3a; border-radius: 5px; padding: 4px 4px; font-size: 12px; }
    .tools select:disabled { opacity: .5; }
    input:focus, select:focus { outline: 1px solid #1ed760; }
    .list { overflow-y: auto; max-height: 30vh; padding: 4px 0; scrollbar-width: thin; scrollbar-color: #3a3a3a transparent; }
    .row { display: flex; align-items: center; gap: 8px; padding: 5px 14px; border-left: 3px solid transparent; }
    .row.unassigned { border-left-color: #f0a500; background: rgba(240,165,0,.06); }
    .aname { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .acount { flex: 0 0 auto; color: #8a8a8a; font-size: 11px; }
    .row select { flex: 0 0 150px; background: #242424; color: #eee; border: 1px solid #3a3a3a; border-radius: 5px; padding: 3px 4px; font-size: 12px; }
    details { border-top: 1px solid #2a2a2a; padding: 8px 14px; }
    summary { cursor: pointer; color: #b3b3b3; font-size: 12px; }
    .brow { display: flex; align-items: center; gap: 6px; margin-top: 8px; }
    .brow input { flex: 1 1 auto; min-width: 0; background: #242424; color: #eee; border: 1px solid #3a3a3a; border-radius: 5px; padding: 4px 7px; font-size: 12px; }
    .brow button { background: #242424; color: #ccc; border: 1px solid #3a3a3a; border-radius: 5px; width: 26px; height: 26px; cursor: pointer; font-size: 12px; line-height: 1; padding: 0; }
    .brow button:hover { background: #303030; color: #fff; }
    .brow button.bx:hover { border-color: #ff6b6b; color: #ff6b6b; }
    .badd { display: flex; gap: 6px; margin-top: 10px; }
    .badd input { flex: 1 1 auto; min-width: 0; background: #242424; color: #eee; border: 1px solid #3a3a3a; border-radius: 5px; padding: 5px 8px; font-size: 12px; }
    #prevBody { margin-top: 8px; max-height: 180px; overflow-y: auto; font-size: 11px; color: #b3b3b3; line-height: 1.5; }
    .bkt { color: #1ed760; font-weight: 700; margin-top: 6px; }
    .grp { color: #e6e6e6; margin-top: 3px; }
    .trk { padding-left: 12px; color: #9a9a9a; }
    .foot { border-top: 1px solid #2a2a2a; padding: 10px 14px 12px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    #status { flex: 1 1 100%; font-size: 12px; line-height: 1.4; color: #b3b3b3; min-height: 17px; word-break: break-word; }
    #status.ok { color: #1ed760; } #status.warn { color: #f0a500; } #status.err { color: #ff6b6b; }
    .auto { flex: 1 1 100%; display: flex; align-items: center; gap: 6px; font-size: 11px; color: #9a9a9a; cursor: pointer; }
    .auto input { accent-color: #1ed760; margin: 0; }
    button.btn { border: 1px solid #3a3a3a; background: #242424; color: #eee; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 600; cursor: pointer; }
    button.btn:hover:not(:disabled) { background: #2e2e2e; }
    button.btn:disabled { opacity: .45; cursor: default; }
    #apply { background: #1ed760; border-color: #1ed760; color: #000; flex: 1 1 auto; }
    #apply:hover:not(:disabled) { background: #3be477; }
    #apply:disabled { background: #1d5c36; border-color: #1d5c36; color: #9adfb5; opacity: 1; }
  </style>
  <button id="pill" title="Sort this playlist">Sort</button>
  <div id="panel" hidden>
    <div class="head">
      <div><div class="title">Playlist Vibe Sorter</div><div class="sub" id="pl"></div></div>
      <button id="close" aria-label="Close">×</button>
    </div>
    <div class="plrow">
      <select id="plPick" aria-label="Saved playlists"></select>
      <button class="btn" id="plOpen" title="Open the selected playlist on Spotify">Open</button>
    </div>
    <div class="meta" id="meta"></div>
    <div id="liveBox">
      <div class="liveHead"><span id="liveTitle">Live moves</span><span id="liveCount"></span></div>
      <div class="liveBar"><div class="liveFill" id="liveFill"></div></div>
      <div id="liveList"></div>
    </div>
    <div class="tools">
      <input id="q" type="search" placeholder="Filter artists…" aria-label="Filter artists">
      <select id="bulk" aria-label="Assign all unassigned"></select>
    </div>
    <details id="bktBox">
      <summary id="bktSum">Buckets &amp; order</summary>
      <div id="bktList"></div>
      <div class="badd">
        <input id="bktNew" maxlength="40" placeholder="New bucket name" aria-label="New bucket name">
        <button class="btn" id="bktAdd">Add</button>
      </div>
      <div class="badd">
        <button class="btn" id="expCfg">Export preset</button>
        <button class="btn" id="impCfg">Import preset</button>
        <input id="impFile" type="file" accept=".json,application/json" hidden>
      </div>
    </details>
    <details id="guide">
      <summary>Setup guide</summary>
      <div class="gb">
        <ol>
          <li>Open any playlist page on open.spotify.com. It is picked up automatically.</li>
          <li>In <b>Buckets &amp; order</b>, rename, reorder, add or remove buckets. They run top to bottom.</li>
          <li>Assign every artist in the list to a bucket. Unassigned artists are amber and block sorting.</li>
          <li>Press <b>Sort playlist</b> and watch <b>Live moves</b>. Keep <b>Refresh Spotify view when done</b> ticked to see the result immediately.</li>
          <li>Wrong order? <b>Undo</b> restores the last saved order (up to 3 per playlist).</li>
          <li>Share or back up your setup with <b>Export preset</b> / <b>Import preset</b>. Switch playlists in the dropdown; <b>Open</b> jumps to one on Spotify.</li>
        </ol>
        <div><kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> toggles this panel. <kbd>Esc</kbd> closes it. Drag the header to move it.</div>
      </div>
    </details>
    <div class="list" id="list"></div>
    <details id="prev"><summary id="prevSum">Preview order</summary><div id="prevBody"></div></details>
    <div class="foot">
      <div id="status"></div>
      <label class="auto"><input type="checkbox" id="autoReload"> Refresh Spotify view when done</label>
      <button class="btn" id="undo">Undo</button>
      <button class="btn" id="reload">Reload</button>
      <button class="btn" id="apply">Sort playlist</button>
    </div>
  </div>`;

  const $ = id => root.getElementById(id);
  const state = { playlist: null, loading: false, busy: false, busyKind: null, filter: '' };

  function setStatus(msg, kind) {
    const el = $('status');
    el.textContent = msg;
    el.className = kind || '';
  }
  function human(e) { return e && e.message ? e.message : String(e); }

  // ---- live movement panel -------------------------------------------------
  function liveShow(title, total) {
    $('liveBox').classList.add('on');
    $('liveTitle').textContent = title;
    $('liveCount').textContent = total ? '0/' + total : '';
    $('liveFill').style.width = '0%';
    $('liveList').textContent = '';
  }
  function liveHide() { $('liveBox').classList.remove('on'); }
  function liveProgress(moved, total) {
    if (!total) return;
    $('liveFill').style.width = Math.round(moved / total * 100) + '%';
    $('liveCount').textContent = moved + '/' + total;
  }
  function liveAdd(g, moved, total) {
    liveProgress(moved, total);
    const list = $('liveList');
    const row = document.createElement('div');
    row.className = 'liveRow';
    const tag = document.createElement('span');
    tag.className = 'lb'; tag.textContent = g.bucket;
    const name = document.createElement('span');
    name.className = 'ln'; name.textContent = g.artist;
    const cnt = document.createElement('span');
    cnt.className = 'lc'; cnt.textContent = String(g.count);
    row.append(tag, name, cnt);
    list.appendChild(row);
    list.scrollTop = list.scrollHeight;
  }
  function scheduleReload(id) {
    if (!$('autoReload').checked) return;
    if (!id || id !== pagePlaylistId()) return;
    setTimeout(() => location.reload(), 1800);
  }

  // ---- rendering -----------------------------------------------------------
  function renderHeader() {
    const p = state.playlist;
    $('pl').textContent = p
      ? (p.name + ' — ' + p.items.filter(x => x.isTrack).length + ' tracks')
      : 'No playlist loaded';
  }

  function renderMeta() {
    const p = state.playlist;
    if (!p) { $('meta').textContent = state.loading ? 'Loading…' : 'Open a playlist page first.'; return; }
    const byArtist = artistCounts(p);
    const missing = missingArtists(p).length;
    $('meta').textContent = byArtist.size + ' artists · ' + p.items.filter(x => x.isTrack).length + ' tracks · ' +
      (missing ? missing + ' unassigned' : 'all assigned') +
      ' · ' + (buckets.length ? buckets.join(' → ') : 'no buckets');
  }

  function renderBuckets() {
    $('bktSum').textContent = 'Buckets & order — ' + buckets.join(' → ');
    const list = $('bktList');
    list.textContent = '';
    buckets.forEach((name, i) => {
      const row = document.createElement('div');
      row.className = 'brow';

      const inp = document.createElement('input');
      inp.value = name;
      inp.maxLength = 40;
      inp.setAttribute('aria-label', 'Bucket name');
      inp.addEventListener('change', () => renameBucket(i, inp.value));

      const up = document.createElement('button');
      up.textContent = '↑'; up.title = 'Move up';
      up.disabled = i === 0 || state.busy;
      up.addEventListener('click', () => moveBucket(i, -1));

      const down = document.createElement('button');
      down.textContent = '↓'; down.title = 'Move down';
      down.disabled = i === buckets.length - 1 || state.busy;
      down.addEventListener('click', () => moveBucket(i, 1));

      const del = document.createElement('button');
      del.className = 'bx'; del.textContent = '×'; del.title = 'Remove bucket';
      del.disabled = state.busy;
      del.addEventListener('click', () => removeBucket(i));

      row.append(inp, up, down, del);
      list.appendChild(row);
    });
    $('bktAdd').disabled = state.busy || buckets.length >= MAX_BUCKETS;
    $('bktNew').disabled = state.busy || buckets.length >= MAX_BUCKETS;
  }

  function renderTools() {
    const p = state.playlist;
    const q = $('q');
    if (q.value !== state.filter) q.value = state.filter;
    const bulk = $('bulk');
    bulk.textContent = '';
    const missing = p ? missingArtists(p) : [];
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = missing.length
      ? 'Assign all unassigned (' + missing.length + ') →'
      : 'No unassigned artists';
    bulk.appendChild(ph);
    for (const b of buckets) {
      const o = document.createElement('option');
      o.value = b; o.textContent = 'All unassigned → ' + b;
      bulk.appendChild(o);
    }
    bulk.disabled = state.busy || !missing.length;
  }

  function renderList() {
    const list = $('list');
    list.textContent = '';
    const p = state.playlist;
    if (!p) {
      const d = document.createElement('div');
      d.className = 'row';
      d.textContent = state.loading ? 'Loading playlist…' : 'Nothing loaded.';
      list.appendChild(d);
      return;
    }
    const byArtist = artistCounts(p);
    if (!byArtist.size) {
      const d = document.createElement('div');
      d.className = 'row';
      d.textContent = 'No playable tracks in this playlist.';
      list.appendChild(d);
      return;
    }
    const needle = state.filter.trim().toLowerCase();
    const artists = [...byArtist.keys()]
      .filter(a => !needle || a.toLowerCase().includes(needle))
      .sort((a, b) => {
        const ua = isBucketName(map[a]) ? 1 : 0;
        const ub = isBucketName(map[b]) ? 1 : 0;
        if (ua !== ub) return ua - ub;
        return a.localeCompare(b, 'en', { sensitivity: 'base' });
      });
    if (!artists.length) {
      const d = document.createElement('div');
      d.className = 'row';
      d.textContent = 'No artists match "' + state.filter.trim() + '".';
      list.appendChild(d);
      return;
    }
    for (const artist of artists) {
      const assigned = isBucketName(map[artist]);
      const row = document.createElement('div');
      row.className = 'row' + (assigned ? '' : ' unassigned');
      row.dataset.artist = artist;

      const name = document.createElement('span');
      name.className = 'aname';
      name.textContent = artist;
      name.title = artist;

      const count = document.createElement('span');
      count.className = 'acount';
      count.textContent = String(byArtist.get(artist));

      const sel = document.createElement('select');
      sel.setAttribute('aria-label', 'Bucket for ' + artist);
      const emptyOpt = document.createElement('option');
      emptyOpt.value = ''; emptyOpt.textContent = '— choose bucket —';
      if (!assigned) emptyOpt.selected = true;
      sel.appendChild(emptyOpt);
      for (const b of buckets) {
        const o = document.createElement('option');
        o.value = b; o.textContent = b;
        if (assigned && map[artist] === b) o.selected = true;
        sel.appendChild(o);
      }
      sel.addEventListener('change', () => {
        map[artist] = sel.value; // empty string persists unassignment
        saveMap();
        row.classList.toggle('unassigned', !isBucketName(sel.value));
        renderMeta();
        renderTools();
        renderControls();
        renderPreview(false);
      });

      row.append(name, count, sel);
      list.appendChild(row);
    }
  }

  function renderPreview(forceBody) {
    const p = state.playlist;
    const det = $('prev');
    if (!p) { $('prevSum').textContent = 'Preview order'; return; }
    const { missing, groups } = buildPlan(p);
    if (missing.length) {
      $('prevSum').textContent = 'Preview — ' + missing.length + ' artist' + (missing.length === 1 ? '' : 's') + ' unassigned';
      $('prevBody').textContent = '';
      return;
    }
    const tracks = groups.reduce((n, g) => n + g.count, 0);
    $('prevSum').textContent = 'Preview — ' + groups.length + ' groups, ' + tracks + ' tracks';
    if (!det.open && !forceBody) return;
    const body = $('prevBody');
    body.textContent = '';
    let cur = null;
    for (const g of groups) {
      if (g.bucket !== cur) {
        cur = g.bucket;
        const b = document.createElement('div');
        b.className = 'bkt';
        b.textContent = g.bucket;
        body.appendChild(b);
      }
      const head = document.createElement('div');
      head.className = 'grp';
      head.textContent = g.artist + ' (' + g.count + ')';
      body.appendChild(head);
      for (const t of g.titles) {
        const line = document.createElement('div');
        line.className = 'trk';
        line.textContent = '• ' + (t || '(untitled)');
        body.appendChild(line);
      }
    }
  }

  function pagePlaylistId() {
    const m = location.pathname.match(/\/playlist\/([A-Za-z0-9]{22})/);
    return m ? m[1] : null;
  }
  function renderPlaylists() {
    const sel = $('plPick');
    const openBtn = $('plOpen');
    sel.textContent = '';
    const cur = state.playlist ? state.playlist.id : null;
    const list = [...savedPlaylists].reverse();
    if (cur && !list.some(x => x.id === cur)) {
      list.unshift({ id: cur, name: state.playlist.name || cur });
    }
    if (!list.length) {
      const o = document.createElement('option');
      o.value = ''; o.textContent = 'No playlists loaded yet';
      sel.appendChild(o);
      sel.disabled = true; openBtn.disabled = true;
      return;
    }
    for (const x of list) {
      const o = document.createElement('option');
      o.value = x.id;
      o.textContent = x.name + (x.id === cur ? '  (loaded)' : '');
      if (x.id === cur) o.selected = true;
      sel.appendChild(o);
    }
    sel.disabled = state.busy || state.loading;
    openBtn.disabled = !cur;
  }

  function renderControls() {
    const p = state.playlist;
    const applyBtn = $('apply');
    const reloadBtn = $('reload');
    const undoBtn = $('undo');
    const openBtn = $('plOpen');
    if (state.busy) {
      applyBtn.disabled = true; reloadBtn.disabled = true; undoBtn.disabled = true;
      openBtn.disabled = true; $('plPick').disabled = true;
      applyBtn.textContent = state.busyKind === 'sort' ? 'Sorting…' : 'Sort playlist';
      undoBtn.textContent = state.busyKind === 'undo' ? 'Restoring…' : 'Undo';
      return;
    }
    const backups = p ? getBackups(p.id) : [];
    const b = backups.length ? backups[backups.length - 1] : null;
    undoBtn.textContent = b ? 'Undo (' + backups.length + ')' : 'Undo';
    undoBtn.disabled = !b || state.loading;
    undoBtn.title = b
      ? 'Restore order from before the last sort (' + (b.at || 'saved') + '); ' +
        backups.length + ' backup' + (backups.length === 1 ? '' : 's') + ' saved'
      : 'No pre-sort backup yet';
    reloadBtn.disabled = state.loading || state.busy;
    openBtn.disabled = !p || state.busy || state.loading;
    $('plPick').disabled = state.busy || state.loading;
    applyBtn.textContent = 'Sort playlist';
    if (!p) { applyBtn.disabled = true; return; }
    const missing = missingArtists(p);
    applyBtn.disabled = state.loading || missing.length > 0 || !buckets.length || !p.items.some(x => x.isTrack);
    applyBtn.title = missing.length ? 'Assign every artist to a bucket first' : '';
  }

  function renderAll() {
    renderHeader(); renderPlaylists(); renderMeta(); renderTools(); renderBuckets(); renderList();
    renderPreview(false); renderControls();
  }

  // ---- bucket editing ------------------------------------------------------
  function renameBucket(i, raw) {
    const name = raw.trim();
    const old = buckets[i];
    if (name === old) return;
    if (!name) { setStatus('Bucket name cannot be empty.', 'warn'); renderBuckets(); return; }
    if (buckets.includes(name)) { setStatus('A bucket named "' + name + '" already exists.', 'warn'); renderBuckets(); return; }
    buckets[i] = name;
    for (const a of Object.keys(map)) if (map[a] === old) map[a] = name;
    saveBuckets(); saveMap();
    renderAll();
    setStatus('Renamed "' + old + '" to "' + name + '".', 'ok');
  }

  function moveBucket(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= buckets.length) return;
    [buckets[i], buckets[j]] = [buckets[j], buckets[i]];
    saveBuckets(); renderAll();
  }

  function removeBucket(i) {
    if (buckets.length <= 1) { setStatus('Keep at least one bucket.', 'warn'); return; }
    const name = buckets[i];
    const assigned = [...new Set(Object.keys(map).filter(a => map[a] === name))].length;
    if (assigned && !window.confirm('Remove bucket "' + name + '"? ' + assigned + ' artist' +
      (assigned === 1 ? '' : 's') + ' in it become unassigned.')) return;
    buckets.splice(i, 1);
    for (const a of Object.keys(map)) if (map[a] === name) map[a] = '';
    saveBuckets(); saveMap(); renderAll();
    setStatus('Removed bucket "' + name + '".', 'ok');
  }

  function addBucket(raw) {
    const name = raw.trim();
    if (!name) return;
    if (buckets.length >= MAX_BUCKETS) { setStatus('Bucket limit is ' + MAX_BUCKETS + '.', 'warn'); return; }
    if (buckets.includes(name)) { setStatus('A bucket named "' + name + '" already exists.', 'warn'); return; }
    buckets.push(name);
    saveBuckets(); renderAll();
    $('bktNew').value = '';
    setStatus('Added bucket "' + name + '".', 'ok');
  }

  // ---- load / sort / undo --------------------------------------------------
  async function loadPlaylist(idOverride) {
    if (state.busy) return;
    if (state.loading) return;
    const id = (typeof idOverride === 'string' && PL_ID_RE.test(idOverride))
      ? idOverride
      : pagePlaylistId();
    if (!id) {
      state.playlist = null; renderAll();
      setStatus(savedPlaylists.length
        ? 'Pick a saved playlist above, or open a playlist page on open.spotify.com.'
        : 'Open a playlist page on open.spotify.com (…/playlist/…) first.', 'warn');
      return;
    }
    liveHide();
    state.loading = true; state.playlist = null; renderAll();
    setStatus('Loading playlist…', 'busy');
    try {
      const p = await fetchPlaylist(id);
      autoAssignKnown(p);
      rememberPlaylist(p);
      state.loading = false;
      state.playlist = p;
      renderAll();
      const tracks = p.items.filter(x => x.isTrack).length;
      if (!tracks) setStatus('No playable tracks found in this playlist.', 'warn');
      else setStatus('Loaded ' + tracks + ' tracks. Assign any missing artists, then Sort.', 'ok');
    } catch (e) {
      state.loading = false; state.playlist = null;
      renderAll();
      setStatus('Could not load playlist: ' + human(e), 'err');
    }
  }

  // ---- preset export / import ----------------------------------------------
  function exportPreset() {
    const plain = {};
    for (const k of Object.keys(map)) if (typeof map[k] === 'string' && map[k]) plain[k] = map[k];
    const payload = {
      app: 'playlist-vibe-sorter', version: 1,
      exportedAt: new Date().toISOString(),
      buckets: [...buckets], map: plain,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'playlist-vibe-sorter-preset.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setStatus('Exported preset — ' + Object.keys(plain).length + ' artist mappings, ' + buckets.length + ' buckets.', 'ok');
  }

  async function importPresetFile(file) {
    if (!file) return;
    if (file.size > 256 * 1024) { setStatus('Preset file is too large (256 KB cap).', 'err'); return; }
    let obj = null;
    try { obj = JSON.parse(await file.text()); }
    catch { setStatus('Preset file is not valid JSON.', 'err'); return; }
    const rawB = obj && Array.isArray(obj.buckets) ? obj.buckets : null;
    const rawM = obj && obj.map && typeof obj.map === 'object' && !Array.isArray(obj.map) ? obj.map : null;
    const okB = rawB && rawB.length && rawB.length <= MAX_BUCKETS &&
      rawB.every(x => typeof x === 'string' && x.trim() && x.trim().length <= 40) &&
      new Set(rawB.map(x => x.trim())).size === rawB.length;
    if (!okB || !rawM) { setStatus('Not a valid preset file — it needs "buckets" and "map".', 'err'); return; }
    const entries = Object.entries(rawM).filter(([k, v]) =>
      k && k.length <= 200 && !['__proto__', 'constructor', 'prototype'].includes(k) &&
      typeof v === 'string' && v.length <= 40);
    if (!entries.length) { setStatus('Preset has no artist mappings.', 'err'); return; }
    const cleaned = rawB.map(x => x.trim());
    if (!window.confirm('Replace buckets and artist mappings with this preset?\n\n' +
      cleaned.length + ' buckets: ' + cleaned.join(' → ') + '\n' + entries.length + ' artist mappings')) return;
    buckets = cleaned;
    for (const k of Object.keys(map)) delete map[k];
    Object.assign(map, PRESET);
    for (const [k, v] of entries) map[k] = v;
    saveBuckets(); saveMap(); renderAll();
    setStatus('Imported preset — ' + buckets.length + ' buckets, ' + entries.length + ' mappings.', 'ok');
  }

  function movePayload(uids, anchor) {
    return anchor === null
      ? { moveType: 'TOP_OF_PLAYLIST', fromUid: null }
      : { moveType: 'AFTER_UID', fromUid: anchor };
  }

  // moveItemsInPlaylist keeps the items' existing relative order, not the order
  // of the uids array. Split expected order into runs that are already in
  // relative order in the live playlist, then move each run behind the previous.
  async function applyExpectedOrder(id, expected, onProgress) {
    const live = await fetchPlaylist(id);
    const pos = new Map(live.items.map((x, i) => [x.uid, i]));
    const missing = expected.filter(u => !pos.has(u));
    if (missing.length) {
      throw new Error('Playlist changed since the backup: ' + missing.length + ' item(s) missing.');
    }
    const runs = [];
    let i = 0;
    while (i < expected.length) {
      let j = i + 1;
      let last = pos.get(expected[i]);
      while (j < expected.length && pos.get(expected[j]) > last) {
        last = pos.get(expected[j]);
        j++;
      }
      runs.push(expected.slice(i, j));
      i = j;
    }
    let anchor = null;
    let moved = 0;
    for (const run of runs) {
      await pf('moveItemsInPlaylist', HASH_MOVE, {
        playlistUri: 'spotify:playlist:' + id,
        uids: run,
        newPosition: movePayload(run, anchor),
      });
      anchor = run[run.length - 1];
      moved += run.length;
      if (onProgress) onProgress(moved, expected.length);
      await sleep(70);
    }
  }

  function firstDiffUid(liveUids, expected) {
    for (let i = 0; i < Math.max(liveUids.length, expected.length); i++) {
      if (liveUids[i] !== expected[i]) return { i, expectedUid: expected[i] || null };
    }
    return null;
  }

  function describeDiff(live, expected, diff) {
    const expTitle = diff.expectedUid
      ? ((live.items.find(x => x.uid === diff.expectedUid) || {}).title || 'non-track item')
      : 'end of playlist';
    const gotTitle = live.items[diff.i]
      ? (live.items[diff.i].title || 'non-track item')
      : 'end of playlist';
    return 'position ' + (diff.i + 1) + ' (expected "' + expTitle + '", found "' + gotTitle + '")';
  }

  async function runSort() {
    if (state.busy || !state.playlist) return;
    const p = state.playlist;
    const { missing, groups } = buildPlan(p);
    if (missing.length) {
      setStatus(missing.length + ' artist' + (missing.length === 1 ? '' : 's') + ' still need a bucket.', 'warn');
      return;
    }
    const tracks = groups.reduce((n, g) => n + g.count, 0);
    const ok = window.confirm(
      'Sort "' + p.name + '"?\n\n' +
      groups.length + ' artist groups, ' + tracks + ' tracks\n' +
      'Bucket order: ' + buckets.join(' → ') + '\n' +
      'Each artist stays grouped; artists are alphabetical inside a bucket.'
    );
    if (!ok) return;

    try {
      pushBackup(p.id, {
        name: p.name, at: new Date().toISOString(),
        items: p.items.map(x => ({ uid: x.uid, title: x.title, artist: x.artist, isTrack: x.isTrack })),
      });
    } catch {
      setStatus('Sort cancelled: could not save the undo backup (browser storage full?).', 'err');
      return;
    }

    const expected = groups.flatMap(g => g.uids)
      .concat(p.items.filter(x => !x.isTrack).map(x => x.uid));

    state.busy = true; state.busyKind = 'sort'; renderControls(); renderBuckets();
    liveShow('Live order — placed groups', groups.length);
    try {
      let anchor = null;
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        await pf('moveItemsInPlaylist', HASH_MOVE, {
          playlistUri: 'spotify:playlist:' + p.id,
          uids: g.uids,
          newPosition: movePayload(g.uids, anchor),
        });
        anchor = g.uids[g.uids.length - 1];
        liveAdd(g, i + 1, groups.length);
        setStatus('Moving group ' + (i + 1) + '/' + groups.length + ' — ' + g.artist + ' (' + g.count + ')', 'busy');
        await sleep(60);
      }
      setStatus('Verifying…', 'busy');
      const live = await fetchPlaylist(p.id);
      const diff = firstDiffUid(live.items.map(x => x.uid), expected);
      if (!diff) {
        state.playlist = live;
        rememberPlaylist(live);
        const auto = $('autoReload').checked && pagePlaylistId() === p.id;
        setStatus('Verified — ' + live.items.length + '/' + expected.length + ' items in the new order.' +
          (auto ? ' Refreshing view…' : (pagePlaylistId() === p.id
            ? ' Refresh the page to see it on Spotify.'
            : ' Open the playlist to see it on Spotify.')), 'ok');
        scheduleReload(p.id);
      } else {
        setStatus('Moves sent, but verification differs at ' + describeDiff(live, expected, diff) + '.', 'err');
      }
    } catch (e) {
      setStatus('Stopped: ' + human(e), 'err');
    } finally {
      state.busy = false; state.busyKind = null;
      renderAll();
    }
  }

  async function runUndo() {
    if (state.busy || !state.playlist) return;
    const p = state.playlist;
    const b = getBackup(p.id);
    if (!b) { setStatus('No pre-sort backup for this playlist yet.', 'warn'); return; }
    const ok = window.confirm(
      'Restore "' + p.name + '" to the most recent saved order?\n\n' +
      b.items.length + ' items · saved ' + (b.at || 'unknown time') + '\n' +
      'This rewrites the playlist order. ' + getBackups(p.id).length + ' backup(s) are stored; ' +
      'each Undo uses the newest and leaves the older ones for the next press.'
    );
    if (!ok) return;
    const expected = b.items.map(x => x.uid);
    state.busy = true; state.busyKind = 'undo'; renderControls(); renderBuckets();
    liveShow('Restoring order', expected.length);
    try {
      await applyExpectedOrder(p.id, expected, (moved, total) => {
        liveProgress(moved, total);
        setStatus('Restoring ' + moved + '/' + total + ' items…', 'busy');
      });
      setStatus('Verifying…', 'busy');
      const live = await fetchPlaylist(p.id);
      const diff = firstDiffUid(live.items.map(x => x.uid), expected);
      if (!diff) {
        state.playlist = live;
        rememberPlaylist(live);
        popBackup(p.id);
        const auto = $('autoReload').checked && pagePlaylistId() === p.id;
        setStatus('Restored — ' + live.items.length + '/' + expected.length + ' items back in the saved order.' +
          (auto ? ' Refreshing view…' : (pagePlaylistId() === p.id
            ? ' Refresh the page to see it on Spotify.'
            : ' Open the playlist to see it on Spotify.')), 'ok');
        scheduleReload(p.id);
      } else {
        setStatus('Moves sent, but verification differs at ' + describeDiff(live, expected, diff) + '.', 'err');
      }
    } catch (e) {
      setStatus('Restore stopped: ' + human(e), 'err');
    } finally {
      state.busy = false; state.busyKind = null; renderAll();
    }
  }

  function show() { $('panel').hidden = false; }
  function hide() { $('panel').hidden = true; }
  function toggle() { if ($('panel').hidden) open(); else hide(); }

  function open() {
    show();
    if (!state.playlist && !state.loading) {
      const curId = pagePlaylistId();
      if (curId) loadPlaylist(curId);
      else {
        renderAll();
        setStatus(savedPlaylists.length
          ? 'Pick a saved playlist above, or open a playlist page on open.spotify.com.'
          : 'Open a playlist page on open.spotify.com/playlist/… first.', 'warn');
      }
    }
  }

  // ---- panel position (drag header, persisted) -----------------------------
  const panelEl = $('panel');
  function loadPos() {
    try {
      const p = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
      if (p && Number.isFinite(p.left) && Number.isFinite(p.top)) return { left: p.left, top: p.top };
    } catch {}
    return null;
  }
  function clampPos(left, top) {
    const w = panelEl.offsetWidth || 370;
    const h = panelEl.offsetHeight || 300;
    const maxL = Math.max(0, window.innerWidth - w);
    const maxT = Math.max(0, window.innerHeight - 48);
    return {
      left: Math.min(Math.max(0, left), maxL),
      top: Math.min(Math.max(0, top), maxT),
    };
  }
  let panelPos = loadPos();
  function applyPos(p) {
    if (!p) { panelEl.style.left = ''; panelEl.style.top = ''; panelEl.style.right = ''; panelEl.style.bottom = ''; return; }
    const c = clampPos(p.left, p.top);
    panelEl.style.left = c.left + 'px'; panelEl.style.top = c.top + 'px';
    panelEl.style.right = 'auto'; panelEl.style.bottom = 'auto';
  }
  if (panelPos) applyPos(panelPos);
  window.addEventListener('resize', () => { if (panelPos) applyPos(panelPos); });
  const headEl = root.querySelector('.head');
  let drag = null;
  headEl.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('button')) return;
    const r = panelEl.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    try { headEl.setPointerCapture(e.pointerId); } catch {}
    e.preventDefault();
  });
  headEl.addEventListener('pointermove', e => {
    if (!drag) return;
    panelPos = clampPos(e.clientX - drag.dx, e.clientY - drag.dy);
    applyPos(panelPos);
  });
  function endDrag() {
    if (!drag) return;
    drag = null;
    if (panelPos) { try { localStorage.setItem(POS_KEY, JSON.stringify(panelPos)); } catch {} }
  }
  headEl.addEventListener('pointerup', endDrag);
  headEl.addEventListener('pointercancel', endDrag);

  // ---- events --------------------------------------------------------------
  $('pill').addEventListener('click', toggle);
  $('close').addEventListener('click', hide);
  $('reload').addEventListener('click', () => loadPlaylist(state.playlist ? state.playlist.id : undefined));
  $('apply').addEventListener('click', runSort);
  $('undo').addEventListener('click', runUndo);
  $('plPick').addEventListener('change', () => {
    const v = $('plPick').value;
    if (v && (!state.playlist || state.playlist.id !== v)) loadPlaylist(v);
  });
  $('plOpen').addEventListener('click', () => {
    if (state.playlist && PL_ID_RE.test(state.playlist.id)) {
      window.open('https://open.spotify.com/playlist/' + encodeURIComponent(state.playlist.id), '_blank', 'noopener');
    }
  });
  $('expCfg').addEventListener('click', exportPreset);
  $('impCfg').addEventListener('click', () => $('impFile').click());
  $('impFile').addEventListener('change', async () => {
    const f = $('impFile').files && $('impFile').files[0];
    $('impFile').value = '';
    await importPresetFile(f);
  });
  window.addEventListener('keydown', e => {
    if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyS') {
      e.preventDefault(); e.stopPropagation(); toggle();
    } else if (e.key === 'Escape' && !$('panel').hidden) {
      hide();
    }
  }, true);
  $('q').addEventListener('input', () => { state.filter = $('q').value; renderList(); });
  $('bulk').addEventListener('change', () => {
    const bucket = $('bulk').value;
    $('bulk').value = '';
    if (!bucket || !state.playlist) return;
    const missing = missingArtists(state.playlist);
    if (!missing.length) return;
    for (const a of missing) map[a] = bucket;
    saveMap();
    renderAll();
    setStatus('Assigned ' + missing.length + ' artist' + (missing.length === 1 ? '' : 's') + ' to ' + bucket + '.', 'ok');
  });
  $('bktAdd').addEventListener('click', () => addBucket($('bktNew').value));
  $('bktNew').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); addBucket($('bktNew').value); }
  });
  $('prev').addEventListener('toggle', () => renderPreview(true));
  try { $('autoReload').checked = localStorage.getItem(AUTORELOAD_KEY) !== '0'; }
  catch { $('autoReload').checked = true; }
  $('autoReload').addEventListener('change', () => {
    try { localStorage.setItem(AUTORELOAD_KEY, $('autoReload').checked ? '1' : '0'); } catch {}
  });

  renderAll();
  if (!state.playlist) {
    setStatus(savedPlaylists.length
      ? 'Pick a saved playlist above, or open a playlist page on open.spotify.com.'
      : 'Open a playlist page on open.spotify.com/playlist/… first.', 'warn');
  }

  window.__spotifySorter = Object.freeze({
    open, toggle, close: hide,
    reload: loadPlaylist,
  });
})();
