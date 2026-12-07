/* ================= 08 · RENDERER ================= */
let ctx = null, lightCv = null, lightCtx = null, vignette = null;

function initCanvas() {
  const cv = $('game');
  cv.width = CW; cv.height = CH;
  ctx = cv.getContext('2d');
  lightCv = mkC(CW, CH); lightCtx = lightCv.getContext('2d');
  /* vignette cache */
  vignette = mkC(CW, CH);
  const vg = vignette.getContext('2d');
  const gr = vg.createRadialGradient(CW / 2, CH / 2, CH * 0.32, CW / 2, CH / 2, CH * 0.78);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(2,2,4,0.55)');
  vg.fillStyle = gr; vg.fillRect(0, 0, CW, CH);
}
function themeSprites() {
  const th = FLOORS[G.world.floorNum - 1].theme;
  if (!SPR.themes[th]) SPR.themes[th] = buildTheme(PALS[th]);
  return SPR.themes[th];
}

function updateFx(dt) {
  const F = G.fx;
  for (let i = F.parts.length - 1; i >= 0; i--) {
    const p = F.parts[i];
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 1.5 * dt;
    if (p.t > p.life) F.parts.splice(i, 1);
  }
  for (let i = F.texts.length - 1; i >= 0; i--) {
    const t = F.texts[i];
    t.t += dt; t.y -= dt * 0.9;
    if (t.t > 1.1) F.texts.splice(i, 1);
  }
  for (let i = F.projs.length - 1; i >= 0; i--) {
    const p = F.projs[i];
    p.t += dt / 0.16;
    if (p.t >= 1) F.projs.splice(i, 1);
  }
  if (G.hurtFlash > 0) G.hurtFlash -= dt * 1.4;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 22);
}

function render(dt) {
  G.time += dt;
  if (G.run && G.run !== null && (G.screen === 'play' || G.screen === 'dialog' || G.screen === 'inv' || G.screen === 'shop' || G.screen === 'codex' || G.screen === 'menu')) G.run.time += dt;
  updateFx(dt);
  /* animation interpolation */
  if (G.run && G.world) {
    const p = G.run.player;
    p.rx = lerp(p.rx, p.x, Math.min(1, dt * 14)); p.ry = lerp(p.ry, p.y, Math.min(1, dt * 14));
    for (const e of G.world.enemies) {
      e.rx = lerp(e.rx, e.x, Math.min(1, dt * 12)); e.ry = lerp(e.ry, e.y, Math.min(1, dt * 12));
      if (e.lunge) { e.lunge.t += dt * 5; if (e.lunge.t > 1) e.lunge = null; }
    }
    if (p.lunge) { p.lunge.t += dt * 5; if (p.lunge.t > 1) p.lunge = null; }
    /* camera */
    const tx = clamp(p.rx * T + T / 2 - CW / 2, 0, Math.max(0, G.world.w * T - CW));
    const ty = clamp(p.ry * T + T / 2 - CH / 2, 0, Math.max(0, G.world.h * T - CH));
    if (G.camSnap) { G.cam.x = tx; G.cam.y = ty; G.camSnap = false; }
    else { G.cam.x = lerp(G.cam.x, tx, Math.min(1, dt * 8)); G.cam.y = lerp(G.cam.y, ty, Math.min(1, dt * 8)); }
  }
  ctx.clearRect(0, 0, CW, CH);
  if (!G.world || G.screen === 'title' || G.screen === 'class') { drawTitleBG(dt); return; }
  drawWorld();
}

function drawTitleBG(dt) {
  ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, CW, CH);
  /* warm floor glow */
  const gr = ctx.createRadialGradient(CW / 2, CH + 80, 60, CW / 2, CH + 80, CH * 0.9);
  gr.addColorStop(0, 'rgba(232,113,42,0.16)');
  gr.addColorStop(0.5, 'rgba(140,60,25,0.06)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, CW, CH);
  /* rising embers */
  if (G.embers.length < 90 && Math.random() < 0.5) {
    G.embers.push({ x: Math.random() * CW, y: CH + 10, vx: (Math.random() - 0.5) * 12, vy: -(18 + Math.random() * 40), t: 0, life: 3 + Math.random() * 4 });
  }
  for (let i = G.embers.length - 1; i >= 0; i--) {
    const e = G.embers[i];
    e.t += dt; e.x += e.vx * dt + Math.sin(e.t * 2 + e.y * 0.01) * 12 * dt; e.y += e.vy * dt;
    if (e.t > e.life || e.y < -10) { G.embers.splice(i, 1); continue; }
    const a = clamp(1 - e.t / e.life, 0, 1);
    ctx.fillStyle = 'rgba(232,113,42,' + (a * 0.7).toFixed(3) + ')';
    const s = e.t < 1 ? 2 : 2;
    ctx.fillRect(e.x, e.y, s, s);
  }
  ctx.drawImage(vignette, 0, 0);
}

