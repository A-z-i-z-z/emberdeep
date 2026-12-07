/* ================= 05 · WORLD GENERATION & SIGHT ================= */
function tileAt(x, y) {
  const W = G.world;
  if (!W || x < 0 || y < 0 || x >= W.w || y >= W.h) return TL.VOID;
  return W.tiles[y * W.w + x];
}
function setTile(x, y, t) { const W = G.world; if (W && x >= 0 && y >= 0 && x < W.w && y < W.h) W.tiles[y * W.w + x] = t; }
function propAt(x, y) {
  const W = G.world; if (!W) return null;
  for (const p of W.props) if (!p.dead && p.x === x && p.y === y) return p;
  return null;
}
function enemyAt(x, y) {
  const W = G.world; if (!W) return null;
  for (const e of W.enemies) if (e.hp > 0 && e.x === x && e.y === y) return e;
  return null;
}
function isBlocked(x, y, passWalls) {
  const t = tileAt(x, y);
  if (SOLID(t) && !passWalls) return true;
  if (t === TL.VOID) return true;
  const p = propAt(x, y);
  if (p && p.solid) return true;
  return !!enemyAt(x, y);
}
function walkable(x, y, passWalls) {
  const t = tileAt(x, y);
  if (passWalls) return t !== TL.VOID;
  return t !== TL.VOID && t !== TL.WALL && t !== TL.SECRET && t !== TL.DOOR && t !== TL.PILLAR &&
         t !== TL.GRAVE && t !== TL.CRATE && t !== TL.BRAZIER && t !== TL.SHRINE && t !== TL.FOUNTAIN;
}

