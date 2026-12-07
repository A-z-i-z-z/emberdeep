/* ================= 07 · UI: HUD, SCREENS, DIALOGUE, SAVE/LOAD ================= */
const UI = {};

/* ---------- screens ---------- */
function showScreen(name) {
  const names = ['title', 'class', 'inv', 'codex', 'shop', 'menu', 'dead', 'victory', 'dialog'];
  for (const s of names) {
    const el = s === 'dialog' ? $('dialog') : $('screen-' + s);
    if (el) el.classList.toggle('hidden', s !== name);
  }
  const hudOn = name === null || name === 'play' || name === 'inv' || name === 'shop' || name === 'codex';
  $('hud').classList.toggle('hidden', !hudOn);
}

/* ---------- HUD ---------- */
UI.hud = function () {
  if (!G.run) return;
  const r = G.run, p = r.player, s = pstat();
  $('floorName').innerHTML = 'FLOOR <b>' + r.floor + '</b>/9 — ' + FLOORS[r.floor - 1].name;
  $('hpFill').style.width = clamp(p.hp / s.maxhp * 100, 0, 100) + '%';
  $('mpFill').style.width = clamp(p.mp / s.maxmp * 100, 0, 100) + '%';
  $('hpLbl').textContent = 'HP ' + p.hp + ' / ' + s.maxhp + (p.shield > 0 ? '  (+' + p.shield + ' ward)' : '');
  $('mpLbl').textContent = 'FOCUS ' + p.mp + ' / ' + s.maxmp;
  $('vitalText').innerHTML = CLASSES[r.cls].name.split(' of ')[0] + ' · Lv ' + r.lvl +
    '<br>ATK ' + s.atk + ' · DEF ' + s.def + (p.buffs.atk > 0 ? ' · <span style="color:#e8712a">RAISED</span>' : '');
  $('pouch').innerHTML = '<b>' + r.gold + '</b> gold &nbsp; <b>' + r.keys + '</b> key' + (r.keys === 1 ? '' : 's') +
    '<br><span style="color:#7d7362">XP ' + r.xp + '/' + xpNext(r.lvl) + '</span>';
  /* abilities */
  const abBox = $('abilities');
  abBox.innerHTML = '';
  CLASSES[r.cls].abilities.forEach((abId, i) => {
    const ab = ABIL[abId];
    const cd = p.cds[String(i + 1)] || 0;
    const ready = cd === 0 && p.mp >= ab.mp;
    const div = document.createElement('div');
    div.className = 'ab' + (ready ? ' ready' : '');
    div.innerHTML = '<span class="key">' + (i + 1) + '<i class="cdov" style="height:' + (cd / ab.cd * 100) + '%"></i></span>' + ab.name.split(' ')[0];
    abBox.appendChild(div);
  });
  UI.mini();
};
UI.log = function () {
  const el = $('log');
  el.innerHTML = '';
  const recent = G.msgs.slice(-7);
  for (const m of recent) {
    const d = document.createElement('div');
    d.className = m.cls; d.textContent = m.text;
    el.appendChild(d);
  }
};
UI.mini = function () {
  const c = $('minimap'), g = c.getContext('2d');
  const W = G.world; if (!W) return;
  const sc = Math.min(150 / W.w, 104 / W.h);
  c.width = Math.ceil(W.w * sc); c.height = Math.ceil(W.h * sc);
  g.fillStyle = '#0a0806'; g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < W.h; y++) for (let x = 0; x < W.w; x++) {
    const i = y * W.w + x;
    if (!W.seen[i]) continue;
    const t = W.tiles[i];
    if (t === TL.WALL || t === TL.SECRET || t === TL.VOID) continue;
    g.fillStyle = t === TL.LAVA ? '#7a3018' : t === TL.WATER ? '#1f3f46' : t === TL.STAIRS ? '#e8712a' : W.vis[i] ? '#575043' : '#332e26';
    g.fillRect(x * sc, y * sc, Math.ceil(sc), Math.ceil(sc));
  }
  const p = G.run.player;
  g.fillStyle = '#f5a03c'; g.fillRect(p.x * sc - 1, p.y * sc - 1, 3, 3);
};

