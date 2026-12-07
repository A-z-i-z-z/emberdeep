/* ================= 01 · SPRITES: TILES & ICONS ================= */
const SPR = { themes: [], ents: {}, faces: {}, icons: {}, cls: {} };
function mkC(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
/* draw on a 16x16 "pixel grid" (2px units) */
function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x * 2, y * 2, w * 2, h * 2); }

function buildTheme(pal) {
  const th = {};
  const mk = fn => { const c = mkC(T, T); fn(c.getContext('2d')); return c; };
  /* floors: 4 speckle variants */
  th.floor = [];
  for (let v = 0; v < 4; v++) {
    th.floor.push(mk(g => {
      const r = mulberry32(100 + v * 17);
      R(g, 0, 0, 16, 16, pal.floor);
      for (let i = 0; i < 26; i++) R(g, Math.floor(r() * 16), Math.floor(r() * 16), 1, 1, r() < 0.5 ? pal.floorDark : pal.floorLite);
      if (v === 2) { R(g, 3, 9, 4, 1, pal.floorDark); R(g, 6, 10, 3, 1, pal.floorDark); }
      if (v === 3) { R(g, 10, 4, 1, 3, pal.floorDark); }
      g.strokeStyle = pal.grid; g.globalAlpha = 0.25; g.strokeRect(0.5, 0.5, T - 1, T - 1); g.globalAlpha = 1;
    }));
  }
  th.wall = mk(g => {
    R(g, 0, 0, 16, 16, pal.wall);
    g.fillStyle = pal.wallDark;
    for (let row = 0; row < 4; row++) {
      g.fillRect(0, row * 4 + 3, 32, 1);
      const off = row % 2 ? 4 : 0;
      for (let cx = off; cx < 16; cx += 8) g.fillRect(cx, row * 4, 1, 3);
    }
    R(g, 0, 0, 16, 1, pal.wallLite);
    R(g, 0, 0, 1, 16, pal.wallLite);
  });
  th.wallDark = mk(g => { // wall with nothing below (deep shadow variant handled at render)
    R(g, 0, 0, 16, 16, pal.wall);
    g.fillStyle = pal.wallDark; g.fillRect(0, 0, 32, 32);
  });
  th.lava = [];
  for (let f = 0; f < 2; f++) {
    th.lava.push(mk(g => {
      const r = mulberry32(50 + f);
      R(g, 0, 0, 16, 16, '#3a1207');
      for (let i = 0; i < 14; i++) R(g, Math.floor(r() * 15), Math.floor(r() * 15), 2, 1, r() < 0.5 ? '#c2451d' : '#e8712a');
      R(g, 2 + f, 6, 3, 1, '#f5a03c'); R(g, 9 - f, 11, 4, 1, '#f5a03c');
    }));
  }
  th.water = [];
  for (let f = 0; f < 2; f++) {
    th.water.push(mk(g => {
      R(g, 0, 0, 16, 16, pal.water);
      g.fillStyle = pal.waterLite; g.globalAlpha = 0.5;
      R(g, 1 + f, 3, 5, 1, pal.waterLite); R(g, 8 - f, 8, 6, 1, pal.waterLite); R(g, 3, 13, 4, 1, pal.waterLite);
      g.globalAlpha = 1;
    }));
  }
  th.stairs = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    for (let s = 0; s < 4; s++) {
      R(g, 2, 2 + s * 3, 12, 2, s < 2 ? pal.stairA : pal.stairB);
    }
    R(g, 2, 13, 12, 1, '#050408');
  });
  th.door = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 3, 1, 10, 14, '#4a3421'); R(g, 4, 2, 8, 12, '#5d4229');
    g.fillStyle = '#2a2018'; g.fillRect(8, 4, 2, 24); R(g, 4, 5, 8, 1, '#31251a'); R(g, 4, 10, 8, 1, '#31251a');
    R(g, 10, 8, 1, 1, '#c9bda6');
  });
  th.doorOpen = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 3, 0, 2, 15, '#4a3421'); R(g, 11, 0, 2, 15, '#4a3421'); R(g, 5, 0, 6, 15, '#0a0808');
  });
  th.pillar = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 4, 0, 8, 16, pal.wall); R(g, 5, 0, 2, 16, pal.wallLite); R(g, 10, 0, 2, 16, pal.wallDark);
    R(g, 3, 0, 10, 2, pal.wallLite); R(g, 3, 14, 10, 2, pal.wallDark);
  });
  th.grave = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 4, 4, 8, 10, '#57534b'); R(g, 5, 3, 6, 1, '#57534b'); R(g, 5, 6, 6, 1, '#403c36'); R(g, 7, 8, 2, 5, '#403c36'); R(g, 6, 9, 4, 1, '#403c36');
    R(g, 3, 14, 10, 1, pal.floorDark);
  });
  th.crate = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 2, 4, 12, 11, '#5d4229'); R(g, 3, 5, 10, 9, '#6f5133');
    R(g, 2, 8, 12, 1, '#4a3421'); R(g, 7, 4, 2, 11, '#4a3421');
  });
  th.rubble = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 3, 8, 3, 2, pal.wallDark); R(g, 7, 10, 2, 2, pal.wall); R(g, 10, 7, 2, 1, pal.wallDark); R(g, 5, 5, 1, 1, pal.wallLite);
  });
  th.bones = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 4, 9, 6, 1, '#cfc7b4'); R(g, 3, 8, 1, 3, '#cfc7b4'); R(g, 10, 8, 1, 3, '#cfc7b4');
    R(g, 7, 5, 3, 3, '#ddd6c6'); R(g, 7, 6, 1, 1, '#1a1712'); R(g, 9, 6, 1, 1, '#1a1712');
  });
  th.shrine = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 4, 6, 8, 8, '#4c4438'); R(g, 3, 13, 10, 2, '#3a342b');
    R(g, 6, 3, 1, 3, '#d8cfc0'); R(g, 9, 2, 1, 4, '#d8cfc0');
    R(g, 6, 2, 1, 1, '#f5a03c'); R(g, 9, 1, 1, 1, '#f5a03c');
  });
  th.fountain = mk(g => {
    R(g, 0, 0, 16, 16, pal.floor);
    R(g, 3, 5, 10, 8, '#57534b'); R(g, 4, 6, 8, 6, '#27414d');
    R(g, 7, 2, 2, 4, '#57534b'); R(g, 7, 6, 1, 1, '#7fb0c9');
  });
  th.brazier = [];
  for (let f = 0; f < 2; f++) {
    th.brazier.push(mk(g => {
      R(g, 0, 0, 16, 16, pal.floor);
      R(g, 6, 8, 4, 6, '#3a342b'); R(g, 4, 6, 8, 3, '#4c4438');
      R(g, 5, 3 + f, 6, 3, '#e8712a'); R(g, 6, 2 + f, 4, 2, '#f5a03c'); R(g, 7, 1, 2, 1, '#f7d489');
    }));
  }
  return th;
}

