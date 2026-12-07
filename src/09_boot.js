/* ================= 09 · INPUT, LOOP, BOOT ================= */
G.diffSel = 'standard';

function startGame(clsKey, diff) {
  AUD.ensure();
  newRun(clsKey, diff || G.diffSel);
  G.camSnap = true;
  drawPortrait();
  G.screen = 'play';
  showScreen(null);
  addMsg('— The Pale Cellars —', 'lore');
  addMsg('The stair down ends in cold. Below: nine floors, one Ember, and whatever happened to it.', 'sys');
  UI.hud(); UI.log();
  startDialog('intro');
}
function drawPortrait() {
  const c = $('portrait');
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(SPR.cls[G.run.cls], 0, 0, c.width, c.height);
}
function backToTitle() {
  G.screen = 'title';
  G.world = null;
  AUD.stopMusic();
  showScreen('title');
  $('btn-continue').disabled = !hasSave();
}

/* ---------- screens construction ---------- */
function buildTitle() {
  $('btn-new').onclick = () => { AUD.ensure(); AUD.sfx('ui'); G.screen = 'class'; showScreen('class'); };
  $('btn-continue').onclick = () => { AUD.ensure(); if (loadRun()) AUD.sfx('stairs'); };
  $('btn-continue').disabled = !hasSave();
  $('btn-howto').onclick = () => { AUD.sfx('ui'); const h = $('howto'); h.classList.toggle('hidden'); };
}
function buildClassScreen() {
  const box = $('cards');
  box.innerHTML = '';
  for (const key of ['warrior', 'rogue', 'mage']) {
    const c = CLASSES[key];
    const card = document.createElement('div');
    card.className = 'card'; card.id = 'cls-' + key;
    const cv = mkC(96, 96);
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(SPR.cls[key], 0, 0, 96, 96);
    card.appendChild(cv);
    const h = document.createElement('h3'); h.textContent = c.name; card.appendChild(h);
    const p = document.createElement('p'); p.textContent = c.desc; card.appendChild(p);
    const st = document.createElement('div'); st.className = 'stat';
    st.textContent = 'HP ' + c.hp + ' · FOCUS ' + c.mp + ' · ATK ' + c.atk + ' · DEF ' + c.def;
    card.appendChild(st);
    card.onclick = () => { AUD.sfx('ui'); startGame(key); };
    box.appendChild(card);
  }
  const row = $('diffRow');
  const defs = [['story', 'Storyteller', 'Gentle. The story first, the teeth later.'],
                ['standard', 'Standard', 'The descent as it was meant.'],
                ['nightmare', 'Nightmarish', 'The dark remembers every mistake.']];
  row.innerHTML = '<div style="width:100%;text-align:center;color:#7d7362;font-size:12px;letter-spacing:.08em;margin-bottom:8px">DIFFICULTY</div>';
  for (const [k, label, tip] of defs) {
    const b = document.createElement('button');
    b.className = 'btn'; b.textContent = label; b.title = tip; b.id = 'diff-' + k;
    b.style.textAlign = 'center'; b.style.width = '160px';
    if (k === G.diffSel) { b.style.borderColor = '#e8712a'; b.style.color = '#f0d9be'; }
    b.onclick = () => {
      G.diffSel = k; AUD.sfx('ui');
      for (const [k2] of defs) {
        const b2 = $('diff-' + k2);
        b2.style.borderColor = k2 === k ? '#e8712a' : '#3a2f22';
        b2.style.color = k2 === k ? '#f0d9be' : '#e6dcc8';
      }
    };
    row.appendChild(b);
  }
  const back = document.createElement('button');
  back.className = 'btn small'; back.textContent = '← Back';
  back.style.marginTop = '22px';
  back.onclick = () => { AUD.sfx('ui'); backToTitle(); };
  row.appendChild(document.createElement('br'));
  $('diffRow').appendChild(back);
}
function buildMenu() {
  $('btn-resume').onclick = closeMenu;
  $('btn-save').onclick = () => { saveRun(); AUD.sfx('ui'); };
  const sb = $('btn-sound');
  sb.textContent = 'Sound: ' + (AUD.on ? 'On' : 'Off');
  sb.onclick = () => {
    AUD.on = !AUD.on; G.settings.sound = AUD.on; storeSet(G.settings);
    sb.textContent = 'Sound: ' + (AUD.on ? 'On' : 'Off');
    if (AUD.on) { AUD.ensure(); AUD.startMusic(G.run ? G.run.floor - 1 : 0); } else AUD.stopMusic();
    AUD.sfx('ui');
  };
  const sh = $('btn-shake');
  sh.textContent = 'Screen shake: ' + (G.settings.shake ? 'On' : 'Off');
  sh.onclick = () => {
    G.settings.shake = !G.settings.shake; storeSet(G.settings);
    sh.textContent = 'Screen shake: ' + (G.settings.shake ? 'On' : 'Off');
    AUD.sfx('ui');
  };
  $('btn-abandon').onclick = () => { AUD.sfx('ui'); backToTitle(); };
}
function openMenu() { G.screen = 'menu'; showScreen('menu'); buildMenu(); }
function closeMenu() { G.screen = 'play'; showScreen(null); }

