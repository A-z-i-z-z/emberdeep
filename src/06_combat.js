/* ================= 06 · COMBAT, TURNS, AI, ITEMS ================= */
const MERCHANT_STOCK = {
  miren: ['potion', 'greater', 'ether', 'ironsword', 'dagger', 'padded', 'chain', 'ringvigor'],
  hob:   ['potion', 'greater', 'elixir', 'ether', 'knightsword', 'ashdagger', 'pyrestaff', 'plate', 'ringpower', 'ringswift', 'scrollflame', 'scrollward'],
};

function newRun(clsKey, diff) {
  const c = CLASSES[clsKey];
  G.run = {
    cls: clsKey, diff, seed: (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0,
    floor: 1, lvl: 1, xp: 0, gold: 0, keys: 0,
    inv: [{ id: 'potion', n: 2 }],
    equip: { w: clsKey === 'warrior' ? 'rustyblade' : clsKey === 'rogue' ? 'dagger' : 'rustyblade', a: null, r1: null, r2: null },
    player: {
      x: 0, y: 0, rx: 0, ry: 0, face: { x: 0, y: 1 },
      maxhp: c.hp, maxmp: c.mp, hp: c.hp, mp: c.mp,
      baseAtk: c.atk, baseDef: c.def, baseCrit: c.crit,
      shield: 0, buffs: { atk: 0 }, cds: { 1: 0, 2: 0, 3: 0 },
    },
    flags: {}, lore: [], bestiary: [], kills: 0, turn: 0, time: 0,
  };
  if (G.run.equip.w) { /* start weapon is equipped from inventory-like field */ }
  invAdd(G.run.cls === 'mage' ? 'ether' : 'potion', 1);
  genFloor(1);
  placePlayerAtStart();
  computeFOV(8);
  AUD.startMusic(0);
  G.run.time = 0;
}
function placePlayerAtStart() {
  const p = G.run.player, W = G.world;
  p.x = W.start.x; p.y = W.start.y; p.rx = p.x; p.ry = p.y;
}

/* ---------- derived stats ---------- */
function ringBonus() {
  const b = { hp: 0, mp: 0, atk: 0, def: 0, crit: 0, dodge: 0 };
  const eq = G.run.equip;
  for (const slot of ['r1', 'r2']) {
    const id = eq[slot]; if (!id) continue;
    const it = ITEMS[id];
    b.hp += it.hp || 0; b.mp += it.mp || 0; b.atk += it.atk || 0; b.def += it.def || 0;
    b.crit += it.crit || 0; b.dodge += it.dodge || 0;
  }
  return b;
}
function weaponAtk() { const id = G.run.equip.w; return id ? ITEMS[id].atk : 0; }
function weaponCrit() { const id = G.run.equip.w; return id ? (ITEMS[id].crit || 0) : 0; }
function armorDef() { const id = G.run.equip.a; return id ? ITEMS[id].def : 0; }
function pstat() {
  const p = G.run.player, b = ringBonus();
  const maxhp = p.maxhp + b.hp, maxmp = p.maxmp + b.mp;
  p.hp = Math.min(p.hp, maxhp); p.mp = Math.min(p.mp, maxmp);
  let atk = p.baseAtk + weaponAtk() + b.atk;
  if (p.buffs.atk > 0) atk = Math.round(atk * 1.4);
  return {
    maxhp, maxmp, atk,
    def: p.baseDef + armorDef() + b.def,
    crit: p.baseCrit + weaponCrit() + b.crit,
    dodge: b.dodge,
  };
}
function xpNext(lvl) { return Math.round(16 * Math.pow(lvl, 1.65)) + 10; }
function gainXP(n) {
  const r = G.run; r.xp += n;
  while (r.xp >= xpNext(r.lvl)) {
    r.xp -= xpNext(r.lvl); r.lvl++;
    const up = CLASSES[r.cls].up;
    r.player.maxhp += up.hp; r.player.maxmp += up.mp;
    r.player.baseAtk += up.atk; r.player.baseDef += up.def;
    r.player.hp = Math.min(pstat().maxhp, r.player.hp + Math.round(up.hp * 1.5));
    r.player.mp = pstat().maxmp;
    addMsg('You are stronger. Level ' + r.lvl + '.', 'good');
    AUD.sfx('level');
    burst(r.player.x, r.player.y, '#f5a03c', 24, 3);
  }
}

/* ---------- messages & fx ---------- */
G.msgs = [];
function addMsg(text, cls) {
  G.msgs.push({ text, cls: cls || 'sys', t: G.time });
  if (G.msgs.length > 40) G.msgs.shift();
  UI.log();
}
function fxText(x, y, str, col) { G.fx.texts.push({ x: x + 0.5, y: y + 0.3, str, col: col || '#fff', t: 0 }); }
function burst(x, y, col, n, spd) {
  for (let i = 0; i < n; i++) {
    if (G.fx.parts.length > 320) break;
    const a = Math.random() * Math.PI * 2, s = (0.5 + Math.random()) * (spd || 2);
    G.fx.parts.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.5, col, t: 0, life: 0.5 + Math.random() * 0.5 });
  }
}
function addShake(m) { if (G.settings.shake) G.shake = Math.max(G.shake, m); }
function projectile(x1, y1, x2, y2, col) { G.fx.projs.push({ x1: x1 + 0.5, y1: y1 + 0.5, x2: x2 + 0.5, y2: y2 + 0.5, col, t: 0 }); }

