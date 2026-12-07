/* ================= 02 · SPRITES: CHARACTERS, ENEMIES, FACES ================= */
function spr(fn, big) { const s = big ? 64 : 32; const c = mkC(s, s); fn(c.getContext('2d'), s / 16); return c; }
/* draw on 16-grid; u = unit px */
function D(g, u, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x * u, y * u, w * u, h * u); }
/* boss grid: 32 units */
function DB(g, u, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x * u, y * u, w * u, h * u); }

/* ---------- player classes ---------- */
SPR.cls.warrior = spr((g, u) => {
  D(g, u, 5, 2, 6, 2, '#8f959d'); D(g, u, 6, 1, 4, 1, '#8f959d');        // helm
  D(g, u, 7, 0, 2, 1, '#e8712a');                                        // plume
  D(g, u, 6, 4, 4, 2, '#2a2622'); D(g, u, 6, 4, 1, 1, '#e8712a');        // visor glow
  D(g, u, 4, 6, 8, 6, '#7d8087'); D(g, u, 5, 7, 6, 4, '#9aa0a8');        // torso
  D(g, u, 4, 6, 2, 5, '#5a5e66'); D(g, u, 10, 6, 2, 5, '#5a5e66');       // arms
  D(g, u, 5, 12, 2, 3, '#5a5e66'); D(g, u, 9, 12, 2, 3, '#5a5e66');      // legs
  D(g, u, 2, 7, 2, 4, '#8a6d3b'); D(g, u, 2, 7, 2, 1, '#c9bda6');        // shield
  D(g, u, 12, 3, 1, 8, '#d8d2c4'); D(g, u, 11, 10, 3, 1, '#8a6d3b');     // sword
});
SPR.cls.rogue = spr((g, u) => {
  D(g, u, 5, 1, 6, 4, '#3d4a3a'); D(g, u, 6, 0, 4, 1, '#3d4a3a');        // hood
  D(g, u, 5, 4, 6, 2, '#22281f'); D(g, u, 6, 4, 1, 1, '#d9a441'); D(g, u, 9, 4, 1, 1, '#d9a441'); // eyes
  D(g, u, 5, 6, 6, 6, '#46523f'); D(g, u, 6, 7, 4, 4, '#3d4a3a');
  D(g, u, 4, 7, 1, 4, '#46523f'); D(g, u, 11, 7, 1, 4, '#46523f');
  D(g, u, 6, 12, 2, 3, '#2e3629'); D(g, u, 9, 12, 2, 3, '#2e3629');
  D(g, u, 12, 6, 1, 4, '#c9c2b2'); D(g, u, 3, 8, 1, 3, '#c9c2b2');       // daggers
});
SPR.cls.mage = spr((g, u) => {
  D(g, u, 6, 0, 4, 2, '#3a3f63'); D(g, u, 5, 2, 6, 1, '#3a3f63');        // hat
  D(g, u, 8, 0, 1, 1, '#e8712a');
  D(g, u, 6, 3, 4, 3, '#c9b8a0'); D(g, u, 6, 3, 1, 1, '#7fb0c9'); D(g, u, 9, 3, 1, 1, '#7fb0c9');
  D(g, u, 4, 6, 8, 8, '#4a518a'); D(g, u, 5, 7, 6, 6, '#5a63a8'); D(g, u, 7, 6, 2, 8, '#3a3f63');
  D(g, u, 12, 2, 1, 12, '#6f5133'); D(g, u, 11, 1, 3, 2, '#e8712a'); D(g, u, 12, 0, 1, 1, '#f5a03c'); // staff
});

