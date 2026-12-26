// あおりんごシリーズの入口。上の舞台（7人が並ぶ）と、ホーム画面に置く係
// 7人の絵は麻雀版の talk.js・hai.js の写し（直す時は aoringo-jan の物を直して写す）
'use strict';
const VER = 5, $ = (i) => document.getElementById(i), TAU = Math.PI * 2, ua = navigator.userAgent;
// LINEの中の画面ではホーム画面に置けないので、いつものブラウザで開き直す
if (/ Line\//.test(ua) && !/openExternalBrowser/.test(location.search)) location.replace(location.pathname + '?openExternalBrowser=1');

// ---------- 舞台 ----------
const NARABI = [0, 1, 3, 4, 2, 5, 6], MOVE = ['cheer', 'wave', 'jump', 'dance', 'spin'], BULB = ['#ff8fb1', '#ffe27a', '#9be15d', '#8fd3ff', '#d6a8ff', '#ffb36b'];
const cv = $('cv'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, act = NARABI.map(() => null); let W = 0, H = 0, Z = 1, tag = null, stars = [], bits = [], last = 0, turn = 0, next = 1.2;
const X = (k) => W / 2 + (k - 3) * Math.min(W / 7.15, 92), Y = (k) => H - 15 - (1 - ((k - 3) / 3) ** 2) * H * 0.045;
function size() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); Z = Math.min(W / 7.15 / 62, 92 / 62, H * 0.45 / 110); const f = (v) => { const q = Math.sin(v) * 43758.5; return q - Math.floor(q); }; stars = Array.from({ length: 38 }, (_, i) => [f(i * 12.99 + 1) * W, f(i * 78.23 + 2) * H * 0.8, 0.6 + (i % 4) * 0.35, i]); paint(performance.now() / 1000); }
const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
function paint(t) {
  g.clearRect(0, 0, W, H); for (const [x, y, r, i] of stars) { g.globalAlpha = calm ? 0.7 : 0.45 + 0.4 * Math.sin(t * 1.3 + i * 2.1); dot(x, y, r, '#fff6d6'); } g.globalAlpha = 1;
  // 電球のかざり
  for (const [a, b, y, dip] of [[-0.02, 0.5, 0.03, 0.085], [0.5, 1.02, 0.03, 0.085]]) { const n = Math.max(6, Math.round(W * (b - a) / 27)), p = (u) => [W * (a + (b - a) * u), H * (y + dip * 4 * u * (1 - u))]; g.strokeStyle = 'rgba(200,196,255,.45)'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(...p(i / 24)); g.stroke(); for (let i = 0; i <= n; i++) { const [x, q] = p(i / n), c = BULB[(i + (a > 0 ? 3 : 0)) % 6], on = calm || Math.sin(t * 2.2 + i * 1.7) > -0.35; g.globalAlpha = on ? 0.28 : 0.08; dot(x, q + 4, 9, c); g.globalAlpha = on ? 1 : 0.5; dot(x, q + 4, 3.5, c); } } g.globalAlpha = 1;
  // 丘
  g.fillStyle = '#2d7a4a'; g.beginPath(); g.ellipse(W / 2, H + H * 0.5, W * 0.86, H * 0.62, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(184,242,122,.28)'; g.beginPath(); g.ellipse(W / 2, H + H * 0.5, W * 0.86, H * 0.62, 0, Math.PI, TAU); g.ellipse(W / 2, H + H * 0.5 + 4, W * 0.86, H * 0.62, 0, TAU, Math.PI, true); g.fill();
  NARABI.forEach((c, k) => { const a = act[k], u = a ? t - a.t : 1; g.fillStyle = 'rgba(8,30,30,.35)'; g.beginPath(); g.ellipse(X(k), Y(k) + 1, 17 * Z, 4 * Z, 0, 0, TAU); g.fill(); HAI.who(g, c, X(k), Y(k), Z, a ? a.m : 'idle', u, t, a ? 'joy' : 'n', a ? 0.5 + 0.4 * Math.sin(t * 14) : 0); });
  for (const b of bits) { g.globalAlpha = Math.max(0, b.l); g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.fillRect(-3, -2, 6, 4); g.restore(); } g.globalAlpha = 1;
  if (tag && t - tag.t < 1.8) { const n = HAI.CAST[NARABI[tag.k]].name, z = 14; g.font = `800 ${z}px "Kaisei Decol",serif`; const w = g.measureText(n).width + 20, x = Math.max(4, Math.min(W - w - 4, X(tag.k) - w / 2)), y = Y(tag.k) - 122 * Z - 30; g.fillStyle = '#fffdf3'; g.beginPath(); g.roundRect(x, y, w, 26, 13); g.fill(); g.fillStyle = HAI.CAST[NARABI[tag.k]].deep; g.textBaseline = 'middle'; g.fillText(n, x + 10, y + 13.5); }
}
function go(k, m, t) { act[k] = { m, t }; if (calm) return; for (let i = 0; i < 12; i++) bits.push({ x: X(k), y: Y(k) - 70 * Z, vx: (Math.random() - 0.5) * 150, vy: -60 - Math.random() * 110, r: Math.random() * 6, c: BULB[i % 6], l: 1 }); }
function loop(ms) {
  requestAnimationFrame(loop); if (document.hidden || ms - last < 30) return; const t = ms / 1000, dt = Math.min(0.1, (ms - last) / 1000); last = ms; if (cv.getBoundingClientRect().bottom < 0) return;
  for (const k in act) if (act[k] && t - act[k].t > 1.7) act[k] = null; next -= dt; if (!calm && next < 0) { act[turn % 7] = { m: ['wave', 'jump', 'wave', 'spin', 'heart', 'jump', 'wave'][turn % 7], t }; turn++; next = 1.5; }   // 左から順に、あいさつ
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; b.r += 6 * dt; b.l -= dt * 0.9; } bits = bits.filter((b) => b.l > 0); if (!calm || tag) paint(t);
}
cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < H * 0.4) return; let k = 0; for (let i = 1; i < 7; i++) if (Math.abs(X(i) - x) < Math.abs(X(k) - x)) k = i; const t = performance.now() / 1000; go(k, MOVE[Math.floor(Math.random() * MOVE.length)], t); tag = { k, t }; });
new ResizeObserver(size).observe(cv); size(); if (document.fonts) document.fonts.ready.then(size); requestAnimationFrame(loop);

// ---------- ホーム画面に置く ----------
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), put = () => matchMedia('(display-mode:standalone)').matches || matchMedia('(display-mode:fullscreen)').matches || navigator.standalone === true;
let ask = null; const show = () => { $('inst').hidden = put() || !matchMedia('(pointer:coarse)').matches; }; show();
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; show(); }); addEventListener('appinstalled', () => { $('inst').hidden = true; $('how').hidden = true; });
$('inst').onclick = async () => { if (ask) { const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => {}); return; } $('howA').hidden = ios; $('howI').hidden = !ios; $('how').hidden = false; $('howX').focus(); };
$('howX').onclick = () => { $('how').hidden = true; $('inst').focus(); };
// 新しい版が出ていたら、開いた時に入れかえる
if (/github\.io$/.test(location.hostname)) { const chk = () => fetch('ver.txt?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.text()).then((v) => { if (+v > VER && sessionStorage.getItem('aoTop') !== v.trim()) { sessionStorage.setItem('aoTop', v.trim()); location.replace(location.pathname + '?v=' + v.trim()); } }).catch(() => {}); chk(); document.addEventListener('visibilitychange', () => { if (!document.hidden) chk(); }); }