/* ---------- sight ---------- */
function hasLOS(x1, y1, x2, y2) {
  const W = G.world;
  let dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
  const sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1;
  let err = dx - dy, x = x1, y = y1;
  while (!(x === x2 && y === y2)) {
    const e2 = err * 2;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
    if (x === x2 && y === y2) break;
    const t = tileAt(x, y);
    if (t === TL.WALL || t === TL.SECRET || t === TL.PILLAR || t === TL.DOOR) return false;
  }
  return true;
}

/* ---------- combat ---------- */
function meleeAttack(e, mult, srcName) {
  const s = pstat();
  let dmg = Math.round(s.atk * (mult || 1) * rf(0.85, 1.15)) - ENEMIES[e.id].def;
  const crit = chance(s.crit);
  if (crit) dmg = Math.round(dmg * 1.8);
  if (dmg < 1) dmg = 1;
  const p = G.run.player;
  p.lunge = { x: e.x - p.x, y: e.y - p.y, t: 0 };
  AUD.sfx(crit ? 'crit' : 'hit');
  damageEnemy(e, dmg, { crit, src: srcName || 'strike' });
}
function damageEnemy(e, dmg, opts) {
  opts = opts || {};
  e.hp -= dmg; e.hurtT = 0.25; e.awake = true;
  fxText(e.x, e.y, String(dmg), opts.crit ? '#f5a03c' : '#f0e6d2');
  burst(e.x, e.y, opts.crit ? '#e8712a' : '#a03a2e', opts.crit ? 14 : 7, 2.4);
  /* boss phase change */
  const d = ENEMIES[e.id];
  if (d.boss && d.phase2 && !e.phase2done && e.hp > 0 && e.hp < e.maxhp * d.phase2) {
    e.phase2done = true; e.atk += 3;
    addMsg(d.name + ' burns hotter. The air curdles.', 'bad');
    AUD.sfx('boss'); addShake(8);
    burst(e.x, e.y, '#e8712a', 30, 4);
  }
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.hp = 0; e.dead = true;
  const d = ENEMIES[e.id], r = G.run, p = r.player;
  r.kills++;
  addBestiary(e.id);
  AUD.sfx('die');
  burst(e.x, e.y, '#6b7076', 16, 3);
  if (e.gold) { r.gold += e.gold; fxText(e.x, e.y - 0.4, '+' + e.gold + 'g', '#d9a441'); AUD.sfx('gold'); }
  gainXP(d.xp);
  if (chance(0.16)) { invAdd('potion', 1); addMsg('The ' + d.name + ' dropped an Ember Draught.', 'good'); }
  if (d.boss) {
    addShake(10); AUD.sfx('boom');
    addMsg(d.name + ' falls. The floor exhales.', 'lore');
    if (r.floor === 9) {
      G.world.props.push({ t: 'ember', x: e.x, y: e.y, solid: false, dead: false });
      addMsg('The Emberheart is bare now — a raw light, waiting in the dark where the crown was. Walk to it.', 'lore');
    } else {
      const sr = G.world.stairsRoom;
      setTile(sr.cx, sr.cy, TL.STAIRS);
      G.world.stairs = { x: sr.cx, y: sr.cy };
      addMsg('A stair you couldn\u2019t see before is cut into the floor. The way down is open.', 'lore');
      AUD.sfx('stairs');
    }
  }
}
function damagePlayer(dmg, srcName) {
  const r = G.run, p = r.player, s = pstat();
  if (chance(s.dodge)) { fxText(p.x, p.y, 'miss', '#9a8f7d'); AUD.sfx('miss'); return; }
  if (r.diff === 'story') dmg = Math.round(dmg * 0.7);
  if (r.diff === 'nightmare') dmg = Math.round(dmg * 1.35);
  if (p.shield > 0) {
    const absorbed = Math.min(p.shield, dmg);
    p.shield -= absorbed; dmg -= absorbed;
    if (absorbed) fxText(p.x, p.y - 0.6, '-' + absorbed + ' ward', '#7fb0c9');
    if (dmg <= 0) { AUD.sfx('hit'); return; }
  }
  p.hp -= dmg;
  fxText(p.x, p.y, String(dmg), '#cf6a5a');
  burst(p.x, p.y, '#a03a2e', 10, 2.5);
  addShake(5); G.hurtFlash = 0.35;
  AUD.sfx('hurt');
  if (p.hp <= 0) { p.hp = 0; gameOver(srcName); }
}
function healPlayer(n) {
  const p = G.run.player, s = pstat();
  const before = p.hp;
  p.hp = Math.min(s.maxhp, p.hp + Math.round(n));
  const got = p.hp - before;
  if (got > 0) { fxText(p.x, p.y, '+' + got, '#7da87d'); AUD.sfx('heal'); }
  return got;
}

