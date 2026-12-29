// Online zu zweit (oder mehr): Ein Gerät ist Gastgeber und bekommt einen kurzen Raumcode, die anderen treten mit dem Code oder einem Link bei.
// Es gibt zwei Wege: direkt von Gerät zu Gerät (WebRTC, PeerJS hilft beim Finden) und über einen Vermittler (WebSocket).
// Klappt der direkte Weg nicht, zum Beispiel im selben WLAN oder im Mobilfunk, läuft das Spiel über den Vermittler.
// Bricht ein Weg weg, geht es auf dem anderen weiter. Wichtige Nachrichten sind nummeriert und werden bei Bedarf wiederholt.
var Net = (function () {
  'use strict';
  var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', VERS = 2, API = 'https://igecofpxbnskbpwpmuxd.supabase.co/functions/v1/game-access';
  var LIVE = { z: 1, zz: 1, uhr: 1 };   // Lage der Autos und Uhrzeit. Hier zählt nur das Neueste, nichts wird wiederholt.
  var handlers = { msg: [], join: [], leave: [], status: [], lost: [], back: [] };
  var sess = 0, role = '', code = '', game = 'spiel', max = 1, me = '', links = [], peer = null, rl = null, relayKey = null, lock = null;
  function now() { return performance.now(); }
  function fire(k, a, b) { handlers[k].slice().forEach(function (f) { try { f(a, b); } catch (e) { console.error(e); } }); }
  function status(s, info) { fire('status', s, info); }
  function rnd(n) { var s = ''; for (var i = 0; i < n; i++) s += ABC[Math.floor(Math.random() * ABC.length)]; return s; }
  function clean(c) { return String(c || '').replace(/[^a-z0-9]/gi, '').toUpperCase(); }
  function pid(c) { return 'inspiroware-' + game + '-' + c; }
  function cfg() {
    var c = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] } };
    try { var q = new URLSearchParams(location.search).get('peer'); if (q) { var p = q.split(':'); c.host = p[0]; c.port = +(p[1] || 9000); c.path = '/'; c.secure = false; } } catch (e) { }
    if (window.NET_CFG) for (var k in window.NET_CFG) if (k !== 'relay') c[k] = window.NET_CFG[k];
    return c;
  }

  // Neue Browser fragen vor Verbindungen im eigenen WLAN erst um Erlaubnis. Damit kein Fenster aufgeht, lassen wir diese Adressen dann weg.
  var lan = '';
  try {
    navigator.permissions.query({ name: 'local-network' }).catch(function () { return navigator.permissions.query({ name: 'local-network-access' }); })
      .then(function (p) { lan = p.state; p.onchange = function () { lan = p.state; }; }).catch(function () { });
    var PC = window.RTCPeerConnection, add = PC && PC.prototype.addIceCandidate;
    if (add) PC.prototype.addIceCandidate = function (c) { return (lan === 'prompt' || lan === 'denied') && isLan(c && c.candidate) ? Promise.resolve() : add.apply(this, arguments); };
  } catch (e) { }
  function isLan(s) { var a = String(s || '').split(' ')[4] || ''; return /\.local$|^10\.|^127\.|^192\.168\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\.|^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|^f[cd]|^fe80|^::1$/i.test(a); }

  // ---------- Vermittler: ein Kanal pro Raum, verbindet sich von selbst neu ----------
  function relayCfg() {
    if (window.NET_CFG && window.NET_CFG.relay) return Promise.resolve(window.NET_CFG.relay);
    if (relayKey) return Promise.resolve(relayKey);
    return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"action":"relay"}' }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error('relay'); relayKey = { url: j.url, key: j.key }; return relayKey; });
  }
  function relay(topic, onMsg, onUp) {
    var ws = null, up = false, dead = false, busy = false, tries = 0, n = 1, jr = '', heard = true, to = 0, last = 0;
    function raw(t, ev, pl, ref) { ws.send(JSON.stringify({ topic: t, event: ev, payload: pl, ref: ref, join_ref: jr })); }
    function open() {
      if (dead || busy || ws) return; busy = true; clearTimeout(to);
      relayCfg().then(function (c) {
        busy = false; if (dead) return;
        var w = ws = new WebSocket(c.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.key) + '&vsn=1.0.0');
        setTimeout(function () { if (w === ws && !up) { relayKey = null; drop(w); } }, 8000);
        w.onopen = function () { if (w !== ws) return; jr = String(++n); raw(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, postgres_changes: [] } }, jr); };
        w.onmessage = function (e) {
          if (w !== ws) return; heard = true; last = now(); var m; try { m = JSON.parse(e.data); } catch (x) { return; }
          if (m.event === 'broadcast') { if (m.topic === topic && m.payload) onMsg(m.payload.payload); }
          else if (m.event === 'phx_reply' && m.ref === jr) { if (m.payload && m.payload.status === 'ok') { up = true; tries = 0; onUp(); } else { relayKey = null; drop(w); } }
          else if ((m.event === 'phx_error' || m.event === 'phx_close') && m.topic === topic) drop(w);
        };
        w.onclose = w.onerror = function () { drop(w); };
      }).catch(function () { busy = false; retry(); });
    }
    function drop(w) { if (w !== ws) return; ws = null; up = false; if (w) { w.onopen = w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch (e) { } } retry(); }
    function retry() { if (dead) return; clearTimeout(to); to = setTimeout(open, Math.min(6000, 300 * Math.pow(2, tries++))); }
    function beat() { if (up) try { raw('phoenix', 'heartbeat', {}, String(++n)); } catch (e) { drop(ws); } }
    var hb = setInterval(function () { if (!up) return; if (!heard) { drop(ws); return; } heard = false; beat(); }, 20000);
    open();
    return {
      up: function () { return up; },
      send: function (p) { if (!up) return false; try { raw(topic, 'broadcast', { type: 'broadcast', event: 'm', payload: p }, null); return true; } catch (e) { drop(ws); return false; } },
      // Nach einer Pause (App gewechselt, Bildschirm aus): prüfen, ob die Leitung noch lebt, sonst sofort neu verbinden
      kick: function () { tries = 0; if (!ws) { open(); return; } if (!up) return; var w = ws, t = now(); beat(); setTimeout(function () { if (w === ws && last < t) { tries = 0; drop(w); } }, 2500); },
      close: function () { dead = true; clearInterval(hb); clearTimeout(to); var w = ws; ws = null; up = false; if (w) { w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch (e) { } } }
    };
  }

  // ---------- Verbindung zu einem Mitspieler, egal auf welchem Weg ----------
  function mk(id, v2) { return { id: id, v2: !!v2, dc: null, dcBad: false, dcSeen: 0, open: true, seen: now(), rtt: 0, lost: false, nOut: 0, out: [], outT: 0, nIn: 0, hold: {}, ackT: 0, pingT: 0 }; }
  function find(id) { return links.filter(function (L) { return L.id === id; })[0] || null; }
  function direct(L) { return !!(L.dc && L.dc.open && !L.dcBad); }
  function tx(L, m) {
    if (direct(L)) try { L.dc.send(m); return true; } catch (e) { }
    if (L.v2 && rl && rl.up()) return rl.send({ to: L.id, from: me, d: m });
    if (L.dc && L.dc.open) try { L.dc.send(m); return true; } catch (e) { }
    return false;
  }
  function post(L, d) {
    if (LIVE[d.t]) { tx(L, d); return; }
    var m = Object.assign({}, d, { __n: ++L.nOut }); L.out.push(m); if (!L.v2 && L.out.length > 300) L.out.shift(); L.outT = now(); tx(L, m);
  }
  function flush(L) { L.outT = now(); L.out.slice(0, 40).forEach(function (m) { tx(L, m); }); }
  function attach(L, c) {
    L.dc = c; L.dcBad = false; L.dcSeen = L.seen = now();
    c.on('data', function (d) { if (L.open) recv(L, d, true); });
    c.on('close', function () { if (L.dc !== c || !L.open) return; L.dc = null; if (L.v2 && rl) { ping(L); flush(L); } else drop(L); });
    c.on('error', function () { });
    c.send({ __v: VERS }); if (L.out.length) flush(L);
  }
  function ping(L) { L.pingT = now(); tx(L, { __ping: 1, t: now() }); }
  function recv(L, m, viaDirect) {
    if (!m) return; var t = now(); L.seen = t;
    if (viaDirect) { L.dcSeen = t; L.dcBad = false; } else if (L.dc && t - L.dcSeen > 3000) L.dcBad = true;
    if (L.lost) { L.lost = false; fire('back', L); flush(L); }
    if (m.__v) { L.v2 = true; return; }
    if (m.__ping) { if (m.t) tx(L, { __pong: m.t }); return; }
    if (m.__pong) { L.rtt = t - m.__pong; return; }
    if (m.__bye) { drop(L); return; }
    if (m.__ack !== undefined) { L.v2 = true; L.out = L.out.filter(function (x) { return x.__n > m.__ack; }); return; }
    if (!m.__n) { fire('msg', m, L); return; }
    L.v2 = true;
    if (m.__n > L.nIn) L.hold[m.__n] = m;
    if (!L.ackT) L.ackT = setTimeout(function () { L.ackT = 0; if (L.open) tx(L, { __ack: L.nIn }); }, 200);
    while (L.open && L.hold[L.nIn + 1]) { var x = L.hold[++L.nIn]; delete L.hold[L.nIn]; delete x.__n; fire('msg', x, L); }
  }
  function drop(L) { if (!L.open) return; L.open = false; var i = links.indexOf(L); if (i >= 0) links.splice(i, 1); clearTimeout(L.ackT); if (L.dc) try { L.dc.close(); } catch (e) { } fire('leave', L); }

  // Einmal pro Sekunde: Lebenszeichen, Wiederholungen, Wechsel des Weges
  var lastTick = now();
  setInterval(function () {
    var t = now(), gap = t - lastTick; lastTick = t; if (!role) return;
    if (gap > 4000) { links.forEach(function (L) { L.seen += gap; L.dcSeen += gap; }); wake(); }   // das Gerät hat geschlafen
    links.slice().forEach(function (L) {
      if (direct(L) && L.v2 && rl && rl.up() && t - L.dcSeen > 4500) { L.dcBad = true; ping(L); flush(L); }
      if (t - L.pingT > (direct(L) || game === 'ligasol' ? 1900 : 2900)) ping(L);
      if (L.v2 && L.out.length && t - L.outT > 1500) flush(L);
      if (!L.lost && t - L.seen > (game === 'ligasol' ? 4000 : 8000)) { L.lost = true; fire('lost', L); }
      if (!L.peer && t - L.seen > (game === 'ligasol' ? 30000 : 90000)) { bye(L); drop(L); }
    });
  }, 1000);
  function wake() {
    if (!role) return; if (rl) rl.kick(); if (role === 'host' && peer && peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch (e) { }
    links.forEach(ping); keepOn();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  window.addEventListener('online', wake); window.addEventListener('pageshow', function (e) { if (e.persisted) wake(); });
  window.addEventListener('pagehide', function () { links.forEach(bye); });
  function bye(L) { if (L.dc && L.dc.open) try { L.dc.send({ __bye: 1 }); } catch (e) { } if (L.v2 && rl) rl.send({ to: L.id, from: me, d: { __bye: 1 } }); }
  // Bildschirm anlassen, solange man wartet oder spielt
  function keepOn() { try { if (role && !lock && !document.hidden && navigator.wakeLock) { lock = 1; navigator.wakeLock.request('screen').then(function (l) { if (!role) { l.release(); lock = null; return; } lock = l; l.addEventListener('release', function () { if (lock === l) lock = null; }); }, function () { lock = null; }); } } catch (e) { lock = null; } }

  // ---------- Gastgeber: Raum anlegen. cb(code), sobald der Raum erreichbar ist, fail() wenn gar nichts geht ----------
  function host(g, cb, mx, fail, fixed) {   // fixed: einen früheren Raumcode wieder öffnen (Liga fortsetzen)
    leave(); game = g; role = 'host'; me = 'h'; max = mx || 1; code = clean(fixed) || rnd(5); var s = sess, told = false; status('connecting'); keepOn();
    function ready() { if (told || s !== sess) return; told = true; status('waiting', code); if (cb) cb(code); }
    function enter(id, v2) {   // neuer Mitspieler oder ein bekannter auf einem zweiten Weg
      var L = find(id); if (L) return L; if (links.length >= max) return null;
      L = mk(id, v2); links.push(L); return L;
    }
    rl = relay('realtime:iw-' + g + '-' + code, function (m) {
      if (s !== sess || !m || m.to !== 'h' || !m.from) return;
      if (m.k === 'join') { var had = find(m.from), L = enter(m.from, true); rl.send({ to: m.from, from: 'h', k: L ? 'ok' : 'full' }); if (L) { L.v2 = true; L.seen = now(); if (!had) fire('join', L); } return; }
      var K = find(m.from); if (K) recv(K, m.d, false); else if (m.d && !m.d.__bye) rl.send({ to: m.from, from: 'h', d: { __bye: 1 } });
    }, ready);
    (function open() {
      if (s !== sess || typeof Peer === 'undefined') return; var p = peer = new Peer(pid(code), cfg());
      p.on('open', ready);
      p.on('connection', function (c) {
        c.on('open', function () {
          if (s !== sess) { c.close(); return; }
          var md = c.metadata || {}, id = md.g || 'p' + c.connectionId, had = find(id), L = enter(id, md.v >= 2);
          if (!L) { c.send({ t: 'full' }); setTimeout(function () { c.close(); }, 300); return; }
          attach(L, c); if (!had) fire('join', L);
        });
      });
      p.on('error', function (e) {
        if (s !== sess || p !== peer) return;
        if (e.type === 'unavailable-id' && !told && !fixed) { host(g, cb, mx, fail); return; }
        if (p.destroyed) setTimeout(function () { if (p === peer) open(); }, 5000);
      });
      p.on('disconnected', function () { setTimeout(function () { if (s === sess && p === peer && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (x) { } }, 2500); });
    })();
    setTimeout(function () { if (s !== sess || told) return; leave(); status('error', 'network'); if (fail) fail('network'); }, 15000);
  }
  // ---------- Mitspieler: einem Raum beitreten. cb(ok, grund) ----------
  function join(g, c, cb) {
    leave(); game = g; role = 'guest'; code = clean(c); me = 'g' + rnd(8); keepOn();
    var s = sess, t0 = now(), done = false, noDirect = false, seenHost = false, net = false; status('connecting');
    function fin(ok, why) { if (done || s !== sess) return; done = true; clearInterval(iv); if (ok) status('connected', code); else { leave(); status('error', why); } if (cb) cb(ok, why); }
    function link() { var L = find('h'); if (!L) { L = mk('h', false); links.push(L); } return L; }
    rl = relay('realtime:iw-' + g + '-' + code, function (m) {
      if (s !== sess || !m || m.to !== me) return; net = true;
      if (m.from && m.from !== 'h') { var P = find(m.from); if (P && P.peer) recv(P, m.d, false); return; }   // ein Mitspieler, nicht der Gastgeber
      if (m.k === 'ok') { if (done && !find('h')) return; var L = link(); L.v2 = true; L.seen = now(); fin(true); return; }
      if (m.k === 'full') { fin(false, 'full'); return; }
      var H = find('h'); if (H) recv(H, m.d, false);
    }, function () { net = true; });
    function dial() {
      if (s !== sess || done || !peer || peer.destroyed || peer.disconnected) return;
      var cn = peer.connect(pid(code), { reliable: true, serialization: 'json', metadata: { v: VERS, g: me } }), gone = false; if (!cn) return;
      cn.on('open', function () { if (s !== sess || (done && !find('h'))) { cn.close(); return; } attach(link(), cn); fin(true); });
      cn.on('error', function () { });
      setTimeout(function () { if (!noDirect) seenHost = true; }, 8000);
    }
    if (typeof Peer !== 'undefined') {
      peer = new Peer(cfg());
      peer.on('open', function () { net = true; dial(); });
      peer.on('error', function () { noDirect = true; if (s === sess && !done) setTimeout(dial, 2000); });
    } else noDirect = true;
    // Der direkte Weg bekommt etwas Vorsprung, danach klopft der Gast auch beim Vermittler an
    var iv = setInterval(function () {
      if (s !== sess) { clearInterval(iv); return; } var t = now() - t0;
      if (t > 2500 || noDirect) rl.send({ to: 'h', from: me, k: 'join' });
      if (t > (seenHost ? 22000 : 13000)) fin(false, !net ? 'network' : seenHost ? 'timeout' : 'notfound');
    }, 600);
  }
  function send(d, only) { (only ? [only] : links.filter(function (L) { return !L.peer; })).forEach(function (L) { if (L.open) post(L, d); }); }
  // Liga: Mitspieler im selben Raum schicken sich Spieldaten über den Vermittler direkt, ohne Umweg über den Gastgeber.
  // Beide Seiten legen die Leitung an, sobald der Gastgeber den Mitspieler meldet. Sie endet erst, wenn er sie abmeldet.
  function mate(id) { var L = find(id); if (!L && role === 'guest' && id && id !== me && id !== 'h') { L = mk(id, true); L.peer = true; links.push(L); } return L || null; }
  function unmate(id) { var L = find(id); if (!L || !L.peer) return; L.open = false; clearTimeout(L.ackT); links.splice(links.indexOf(L), 1); }
  function leave() {
    sess++; var p = peer, r = rl, ls = links; ls.forEach(bye); ls.forEach(function (L) { L.open = false; clearTimeout(L.ackT); }); links = []; peer = null; rl = null; role = ''; code = '';
    setTimeout(function () { ls.forEach(function (L) { if (L.dc) try { L.dc.close(); } catch (e) { } }); if (p) try { p.destroy(); } catch (e) { } if (r) r.close(); }, ls.length ? 250 : 0);
    if (lock && lock.release) try { lock.release(); } catch (e) { } lock = null;
  }
  function link(c) { var u = location.href.split('#')[0].split('?')[0]; if (!/^https?:/.test(u) && WEB[game]) u = 'https://spiele.inspiroware.com/play/' + WEB[game] + '/'; var q = new URLSearchParams(location.search), p = q.get('peer'); return u + '?join=' + (c || code) + (p ? '&peer=' + p : ''); }
  var WEB = { ligasol: 'liga-sol', inselbaron: 'inselbaron', schach: 'schach', kurven: 'kurvenjaeger' };   // aus den Apps geht der Link auf die Browser-Version
  function joinParam() { try { return new URLSearchParams(location.search).get('join'); } catch (e) { return null; } }
  function share(c, title) {
    var url = link(c);
    if (navigator.share) { navigator.share({ title: title || 'Spiel mit mir', url: url }).catch(function () { }); return 'share'; }
    try { navigator.clipboard.writeText(url); return 'copied'; } catch (e) { return 'none'; }
  }
  function on(k, f) { handlers[k].push(f); }
  function off(k) { handlers[k] = []; }
  return { host: host, join: join, send: send, leave: leave, on: on, off: off, link: link, share: share, joinParam: joinParam, clean: clean, mate: mate, unmate: unmate, modeOf: function (L) { return direct(L) ? 'direct' : 'relay'; },
    get role() { return role; }, get code() { return code; }, get count() { return links.filter(function (L) { return !L.peer; }).length; }, get rtt() { return links[0] && links[0].rtt || 0; }, get mode() { return !links[0] ? '' : direct(links[0]) ? 'direct' : 'relay'; }, conns: function () { return links.slice(); } };
})();