function drawWorld() {
  const W = G.world, th = themeSprites(), p = G.run.player;
  const flick = 1 + 0.05 * Math.sin(G.time * 7.3) + 0.035 * Math.sin(G.time * 13.7 + 1.7);
  const frame = Math.floor(G.time * 2.2) % 2;
  let sx = 0, sy = 0;
  if (G.shake > 0) { sx = (Math.random() - 0.5) * G.shake; sy = (Math.random() - 0.5) * G.shake; }
  const cx = Math.round(G.cam.x - sx), cy = Math.round(G.cam.y - sy);
  const x0 = Math.max(0, Math.floor(cx / T)), y0 = Math.max(0, Math.floor(cy / T));
  const x1 = Math.min(W.w - 1, Math.ceil((cx + CW) / T)), y1 = Math.min(W.h - 1, Math.ceil((cy + CH) / T));

  /* --- tiles --- */
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * W.w + x;
      if (!W.seen[i]) continue;
      const t = W.tiles[i];
      const px = x * T - cx, py = y * T - cy;
      let spr = null, over = null;
      switch (t) {
        case TL.FLOOR: spr = th.floor[(x * 7 + y * 13) % 4]; break;
        case TL.RUBBLE: spr = th.floor[(x * 7 + y * 13) % 4]; over = th.rubble; break;
        case TL.BONES: spr = th.floor[(x * 7 + y * 13) % 4]; over = th.bones; break;
        case TL.WALL: spr = th.wall; break;
        case TL.SECRET: spr = th.wall; break;
        case TL.LAVA: spr = th.lava[frame]; break;
        case TL.WATER: spr = th.water[frame]; break;
        case TL.STAIRS: spr = th.stairs; break;
        case TL.DOOR: spr = th.door; break;
        case TL.DOOR_OPEN: spr = th.doorOpen; break;
        case TL.PILLAR: spr = th.pillar; break;
        case TL.GRAVE: spr = th.grave; break;
        case TL.CRATE: spr = th.crate; break;
        case TL.SHRINE: spr = th.shrine; break;
        case TL.FOUNTAIN: spr = th.fountain; break;
        case TL.BRAZIER: spr = th.brazier[frame]; break;
        default: break;
      }
      if (spr) ctx.drawImage(spr, px, py);
      if (over) ctx.drawImage(over, px, py);
      /* memory dimming */
      const b = W.vis[i] ? 1 : 0.38;
      if (b < 1) { ctx.fillStyle = 'rgba(4,3,7,' + (1 - b) * 0.8 + ')'; ctx.fillRect(px, py, T, T); }
    }
  }

  /* --- props --- */
  for (const pr of W.props) {
    if (pr.dead) continue;
    const px = pr.x * T - cx, py = pr.y * T - cy;
    if (px < -T * 2 || py < -T * 2 || px > CW + T || py > CH + T) continue;
    if (!W.vis[pr.y * W.w + pr.x] && !W.seen[pr.y * W.w + pr.x]) continue;
    switch (pr.t) {
      case 'torch': {
        ctx.fillStyle = '#4a3421'; ctx.fillRect(px + 14, py + 18, 4, 10);
        ctx.fillStyle = frame ? '#e8712a' : '#f5a03c'; ctx.fillRect(px + 12, py + 10, 8, 8);
        ctx.fillStyle = '#f7d489'; ctx.fillRect(px + 14, py + 8 - frame, 4, 5);
        break;
      }
      case 'chest': case 'lockedchest': {
        ctx.fillStyle = '#5d4229'; ctx.fillRect(px + 5, py + 10, 22, 14);
        ctx.fillStyle = '#6f5133'; ctx.fillRect(px + 7, py + 12, 18, 10);
        ctx.fillStyle = '#3a2a1a'; ctx.fillRect(px + 5, py + 15, 22, 2);
        if (pr.t === 'lockedchest') { ctx.fillStyle = '#d9a441'; ctx.fillRect(px + 14, py + 15, 4, 5); }
        break;
      }
      case 'npc': drawNpc(pr, px, py); break;
      case 'lore': {
        const glow = 0.5 + 0.3 * Math.sin(G.time * 3 + pr.x);
        ctx.fillStyle = '#6f6553'; ctx.fillRect(px + 11, py + 8, 10, 18);
        ctx.fillStyle = '#8d8271'; ctx.fillRect(px + 12, py + 10, 8, 14);
        ctx.fillStyle = 'rgba(217,164,65,' + glow.toFixed(2) + ')';
        ctx.fillRect(px + 13, py + 13, 6, 2); ctx.fillRect(px + 13, py + 17, 6, 2);
        break;
      }
      case 'pedestal': {
        ctx.fillStyle = '#4c4438'; ctx.fillRect(px + 9, py + 12, 14, 14);
        if (!pr.taken && pr.item) {
          const g2 = 0.6 + 0.3 * Math.sin(G.time * 2.4);
          ctx.fillStyle = 'rgba(169,138,217,' + g2.toFixed(2) + ')';
          ctx.fillRect(px + 12, py + 4, 8, 8); ctx.fillRect(px + 14, py + 2, 4, 3);
        }
        break;
      }
      case 'ember': {
        const g2 = 0.7 + 0.25 * Math.sin(G.time * 4);
        ctx.fillStyle = 'rgba(245,160,60,' + g2.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(px + 16, py + 16, 9 + Math.sin(G.time * 3) * 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#f7d489';
        ctx.beginPath(); ctx.arc(px + 16, py + 16, 4, 0, 7); ctx.fill();
        break;
      }
    }
  }

  /* --- enemies --- */
  for (const e of W.enemies) {
    if (e.hp <= 0) continue;
    const idx = e.y * W.w + e.x;
    if (!W.vis[idx]) continue;
    const d = ENEMIES[e.id];
    const size = d.boss ? 64 : 32;
    let ex = e.rx * T - cx + (T - size) / 2, ey = e.ry * T - cy + (T - size) / 2;
    if (e.lunge) {
      const k = Math.sin(Math.min(1, e.lunge.t) * Math.PI) * 7;
      ex += e.lunge.x * k; ey += e.lunge.y * k;
    }
    /* shadow */
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(ex + size / 2, ey + size - 3, size * 0.32, 4, 0, 0, 7); ctx.fill();
    const bob = d.boss ? Math.sin(G.time * 2 + e.x) * 2 : Math.sin(G.time * 3 + e.x * 2) * 1.2;
    ctx.save();
    if (e.hurtT > 0) ctx.filter = 'brightness(2.2)';
    else if (e.freeze > 0) ctx.filter = 'saturate(0.4) brightness(1.3) hue-rotate(180deg)';
    ctx.drawImage(SPR.ents[e.id] || SPR.ents.rat, ex, ey + bob, size, size);
    ctx.restore();
    /* hp bar */
    if (e.hp < e.maxhp) {
      const bw = d.boss ? 48 : 24;
      ctx.fillStyle = 'rgba(10,8,6,0.8)'; ctx.fillRect(ex + (size - bw) / 2, ey - 6, bw, 3);
      ctx.fillStyle = d.boss ? '#e8712a' : '#a03a2e';
      ctx.fillRect(ex + (size - bw) / 2, ey - 6, bw * clamp(e.hp / e.maxhp, 0, 1), 3);
    }
    if (e.poison > 0) { ctx.fillStyle = 'rgba(125,168,125,0.8)'; ctx.fillRect(ex + size - 6, ey + 2, 3, 3); }
  }

  /* --- player --- */
  {
    const px = p.rx * T - cx, py = p.ry * T - cy;
    let ox = 0, oy = 0;
    if (p.lunge) { const k = Math.sin(Math.min(1, p.lunge.t) * Math.PI) * 8; ox = p.lunge.x * k; oy = p.lunge.y * k; }
    const bob = Math.sin(G.time * 3.2) * 1.4;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(px + T / 2, py + T - 3, 10, 4, 0, 0, 7); ctx.fill();
    ctx.save();
    ctx.filter = G.hurtFlash > 0 ? 'brightness(1.9) sepia(0.5) hue-rotate(-30deg)' : 'none';
    ctx.drawImage(SPR.cls[G.run.cls], px + ox, py + oy + bob, T, T);
    ctx.restore();
  }

  /* --- projectiles --- */
  for (const pr of G.fx.projs) {
    const x = lerp(pr.x1, pr.x2, pr.t) * T - cx, y = lerp(pr.y1, pr.y2, pr.t) * T - cy;
    ctx.fillStyle = pr.col;
    ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(247,212,137,0.5)';
    ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill();
  }
  /* --- particles --- */
  for (const pt of G.fx.parts) {
    const a = clamp(1 - pt.t / pt.life, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.col;
    ctx.fillRect(pt.x * T - cx, pt.y * T - cy, 3, 3);
  }
  ctx.globalAlpha = 1;
  /* --- floating text --- */
  ctx.font = 'bold 13px Consolas, monospace';
  ctx.textAlign = 'center';
  for (const t of G.fx.texts) {
    const a = clamp(1.15 - t.t, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#0a0806';
    ctx.fillText(t.str, t.x * T - cx + 1, t.y * T - cy + 1);
    ctx.fillStyle = t.col;
    ctx.fillText(t.str, t.x * T - cx, t.y * T - cy);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';

  /* --- darkness with light holes --- */
  lightCtx.globalCompositeOperation = 'source-over';
  lightCtx.fillStyle = 'rgba(4,3,7,0.93)';
  lightCtx.fillRect(0, 0, CW, CH);
  lightCtx.globalCompositeOperation = 'destination-out';
  punchLight(p.rx * T + T / 2 - cx, p.ry * T + T / 2 - cy, 7.4 * T * flick, 0.98);
  let glowCount = 0;
  for (const pr of W.props) {
    if (pr.dead) continue;
    const i = pr.y * W.w + pr.x;
    if (!W.vis[i]) continue;
    const px = pr.x * T + T / 2 - cx, py = pr.y * T + T / 2 - cy;
    if (pr.t === 'torch') punchLight(px, py + 8, 3.4 * T * flick, 0.85);
    else if (pr.t === 'brazier' && !pr.used) punchLight(px, py, 2.8 * T * flick, 0.8);
    else if (pr.t === 'shrine' && !pr.used) punchLight(px, py, 1.8 * T, 0.5);
    else if (pr.t === 'ember') punchLight(px, py, 6 * T, 1);
    else if (pr.t === 'lore') punchLight(px, py, 1.4 * T, 0.4);
  }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (W.tiles[y * W.w + x] === TL.LAVA) {
      punchLight(x * T + T / 2 - cx, y * T + T / 2 - cy, 2 * T * flick, 0.6);
      if (++glowCount > 60) break;
    }
  }
  ctx.drawImage(lightCv, 0, 0);

  /* --- warm glow pass (subtle) --- */
  ctx.globalCompositeOperation = 'lighter';
  glowAt(p.rx * T + T / 2 - cx, p.ry * T + T / 2 - cy, 5 * T * flick, 'rgba(232,113,42,0.05)');
  for (const pr of W.props) {
    if (pr.dead || !W.vis[pr.y * W.w + pr.x]) continue;
    const px = pr.x * T + T / 2 - cx, py = pr.y * T + T / 2 - cy;
    if (pr.t === 'torch') glowAt(px, py + 8, 2 * T, 'rgba(232,113,42,0.07)');
    else if (pr.t === 'brazier' && !pr.used) glowAt(px, py, 1.6 * T, 'rgba(232,113,42,0.08)');
    else if (pr.t === 'ember') glowAt(px, py, 4 * T, 'rgba(245,160,60,0.12)');
  }
  ctx.globalCompositeOperation = 'source-over';

  ctx.drawImage(vignette, 0, 0);
  if (G.hurtFlash > 0) {
    ctx.fillStyle = 'rgba(160,30,20,' + (G.hurtFlash * 0.35).toFixed(3) + ')';
    ctx.fillRect(0, 0, CW, CH);
  }
  /* low-hp pulse */
  const s = pstat();
  if (G.run.player.hp > 0 && G.run.player.hp < s.maxhp * 0.25) {
    const a = 0.10 + 0.07 * Math.sin(G.time * 5);
    const gr = ctx.createRadialGradient(CW / 2, CH / 2, CH * 0.3, CW / 2, CH / 2, CH * 0.75);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(150,30,20,' + a.toFixed(3) + ')');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, CW, CH);
  }
}
function punchLight(x, y, r, str) {
  if (x < -r || y < -r || x > CW + r || y > CH + r) return;
  const gr = lightCtx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, 'rgba(0,0,0,' + str + ')');
  gr.addColorStop(0.55, 'rgba(0,0,0,' + str * 0.55 + ')');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  lightCtx.fillStyle = gr;
  lightCtx.beginPath(); lightCtx.arc(x, y, r, 0, 7); lightCtx.fill();
}
function glowAt(x, y, r, col) {
  if (x < -r || y < -r || x > CW + r || y > CH + r) return;
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function drawNpc(pr, px, py) {
  if (pr.npc === 'aldric') { ctx.drawImage(SPR.faces.aldric, px - 6, py - 20, 44, 44); }
  else if (pr.npc === 'queen') {
    ctx.globalAlpha = 0.9; ctx.drawImage(SPR.faces.queen, px - 6, py - 20, 44, 44); ctx.globalAlpha = 1;
  } else { ctx.drawImage(SPR.faces.merchant, px - 6, py - 20, 44, 44); }
  /* little glow so NPCs are findable */
  glowAt(px + T / 2, py + T / 2, 1.6 * T, 'rgba(217,164,65,0.08)');
}