/* ---------- inventory ---------- */
function invAdd(id, n) {
  const inv = G.run.inv;
  const stackable = ITEMS[id].type === 'c';
  if (stackable) {
    const s = inv.find(s => s.id === id);
    if (s) { s.n += n; return; }
  }
  inv.push({ id, n });
}
function invRemove(id, n) {
  const inv = G.run.inv;
  for (let i = inv.length - 1; i >= 0; i--) {
    const s = inv[i];
    if (s.id !== id) continue;
    const take = Math.min(n, s.n); s.n -= take; n -= take;
    if (s.n <= 0) inv.splice(i, 1);
    if (n <= 0) return true;
  }
  return n <= 0;
}
function invCount(id) { return G.run.inv.reduce((a, s) => a + (s.id === id ? s.n : 0), 0); }
function equipItem(idx) {
  const r = G.run, s = r.inv[idx]; if (!s) return;
  const it = ITEMS[s.id];
  if (it.type === 'w' || it.type === 'a') {
    const slot = it.type === 'w' ? 'w' : 'a';
    const old = r.equip[slot];
    r.equip[slot] = s.id;
    invRemove(s.id, 1);
    if (old) invAdd(old, 1);
    addMsg('You equip the ' + it.name + '.', 'sys');
  } else if (it.type === 'r') {
    const slot = !r.equip.r1 ? 'r1' : (!r.equip.r2 ? 'r2' : 'r1');
    const old = r.equip[slot];
    r.equip[slot] = s.id;
    invRemove(s.id, 1);
    if (old) invAdd(old, 1);
    addMsg('You wear the ' + it.name + '.', 'sys');
  } else if (it.type === 'q') { addMsg(it.desc, 'lore'); return; }
  else useConsumable(idx);
  pstat(); AUD.sfx('ui'); UI.inv();
}
function useConsumable(idx) {
  const r = G.run, s = r.inv[idx]; if (!s) return;
  const it = ITEMS[s.id];
  if (it.type !== 'c') return;
  if (it.heal) {
    if (r.player.hp >= pstat().maxhp) { addMsg('You are already whole.', 'sys'); AUD.sfx('error'); return; }
    healPlayer(it.heal * pstat().maxhp);
  }
  if (it.mp) {
    const s2 = pstat();
    if (r.player.mp >= s2.maxmp) { addMsg('Your focus is already full.', 'sys'); AUD.sfx('error'); return; }
    r.player.mp = Math.min(s2.maxmp, r.player.mp + it.mp);
    fxText(r.player.x, r.player.y, '+' + it.mp + ' focus', '#5d89c9'); AUD.sfx('heal');
  }
  if (it.scroll === 'fire') {
    const p = r.player;
    let tx = p.x, ty = p.y;
    for (let i = 1; i <= 8; i++) {
      const nx = p.x + p.face.x * i, ny = p.y + p.face.y * i;
      if (!walkable(nx, ny)) break;
      tx = nx; ty = ny;
      const e = enemyAt(nx, ny);
      if (e) { projectile(p.x, p.y, nx, ny, '#e8712a'); meleeAttack(e, 2.2, 'emberlance'); break; }
    }
    if (!enemyAt(tx, ty)) { projectile(p.x, p.y, tx, ty, '#e8712a'); addMsg('The emberlance scorches empty air.', 'sys'); }
    AUD.sfx('fire');
  }
  if (it.scroll === 'ward') {
    r.player.shield = Math.round(0.4 * pstat().maxhp);
    addMsg('A wall of pale light surrounds you.', 'good'); AUD.sfx('frost');
  }
  invRemove(s.id, 1);
  UI.inv();
}
function dropItem(idx) {
  const r = G.run, s = r.inv[idx]; if (!s) return;
  const it = ITEMS[s.id];
  invRemove(s.id, 1);
  addMsg('You leave the ' + it.name + ' in the dark. It will keep.', 'sys');
  UI.inv();
}