/* ---------- generation ---------- */
function genFloor(n) {
  const def = FLOORS[n - 1];
  RNG = mulberry32((G.run.seed + n * 7919) >>> 0);
  const W = {
    w: def.w, h: def.h, tiles: new Uint8Array(def.w * def.h).fill(TL.WALL),
    rooms: [], props: [], enemies: [], seen: new Uint8Array(def.w * def.h),
    vis: new Uint8Array(def.w * def.h), glow: [], floorNum: n, def,
  };
  G.world = W;

  /* rooms */
  const [rMin, rMax] = def.rooms;
  const target = ri(rMin, rMax);
  let tries = 0;
  while (W.rooms.length < target && tries < 500) {
    tries++;
    const rw = ri(5, 9), rh = ri(4, 7);
    const x = ri(2, W.w - rw - 3), y = ri(2, W.h - rh - 3);
    const r = { x, y, w: rw, h: rh, cx: x + (rw >> 1), cy: y + (rh >> 1) };
    let ok = true;
    for (const o of W.rooms) {
      if (x < o.x + o.w + 1 && x + rw + 1 > o.x && y < o.y + o.h + 1 && y + rh + 1 > o.y) { ok = false; break; }
    }
    if (ok) W.rooms.push(r);
  }
  /* carve rooms */
  for (const r of W.rooms) for (let yy = r.y; yy < r.y + r.h; yy++) for (let xx = r.x; xx < r.x + r.w; xx++) setTile(xx, yy, TL.FLOOR);
  /* corridors: chain rooms + a couple of loops */
  const order = W.rooms.slice().sort((a, b) => dist2(a.cx, a.cy, W.rooms[0].cx, W.rooms[0].cy) - dist2(b.cx, b.cy, W.rooms[0].cx, W.rooms[0].cy));
  for (let i = 1; i < order.length; i++) carveCorridor(order[i - 1], order[i]);
  for (let i = 0; i < 2 && order.length > 3; i++) carveCorridor(pick(order), pick(order));

  function carveCorridor(a, b) {
    let x = a.cx, y = a.cy;
    const horizFirst = chance(0.5);
    const stepX = () => { while (x !== b.cx) { x += Math.sign(b.cx - x); dig(x, y); } };
    const stepY = () => { while (y !== b.cy) { y += Math.sign(b.cy - y); dig(x, y); } };
    if (horizFirst) { stepX(); stepY(); } else { stepY(); stepX(); }
  }
  function dig(x, y) { if (tileAt(x, y) === TL.WALL) setTile(x, y, TL.FLOOR); }

  const startRoom = W.rooms[0];
  const start = { x: startRoom.cx, y: startRoom.cy };
  /* stairs room: farthest from start */
  let stairsRoom = W.rooms[1] || startRoom, best = -1;
  for (const r of W.rooms) {
    const d = dist2(r.cx, r.cy, start.x, start.y);
    if (d > best) { best = d; stairsRoom = r; }
  }
  W.start = start; W.stairsRoom = stairsRoom;

  /* hazards & decor */
  for (const r of W.rooms) {
    const area = r.w * r.h;
    if (def.hazard === 'water' || def.hazard === 'lava') {
      const blobs = ri(1, 3);
      for (let i = 0; i < blobs; i++) {
        const bx = ri(r.x + 1, r.x + r.w - 2), by = ri(r.y + 1, r.y + r.h - 2);
        const rad = rf(1, 2.2);
        for (let yy = by - 2; yy <= by + 2; yy++) for (let xx = bx - 2; xx <= bx + 2; xx++) {
          if (xx < r.x || yy < r.y || xx >= r.x + r.w || yy >= r.y + r.h) continue;
          if (dist(xx, yy, bx, by) <= rad) setTile(xx, yy, def.hazard === 'lava' ? TL.LAVA : TL.WATER);
        }
      }
    }
    if (def.hazard === 'bones' || def.hazard === 'rubble') {
      for (let i = 0; i < Math.floor(area / 9); i++) {
        const xx = ri(r.x, r.x + r.w - 1), yy = ri(r.y, r.y + r.h - 1);
        if (tileAt(xx, yy) === TL.FLOOR) setTile(xx, yy, def.hazard === 'bones' ? TL.BONES : TL.RUBBLE);
      }
    }
    if (def.hazard === 'bones') for (let i = 0; i < 2; i++) {
      const xx = ri(r.x, r.x + r.w - 1), yy = ri(r.y, r.y + r.h - 1);
      if (tileAt(xx, yy) === TL.FLOOR && !(xx === start.x && yy === start.y)) setTile(xx, yy, TL.GRAVE);
    }
    if (area >= 24 && chance(0.6)) { // pillars
      setTile(r.x + 1, r.y + 1, TL.PILLAR); setTile(r.x + r.w - 2, r.y + r.h - 2, TL.PILLAR);
    }
    /* torches on room edges */
    for (let xx = r.x; xx < r.x + r.w; xx += 3) {
      if (tileAt(xx, r.y - 1) === TL.WALL) addTorch(xx, r.y - 1);
      if (tileAt(xx, r.y + r.h) === TL.WALL) addTorch(xx, r.y + r.h);
    }
    if (chance(0.35)) addProp({ t: 'brazier', x: ri(r.x + 1, r.x + r.w - 2), y: ri(r.y + 1, r.y + r.h - 2), solid: true, used: false });
  }
  function addTorch(x, y) { W.props.push({ t: 'torch', x, y, solid: false, dead: false }); }
  function addProp(p) { p.dead = false; W.props.push(p); }

  /* crates */
  for (const r of W.rooms) {
    if (r === startRoom) continue;
    const n = ri(0, 2);
    for (let i = 0; i < n; i++) {
      const xx = ri(r.x, r.x + r.w - 1), yy = ri(r.y, r.y + r.h - 1);
      if (tileAt(xx, yy) === TL.FLOOR) {
        setTile(xx, yy, TL.CRATE);
        const roll = RNG();
        let loot;
        if (roll < 0.5) loot = { gold: ri(6, 14) + n * 4 };
        else if (roll < 0.75) loot = { item: pick(['potion', 'ether', 'potion', 'scrollflame']) };
        else loot = { item: pickFloorItem(n) };
        addProp({ t: 'crate', x: xx, y: yy, loot, dead: false });
      }
    }
  }
  /* keys: guarantee two key-crates on this floor */
  for (let k = 0; k < 2; k++) {
    for (let a = 0; a < 60; a++) {
      const r = pick(W.rooms), xx = ri(r.x, r.x + r.w - 1), yy = ri(r.y, r.y + r.h - 1);
      if (tileAt(xx, yy) === TL.FLOOR && !propAt(xx, yy)) {
        setTile(xx, yy, TL.CRATE); addProp({ t: 'crate', x: xx, y: yy, loot: { key: 1 }, dead: false }); break;
      }
    }
  }
  /* chests: one ordinary, one locked */
  for (let k = 0; k < 2; k++) {
    for (let a = 0; a < 60; a++) {
      const r = pick(W.rooms), xx = ri(r.x, r.x + r.w - 1), yy = ri(r.y, r.y + r.h - 1);
      if (tileAt(xx, yy) === TL.FLOOR && !propAt(xx, yy) && !(xx === start.x && yy === start.y)) {
        addProp({ t: k === 0 ? 'chest' : 'lockedchest', x: xx, y: yy, solid: true, dead: false,
          loot: k === 0 ? { item: pickFloorItem(n + 1), gold: ri(10, 25) } : { item: pickRingItem(), gold: ri(25, 50) } });
        break;
      }
    }
  }
  /* shrine & fountain */
  {
    const r = pick(W.rooms.filter(r => r !== startRoom)) || startRoom;
    addProp({ t: 'shrine', x: r.cx, y: r.cy, solid: true, used: false, dead: false });
    if ((n === 2 || n === 7) && W.rooms.length > 2) {
      const r2 = pick(W.rooms);
      addProp({ t: 'fountain', x: r2.cx, y: r2.cy, solid: true, used: false, dead: false });
    }
  }
  /* lore stones: 3 per floor */
  const loreIds = Object.keys(LORE).filter(id => id.startsWith('f' + n + '_'));
  for (const id of loreIds) {
    for (let a = 0; a < 80; a++) {
      const r = pick(W.rooms), xx = ri(r.x, r.x + r.w - 1), yy = ri(r.y, r.y + r.h - 1);
      if (tileAt(xx, yy) === TL.FLOOR && !propAt(xx, yy) && !(xx === start.x && yy === start.y)) {
        addProp({ t: 'lore', x: xx, y: yy, loreId: id, dead: false }); break;
      }
    }
  }
  /* secret room with the Queen's Lament (floor 8) */
  if (n === 8) placeSecretRoom(stairsRoom, { t: 'pedestal', x: 0, y: 0, item: 'lament', dead: false });

  /* NPCs & merchants */
  if (def.npc === 'aldric') {
    placeNpc('aldric', W.rooms);
    /* his blade: hidden in a chest somewhere on this floor */
    for (let a = 0; a < 80; a++) {
      const r = pick(W.rooms);
      const xx = ri(r.x, r.x + r.w - 1), yy = ri(r.y, r.y + r.h - 1);
      if (tileAt(xx, yy) === TL.FLOOR && !propAt(xx, yy) && !(xx === start.x && yy === start.y)) {
        addProp({ t: 'chest', x: xx, y: yy, solid: true, dead: false, loot: { item: 'aldricblade' } });
        break;
      }
    }
  }
  if (def.npc === 'queen') placeNpc('queen', W.rooms);
  if (def.merchant) placeNpc(def.merchant, W.rooms);

  /* stairs (not on boss floors until boss dies; floor 9 has none) */
  if (n < 9) {
    setTile(stairsRoom.cx, stairsRoom.cy, TL.STAIRS);
    W.stairs = { x: stairsRoom.cx, y: stairsRoom.cy };
  }

  /* enemies */
  const pool = def.pool;
  for (let i = 0; i < def.count; i++) {
    for (let a = 0; a < 60; a++) {
      const r = W.rooms[ri(1, W.rooms.length - 1)] || startRoom;
      const xx = ri(r.x, r.x + r.w - 1), yy = ri(r.y, r.y + r.h - 1);
      if (walkable(xx, yy) && !propAt(xx, yy) && !enemyAt(xx, yy) && !(xx === start.x && yy === start.y) && tileAt(xx, yy) !== TL.STAIRS) {
        spawnEnemy(pick(pool), xx, yy, n); break;
      }
    }
  }
  /* boss */
  if (def.boss) {
    const br = stairsRoom;
    const bx = clamp(br.cx + 1, 1, W.w - 2), by = br.cy;
    spawnEnemy(def.boss, bx, by, n);
    W.bossRoom = br;
  }
  return W;
}