/* ---------- enemies ---------- */
function entSpr(id, fn) { SPR.ents[id] = spr(fn, false); }
entSpr('rat', (g, u) => { D(g, u, 3, 8, 9, 4, '#6b5a44'); D(g, u, 10, 7, 3, 3, '#7d6a50'); D(g, u, 12, 8, 1, 1, '#c0392b'); D(g, u, 2, 9, 3, 1, '#8a7457'); D(g, u, 4, 12, 2, 2, '#5a4a37'); D(g, u, 9, 12, 2, 2, '#5a4a37'); });
entSpr('bat', (g, u) => { D(g, u, 6, 6, 4, 4, '#4a3a55'); D(g, u, 2, 4, 4, 3, '#5d4a6b'); D(g, u, 10, 4, 4, 3, '#5d4a6b'); D(g, u, 1, 3, 2, 2, '#5d4a6b'); D(g, u, 13, 3, 2, 2, '#5d4a6b'); D(g, u, 6, 6, 1, 1, '#e8712a'); D(g, u, 9, 6, 1, 1, '#e8712a'); });
entSpr('zombie', (g, u) => { D(g, u, 6, 2, 4, 3, '#6d7a5a'); D(g, u, 6, 3, 1, 1, '#2a2f22'); D(g, u, 9, 3, 1, 1, '#2a2f22'); D(g, u, 5, 5, 6, 6, '#55624a'); D(g, u, 3, 6, 2, 2, '#6d7a5a'); D(g, u, 11, 6, 2, 2, '#6d7a5a'); D(g, u, 6, 11, 2, 4, '#424d39'); D(g, u, 9, 11, 2, 4, '#424d39'); });
entSpr('skeleton', (g, u) => { D(g, u, 6, 2, 4, 3, '#ddd6c6'); D(g, u, 6, 3, 1, 1, '#1a1712'); D(g, u, 9, 3, 1, 1, '#1a1712'); D(g, u, 7, 5, 2, 1, '#cfc7b4'); D(g, u, 6, 6, 4, 1, '#ddd6c6'); D(g, u, 7, 7, 2, 4, '#cfc7b4'); D(g, u, 5, 6, 1, 4, '#cfc7b4'); D(g, u, 10, 6, 1, 4, '#cfc7b4'); D(g, u, 6, 11, 1, 4, '#cfc7b4'); D(g, u, 9, 11, 1, 4, '#cfc7b4'); D(g, u, 12, 5, 1, 6, '#9aa0a8'); });
entSpr('archer', (g, u) => { entSpr; D(g, u, 6, 2, 4, 3, '#ddd6c6'); D(g, u, 6, 3, 1, 1, '#1a1712'); D(g, u, 9, 3, 1, 1, '#c0392b'); D(g, u, 7, 5, 2, 1, '#cfc7b4'); D(g, u, 6, 6, 4, 5, '#b8b0a0'); D(g, u, 5, 6, 1, 4, '#cfc7b4'); D(g, u, 10, 6, 1, 4, '#cfc7b4'); D(g, u, 6, 11, 1, 4, '#cfc7b4'); D(g, u, 9, 11, 1, 4, '#cfc7b4'); g.strokeStyle = '#8a6d3b'; g.lineWidth = 2; g.beginPath(); g.arc(13 * u / 2, 8 * u / 2, 4 * u / 2, -1.2, 1.2); g.stroke(); });
entSpr('slime', (g, u) => { D(g, u, 4, 7, 8, 6, '#3f7a4a'); D(g, u, 5, 6, 6, 1, '#4f9a5a'); D(g, u, 5, 5, 4, 1, '#5fb06a'); D(g, u, 6, 8, 1, 2, '#1d3a24'); D(g, u, 9, 8, 1, 2, '#1d3a24'); D(g, u, 5, 12, 6, 1, '#2f5a38'); D(g, u, 6, 6, 1, 1, '#8fd09a'); });
entSpr('ghoul', (g, u) => { D(g, u, 6, 1, 4, 4, '#8a8f94'); D(g, u, 6, 2, 1, 1, '#c0392b'); D(g, u, 9, 2, 1, 1, '#c0392b'); D(g, u, 5, 5, 6, 6, '#6b7076'); D(g, u, 3, 6, 2, 5, '#8a8f94'); D(g, u, 11, 6, 2, 5, '#8a8f94'); D(g, u, 2, 10, 1, 2, '#cfc7b4'); D(g, u, 13, 10, 1, 2, '#cfc7b4'); D(g, u, 6, 11, 2, 4, '#565b61'); D(g, u, 9, 11, 2, 4, '#565b61'); });
entSpr('wraith', (g, u) => { g.globalAlpha = 0.85; D(g, u, 5, 1, 6, 4, '#7a8699'); D(g, u, 4, 5, 8, 7, '#5d6a80'); D(g, u, 3, 8, 2, 4, '#5d6a80'); D(g, u, 11, 8, 2, 4, '#5d6a80'); D(g, u, 5, 12, 2, 3, '#4a5568'); D(g, u, 9, 12, 2, 3, '#4a5568'); D(g, u, 6, 2, 1, 2, '#0d1016'); D(g, u, 9, 2, 1, 2, '#0d1016'); D(g, u, 6, 2, 1, 1, '#9fd0e8'); D(g, u, 9, 2, 1, 1, '#9fd0e8'); g.globalAlpha = 1; });
entSpr('cultist', (g, u) => { D(g, u, 5, 1, 6, 3, '#4a3055'); D(g, u, 6, 0, 4, 1, '#4a3055'); D(g, u, 5, 4, 6, 2, '#2a1a33'); D(g, u, 6, 4, 1, 1, '#e8712a'); D(g, u, 9, 4, 1, 1, '#e8712a'); D(g, u, 4, 6, 8, 9, '#5d3d6b'); D(g, u, 5, 7, 6, 7, '#4a3055'); D(g, u, 7, 6, 2, 9, '#8a5aa0'); D(g, u, 2, 7, 2, 3, '#4a3055'); D(g, u, 12, 7, 2, 3, '#4a3055'); });
entSpr('imp', (g, u) => { D(g, u, 5, 4, 6, 6, '#a03a2e'); D(g, u, 4, 2, 2, 2, '#a03a2e'); D(g, u, 10, 2, 2, 2, '#a03a2e'); D(g, u, 6, 6, 1, 1, '#f5a03c'); D(g, u, 9, 6, 1, 1, '#f5a03c'); D(g, u, 6, 8, 4, 1, '#5a1a12'); D(g, u, 5, 10, 2, 3, '#8a2f24'); D(g, u, 9, 10, 2, 3, '#8a2f24'); D(g, u, 11, 8, 2, 1, '#a03a2e'); D(g, u, 12, 7, 1, 1, '#e8712a'); });
entSpr('hound', (g, u) => { D(g, u, 3, 7, 9, 4, '#4a3428'); D(g, u, 10, 5, 4, 4, '#5a4030'); D(g, u, 12, 6, 1, 1, '#e8712a'); D(g, u, 13, 8, 1, 1, '#f5a03c'); D(g, u, 4, 11, 2, 4, '#3a2a20'); D(g, u, 9, 11, 2, 4, '#3a2a20'); D(g, u, 1, 6, 2, 2, '#5a4030'); D(g, u, 5, 7, 2, 1, '#c2451d'); D(g, u, 8, 8, 2, 1, '#c2451d'); });
entSpr('sentinel', (g, u) => { D(g, u, 5, 1, 6, 4, '#6b7076'); D(g, u, 6, 2, 4, 2, '#1a1d22'); D(g, u, 6, 2, 1, 1, '#7fd0e8'); D(g, u, 9, 2, 1, 1, '#7fd0e8'); D(g, u, 4, 5, 8, 7, '#7d8087'); D(g, u, 5, 6, 6, 5, '#5a5e66'); D(g, u, 7, 7, 2, 2, '#e8712a'); D(g, u, 2, 5, 2, 6, '#6b7076'); D(g, u, 12, 5, 2, 6, '#6b7076'); D(g, u, 5, 12, 2, 3, '#5a5e66'); D(g, u, 9, 12, 2, 3, '#5a5e66'); });
entSpr('inkwraith', (g, u) => { D(g, u, 4, 3, 8, 9, '#14121c'); D(g, u, 3, 6, 10, 5, '#14121c'); D(g, u, 5, 12, 2, 3, '#14121c'); D(g, u, 9, 12, 2, 3, '#14121c'); D(g, u, 6, 5, 1, 2, '#f0ead8'); D(g, u, 9, 5, 1, 2, '#f0ead8'); D(g, u, 4, 2, 2, 2, '#14121c'); D(g, u, 10, 2, 2, 2, '#14121c'); D(g, u, 5, 14, 1, 1, '#2a2438'); D(g, u, 10, 14, 1, 1, '#2a2438'); });
entSpr('wight', (g, u) => { D(g, u, 5, 0, 6, 2, '#d9a441'); D(g, u, 6, 2, 4, 3, '#b8c4cc'); D(g, u, 6, 3, 1, 1, '#4a90b0'); D(g, u, 9, 3, 1, 1, '#4a90b0'); D(g, u, 5, 5, 6, 7, '#8fa0ab'); D(g, u, 6, 6, 4, 5, '#77899a'); D(g, u, 3, 6, 2, 5, '#8fa0ab'); D(g, u, 11, 6, 2, 5, '#8fa0ab'); D(g, u, 6, 12, 2, 3, '#66788a'); D(g, u, 9, 12, 2, 3, '#66788a'); });
entSpr('echoknight', (g, u) => { g.globalAlpha = 0.8; D(g, u, 5, 1, 6, 4, '#7f95a8'); D(g, u, 6, 3, 4, 1, '#0d141c'); D(g, u, 6, 3, 1, 1, '#9fd0e8'); D(g, u, 9, 3, 1, 1, '#9fd0e8'); D(g, u, 4, 5, 8, 7, '#6b8299'); D(g, u, 5, 6, 6, 5, '#54697d'); D(g, u, 2, 6, 2, 5, '#6b8299'); D(g, u, 12, 6, 2, 5, '#6b8299'); D(g, u, 5, 12, 2, 3, '#54697d'); D(g, u, 9, 12, 2, 3, '#54697d'); D(g, u, 13, 2, 1, 9, '#c9d6e2'); g.globalAlpha = 1; });
entSpr('flamewraith', (g, u) => { D(g, u, 5, 1, 6, 5, '#e8712a'); D(g, u, 6, 0, 4, 2, '#f5a03c'); D(g, u, 4, 3, 2, 3, '#c2451d'); D(g, u, 10, 3, 2, 3, '#c2451d'); D(g, u, 5, 6, 6, 6, '#c2451d'); D(g, u, 6, 7, 4, 4, '#e8712a'); D(g, u, 6, 2, 1, 1, '#2a0d05'); D(g, u, 9, 2, 1, 1, '#2a0d05'); D(g, u, 5, 12, 2, 3, '#a03a1e'); D(g, u, 9, 12, 2, 3, '#a03a1e'); D(g, u, 7, 9, 2, 2, '#f7d489'); });