/* ---------- inventory ---------- */
UI.inv = function () {
  const r = G.run, s = pstat();
  const box = $('invBody');
  box.innerHTML = '';
  const eqLine = document.createElement('div');
  eqLine.className = 'kitem';
  const wName = r.equip.w ? ITEMS[r.equip.w].name : '—';
  const aName = r.equip.a ? ITEMS[r.equip.a].name : '—';
  const r1 = r.equip.r1 ? ITEMS[r.equip.r1].name : '—';
  const r2 = r.equip.r2 ? ITEMS[r.equip.r2].name : '—';
  eqLine.innerHTML = '<span class="nm">Equipped</span><span class="sub">' + wName + ' · ' + aName + ' · ' + r1 + ' · ' + r2 + '</span>';
  box.appendChild(eqLine);
  r.inv.forEach((st, idx) => {
    const it = ITEMS[st.id];
    const row = document.createElement('div');
    row.className = 'kitem';
    const ic = icon(st.id);
    const icv = mkC(20, 20); icv.getContext('2d').drawImage(ic, 0, 0);
    row.appendChild(icv);
    let sub = [];
    if (it.atk) sub.push('ATK +' + it.atk);
    if (it.def) sub.push('DEF +' + it.def);
    if (it.hp) sub.push('HP +' + it.hp);
    if (it.mp) sub.push('FOCUS +' + it.mp);
    if (it.crit) sub.push('CRIT +' + Math.round(it.crit * 100) + '%');
    if (it.dodge) sub.push('DODGE +' + Math.round(it.dodge * 100) + '%');
    if (it.heal) sub.push('heals ' + Math.round(it.heal * 100) + '%');
    row.innerHTML += '<span class="nm">' + it.name + (st.n > 1 ? ' ×' + st.n : '') +
      (sub.length ? ' <span class="sub">' + sub.join(', ') + '</span>' : '') +
      '<br><span class="sub" style="font-style:italic">' + it.desc + '</span></span>';
    const btns = document.createElement('span');
    if (it.type === 'w' || it.type === 'a' || it.type === 'r') {
      const b = document.createElement('button'); b.className = 'btn small'; b.textContent = 'Equip';
      b.onclick = () => { equipItem(idx); }; btns.appendChild(b);
    } else if (it.type === 'c') {
      const b = document.createElement('button'); b.className = 'btn small'; b.textContent = 'Use';
      b.onclick = () => { useConsumable(idx); }; btns.appendChild(b);
    }
    if (it.type !== 'q') {
      const b = document.createElement('button'); b.className = 'btn small danger'; b.textContent = 'Drop';
      b.onclick = () => { dropItem(idx); }; btns.appendChild(b);
    }
    row.appendChild(btns);
    box.appendChild(row);
  });
  $('invStats').innerHTML = 'ATK ' + s.atk + ' · DEF ' + s.def + ' · CRIT ' + Math.round(s.crit * 100) + '% · Dodge ' + Math.round(s.dodge * 100) + '%';
};

/* ---------- codex ---------- */
UI.codex = function () {
  const r = G.run;
  let persisted = { lore: [], bestiary: [] };
  try { persisted = JSON.parse(localStorage.getItem('emberdeep_codex') || '{}'); } catch (e) {}
  const loreBox = $('codexLore'); loreBox.innerHTML = '';
  const allLore = Object.keys(LORE);
  const found = new Set(r.lore.concat(persisted.lore || []));
  const h = document.createElement('div');
  h.innerHTML = '<h4>Recovered lore — ' + found.size + ' / ' + allLore.length + '</h4>';
  loreBox.appendChild(h);
  for (const id of allLore) {
    if (!found.has(id)) {
      const d = document.createElement('div'); d.className = 'lore-entry';
      d.innerHTML = '<h4>· · ·</h4><p style="color:#5c5344">Not yet recovered. It is somewhere below.</p>';
      loreBox.appendChild(d);
    } else {
      const L = LORE[id];
      const d = document.createElement('div'); d.className = 'lore-entry';
      d.innerHTML = '<h4>' + L.t + '</h4><p>' + L.x + '</p>';
      loreBox.appendChild(d);
    }
  }
  const bestBox = $('codexBest'); bestBox.innerHTML = '';
  const allE = Object.keys(ENEMIES);
  const seen = new Set(r.bestiary.concat(persisted.bestiary || []));
  const h2 = document.createElement('div');
  h2.innerHTML = '<h4>Bestiary — ' + seen.size + ' / ' + allE.length + '</h4>';
  bestBox.appendChild(h2);
  for (const id of allE) {
    const d = document.createElement('div'); d.className = 'lore-entry';
    if (seen.has(id)) {
      const E = ENEMIES[id];
      d.innerHTML = '<h4>' + E.name + (E.boss ? ' <span class="tag">BOSS</span>' : '') + '</h4><p>' + E.desc + '</p>';
    } else {
      d.innerHTML = '<h4>· · ·</h4><p style="color:#5c5344">Never met. Or never survived.</p>';
    }
    bestBox.appendChild(d);
  }
};