/* ---------- bestiary ---------- */
function addBestiary(id) {
  const r = G.run;
  if (!r.bestiary.includes(id)) { r.bestiary.push(id); saveCodex(); }
}
function saveCodex() {
  try {
    const c = JSON.parse(localStorage.getItem('emberdeep_codex') || '{"lore":[],"bestiary":[]}');
    for (const id of G.run.lore) if (!c.lore.includes(id)) c.lore.push(id);
    for (const id of G.run.bestiary) if (!c.bestiary.includes(id)) c.bestiary.push(id);
    localStorage.setItem('emberdeep_codex', JSON.stringify(c));
  } catch (e) {}
}

/* ---------- player turn ---------- */
function busy() { return G.time < G.busyUntil; }
function tryMove(dx, dy) {
  const r = G.run, p = r.player, W = G.world;
  p.face = { x: dx, y: dy };
  const nx = p.x + dx, ny = p.y + dy;
  const e = enemyAt(nx, ny);
  if (e) { meleeAttack(e, 1); endPlayerTurn(); return; }
  const t = tileAt(nx, ny);
  if (t === TL.SECRET) {
    setTile(nx, ny, TL.FLOOR);
    AUD.sfx('secret'); addShake(3);
    burst(nx, ny, '#8d8271', 14, 3);
    addMsg('The wall is a door that forgot. Behind it: rooms that were never allowed.', 'lore');
    endPlayerTurn(); return;
  }
  const prop = propAt(nx, ny);
  if (prop && (prop.solid || prop.t === 'chest' || prop.t === 'lockedchest' || prop.t === 'npc' || prop.t === 'pedestal')) { bumpProp(prop); endPlayerTurn(); return; }
  if (SOLID(t)) {
    if (t === TL.STAIRS) bumpStairs();
    else if (t === TL.CRATE) { const cp = propAt(nx, ny); if (cp) bumpProp(cp); else AUD.sfx('error'); }
    else AUD.sfx('error');
    return;
  }
  p.x = nx; p.y = ny;
  AUD.sfx('step');
  afterMove();
  endPlayerTurn();
}
function afterMove() {
  const r = G.run, p = r.player, W = G.world;
  const t = tileAt(p.x, p.y);
  if (t === TL.LAVA) {
    damagePlayer(4 + r.floor, 'the ember-floor');
    if (r.player.hp > 0) addMsg('The floor is molten. Step wisely.', 'bad');
  }
  /* lore pickup */
  const loreProp = propAt(p.x, p.y);
  if (loreProp && loreProp.t === 'lore') {
    loreProp.dead = true;
    r.lore.push(loreProp.loreId); saveCodex();
    const L = LORE[loreProp.loreId];
    addMsg('Lore recovered: "' + L.t + '"  (read it in the Codex — C)', 'lore');
    AUD.sfx('pick'); burst(p.x, p.y, '#d9a441', 12, 2);
  }
  /* ember trigger */
  if (loreProp && loreProp.t === 'ember') { loreProp.dead = true; startDialog('endingChoice'); return; }
  /* boss trigger */
  if (W.bossRoom && !G.run.flags['boss_' + W.def.boss]) {
    const br = W.bossRoom;
    if (p.x >= br.x - 1 && p.x <= br.x + br.w && p.y >= br.y - 1 && p.y <= br.y + br.h) {
      const e = enemyAt0(W.def.boss);
      if (e && e.hp > 0) { G.run.flags['boss_' + W.def.boss] = 'seen'; startDialog('boss_' + W.def.boss); return; }
    }
  }
}
function enemyAt0(id) {
  for (const e of G.world.enemies) if (e.id === id && e.hp > 0) return e;
  return null;
}
function actWait() { addMsg('You hold still and listen.', 'sys'); endPlayerTurn(); }