function placeSecretRoom(room, extra) {
  const W = G.world;
  /* find a wall tile adjacent to the room's edge, carve 4x4 behind */
  for (let a = 0; a < 200; a++) {
    const side = ri(0, 3);
    let wx, wy;
    if (side === 0) { wx = ri(room.x, room.x + room.w - 1); wy = room.y - 1; }
    else if (side === 1) { wx = ri(room.x, room.x + room.w - 1); wy = room.y + room.h; }
    else if (side === 2) { wx = room.x - 1; wy = ri(room.y, room.y + room.h - 1); }
    else { wx = room.x + room.w; wy = ri(room.y, room.y + room.h - 1); }
    if (wx < 1 || wy < 1 || wx >= W.w - 5 || wy >= W.h - 5) continue;
    if (tileAt(wx, wy) !== TL.WALL) continue;
    let clear = true;
    for (let yy = wy - 1; yy <= wy + 4 && clear; yy++) for (let xx = wx - 1; xx <= wx + 4 && clear; xx++)
      if (xx < 1 || yy < 1 || xx >= W.w - 1 || yy >= W.h - 1 || tileAt(xx, yy) !== TL.WALL) clear = false;
    if (!clear) continue;
    for (let yy = wy; yy < wy + 4; yy++) for (let xx = wx; xx < wx + 4; xx++) setTile(xx, yy, TL.FLOOR);
    setTile(wx, wy, TL.SECRET);
    const px = wx + 1, py = wy + 1;
    extra.x = px; extra.y = py;
    W.props.push(extra);
    W.secret = { x: wx, y: wy };
    /* one guard */
    spawnEnemy(pick(FLOORS[W.floorNum - 1].pool), px + 2, py + 2, W.floorNum);
    return true;
  }
  return false;
}