/* ---------- shop ---------- */
G.shop = null;
function openShop(merchant) {
  G.shop = { merchant, stock: MERCHANT_STOCK[merchant].slice() };
  G.screen = 'shop';
  showScreen('shop');
  UI.shop();
}
function shopPrice(id) {
  let pr = ITEMS[id].price;
  if (G.run.diff === 'nightmare') pr = Math.round(pr * 1.2);
  return pr;
}
UI.shop = function () {
  const r = G.run, sh = G.shop;
  $('shopTitle').textContent = (sh.merchant === 'miren' ? 'Miren, who counts bones' : 'Hob, who counts everything');
  $('shopGold').textContent = r.gold + ' gold';
  const buyBox = $('shopBuy'); buyBox.innerHTML = '<h2>Wares</h2>';
  for (const id of sh.stock) {
    const it = ITEMS[id];
    const row = document.createElement('div'); row.className = 'kitem';
    const icv = mkC(20, 20); icv.getContext('2d').drawImage(icon(id), 0, 0);
    row.appendChild(icv);
    let sub = [];
    if (it.atk) sub.push('ATK +' + it.atk);
    if (it.def) sub.push('DEF +' + it.def);
    if (it.hp) sub.push('HP +' + it.hp);
    if (it.mp) sub.push('FOCUS +' + it.mp);
    if (it.crit) sub.push('CRIT +' + Math.round(it.crit * 100) + '%');
    if (it.dodge) sub.push('DODGE +' + Math.round(it.dodge * 100) + '%');
    if (it.heal) sub.push('heals ' + Math.round(it.heal * 100) + '%');
    row.innerHTML += '<span class="nm">' + it.name + '<br><span class="sub" style="font-style:italic">' + it.desc + '</span></span>';
    const pr = shopPrice(id);
    const price = document.createElement('span'); price.className = 'price'; price.textContent = pr + 'g';
    row.appendChild(price);
    const b = document.createElement('button'); b.className = 'btn small'; b.textContent = 'Buy';
    b.disabled = r.gold < pr;
    b.onclick = () => {
      if (r.gold < pr) return;
      r.gold -= pr; invAdd(id, 1); AUD.sfx('gold');
      addMsg('Bought ' + it.name + ' for ' + pr + ' gold.', 'sys');
      UI.shop(); UI.hud();
    };
    row.appendChild(b);
    buyBox.appendChild(row);
  }
  const sellBox = $('shopSell'); sellBox.innerHTML = '<h2>Sell <small>(40% of value)</small></h2>';
  r.inv.forEach((st, idx) => {
    const it = ITEMS[st.id];
    if (it.type === 'q' || it.price <= 0) return;
    const sp = Math.max(1, Math.round(it.price * 0.4));
    const row = document.createElement('div'); row.className = 'kitem';
    row.innerHTML = '<span class="nm">' + it.name + (st.n > 1 ? ' ×' + st.n : '') + '</span>';
    const price = document.createElement('span'); price.className = 'price'; price.textContent = '+' + sp + 'g';
    row.appendChild(price);
    const b = document.createElement('button'); b.className = 'btn small'; b.textContent = 'Sell 1';
    b.onclick = () => {
      invRemove(st.id, 1); r.gold += sp; AUD.sfx('gold');
      addMsg('Sold ' + it.name + ' for ' + sp + ' gold.', 'sys');
      UI.shop(); UI.hud();
    };
    row.appendChild(b);
    sellBox.appendChild(row);
  });
};