/* ---------- bosses (64px, 32-unit grid) ---------- */
function bossSpr(id, fn) { SPR.ents[id] = spr((g, u) => fn(g, u), true); }
bossSpr('cantor', (g, u) => {
  DB(g, u, 12, 2, 8, 6, '#ddd6c6'); DB(g, u, 13, 0, 6, 3, '#c9bda6'); DB(g, u, 14, 1, 4, 1, '#d9a441');   // skull + mitre
  DB(g, u, 13, 4, 2, 2, '#1a1712'); DB(g, u, 17, 4, 2, 2, '#1a1712'); DB(g, u, 15, 4, 2, 1, '#e8712a');
  DB(g, u, 14, 7, 4, 2, '#cfc7b4'); DB(g, u, 12, 9, 8, 2, '#ddd6c6');                                     // ribs
  DB(g, u, 14, 11, 4, 8, '#cfc7b4'); DB(g, u, 10, 9, 2, 8, '#cfc7b4'); DB(g, u, 20, 9, 2, 8, '#cfc7b4');
  DB(g, u, 13, 19, 2, 8, '#cfc7b4'); DB(g, u, 17, 19, 2, 8, '#cfc7b4');
  DB(g, u, 8, 12, 1, 6, '#8a6d3b'); DB(g, u, 7, 17, 3, 3, '#d9a441'); DB(g, u, 8, 18, 1, 1, '#e8712a');   // censer
});
bossSpr('greldmaw', (g, u) => {
  DB(g, u, 10, 3, 12, 8, '#6b6a52'); DB(g, u, 11, 5, 3, 2, '#c0392b'); DB(g, u, 18, 5, 3, 2, '#c0392b');  // head
  DB(g, u, 12, 9, 8, 2, '#3f3d2c'); DB(g, u, 13, 9, 2, 2, '#ddd6c6'); DB(g, u, 17, 9, 2, 2, '#ddd6c6');   // tusks
  DB(g, u, 8, 11, 16, 12, '#7d7a5e'); DB(g, u, 9, 12, 14, 9, '#6b6a52'); DB(g, u, 12, 14, 3, 3, '#55543f'); DB(g, u, 18, 16, 2, 2, '#55543f');
  DB(g, u, 4, 12, 4, 9, '#6b6a52'); DB(g, u, 24, 12, 4, 9, '#6b6a52');
  DB(g, u, 10, 23, 4, 6, '#55543f'); DB(g, u, 18, 23, 4, 6, '#55543f');
  DB(g, u, 26, 4, 2, 14, '#5d4229'); DB(g, u, 24, 2, 6, 4, '#9aa0a8');                                    // pick
});
bossSpr('vane', (g, u) => {
  g.globalAlpha = 0.9; DB(g, u, 10, 4, 12, 3, '#e8712a'); DB(g, u, 12, 3, 8, 1, '#f5a03c');              // flame halo
  DB(g, u, 12, 7, 8, 6, '#3a2438'); DB(g, u, 13, 9, 2, 2, '#e8712a'); DB(g, u, 17, 9, 2, 2, '#e8712a'); DB(g, u, 15, 11, 2, 1, '#c0392b');
  DB(g, u, 9, 13, 14, 14, '#4a3050'); DB(g, u, 10, 14, 12, 12, '#3a2438'); DB(g, u, 14, 13, 4, 14, '#8a5aa0');
  DB(g, u, 5, 14, 4, 8, '#4a3050'); DB(g, u, 23, 14, 4, 8, '#4a3050');
  DB(g, u, 11, 27, 3, 3, '#2a1a30'); DB(g, u, 18, 27, 3, 3, '#2a1a30'); g.globalAlpha = 1;
});
bossSpr('sentinela', (g, u) => {
  DB(g, u, 11, 2, 10, 7, '#6b7076'); DB(g, u, 12, 4, 8, 3, '#14161a'); DB(g, u, 12, 4, 2, 2, '#e8712a'); DB(g, u, 18, 4, 2, 2, '#e8712a');
  DB(g, u, 9, 9, 14, 12, '#7d8087'); DB(g, u, 10, 10, 12, 10, '#5a5e66');
  DB(g, u, 13, 12, 6, 6, '#1a1d22'); DB(g, u, 14, 13, 4, 4, '#e8712a'); DB(g, u, 15, 14, 2, 2, '#f7d489'); // core
  DB(g, u, 4, 9, 5, 12, '#6b7076'); DB(g, u, 23, 9, 5, 12, '#6b7076'); DB(g, u, 5, 21, 3, 3, '#e8712a'); DB(g, u, 24, 21, 3, 3, '#e8712a');
  DB(g, u, 11, 21, 4, 8, '#5a5e66'); DB(g, u, 17, 21, 4, 8, '#5a5e66');
});
bossSpr('unwritten', (g, u) => {
  DB(g, u, 6, 8, 20, 12, '#1a1626'); DB(g, u, 8, 6, 16, 2, '#241e33');
  DB(g, u, 8, 10, 16, 8, '#e8e0cc'); DB(g, u, 15, 10, 2, 8, '#b8ae94');                                    // open pages
  DB(g, u, 10, 12, 4, 1, '#4a4458'); DB(g, u, 18, 12, 4, 1, '#4a4458'); DB(g, u, 10, 14, 4, 1, '#4a4458'); DB(g, u, 18, 14, 4, 1, '#4a4458');
  DB(g, u, 16, 13, 1, 1, '#c0392b'); DB(g, u, 7, 20, 2, 6, '#14121c'); DB(g, u, 12, 20, 2, 8, '#14121c'); DB(g, u, 18, 20, 2, 7, '#14121c'); DB(g, u, 23, 20, 2, 5, '#14121c');
  DB(g, u, 9, 5, 2, 1, '#f0ead8'); DB(g, u, 21, 5, 2, 1, '#f0ead8');
});
bossSpr('mourner', (g, u) => {
  DB(g, u, 12, 2, 8, 5, '#c9ccd1'); DB(g, u, 13, 4, 6, 2, '#8f959d'); DB(g, u, 13, 4, 2, 1, '#4a90b0'); DB(g, u, 17, 4, 2, 1, '#4a90b0');
  DB(g, u, 11, 7, 10, 3, '#b8bec6'); DB(g, u, 9, 10, 14, 13, '#aab2bc'); DB(g, u, 10, 11, 12, 11, '#98a2ad');
  DB(g, u, 13, 12, 6, 8, '#c9ccd1'); DB(g, u, 15, 13, 2, 6, '#7fb0c9');                                   // veil light
  DB(g, u, 5, 10, 4, 10, '#98a2ad'); DB(g, u, 23, 10, 4, 10, '#98a2ad');
  DB(g, u, 11, 23, 4, 6, '#8f959d'); DB(g, u, 17, 23, 4, 6, '#8f959d');
  DB(g, u, 27, 3, 2, 18, '#d8d2c4'); DB(g, u, 25, 12, 6, 2, '#8a6d3b');                                   // greatsword
});
bossSpr('hollowking', (g, u) => {
  DB(g, u, 11, 0, 10, 3, '#d9a441'); DB(g, u, 12, 0, 2, 1, '#e8712a'); DB(g, u, 18, 0, 2, 1, '#e8712a'); DB(g, u, 15, 0, 2, 1, '#f7d489'); // ember crown
  DB(g, u, 12, 3, 8, 6, '#2a1c14'); DB(g, u, 13, 5, 2, 2, '#e8712a'); DB(g, u, 17, 5, 2, 2, '#e8712a'); DB(g, u, 14, 7, 4, 1, '#c2451d');
  DB(g, u, 9, 9, 14, 14, '#3a2418'); DB(g, u, 10, 10, 12, 12, '#2a1c14');
  DB(g, u, 12, 11, 2, 6, '#e8712a'); DB(g, u, 18, 12, 2, 5, '#e8712a'); DB(g, u, 15, 14, 2, 4, '#f5a03c'); // cracked ember core
  DB(g, u, 5, 9, 4, 12, '#2a1c14'); DB(g, u, 23, 9, 4, 12, '#2a1c14'); DB(g, u, 6, 21, 2, 2, '#c2451d'); DB(g, u, 24, 21, 2, 2, '#c2451d');
  DB(g, u, 11, 23, 4, 7, '#241811'); DB(g, u, 17, 23, 4, 7, '#241811');
});

