// あおりんごシリーズの入口：家族のランキング（ゲームの札の下。下へ送ると見える）
// 順位の決まり・記録の形・保存係の宛先は、ゲーム共通のランキング画面（aoringo-hitofude/ranking.js）と同じにする。向こうを直したらここも直す
// （宛先とゲームの数のずれは aoringo-hitofude/tools/all-check.sh が知らせる）
'use strict';
(() => {
const box = document.getElementById('rank'); if (!box) return;
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), PUBLIC = /\.github\.io$/.test(location.hostname);
const GAS = id => 'https://script.google.com/macros/s/' + id + '/exec';
// 数字は、てつたびナイトとダウンヒルナイトの7人
const COLOR = { oomori: '#9be15d', ryo: '#ff7a6b', miniko: '#ffb3d1', 0: '#9be15d', 1: '#ff7a6b', 2: '#ffb3d1', 3: '#62d6bd', 4: '#e2383a', 5: '#ffe173', 6: '#f4f6fb' };
// 1つのゲームで見せる人数（自分がそれより下なら、自分の行も足す）
const SHOW = 5;
const num = v => Number(v) || 0;
const time = d => { const t = Math.floor(num(d) / 10), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(t % 60).padStart(2, '0'); };
const byStar = (a, b) => num(b.stars) - num(a.stars) || num(b.clears) - num(a.clears) || num(a.time) - num(b.time);
const starRow = r => ['★' + num(r.stars), num(r.clears) + '面 ' + time(r.time)];
// ミリ秒 → 1:23.45
const lap = v => { const t = num(v) / 1000, m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 9.995 ? '0' : '') + s.toFixed(2); };
// 1＝1万円
const oku = v => { const a = Math.round(num(v)), o = Math.floor(a / 10000), m = a % 10000; return (o ? o.toLocaleString('en-US') + '億' : '') + (m || !o ? m + '万' : '') + '円'; };
const stored = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
// c＝トップ画面の札と同じ色。key＝スマホの中の控えの名前の頭（ゲーム本体が書く。ここでは読むだけ）。tabs＝記録を分ける区分（旅の年数・コース）
// q＝読む時に宛先へ足す印。own＝そのゲームで使っている名前（名前の置き場がほかのゲームと別の時）
const GAMES = [
  { id: 'run', dir: 'aoringo-night-run', name: 'ナイトラン', c: '#d6a8ff', key: 'aoringo', rule: '全ステージの合計点', above: (a, b) => num(b.score) - num(a.score), cells: r => [num(r.score).toLocaleString('ja-JP') + '点', ''],
    api: GAS('AKfycby3tC4PRFIWFOCkQkchboOPa_bLBPY_hsSuvT1NSXkPR8cPYDq9yjG49M4UBOo4gmnUWA') },
  { id: 'hitofude', dir: 'aoringo-hitofude', name: 'ひとふでナイト', c: '#ffe27a', key: 'hitofude', rule: '★の多い順（満点864）', above: byStar, cells: starRow,
    api: GAS('AKfycbxTo0rZftq5pZ1wmigeo8sysRFtbgJTx1ECQsut5cb95JSgLY1Z5qEBc-1xawQzlh6alw') },
  { id: 'tewake', dir: 'aoringo-tewake', name: 'てわけナイト', c: '#ff9fbd', key: 'tewake', rule: '★の多い順（満点864）', above: byStar, cells: starRow,
    api: GAS('AKfycbyGWZPgVbXgS99FsLrFBNIUAAEjuXwLhySjSo-O9SQw9QW5WXpjiG5piVDauiBjV0zwqw') },
  { id: 'sugoroku', dir: 'aoringo-sugoroku', name: 'てつたびナイト', c: '#ffb45e', key: 'aosu', rule: '旅の終わりの総資産（年数ごとの最高）', tabs: [1, 2, 3, 5, 10], tab: y => y + '年の旅',
    above: (a, b) => num(b.total) - num(a.total), cells: r => [oku(r.total), ''],
    api: GAS('AKfycbwVVbbiinyzIrqG1TEEEKCDyHCQziqSGj6SBW2NmRuezTXhe-CyUSqqKi8DMUPZeDN7') },
  { id: 'bike', dir: 'aoringo-bike', name: 'ダウンヒルナイト', c: '#8fd3ff', key: 'aobike', rule: 'コースごとの最速タイム', tabs: ['yuki', 'yoko', 'hoshi'], tab: k => ({ yuki: 'りんご山', yoko: 'ちょうちん横丁', hoshi: '天の川' })[k], q: 's=1',
    own: () => { try { return String(JSON.parse(stored('aoBike') || '{}').name || ''); } catch (e) { return ''; } },
    above: (a, b) => num(a.total) - num(b.total), cells: r => [lap(r.total), ''],
    api: GAS('AKfycbydI5kz65zIeh0NsNcD-XQcrNLDbUn9wQ1uHm9NKosDsTZLspyaE7i-RxrlHf4pDQhA0Q') },
];
const el = (tag, text, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const local = (g, kind) => { try { const a = JSON.parse(stored(g.key + '_' + kind + '_v1')); return Array.isArray(a) ? a.filter(r => r && typeof r.name === 'string') : []; } catch (e) { return []; } };
// state＝ゲームごとに { list:家族の順位, bad:つながらなかった }。sel＝区分のあるゲームで、いま見せている区分
const state = {}, sel = {};
let at = 0;

// 家族の順位に、まだ送れていない自分の記録を重ねる。つながらない時はこのスマホの記録
const source = g => [...((state[g.id] || {}).list || local(g, 'rank')), ...local(g, 'unsent')];
// 見せる区分：選んだもの。無ければ、記録のいちばん多い区分
function tabOf(g) {
  const src = source(g), n = y => src.filter(r => r.by && num(r.by[y]) > 0).length, has = g.tabs.filter(y => n(y) > 0);
  return { has, y: has.includes(sel[g.id]) ? sel[g.id] : has.slice().sort((a, b) => n(b) - n(a))[0] || g.tabs[0] };
}
function rows(g) {
  const best = new Map(); let src = source(g);
  if (g.tabs) { const y = tabOf(g).y; src = src.filter(r => r.by && num(r.by[y]) > 0).map(r => ({ name: r.name, char: r.char, total: num(r.by[y]) })); }
  for (const r of src) { const c = best.get(r.name); if (!c || g.above(r, c) < 0) best.set(r.name, r); }
  return [...best.values()].sort(g.above);
}
function section(g, me) {
  const s = state[g.id] || {}, d = el('section', null, 'rk'), hd = el('div', null, 'hd'), a = el('a', 'あそぶ'), ol = el('ol'), list = rows(g);
  d.style.setProperty('--c', g.c); d.dataset.game = g.id; d.setAttribute('aria-label', g.name + 'のランキング');
  a.href = '../' + g.dir + '/'; a.setAttribute('aria-label', g.name + 'であそぶ'); hd.append(el('h3', g.name), a); d.append(hd);
  if (g.tabs) {
    const t = tabOf(g), bar = el('div', null, 'tabs');
    t.has.forEach(y => { const b = el('button', g.tab(y), y === t.y ? 'on' : ''); b.type = 'button'; b.setAttribute('aria-pressed', y === t.y); b.addEventListener('click', () => { sel[g.id] = y; draw(); const on = box.querySelector('[data-game="' + g.id + '"] .tabs .on'); if (on) on.focus({ preventScroll: true }); }); bar.append(b); });
    if (t.has.length) d.append(bar);
  }
  list.forEach((r, i) => {
    if (i >= SHOW && r.name !== me) return;
    const [main, sub] = g.cells(r), li = el('li', null, r.name === me ? 'me' : ''), dot = el('span', null, 'd'), v = el('span', main, 'v');
    dot.style.background = COLOR[r.char] || COLOR.oomori; if (sub) v.append(el('small', sub));
    li.append(el('span', String(i + 1), 'n n' + Math.min(i + 1, 4)), dot, el('span', r.name.slice(0, 8), 'nm'), v); ol.append(li);
  });
  if (list.length) d.append(ol); else if (s.list || s.bad) d.append(el('p', 'まだ記録がありません'));
  d.append(el('p', s.list ? g.rule : s.bad ? 'つながりません。このスマホの記録だけ出しています' : '家族の順位を読み込み中…'));
  return d;
}
// 自分の行：そのゲームで使っている名前で探す（無ければ、ほかのゲームと共通の名前）
function draw() { const me = stored('aoringo_name_v1').trim().slice(0, 8); box.replaceChildren(...GAMES.map(g => section(g, (g.own ? g.own().trim().slice(0, 8) : '') || me))); }
async function read(g) {
  const url = PUBLIC ? g.api : LOCAL ? '../' + g.dir + '/api/scores' : '';
  try {
    if (!url) throw new Error('no api');
    const j = await Promise.race([fetch(url + '?' + (g.q ? g.q + '&' : '') + 't=' + Date.now()).then(r => r.json()), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 20000))]);
    if (!j || !Array.isArray(j.scores)) throw new Error('bad answer');
    state[g.id] = { list: j.scores.filter(r => r && typeof r.name === 'string') };
  } catch (e) { state[g.id] = { list: (state[g.id] || {}).list, bad: true }; }
  draw();
}
// 開いた時と、ゲームから戻ってきた時に読む（30秒に1回まで）
function refresh() { draw(); if (document.hidden || Date.now() - at < 30000) return; at = Date.now(); GAMES.forEach(read); }
refresh(); addEventListener('pageshow', refresh); document.addEventListener('visibilitychange', refresh);
})();