function endPlayerTurn() {
  const r = G.run, p = r.player;
  G.busyUntil = G.time + 0.16;
  r.turn++;
  /* cooldowns & buffs & slow regen */
  for (const k of [1, 2, 3]) if (p.cds[k] > 0) p.cds[k]--;
  if (p.buffs.atk > 0) p.buffs.atk--;
  const s = pstat();
  if (p.mp < s.maxmp) p.mp++;
  /* enemies act */
  for (const e of G.world.enemies) {
    if (e.hp <= 0) continue;
    enemyTurn(e);
    if (r.player.hp <= 0) break;
  }
  computeFOV(8);
  UI.hud();
}

function useAbility(i) {
  const r = G.run, p = r.player;
  const key = String(i + 1);
  const abId = CLASSES[r.cls].abilities[i];
  const ab = ABIL[abId];
  if (!ab) return;
  if (p.cds[key] > 0) { addMsg(ab.name + ' is not ready (' + p.cds[key] + ').', 'sys'); AUD.sfx('error'); return; }
  if (p.mp < ab.mp) { addMsg('Not enough focus for ' + ab.name + '.', 'sys'); AUD.sfx('error'); return; }
  const f = p.face;
  switch (abId) {
    case 'cleave': {
      let hit = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const e = enemyAt(p.x + dx, p.y + dy);
        if (e) { meleeAttack(e, 1.4, 'cleave'); hit++; }
      }
      if (!hit) addMsg('Cleave cuts only air.', 'sys');
      addShake(4); break;
    }
    case 'warcry':
      p.buffs.atk = 5; addMsg('Your roar shakes dust from the ceiling. (+40% attack)', 'good');
      burst(p.x, p.y, '#e8712a', 16, 3); AUD.sfx('boss'); break;
    case 'bulwark':
      p.shield = Math.round(0.35 * pstat().maxhp);
      addMsg('Pale light hardens into a shield around you.', 'good'); AUD.sfx('frost'); break;
    case 'twin': {
      const e = enemyAt(p.x + f.x, p.y + f.y);
      if (!e) { addMsg('Nothing within reach of both fangs.', 'sys'); AUD.sfx('error'); return; }
      meleeAttack(e, 0.8, 'twin');
      if (e.hp > 0) meleeAttack(e, 0.8, 'twin');
      break;
    }
    case 'venom': {
      const e = enemyAt(p.x + f.x, p.y + f.y);
      if (!e) { addMsg('No target to venom.', 'sys'); AUD.sfx('error'); return; }
      meleeAttack(e, 0.6, 'venom');
      if (e.hp > 0) { e.poison = 5; addMsg(ENEMIES[e.id].name + ' is venomed.', 'good'); }
      break;
    }
    case 'shadowstep': {
      let moved = 0;
      for (let i = 0; i < 3; i++) {
        const nx = p.x + f.x, ny = p.y + f.y;
        if (isBlocked(nx, ny)) break;
        p.x = nx; p.y = ny; moved++;
      }
      if (moved) { burst(p.x, p.y, '#46523f', 12, 2); AUD.sfx('shoot'); afterMove(); }
      else { addMsg('Nowhere to slip to.', 'sys'); AUD.sfx('error'); return; }
      break;
    }
    case 'fireball': {
      AUD.sfx('fire');
      let tx = p.x, ty = p.y, hitE = null;
      for (let i = 1; i <= 8; i++) {
        const nx = p.x + f.x * i, ny = p.y + f.y * i;
        if (!walkable(nx, ny)) break;
        tx = nx; ty = ny;
        const e = enemyAt(nx, ny);
        if (e) { hitE = e; break; }
      }
      projectile(p.x, p.y, tx, ty, '#e8712a');
      if (hitE) meleeAttack(hitE, 2.2, 'emberlance');
      else addMsg('The emberlance scorches empty air.', 'sys');
      break;
    }
    case 'frostnova': {
      AUD.sfx('frost'); addShake(4);
      burst(p.x, p.y, '#7fb0c9', 22, 3);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const e = enemyAt(p.x + dx, p.y + dy);
        if (e) { damageEnemy(e, Math.max(1, Math.round(pstat().atk * 0.8)), {}); if (e.hp > 0) e.freeze = 2; }
      }
      break;
    }
    case 'mend':
      healPlayer(0.3 * pstat().maxhp);
      burst(p.x, p.y, '#7da87d', 14, 2); break;
  }
  p.mp -= ab.mp;
  p.cds[key] = ab.cd;
  endPlayerTurn();
}