/* ---------- dialogue ---------- */
let dlg = { script: [], idx: 0, typing: 0, full: '' };
function startDialog(scriptId) {
  const sc = DIALOG[scriptId];
  if (!sc) { G.screen = 'play'; return; }
  dlg = { script: sc, idx: 0, typing: 0, full: '' };
  G.screen = 'dialog';
  showScreen('dialog');
  renderNode();
}
function renderNode() {
  const node = dlg.script[dlg.idx];
  if (!node) return endDialog();
  if (node.set && !G.run.flags[node.set]) G.run.flags[node.set] = true;
  $('dlgSpeaker').textContent = node.sp || '';
  const faceBox = $('dlgFace');
  faceBox.innerHTML = '';
  if (node.face && SPR.faces[node.face]) {
    const cv = mkC(64, 64); cv.getContext('2d').drawImage(SPR.faces[node.face], 0, 0);
    faceBox.appendChild(cv);
  } else if (node.sp && SPR.ents[node.sp]) {
    /* boss sprite as portrait */
  }
  dlg.full = node.text; dlg.typing = 0;
  $('dlgText').textContent = '';
  $('dlgChoices').innerHTML = '';
  $('dlgHint').textContent = 'Space / click to continue';
  typeText(node.text);
}
function typeText(text) {
  clearInterval(UI._tw);
  let i = 0;
  UI._tw = setInterval(() => {
    i += 2;
    $('dlgText').textContent = text.slice(0, i);
    if (i >= text.length) { clearInterval(UI._tw); showChoices(); }
  }, 16);
}
function showChoices() {
  const node = dlg.script[dlg.idx];
  const box = $('dlgChoices');
  if (!node || !node.choices) return;
  for (const ch of node.choices) {
    if (ch.req && !G.run.flags[ch.req]) continue;
    if (ch.reqItem && invCount(ch.reqItem) <= 0) continue;
    const b = document.createElement('button');
    b.className = 'btn'; b.textContent = ch.t;
    b.onclick = () => { chooseOption(ch); };
    box.appendChild(b);
  }
  $('dlgHint').textContent = '';
}
function chooseOption(ch) {
  if (ch.set && !G.run.flags[ch.set]) G.run.flags[ch.set] = true;
  if (ch.give) { invAdd(ch.give, 1); addMsg('You receive: ' + ITEMS[ch.give].name + '.', 'good'); }
  if (ch.take) invRemove(ch.take, 1);
  AUD.sfx('talk');
  if (ch.end) { G.pendingEnd = ch.end; return endDialog(); }
  if (ch.goto) {
    const gi = dlg.script.findIndex(n => n.id === ch.goto);
    if (gi >= 0) { dlg.idx = gi; return renderNode(); }
  }
  endDialog();
}
function dlgAdvance() {
  const node = dlg.script[dlg.idx];
  if (!node) return endDialog();
  if (dlg.typing < dlg.full.length) { // skip typing
    clearInterval(UI._tw); $('dlgText').textContent = dlg.full; showChoices(); dlg.typing = dlg.full.length; return;
  }
  if (node.choices) return; // must choose
  if (node.goto !== undefined) {
    if (node.goto === null) return endDialog();
    const gi = dlg.script.findIndex(n => n.id === node.goto);
    if (gi >= 0) { dlg.idx = gi; return renderNode(); }
  }
  dlg.idx++;
  renderNode();
}
function endDialog() {
  clearInterval(UI._tw);
  $('dialog').classList.add('hidden');
  if (G.pendingEnd) { const e = G.pendingEnd; G.pendingEnd = null; return showVictory(e); }
  G.screen = 'play';
  showScreen(null);
  UI.hud();
}