/* ---------- item icons (20px) ---------- */
function buildIcon(id) {
  const c = mkC(20, 20), g = c.getContext('2d');
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  switch (id) {
    case 'sword': P(9, 2, 2, 11, '#c9c2b2'); P(8, 1, 1, 2, '#c9c2b2'); P(11, 1, 1, 2, '#c9c2b2'); P(6, 12, 8, 2, '#8a6d3b'); P(9, 14, 2, 4, '#5d4229'); break;
    case 'dagger': P(9, 4, 2, 7, '#d8d2c4'); P(7, 11, 6, 1, '#8a6d3b'); P(9, 12, 2, 4, '#4a3421'); break;
    case 'staff': P(9, 3, 2, 14, '#5d4229'); P(8, 1, 4, 3, '#e8712a'); P(9, 0, 2, 1, '#f5a03c'); break;
    case 'armor': P(5, 4, 10, 9, '#7d8087'); P(7, 2, 6, 3, '#9aa0a8'); P(6, 6, 8, 1, '#5a5e66'); P(6, 9, 8, 1, '#5a5e66'); break;
    case 'ring': g.strokeStyle = '#d9a441'; g.lineWidth = 2.5; g.beginPath(); g.arc(10, 12, 5, 0, 7); g.stroke(); P(9, 3, 3, 3, '#7fb0c9'); break;
    case 'potion': P(8, 2, 4, 3, '#8a6d3b'); P(7, 5, 6, 8, '#a03a2e'); P(8, 6, 2, 3, '#d96a55'); break;
    case 'ether': P(8, 2, 4, 3, '#8a6d3b'); P(7, 5, 6, 8, '#2b4d75'); P(8, 6, 2, 3, '#5d89c9'); break;
    case 'elixir': P(8, 2, 4, 3, '#8a6d3b'); P(7, 5, 6, 8, '#6d5a8a'); P(8, 6, 2, 3, '#a98ad9'); break;
    case 'scroll': P(4, 4, 12, 12, '#d8cfc0'); P(4, 4, 12, 2, '#b3a794'); P(6, 8, 8, 1, '#8d8271'); P(6, 11, 8, 1, '#8d8271'); P(13, 13, 4, 4, '#c0392b'); break;
    case 'key': P(8, 3, 4, 4, '#d9a441'); P(9, 7, 2, 8, '#d9a441'); P(11, 11, 3, 2, '#d9a441'); P(11, 14, 2, 2, '#d9a441'); g.fillStyle = '#0e0b08'; g.fillRect(9, 4, 2, 2); break;
    case 'gold': g.fillStyle = '#d9a441'; g.beginPath(); g.arc(10, 10, 6, 0, 7); g.fill(); g.fillStyle = '#f0c96b'; g.beginPath(); g.arc(9, 9, 3, 0, 7); g.fill(); break;
    case 'lore': P(5, 3, 10, 14, '#6f6553'); P(6, 4, 8, 12, '#8d8271'); P(7, 7, 6, 1, '#d9a441'); P(7, 10, 6, 1, '#d9a441'); P(7, 13, 4, 1, '#d9a441'); break;
    case 'lament': P(11, 3, 2, 9, '#a98ad9'); P(6, 10, 4, 4, '#a98ad9'); P(12, 10, 4, 4, '#a98ad9'); P(11, 2, 4, 1, '#a98ad9'); break;
    default: P(6, 6, 8, 8, '#8d8271');
  }
  return c;
}
function icon(id) { if (!SPR.icons[id]) SPR.icons[id] = buildIcon(id); return SPR.icons[id]; }