/* ---------- props & interaction ---------- */
function bumpProp(prop) {
  const r = G.run;
  switch (prop.t) {
    case 'crate': {
      prop.dead = true;
      setTile(prop.x, prop.y, TL.FLOOR);
      AUD.sfx('hit'); burst(prop.x, prop.y, '#8a6d3b', 10, 2.5);
      grantLoot(prop.loot);
      break;
    }
    case 'chest':
      prop.dead = true; AUD.sfx('door');
      grantLoot(prop.loot);
      break;
    case 'lockedchest':
      if (r.keys > 0) { r.keys--; prop.dead = true; AUD.sfx('door'); grantLoot(prop.loot); addMsg('The key turns. Whatever was worth locking is yours.', 'good'); }
      else { addMsg('Locked. The key is somewhere on this floor.', 'sys'); AUD.sfx('error'); }
      break;
    case 'npc': npcTalk(prop); break;
    case 'shrine': shrineUse(prop); break;
    case 'fountain': fountainUse(prop); break;
    case 'brazier': brazierUse(prop); break;
    case 'pedestal':
      if (prop.item && !prop.taken) {
        prop.taken = true; invAdd(prop.item, 1);
        addMsg('You take ' + ITEMS[prop.item].name + '.', 'lore'); AUD.sfx('pick');
      } else addMsg('The pedestal is empty and cold.', 'sys');
      break;
    case 'ember':
      prop.dead = true; startDialog('endingChoice'); break;
    default: break;
  }
  UI.hud();
}
function grantLoot(loot) {
  const r = G.run;
  if (!loot) return;
  if (loot.gold) { r.gold += loot.gold; fxText(r.player.x, r.player.y - 0.5, '+' + loot.gold + 'g', '#d9a441'); AUD.sfx('gold'); }
  if (loot.key) { r.keys++; addMsg('A floor key. Heavy, official, useless upstairs.', 'good'); AUD.sfx('pick'); }
  if (loot.item) {
    invAdd(loot.item, 1);
    addMsg('You found: ' + ITEMS[loot.item].name + '.', 'good'); AUD.sfx('pick');
  }
}
function shrineUse(prop) {
  if (prop.used) { addMsg('The shrine\u2019s candles are spent.', 'sys'); return; }
  prop.used = true;
  if (chance(0.6)) {
    G.run.player.maxhp += 3;
    healPlayer(0.5 * pstat().maxhp);
    addMsg('The shrine accepts your warmth. Something small and permanent grows in your chest. (+3 max health)', 'good');
  } else {
    damagePlayer(Math.round(6 + G.run.floor), 'the shrine\u2019s cold');
    addMsg('The shrine takes more than it gives.', 'bad');
  }
  AUD.sfx(chance(0.6) ? 'heal' : 'hurt');
}
function fountainUse(prop) {
  if (prop.used) { addMsg('The fountain is dry of magic now.', 'sys'); return; }
  prop.used = true;
  healPlayer(pstat().maxhp);
  G.run.player.mp = pstat().maxmp;
  addMsg('You drink. The water tastes of the last good year.', 'good');
  AUD.sfx('heal'); burst(prop.x, prop.y, '#7fb0c9', 16, 2);
}
function brazierUse(prop) {
  if (prop.used) { addMsg('The brazier\u2019s fire is banked to embers.', 'sys'); return; }
  prop.used = true;
  G.run.player.mp = pstat().maxmp;
  addMsg('You warm your hands. Your focus returns.', 'good');
  AUD.sfx('heal');
}
function bumpStairs() {
  const r = G.run;
  if (r.floor >= 9) { addMsg('The last stair ends in raw light. The Ember is here.', 'lore'); return; }
  if (r.floor < 9 && FLOORS[r.floor - 1].boss && enemyAt0(FLOORS[r.floor - 1].boss)) {
    addMsg('Something holds the stair. Its voice is in the dark, patient.', 'bad'); AUD.sfx('error'); return;
  }
  descend();
}
function descend() {
  const r = G.run;
  r.floor++;
  AUD.sfx('stairs');
  genFloor(r.floor);
  placePlayerAtStart();
  computeFOV(8);
  const def = FLOORS[r.floor - 1];
  addMsg('— ' + def.name + ' —', 'lore');
  addMsg(def.arrive, 'sys');
  if (KEEPER_WHISPERS[r.floor]) addMsg('The Keeper murmurs: "' + KEEPER_WHISPERS[r.floor] + '"', 'lore');
  AUD.startMusic(r.floor - 1);
  saveRun();
  UI.hud();
}