/* ---------- input ---------- */
const DIRS = {
  arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
};
function tryActionMove(dir) {
  if (G.screen !== 'play' || busy()) return;
  const p = G.run.player;
  if (p.stunTurns > 0) {
    p.stunTurns--;
    addMsg('The note still rings in your bones. You cannot move.', 'bad');
    endPlayerTurn();
    return;
  }
  tryMove(dir[0], dir[1]);
}
function interact() {
  if (G.screen !== 'play' || busy()) return;
  const p = G.run.player;
  const fx = p.x + p.face.x, fy = p.y + p.face.y;
  let prop = propAt(fx, fy);
  if (prop && (prop.t === 'lore' || prop.t === 'torch')) prop = null;
  if (!prop) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      prop = propAt(p.x + dx, p.y + dy);
      if (prop && prop.t !== 'lore' && prop.t !== 'torch') break; else prop = null;
    }
  }
  if (prop) {
    bumpProp(prop);
    if (G.screen === 'play') endPlayerTurn();
    return;
  }
  const t = tileAt(fx, fy);
  if (t === TL.STAIRS) { bumpStairs(); if (G.screen === 'play') endPlayerTurn(); return; }
  if (t === TL.CRATE) { const cp = propAt(fx, fy); if (cp) { bumpProp(cp); if (G.screen === 'play') endPlayerTurn(); } }
}
function onKeyDown(ev) {
  const k = ev.key.toLowerCase();
  AUD.ensure();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  if (G.screen === 'dialog') {
    if (k === ' ' || k === 'enter') dlgAdvance();
    return;
  }
  if (G.screen === 'title') { if (k === 'enter') $('btn-new').click(); return; }
  if (G.screen === 'dead' || G.screen === 'victory') { if (k === 'enter') backToTitle(); return; }
  if (k === 'escape') {
    if (G.screen === 'play') openMenu();
    else if (G.screen === 'inv' || G.screen === 'codex' || G.screen === 'shop' || G.screen === 'menu') closeMenu();
    return;
  }
  if (G.screen === 'inv') { if (k === 'i') closeMenu(); return; }
  if (G.screen === 'codex') { if (k === 'c') closeMenu(); return; }
  if (G.screen === 'shop') { if (k === 'escape') closeMenu(); return; }
  if (G.screen !== 'play') return;
  if (DIRS[k]) { G.held.add(k); tryActionMove(DIRS[k]); G.lastAct = G.time; return; }
  if (k === ' ') { actWait(); return; }
  if (k === 'e') { interact(); return; }
  if (k === '1' || k === '2' || k === '3') { useAbility(parseInt(k) - 1); return; }
  if (k === 'i') { G.screen = 'inv'; showScreen('inv'); UI.inv(); AUD.sfx('ui'); return; }
  if (k === 'c') { G.screen = 'codex'; showScreen('codex'); UI.codex(); AUD.sfx('ui'); return; }
}
function onKeyUp(ev) { G.held.delete(ev.key.toLowerCase()); }

function handleHeld() {
  if (G.screen !== 'play' || busy()) return;
  if (G.time - G.lastAct < 0.14) return;
  const dirs = ['arrowup', 'w', 'arrowdown', 's', 'arrowleft', 'a', 'arrowright', 'd'];
  for (const k of dirs) {
    if (G.held.has(k)) { tryActionMove(DIRS[k]); G.lastAct = G.time; return; }
  }
}

/* ---------- scaling ---------- */
function fit() {
  const s = Math.min(window.innerWidth / CW, window.innerHeight / CH);
  $('stage').style.transform = 'scale(' + s + ')';
}

/* ---------- boot ---------- */
let lastT = 0;
function loop(now) {
  const dt = clamp((now - lastT) / 1000, 0, 0.05);
  lastT = now;
  handleHeld();
  render(dt);
  requestAnimationFrame(loop);
}
function boot() {
  initCanvas();
  buildTitle();
  buildClassScreen();
  /* dialog click-to-advance */
  $('dialog').addEventListener('click', ev => {
    if (ev.target.closest('.choices')) return;
    dlgAdvance();
  });
  /* close buttons */
  $('inv-close').onclick = closeMenu;
  $('codex-close').onclick = closeMenu;
  $('shop-close').onclick = closeMenu;
  $('dead-retry').onclick = () => backToTitle();
  $('vic-title').onclick = () => backToTitle();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', fit);
  window.addEventListener('blur', () => G.held.clear());
  fit();
  G.screen = 'title';
  showScreen('title');
  lastT = performance.now();
  requestAnimationFrame(loop);
  /* dev autostart for testing: index.html?autostart=warrior */
  try {
    const q = new URLSearchParams(location.search).get('autostart');
    if (q && CLASSES[q]) startGame(q, 'standard');
  } catch (e) {}
}
window.addEventListener('load', boot);
window.G = G; window.UI = UI;