/* ---------- dialogue portraits (64px) ---------- */
function face(id, fn) { const c = mkC(64, 64); fn(c.getContext('2d'), 4); SPR.faces[id] = c; }
face('keeper', (g, u) => {
  g.fillStyle = '#0d0a08'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#241c14'; g.fillRect(4 * u, 2 * u, 8 * u, 6 * u); g.fillRect(3 * u, 4 * u, 10 * u, 10 * u);   // hood
  g.fillStyle = '#0a0705'; g.fillRect(5 * u, 6 * u, 6 * u, 6 * u);
  g.fillStyle = '#e8712a'; g.fillRect(6 * u, 8 * u, 1 * u, 1 * u); g.fillRect(9 * u, 8 * u, 1 * u, 1 * u);
  g.fillStyle = '#f5a03c'; g.fillRect(7 * u, 12 * u, 2 * u, 1 * u);
  g.fillStyle = '#3a2c1c'; g.fillRect(3 * u, 13 * u, 10 * u, 3 * u);
});
face('queen', (g, u) => {
  g.fillStyle = '#101014'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#d8d2c4'; g.fillRect(5 * u, 4 * u, 6 * u, 7 * u);                                            // pale face
  g.fillStyle = '#d9a441'; g.fillRect(4 * u, 2 * u, 8 * u, 2 * u); g.fillRect(5 * u, 1 * u, 1 * u, 1 * u); g.fillRect(8 * u, 0, 1 * u, 2 * u); g.fillRect(11 * u, 1 * u, 1 * u, 1 * u);
  g.fillStyle = '#4a90b0'; g.fillRect(6 * u, 7 * u, 1 * u, 1 * u); g.fillRect(9 * u, 7 * u, 1 * u, 1 * u);
  g.fillStyle = '#7fb0c9'; g.fillRect(6 * u, 8 * u, 1 * u, 2 * u);                                            // tear of light
  g.fillStyle = '#8fa0ab'; g.fillRect(4 * u, 11 * u, 8 * u, 5 * u);
});
face('aldric', (g, u) => {
  g.fillStyle = '#12100c'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#c9a284'; g.fillRect(5 * u, 4 * u, 6 * u, 6 * u);
  g.fillStyle = '#8f959d'; g.fillRect(4 * u, 2 * u, 8 * u, 3 * u); g.fillStyle = '#c0392b'; g.fillRect(7 * u, 2 * u, 1 * u, 3 * u);
  g.fillStyle = '#2a2622'; g.fillRect(6 * u, 6 * u, 1 * u, 1 * u); g.fillRect(9 * u, 6 * u, 1 * u, 1 * u);
  g.fillStyle = '#b8b0a0'; g.fillRect(5 * u, 9 * u, 6 * u, 3 * u);                                            // beard
  g.fillStyle = '#7d8087'; g.fillRect(4 * u, 12 * u, 8 * u, 4 * u);
});
face('merchant', (g, u) => {
  g.fillStyle = '#12100a'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#c9a284'; g.fillRect(5 * u, 5 * u, 6 * u, 5 * u);
  g.fillStyle = '#5d4229'; g.fillRect(4 * u, 2 * u, 8 * u, 3 * u); g.fillRect(3 * u, 4 * u, 1 * u, 3 * u); g.fillRect(12 * u, 4 * u, 1 * u, 3 * u);
  g.fillStyle = '#1a1712'; g.fillRect(6 * u, 7 * u, 1 * u, 1 * u); g.fillRect(9 * u, 7 * u, 1 * u, 1 * u);
  g.fillStyle = '#d9a441'; g.fillRect(7 * u, 9 * u, 2 * u, 1 * u);                                            // grin
  g.fillStyle = '#46523f'; g.fillRect(4 * u, 10 * u, 8 * u, 6 * u);
  g.fillStyle = '#e8712a'; g.fillRect(12 * u, 11 * u, 2 * u, 3 * u);                                          // lantern
});