/* ---------- NPCs ---------- */
function npcTalk(prop) {
  const r = G.run;
  if (prop.npc === 'aldric') {
    if (r.flags.aldricDone) startDialog('aldricDone');
    else if (invCount('aldricblade') > 0) startDialog('aldric2');
    else if (r.flags.aldricQuest) startDialog('aldricBusy');
    else startDialog('aldric1');
  } else if (prop.npc === 'queen') {
    if (!r.flags.queenMet) { r.flags.queenMet = true; startDialog('queen1'); }
    else if (invCount('lament') > 0 && !r.flags.queenSong) startDialog('queen2');
    else addMsg('Queen Morwen holds the door. Her hands do not tremble.', 'lore');
  } else if (prop.npc === 'miren' || prop.npc === 'hob') {
    openShop(prop.npc);
  }
  AUD.sfx('talk');
}

/* ---------- enemy AI ---------- */
function enemyTurn(e) {
  const d = ENEMIES[e.id], p = G.run.player, r = G.run;
  if (e.hurtT > 0) e.hurtT -= 0.16;
  if (e.poison > 0) {
    e.poison--;
    damageEnemy(e, 3 + Math.floor(r.lvl / 2), {});
    if (e.hp <= 0) return;
  }
  if (e.freeze > 0) { e.freeze--; return; }
  if (e.stun > 0) { e.stun--; return; }
  const dd = dist(e.x, e.y, p.x, p.y);
  const los = hasLOS(e.x, e.y, p.x, p.y);
  if (!e.awake) {
    if ((los && dd <= 8) || dd <= 2) {
      e.awake = true;
      if (d.boss && r.flags['boss_' + e.id] === 'seen') { /* intro already shown */ }
      fxText(e.x, e.y - 0.5, '!', '#f5a03c');
    } else { wander(e); return; }
  }
  /* ranged keepers */
  if (d.beh === 'ranged') {
    if (los && dd >= 2 && dd <= 7) {
      if (e.cd <= 0) { shootAt(e, d.special === 'leech' ? 0.9 : 0.8); e.cd = 3; return; }
      e.cd--;
    } else if (dd <= 1) { attackPlayer(e, 1); return; }
    else { wander(e); return; }
  }
  /* boss specials */
  if (d.boss && d.special) {
    e.specCd = (e.specCd || 2) - 1;
    if (e.specCd <= 0) {
      if (bossSpecial(e) ) return;
    }
  }
  if (dd <= 1.05) { attackPlayer(e, 1); return; }
  stepToward(e, p.x, p.y);
}
function wander(e) {
  if (chance(0.3)) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const [dx, dy] = pick(dirs);
    stepEnemy(e, dx, dy);
  }
}
function shootAt(e, mult) {
  const p = G.run.player;
  projectile(e.x, e.y, p.x, p.y, ENEMIES[e.id].special === 'leech' ? '#4a3a55' : '#8d8271');
  AUD.sfx('shoot');
  const dmg = Math.max(1, Math.round(e.atk * mult * rf(0.85, 1.15)) - Math.floor(pstat().def / 2));
  damagePlayer(dmg, ENEMIES[e.id].name);
  if (ENEMIES[e.id].special === 'leech' && e.hp > 0) {
    const h = Math.round(dmg / 2);
    e.hp = Math.min(e.maxhp, e.hp + h);
    fxText(e.x, e.y, '+' + h, '#7da87d');
  }
}
function bossSpecial(e) {
  const d = ENEMIES[e.id], p = G.run.player;
  const dd = dist(e.x, e.y, p.x, p.y);
  const los = hasLOS(e.x, e.y, p.x, p.y);
  e.specCd = 5;
  switch (d.special) {
    case 'choir':
      if (dd <= 4 && los) {
        AUD.sfx('boss'); addShake(6);
        fxText(e.x, e.y - 0.6, 'the choir tunes', '#9fd0e8');
        damagePlayer(Math.max(1, Math.round(e.atk * 0.8) - 1), 'the Bone Cantor');
        if (G.run.player.hp > 0 && chance(0.35)) { G.run.player.stunTurns = 1; addMsg('The note reaches your bones. You forget to move.', 'bad'); }
        return true;
      }
      return false;
    case 'quake':
      if (dd <= 1.2) {
        AUD.sfx('boom'); addShake(9);
        damagePlayer(Math.max(1, Math.round(e.atk * 0.9) - 1), 'Grelld Maw');
        return true;
      }
      return false;
    case 'volley':
      if (los && dd <= 8) {
        for (let i = 0; i < 3; i++) shootAt(e, 0.55);
        return true;
      }
      return false;
    case 'flamer': {
      AUD.sfx('fire'); addShake(5);
      burst(e.x, e.y, '#e8712a', 26, 4);
      let hit = false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        if (p.x === e.x + dx && p.y === e.y + dy) { damagePlayer(Math.max(1, Math.round(e.atk * 0.75)), 'Ashen Sentinel Prime'); hit = true; }
      }
      return hit || dd <= 1.2;
    }
    case 'leech':
      if (los && dd <= 7) { shootAt(e, 0.9); return true; }
      return false;
    case 'veil':
      if (dd <= 1.2) {
        e.hp = Math.min(e.maxhp, e.hp + Math.round(e.maxhp * 0.04));
        fxText(e.x, e.y, 'the veil mends him', '#9fd0e8');
        damagePlayer(Math.max(1, Math.round(e.atk * 0.8)), 'Sir Corwin');
        return true;
      }
      return false;
    case 'ember': {
      AUD.sfx('fire'); addShake(7);
      burst(e.x, e.y, '#f5a03c', 30, 4.5);
      if (dd <= 2) { damagePlayer(Math.max(1, Math.round(e.atk * 0.85) - 1), 'The Hollow King'); return true; }
      if (los && dd <= 7) { projectile(e.x, e.y, p.x, p.y, '#e8712a'); damagePlayer(Math.max(1, Math.round(e.atk * 0.6)), 'The Hollow King'); return true; }
      return false;
    }
  }
  return false;
}
function attackPlayer(e, mult) {
  e.lunge = { x: G.run.player.x - e.x, y: G.run.player.y - e.y, t: 0 };
  const dmg = Math.max(1, Math.round(e.atk * mult * rf(0.85, 1.15)) - Math.floor(pstat().def / 2));
  AUD.sfx('hit');
  damagePlayer(dmg, ENEMIES[e.id].name);
}
function stepToward(e, tx, ty) {
  const pass = ENEMIES[e.id].beh === 'pass';
  const dx = Math.sign(tx - e.x), dy = Math.sign(ty - e.y);
  const opts = [];
  if (Math.abs(tx - e.x) >= Math.abs(ty - e.y)) {
    if (dx) opts.push([dx, 0]); if (dy) opts.push([0, dy]);
  } else {
    if (dy) opts.push([0, dy]); if (dx) opts.push([dx, 0]);
  }
  opts.push([dx || (chance(0.5) ? 1 : -1), 0], [0, dy || 1]);
  for (const [ox, oy] of opts) {
    if (!ox && !oy) continue;
    if (stepEnemy(e, ox, oy, pass)) return true;
  }
  return false;
}
function stepEnemy(e, dx, dy, pass) {
  const p = G.run.player;
  const nx = e.x + dx, ny = e.y + dy;
  if (nx === p.x && ny === p.y) return false;
  if (enemyAt(nx, ny)) return false;
  const t = tileAt(nx, ny);
  if (pass) { if (t === TL.VOID) return false; }
  else {
    if (!walkable(nx, ny)) return false;
    if (t === TL.LAVA) return false;
    const prop = propAt(nx, ny);
    if (prop && prop.solid) return false;
  }
  e.x = nx; e.y = ny;
  return true;
}