function placeNpc(kind, rooms) {
  const W = G.world;
  for (let a = 0; a < 80; a++) {
    const r = pick(rooms);
    const xx = r.cx, yy = r.cy;
    if (walkable(xx, yy) && !propAt(xx, yy) && tileAt(xx, yy) === TL.FLOOR) {
      W.props.push({ t: 'npc', npc: kind, x: xx, y: yy, solid: true, dead: false });
      return;
    }
  }
}

function pickFloorItem(tier) {
  const pool = tier <= 1 ? ['rustyblade', 'padded', 'dagger'] :
               tier <= 2 ? ['ironsword', 'chain', 'dagger', 'potion'] :
               tier <= 3 ? ['knightsword', 'ashdagger', 'plate', 'pyrestaff'] :
               ['emberblade', 'embermail', 'pyrestaff'];
  return pick(pool);
}
function pickRingItem() { return pick(['ringvigor', 'ringpower', 'ringswift', 'ringpale']); }

function spawnEnemy(id, x, y, floorNum) {
  const d = ENEMIES[id];
  const diff = G.run.diff;
  let hp = d.hp, atk = d.atk;
  if (diff === 'story') { hp = Math.round(hp * 0.85); }
  if (diff === 'nightmare') { hp = Math.round(hp * 1.18); atk = Math.round(atk * 1.2); }
  const e = {
    id, x, y, rx: x, ry: y, hp, maxhp: hp, atk, awake: false, dead: false,
    stun: 0, freeze: 0, poison: 0, cd: ri(0, 2), lunge: 0, hurtT: 0, phase: 1,
    boss: !!d.boss, gold: d.gold ? ri(d.gold[0], d.gold[1]) : 0,
  };
  G.world.enemies.push(e);
  return e;
}

/* ---------- field of view ---------- */
function computeFOV(R) {
  const W = G.world, p = G.run.player;
  W.vis.fill(0);
  const cast = (dx, dy) => {
    let x = p.x + 0.5, y = p.y + 0.5;
    const step = 0.25;
    for (let d = 0; d < R; d += step) {
      const cx = Math.floor(x), cy = Math.floor(y);
      if (cx < 0 || cy < 0 || cx >= W.w || cy >= W.h) break;
      const i = cy * W.w + cx;
      W.vis[i] = 1; W.seen[i] = 1;
      const t = W.tiles[i];
      if (t === TL.WALL || t === TL.SECRET || t === TL.PILLAR) break;
      x += dx * step; y += dy * step;
    }
  };
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8;
    cast(Math.cos(a), Math.sin(a));
  }
  /* soften: also mark direct neighbors */
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const cx = p.x + dx, cy = p.y + dy;
    if (cx >= 0 && cy >= 0 && cx < W.w && cy < W.h) { W.vis[cy * W.w + cx] = 1; W.seen[cy * W.w + cx] = 1; }
  }
}