/* ---------- victory & death ---------- */
function statsGrid(el) {
  const r = G.run;
  el.innerHTML =
    '<span>Floor reached <b>' + r.floor + ' / 9</b></span>' +
    '<span>Level <b>' + r.lvl + '</b></span>' +
    '<span>Kills <b>' + r.kills + '</b></span>' +
    '<span>Lore recovered <b>' + r.lore.length + ' / 27</b></span>' +
    '<span>Gold <b>' + r.gold + '</b></span>' +
    '<span>Time below <b>' + fmtTime(r.time) + '</b></span>' +
    '<span>Difficulty <b>' + r.diff + '</b></span>' +
    '<span>Class <b>' + CLASSES[r.cls].name + '</b></span>';
}
function gameOver(cause) {
  G.screen = 'dead';
  clearSave();
  AUD.stopMusic(); AUD.sfx('die');
  $('deadTitle').textContent = 'THE DARK KEEPS YOU';
  $('deadCause').textContent = 'Slain by ' + (cause || 'the dark') + ' on floor ' + G.run.floor + '. The Keeper will find another hand.';
  statsGrid($('deadStats'));
  showScreen('dead');
}
function showVictory(endKey) {
  const E = ENDINGS[endKey] || ENDINGS.relight;
  G.screen = 'victory';
  clearSave();
  AUD.stopMusic(); AUD.sfx('level');
  $('vicTitle').textContent = E.title;
  $('vicTitle').className = 'endTitle ' + (E.good ? 'good' : 'bad');
  $('vicText').textContent = E.text;
  statsGrid($('vicStats'));
  showScreen('victory');
}

/* ---------- save / load ---------- */
function saveRun() {
  if (!G.run || G.screen === 'dead' || G.screen === 'victory') return;
  const W = G.world, r = G.run;
  const data = {
    v: 1, run: r,
    world: {
      w: W.w, h: W.h, tiles: Array.from(W.tiles), rooms: W.rooms,
      props: W.props, seen: Array.from(W.seen), vis: Array.from(W.vis),
      start: W.start, stairs: W.stairs || null, stairsRoom: W.stairsRoom,
      bossRoom: W.bossRoom || null, secret: W.secret || null,
      enemies: W.enemies.filter(e => e.hp > 0).map(e => ({
        id: e.id, x: e.x, y: e.y, hp: e.hp, maxhp: e.maxhp, atk: e.atk,
        awake: e.awake, poison: e.poison, stun: e.stun, freeze: e.freeze,
        cd: e.cd, specCd: e.specCd || 0, phase2done: !!e.phase2done,
      })),
    },
  };
  if (storeSave(data)) addMsg('The dark remembers you. (saved)', 'sys');
}
function loadRun() {
  const data = readSave();
  if (!data) return false;
  G.run = data.run;
  const sw = data.world;
  const def = FLOORS[G.run.floor - 1];
  const W = {
    w: sw.w, h: sw.h, tiles: Uint8Array.from(sw.tiles), rooms: sw.rooms,
    props: sw.props || [], enemies: [], seen: Uint8Array.from(sw.seen), vis: Uint8Array.from(sw.vis),
    floorNum: G.run.floor, def, glow: [],
    start: sw.start, stairs: sw.stairs, stairsRoom: sw.stairsRoom, bossRoom: sw.bossRoom, secret: sw.secret,
  };
  for (const se of sw.enemies) {
    const d = ENEMIES[se.id];
    W.enemies.push(Object.assign({ rx: se.x, ry: se.y, dead: false, lunge: 0, hurtT: 0, phase: 1, boss: !!d.boss, gold: 0 }, se));
  }
  G.world = W;
  const p = G.run.player;
  p.rx = p.x; p.ry = p.y; p.shield = p.shield || 0; p.buffs = p.buffs || { atk: 0 };
  p.cds = p.cds || { 1: 0, 2: 0, 3: 0 };
  computeFOV(8);
  AUD.startMusic(G.run.floor - 1);
  G.screen = 'play';
  showScreen(null);
  addMsg('You descend again, from where the dark last kept you.', 'lore');
  UI.hud();
  return true;
}