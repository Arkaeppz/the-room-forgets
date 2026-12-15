// paint.js — every object in Kos Melati, painted with canvas shapes.
// paintObject(ctx, obj, side) draws obj at its panel position; side 0 is the
// left picture, side 1 the right picture where obj.diff changes one detail.
// A found object is never painted again: the room has forgotten it. Only its
// ghost outline remains (paintGhost), so the vanishing itself is visible.

const INK = 'rgba(26,16,12,0.85)';

// Painted fill: every flat colour becomes a lit gradient (light from the
// upper-left, shade pooling lower-right) with a soft cast shadow, so objects
// read as painted forms in lamplight, not flat vector stickers.
function tint(hex, f) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
function shape(ctx, fill, fn) {
  ctx.save();
  ctx.shadowColor = 'rgba(12,6,4,0.45)';
  ctx.shadowBlur = 7; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 5;
  ctx.beginPath(); fn();
  if (typeof fill === 'string' && fill[0] === '#') {
    const g = ctx.createLinearGradient(-40, -50, 40, 55);
    g.addColorStop(0, tint(fill, 0.22)); g.addColorStop(0.55, fill); g.addColorStop(1, tint(fill, -0.28));
    ctx.fillStyle = g;
  } else ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  ctx.beginPath(); fn();
  ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
  // a whisper of top-light along the upper edge
  ctx.save(); ctx.clip();
  const hl = ctx.createLinearGradient(0, -60, 0, 10);
  hl.addColorStop(0, 'rgba(255,236,200,0.20)'); hl.addColorStop(1, 'rgba(255,236,200,0)');
  ctx.fillStyle = hl; ctx.fillRect(-90, -70, 180, 80);
  ctx.restore();
}
function line(ctx, color, w, fn) {
  ctx.beginPath(); fn(); ctx.lineWidth = w; ctx.strokeStyle = color;
  ctx.lineCap = 'round'; ctx.stroke();
}
function rr(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry) { ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function shade(ctx, x, y, rx, ry, color) {
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = color;
  ctx.beginPath(); ellipse(ctx, x, y, rx, ry); ctx.fill(); ctx.restore();
}

const PAINTERS = {
  window(ctx, o, b) {
    shape(ctx, '#2c3e5e', () => rr(ctx, -52, -72, 104, 144, 6));
    const sky = ctx.createLinearGradient(0, -72, 0, 72);
    sky.addColorStop(0, '#16264a'); sky.addColorStop(1, '#3d5a8a');
    ctx.fillStyle = sky; ctx.fillRect(-44, -64, 88, 128);
    // moon: full on the left, a crescent bite on the right
    shape(ctx, '#f6e3ae', () => { ctx.arc(b ? 18 : 14, -34, 17, 0, Math.PI * 2); });
    if (b) { ctx.fillStyle = '#22365e'; ctx.beginPath(); ctx.arc(28, -40, 15, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff6d8';
    [[-30, -48], [-12, -20], [30, 6], [-34, 22], [8, 40], [-20, 52]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
    });
    // rooftops below
    ctx.fillStyle = '#101c33';
    ctx.beginPath(); ctx.moveTo(-44, 64); ctx.lineTo(-44, 34); ctx.lineTo(-18, 20);
    ctx.lineTo(4, 36); ctx.lineTo(26, 24); ctx.lineTo(44, 40); ctx.lineTo(44, 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(-26, 44, 7, 9); ctx.fillRect(14, 48, 7, 9);
    line(ctx, '#5a4030', 6, () => { ctx.moveTo(0, -64); ctx.lineTo(0, 64); });
    line(ctx, '#5a4030', 6, () => { ctx.moveTo(-44, 0); ctx.lineTo(44, 0); });
    // curtains; the right picture's curtain hangs longer (kitchen diff)
    const drop = o.diff === 'curtain' && b ? 96 : 58;
    shape(ctx, '#a8433a', () => { ctx.moveTo(-52, -72); ctx.lineTo(-26, -72); ctx.quadraticCurveTo(-34, -20, -28, drop - 72 + 40); ctx.lineTo(-52, drop - 72 + 52); ctx.closePath(); });
    shape(ctx, '#a8433a', () => { ctx.moveTo(52, -72); ctx.lineTo(26, -72); ctx.quadraticCurveTo(34, -20, 28, drop - 72 + 40); ctx.lineTo(52, drop - 72 + 52); ctx.closePath(); });
    shade(ctx, 0, 66, 54, 8, '#000');
  },
  photo(ctx, o, b) {
    ctx.save(); if (b) ctx.rotate(-0.09);
    shape(ctx, '#7a5230', () => rr(ctx, -34, -42, 68, 84, 4));
    ctx.fillStyle = '#e8d9b8'; ctx.fillRect(-27, -35, 54, 70);
    shape(ctx, '#8fb4c9', () => rr(ctx, -27, -35, 54, 44, 2));
    // Sari in her graduation gown
    shape(ctx, '#31456e', () => { ctx.moveTo(-14, 35); ctx.quadraticCurveTo(-12, 2, 0, 0); ctx.quadraticCurveTo(12, 2, 14, 35); ctx.closePath(); });
    shape(ctx, '#e8b48c', () => { ctx.arc(0, -12, 11, 0, Math.PI * 2); });
    ctx.fillStyle = '#241a14'; ctx.beginPath(); ctx.arc(0, -16, 11.5, Math.PI, Math.PI * 2); ctx.fill();
    shape(ctx, '#1c2438', () => rr(ctx, -15, -27, 30, 6, 2));
    line(ctx, '#e9c46a', 3, () => { ctx.moveTo(13, -24); ctx.lineTo(13, -10); });
    ctx.fillStyle = '#c94f42'; ctx.beginPath(); ctx.arc(13, -8, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  clock(ctx, o, b) {
    shape(ctx, '#6e4a2f', () => { ctx.arc(0, 0, 34, 0, Math.PI * 2); });
    shape(ctx, '#f3e7cf', () => { ctx.arc(0, 0, 28, 0, Math.PI * 2); });
    ctx.fillStyle = '#3a2a1c';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.sin(a) * 23, -Math.cos(a) * 23, i % 3 ? 1.6 : 2.6, 0, Math.PI * 2); ctx.fill();
    }
    // left: ten to twelve, almost dawn. right: the hour hand has moved on
    const hourA = b ? 1.15 : -0.5, minA = b ? 2.6 : -0.35;
    line(ctx, '#3a2a1c', 5, () => { ctx.moveTo(0, 0); ctx.lineTo(Math.sin(hourA) * 15, -Math.cos(hourA) * 15); });
    line(ctx, '#3a2a1c', 3.4, () => { ctx.moveTo(0, 0); ctx.lineTo(Math.sin(minA) * 22, -Math.cos(minA) * 22); });
    ctx.fillStyle = '#c94f42'; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  },
  poster(ctx, o, b) {
    shape(ctx, '#e6d7b4', () => rr(ctx, -36, -50, 72, 100, 3));
    const field = b ? '#31556e' : '#8a3b34';
    ctx.fillStyle = field; ctx.fillRect(-30, -44, 60, 72);
    // a wayang silhouette against the field
    ctx.fillStyle = '#1c1410';
    ctx.beginPath(); ctx.arc(0, -26, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, -18); ctx.quadraticCurveTo(-20, 8, -14, 26);
    ctx.lineTo(16, 26); ctx.quadraticCurveTo(10, 2, 7, -18); ctx.closePath(); ctx.fill();
    line(ctx, '#1c1410', 4.5, () => { ctx.moveTo(5, -12); ctx.quadraticCurveTo(24, -20, 27, -34); });
    line(ctx, '#1c1410', 4.5, () => { ctx.moveTo(-5, -12); ctx.quadraticCurveTo(-22, -4, -26, 8); });
    ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.arc(0, -40, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(-22, 34, 44, 4); ctx.fillRect(-15, 42, 30, 4);
  },
  shelf(ctx, o, b) {
    shape(ctx, '#5d3f28', () => rr(ctx, -58, -66, 116, 132, 4));
    ctx.fillStyle = '#3d2917'; ctx.fillRect(-50, -58, 100, 116);
    const cols = ['#b5503f', '#3f6e8a', '#c9a13f', '#5d7a4a', '#7a4a72', '#c46a3f', '#46648a', '#a03f4f'];
    [ -58, -18, 22 ].forEach((top, row) => {
      let x = -46;
      const n = row === 1 && b ? 5 : 7; // a book is gone on the right
      for (let i = 0; i < n; i++) {
        const w = 9 + ((i * 7 + row * 3) % 5);
        shape(ctx, cols[(i + row * 3) % cols.length], () => rr(ctx, x, top + 4, w, 32, 1.5));
        ctx.fillStyle = 'rgba(255,240,200,.55)'; ctx.fillRect(x + 2, top + 9, w - 4, 3);
        x += w + 3;
      }
      if (row === 1 && b) { // the gap where the book stood, one book leaning
        ctx.save(); ctx.translate(x + 6, top + 36); ctx.rotate(0.5);
        shape(ctx, '#c9a13f', () => rr(ctx, -5, -32, 10, 32, 1.5)); ctx.restore();
      }
      ctx.fillStyle = '#6e4a2f'; ctx.fillRect(-50, top + 36, 100, 5);
    });
  },
  lamp(ctx, o, b) {
    const glow = ctx.createRadialGradient(0, -38, 4, 0, -38, 96);
    glow.addColorStop(0, 'rgba(255,205,110,0.55)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -38, 96, 0, Math.PI * 2); ctx.fill();
    shape(ctx, '#3f4a52', () => { ellipse(ctx, 0, 44, 30, 8); });
    line(ctx, '#3f4a52', 7, () => { ctx.moveTo(0, 42); ctx.quadraticCurveTo(-4, 0, 2, -30); });
    // shade: warm amber left, teal right
    shape(ctx, b ? '#2e7a7a' : '#e09a3f', () => {
      ctx.moveTo(-34, -18); ctx.lineTo(-20, -58); ctx.lineTo(24, -58); ctx.lineTo(38, -18);
      ctx.quadraticCurveTo(0, -8, -34, -18); ctx.closePath();
    });
    ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ellipse(ctx, 2, -17, 30, 6); ctx.fill();
    line(ctx, '#8a6a3a', 2.4, () => { ctx.moveTo(30, -20); ctx.lineTo(30, 2); });
    ctx.fillStyle = '#c94f42'; ctx.beginPath(); ctx.arc(30, 6, 4, 0, Math.PI * 2); ctx.fill();
  },
  desk(ctx) {
    shape(ctx, '#6e4a2f', () => rr(ctx, -104, -6, 208, 14, 3));
    ctx.fillStyle = '#54371f';
    ctx.fillRect(-96, 8, 12, 66); ctx.fillRect(84, 8, 12, 66);
    shape(ctx, '#7d5836', () => rr(ctx, 40, 10, 52, 34, 3));
    ctx.fillStyle = '#3a2817'; ctx.beginPath(); ctx.arc(66, 27, 4, 0, Math.PI * 2); ctx.fill();
    // open notebook and pencil
    shape(ctx, '#f0e6cc', () => { ctx.moveTo(-58, -8); ctx.quadraticCurveTo(-30, -16, -4, -8); ctx.lineTo(-4, -22); ctx.quadraticCurveTo(-30, -29, -58, -22); ctx.closePath(); });
    line(ctx, '#9a8a6a', 1.8, () => { ctx.moveTo(-50, -18); ctx.lineTo(-12, -20); ctx.moveTo(-50, -13); ctx.lineTo(-16, -15); });
    line(ctx, '#e9c46a', 4, () => { ctx.moveTo(6, -10); ctx.lineTo(34, -18); });
  },
  key(ctx, o, b) {
    ctx.save(); ctx.rotate(-0.5);
    shape(ctx, '#d9a83f', () => { ctx.arc(-16, 0, 12, 0, Math.PI * 2); });
    ctx.fillStyle = '#54371f'; ctx.beginPath(); ctx.arc(-16, 0, 6, 0, Math.PI * 2); ctx.fill();
    shape(ctx, '#d9a83f', () => rr(ctx, -6, -4, 40, 8, 3));
    // teeth: two on the left, three on the right
    const teeth = b ? [16, 24, 32] : [18, 28];
    teeth.forEach((x) => shape(ctx, '#d9a83f', () => rr(ctx, x, 3, 6, 11, 2)));
    ctx.restore();
    line(ctx, '#c94f42', 3, () => { ctx.moveTo(-26, -12); ctx.quadraticCurveTo(-38, -26, -30, -38); });
  },
  mug(ctx, o, b) {
    shape(ctx, '#b5503f', () => { ctx.moveTo(-17, -16); ctx.lineTo(17, -16); ctx.lineTo(14, 20); ctx.quadraticCurveTo(0, 25, -14, 20); ctx.closePath(); });
    line(ctx, '#b5503f', 6, () => { ctx.moveTo(16, -8); ctx.quadraticCurveTo(32, -4, 27, 8); ctx.quadraticCurveTo(23, 16, 14, 14); });
    ctx.fillStyle = '#3a2114'; ctx.beginPath(); ellipse(ctx, 0, -16, 16, 4.5); ctx.fill();
    ctx.fillStyle = '#f3e7cf'; ctx.beginPath(); ctx.arc(0, 2, 6, 0, Math.PI * 2); ctx.fill();
    if (!b) { // steam only on the left; the right kopi has gone cold
      line(ctx, 'rgba(255,244,220,0.8)', 3.4, () => {
        ctx.moveTo(-7, -26); ctx.quadraticCurveTo(-13, -38, -7, -50);
        ctx.moveTo(6, -26); ctx.quadraticCurveTo(0, -38, 6, -50);
      });
    }
  },
  cat(ctx, o, b) {
    shade(ctx, 0, 30, 52, 10, '#000');
    // tail: curled up left, flat right (or eyes closed in the kitchen)
    if (o.diff === 'tail') {
      line(ctx, '#d98a4a', 11, () => {
        ctx.moveTo(38, 22);
        if (b) ctx.quadraticCurveTo(66, 26, 78, 18);
        else ctx.quadraticCurveTo(64, 8, 58, -22);
      });
      line(ctx, '#a85f2e', 11, () => { ctx.moveTo(b ? 72 : 59, b ? 19 : -16); ctx.lineTo(b ? 78 : 58, b ? 18 : -22); });
    } else {
      line(ctx, '#d98a4a', 11, () => { ctx.moveTo(38, 22); ctx.quadraticCurveTo(64, 8, 58, -22); });
    }
    shape(ctx, '#e09a54', () => { ellipse(ctx, 0, 12, 46, 26); });
    // stripes
    line(ctx, '#b06f36', 5, () => {
      ctx.moveTo(-18, -8); ctx.quadraticCurveTo(-14, 6, -18, 20);
      ctx.moveTo(2, -12); ctx.quadraticCurveTo(6, 4, 2, 22);
      ctx.moveTo(22, -8); ctx.quadraticCurveTo(26, 6, 22, 20);
    });
    // ears first, bases buried inside the head circle (centre -40,-6 r24)
    // so they grow out of the skull — never floating triangles above it
    shape(ctx, '#e09a54', () => { ctx.moveTo(-62, -14); ctx.quadraticCurveTo(-64, -38, -54, -44); ctx.quadraticCurveTo(-44, -36, -40, -24); ctx.closePath(); });
    shape(ctx, '#e09a54', () => { ctx.moveTo(-40, -24); ctx.quadraticCurveTo(-34, -40, -24, -44); ctx.quadraticCurveTo(-16, -34, -18, -14); ctx.closePath(); });
    shape(ctx, '#e8a860', () => { ctx.arc(-40, -6, 24, 0, Math.PI * 2); });
    ctx.fillStyle = '#c97a6a';
    ctx.beginPath(); ctx.moveTo(-58, -22); ctx.quadraticCurveTo(-59, -35, -53, -39); ctx.quadraticCurveTo(-47, -32, -45, -24); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-35, -25); ctx.quadraticCurveTo(-31, -36, -25, -39); ctx.quadraticCurveTo(-21, -31, -22, -21); ctx.closePath(); ctx.fill();
    // cream muzzle + chest so the face reads at judge size
    shape(ctx, '#f6ddba', () => { ellipse(ctx, -40, 6, 13, 9); });
    shape(ctx, '#f0c08a', () => { ellipse(ctx, -22, 22, 18, 13); });
    const closed = o.diff === 'eyes' && b;
    if (closed) {
      line(ctx, '#3a2414', 3, () => { ctx.moveTo(-54, -8); ctx.quadraticCurveTo(-48, -4, -42, -8); ctx.moveTo(-34, -8); ctx.quadraticCurveTo(-28, -4, -22, -8); });
    } else {
      ctx.fillStyle = '#2c4a34';
      ctx.beginPath(); ellipse(ctx, -48, -8, 4.4, 5.6); ctx.fill();
      ctx.beginPath(); ellipse(ctx, -28, -8, 4.4, 5.6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-49.5, -10, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-29.5, -10, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#c95f6a'; ctx.beginPath(); ctx.moveTo(-41, 1); ctx.lineTo(-35, 1); ctx.lineTo(-38, 5); ctx.closePath(); ctx.fill();
    line(ctx, 'rgba(255,240,220,.75)', 1.8, () => {
      ctx.moveTo(-56, 2); ctx.lineTo(-74, -2); ctx.moveTo(-56, 7); ctx.lineTo(-72, 9);
      ctx.moveTo(-20, 2); ctx.lineTo(-4, -2);
    });
    shape(ctx, '#f0c08a', () => { ellipse(ctx, -30, 32, 16, 8); });
    shape(ctx, '#f0c08a', () => { ellipse(ctx, 18, 34, 16, 8); });
  },
  guitar(ctx, o, b) {
    ctx.save(); ctx.rotate(0.32);
    shape(ctx, '#b5703a', () => { ellipse(ctx, 0, 26, 34, 40); });
    shape(ctx, '#c47f45', () => { ellipse(ctx, 0, -6, 26, 28); });
    ctx.fillStyle = '#2c1a10'; ctx.beginPath(); ctx.arc(0, 4, 13, 0, Math.PI * 2); ctx.fill();
    shape(ctx, '#5d3f28', () => rr(ctx, -7, -86, 14, 58, 3));
    shape(ctx, '#3d2917', () => rr(ctx, -10, -102, 20, 20, 4));
    const strings = b ? 5 : 6; // one string snapped on the right
    for (let i = 0; i < strings; i++) {
      line(ctx, 'rgba(255,236,190,.85)', 1.4, () => { ctx.moveTo(-6 + i * 2.6, -84); ctx.lineTo(-7 + i * 3, 44); });
    }
    if (b) line(ctx, 'rgba(255,236,190,.9)', 1.6, () => { ctx.moveTo(8, -40); ctx.quadraticCurveTo(20, -26, 14, -12); });
    ctx.restore();
  },
  plant(ctx, o, b) {
    shape(ctx, '#a8543a', () => { ctx.moveTo(-22, 8); ctx.lineTo(22, 8); ctx.lineTo(16, 46); ctx.lineTo(-16, 46); ctx.closePath(); });
    shape(ctx, '#bf6547', () => rr(ctx, -25, -2, 50, 13, 3));
    const leaves = b ? 5 : 7; // two leaves fallen on the right
    for (let i = 0; i < leaves; i++) {
      const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.42;
      const len = 52 + (i % 3) * 12;
      const tx = Math.cos(a) * len, ty = -4 + Math.sin(a) * len;
      line(ctx, '#3f6e3a', 4, () => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(tx * 0.4, ty * 0.6, tx, ty); });
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(a + Math.PI / 2);
      shape(ctx, i % 2 ? '#4d8a44' : '#5da354', () => { ellipse(ctx, 0, -16, 13, 22); });
      line(ctx, '#356030', 2, () => { ctx.moveTo(0, 4); ctx.lineTo(0, -34); });
      ctx.restore();
    }
    if (b) { // the fallen leaves on the floor
      shape(ctx, '#7a9a4a', () => { ellipse(ctx, -34, 48, 12, 5); });
      shape(ctx, '#8aa854', () => { ellipse(ctx, 30, 50, 11, 5); });
    }
  },
  suitcase(ctx, o, b) {
    shape(ctx, '#7a4a5e', () => rr(ctx, -58, -34, 116, 76, 12));
    ctx.fillStyle = '#8d5a70'; ctx.fillRect(-58, -34, 116, 16);
    line(ctx, '#4a2c3a', 5, () => { ctx.moveTo(-58, 4); ctx.lineTo(58, 4); });
    shape(ctx, '#4a2c3a', () => rr(ctx, -34, -48, 68, 16, 7));
    ctx.fillStyle = '#d9a83f'; ctx.fillRect(-8, -8, 16, 12);
    // travel stickers; the round one is missing on the right
    shape(ctx, '#e9c46a', () => rr(ctx, -46, 12, 26, 18, 3));
    shape(ctx, '#5da3a8', () => rr(ctx, 22, 14, 26, 18, 3));
    if (!b) shape(ctx, '#c94f42', () => { ctx.arc(-2, 22, 11, 0, Math.PI * 2); });
    ctx.fillStyle = '#fff3d8'; ctx.font = 'bold 9px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('JOG', -33, 25); ctx.fillText('BDG', 35, 27);
  },
  shoes(ctx, o, b) {
    const shoe = (x, flip) => {
      ctx.save(); ctx.translate(x, 0); ctx.scale(flip, 1);
      shape(ctx, '#b53a34', () => {
        ctx.moveTo(-30, 14); ctx.quadraticCurveTo(-32, -6, -12, -10);
        ctx.quadraticCurveTo(6, -16, 18, -4); ctx.quadraticCurveTo(34, 2, 34, 14); ctx.closePath();
      });
      ctx.fillStyle = '#f3e7cf'; ctx.fillRect(-31, 12, 66, 7);
      line(ctx, '#f3e7cf', 3, () => { ctx.moveTo(-8, -9); ctx.lineTo(4, -3); ctx.moveTo(-4, -12); ctx.lineTo(8, -6); });
      ctx.restore();
    };
    shoe(-34, 1); shoe(36, 1);
    if (b) line(ctx, '#f3e7cf', 3.4, () => { // an untied lace trails on the right
      ctx.moveTo(52, -4); ctx.quadraticCurveTo(78, 2, 84, 18); ctx.quadraticCurveTo(88, 28, 78, 30);
    });
  },
  rug(ctx, o, b) {
    ctx.save(); ctx.scale(1, 0.32);
    shape(ctx, '#8a3b34', () => { ellipse(ctx, 0, 0, 150, 66); });
    shape(ctx, '#a8543f', () => { ellipse(ctx, 0, 0, 128, 54); });
    shape(ctx, b ? '#31556e' : '#c9a13f', () => { ellipse(ctx, 0, 0, 96, 40); });
    shape(ctx, '#8a3b34', () => { ellipse(ctx, 0, 0, 58, 24); });
    ctx.fillStyle = '#e9d9ae';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save(); ctx.translate(Math.cos(a) * 112, Math.sin(a) * 47); ctx.rotate(a);
      ctx.fillRect(-4, -4, 8, 8); ctx.restore();
    }
    ctx.restore();
  },
  chair(ctx) {
    line(ctx, '#8a6238', 7, () => { ctx.moveTo(-26, 46); ctx.lineTo(-20, -34); ctx.moveTo(26, 46); ctx.lineTo(20, -34); });
    shape(ctx, '#a87c48', () => rr(ctx, -30, -52, 60, 34, 12));
    line(ctx, '#7d5830', 3, () => { ctx.moveTo(-24, -42); ctx.lineTo(24, -42); ctx.moveTo(-26, -30); ctx.lineTo(26, -30); });
    shape(ctx, '#b58a52', () => { ellipse(ctx, 0, -12, 38, 11); });
    line(ctx, '#8a6238', 6, () => { ctx.moveTo(-30, -6); ctx.lineTo(-34, 48); ctx.moveTo(30, -6); ctx.lineTo(34, 48); });
  },
  fridge(ctx, o, b) {
    shape(ctx, '#c8cfc9', () => rr(ctx, -46, -104, 92, 208, 10));
    ctx.fillStyle = '#aeb8b0'; ctx.fillRect(-46, -34, 92, 5);
    line(ctx, '#7a857c', 6, () => { ctx.moveTo(34, -88); ctx.lineTo(34, -46); ctx.moveTo(34, -20); ctx.lineTo(34, 30); });
    // magnets spelling a goodbye; one letter gone on the right
    const letters = b ? 'BYE' : 'BYEE';
    const cols = ['#c94f42', '#e9c46a', '#3f7a8a', '#5da354'];
    letters.split('').forEach((ch, i) => {
      ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(-26 + i * 18, -66 + (i % 2) * 8, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Georgia'; ctx.textAlign = 'center';
      ctx.fillText(ch, -26 + i * 18, -62 + (i % 2) * 8);
    });
    shape(ctx, '#f3e7cf', () => rr(ctx, -30, 8, 42, 52, 2));
    line(ctx, '#8a7a5e', 2, () => { ctx.moveTo(-24, 20); ctx.lineTo(6, 20); ctx.moveTo(-24, 30); ctx.lineTo(2, 30); ctx.moveTo(-24, 40); ctx.lineTo(6, 40); });
    ctx.fillStyle = '#c94f42'; ctx.beginPath(); ctx.arc(-9, 12, 4, 0, Math.PI * 2); ctx.fill();
  },
  stove(ctx, o, b) {
    shape(ctx, '#4a4f55', () => rr(ctx, -62, -18, 124, 92, 6));
    ctx.fillStyle = '#33373d'; ctx.fillRect(-62, -18, 124, 20);
    shape(ctx, '#22262b', () => rr(ctx, -46, 16, 92, 46, 4));
    ctx.fillStyle = 'rgba(255,170,80,.5)'; ctx.fillRect(-40, 22, 80, 34);
    [-40, -14, 14, 40].forEach((x) => {
      ctx.fillStyle = '#22262b'; ctx.beginPath(); ctx.arc(x, -8, 7, 0, Math.PI * 2); ctx.fill();
    });
    if (!b) { // blue flame ring on the left burner only
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? '#5aa8e8' : '#8ac8ff';
        ctx.beginPath(); ellipse(ctx, -30 + Math.cos(a) * 17, -26 + Math.sin(a) * 5, 4, 8); ctx.fill();
      }
    }
    ctx.fillStyle = '#22262b'; ctx.beginPath(); ellipse(ctx, -30, -24, 24, 7); ctx.fill();
    ctx.beginPath(); ellipse(ctx, 32, -24, 24, 7); ctx.fill();
  },
  kettle(ctx, o, b) {
    shape(ctx, '#b8c2c9', () => { ctx.moveTo(-30, 26); ctx.quadraticCurveTo(-36, -18, -14, -30); ctx.lineTo(16, -30); ctx.quadraticCurveTo(36, -16, 30, 26); ctx.closePath(); });
    ctx.fillStyle = '#8f9aa2'; ctx.fillRect(-32, 20, 64, 7);
    // spout points left on the left picture, right on the right
    const d = b ? 1 : -1;
    shape(ctx, '#a8b4bc', () => {
      ctx.moveTo(d * 22, -12); ctx.lineTo(d * 48, -34); ctx.lineTo(d * 54, -26); ctx.lineTo(d * 30, 2); ctx.closePath();
    });
    line(ctx, '#3a3f45', 6, () => { ctx.moveTo(-20, -28); ctx.quadraticCurveTo(0, -56, 20, -28); });
    ctx.fillStyle = '#3a3f45'; ctx.beginPath(); ctx.arc(0, -34, 6, 0, Math.PI * 2); ctx.fill();
    line(ctx, 'rgba(255,255,255,.65)', 3, () => { ctx.moveTo(d * 50, -40); ctx.quadraticCurveTo(d * 58, -52, d * 50, -64); });
  },
  pan(ctx, o, b) {
    line(ctx, '#5d4630', 4, () => { ctx.moveTo(0, -64); ctx.lineTo(0, -30); });
    shape(ctx, '#3f444b', () => { ctx.arc(0, 6, 36, 0, Math.PI * 2); });
    shape(ctx, '#565d66', () => { ctx.arc(0, 6, 28, 0, Math.PI * 2); });
    ctx.fillStyle = 'rgba(255,220,160,.35)'; ctx.beginPath(); ellipse(ctx, -8, -4, 14, 8); ctx.fill();
    // handle hangs down-left, or down-right on the right picture
    const d = b ? 1 : -1;
    line(ctx, '#2c3036', 10, () => { ctx.moveTo(d * 24, 30); ctx.lineTo(d * 52, 58); });
  },
  jars(ctx, o, b) {
    ctx.fillStyle = '#6e4a2f'; ctx.fillRect(-58, 26, 116, 7);
    const cols = ['#c94f42', '#e9a13f', '#5da354', '#8a5a72'];
    const n = b ? 3 : 4;
    for (let i = 0; i < n; i++) {
      const x = -42 + i * 28;
      shape(ctx, 'rgba(220,232,235,.9)', () => rr(ctx, x - 11, -22, 22, 48, 5));
      ctx.fillStyle = cols[i]; ctx.fillRect(x - 9, -2, 18, 26);
      shape(ctx, '#8a6238', () => rr(ctx, x - 12, -30, 24, 9, 3));
    }
  },
  towel(ctx, o, b) {
    line(ctx, '#8a9aa2', 5, () => { ctx.moveTo(-34, -44); ctx.lineTo(34, -44); });
    shape(ctx, '#e8e2d2', () => { ctx.moveTo(-24, -44); ctx.lineTo(24, -44); ctx.lineTo(20, 48); ctx.quadraticCurveTo(0, 56, -20, 48); ctx.closePath(); });
    const stripe = b ? '#3f7a8a' : '#c94f42';
    ctx.fillStyle = stripe; ctx.fillRect(-22, 26, 44, 7); ctx.fillRect(-21, 38, 42, 5);
    line(ctx, 'rgba(120,110,90,.5)', 2, () => { ctx.moveTo(-8, -40); ctx.lineTo(-6, 44); ctx.moveTo(8, -40); ctx.lineTo(6, 44); });
  },
  plates(ctx, o, b) {
    const n = b ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const y = 30 - i * 11;
      shape(ctx, i % 2 ? '#e8eef2' : '#f6f2e6', () => { ellipse(ctx, 0, y, 40 - i * 1.5, 11); });
      ctx.strokeStyle = '#7a9ab0'; ctx.lineWidth = 2;
      ctx.beginPath(); ellipse(ctx, 0, y, 28 - i * 1.5, 7); ctx.stroke();
    }
  },
  ricecooker(ctx, o, b) {
    shape(ctx, '#e8e2d2', () => { ctx.moveTo(-34, 30); ctx.quadraticCurveTo(-38, -16, -20, -26); ctx.lineTo(20, -26); ctx.quadraticCurveTo(38, -16, 34, 30); ctx.closePath(); });
    shape(ctx, '#d8d0ba', () => { ellipse(ctx, 0, -26, 26, 9); });
    ctx.fillStyle = '#8a7a5e'; ctx.beginPath(); ellipse(ctx, 0, -30, 10, 4); ctx.fill();
    // the little light: warm red left (cooking), green right (done)
    ctx.fillStyle = b ? '#4da354' : '#e84f42';
    ctx.beginPath(); ctx.arc(0, 8, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(-2, 6, 2, 0, Math.PI * 2); ctx.fill();
    shape(ctx, '#c9bfa4', () => rr(ctx, -14, 18, 28, 9, 4));
  },
  table(ctx) {
    shape(ctx, '#7d5836', () => rr(ctx, -118, -8, 236, 14, 4));
    ctx.fillStyle = '#5d3f28'; ctx.fillRect(-104, 6, 12, 58); ctx.fillRect(92, 6, 12, 58);
    ctx.fillStyle = 'rgba(255,240,210,.14)'; ctx.fillRect(-118, -8, 236, 5);
  },
  teapot(ctx, o, b) {
    shape(ctx, '#8a4a34', () => { ellipse(ctx, 0, 6, 36, 27); });
    shape(ctx, '#9c5a40', () => { ellipse(ctx, -6, -4, 24, 16); });
    shape(ctx, '#7a3f2c', () => { ctx.moveTo(-30, -2); ctx.lineTo(-52, -20); ctx.lineTo(-46, -26); ctx.lineTo(-22, -14); ctx.closePath(); });
    line(ctx, '#7a3f2c', 7, () => { ctx.moveTo(32, -6); ctx.quadraticCurveTo(52, 2, 34, 18); });
    if (!b) { // lid knob present left, missing right
      shape(ctx, '#5d2f20', () => { ellipse(ctx, 0, -20, 15, 6); });
      ctx.fillStyle = '#3d1f14'; ctx.beginPath(); ctx.arc(0, -27, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#2c160c'; ctx.beginPath(); ellipse(ctx, 0, -19, 14, 5); ctx.fill();
    }
  },
  fruit(ctx, o, b) {
    shape(ctx, '#3f6e8a', () => { ctx.moveTo(-44, 2); ctx.quadraticCurveTo(0, 44, 44, 2); ctx.quadraticCurveTo(0, 14, -44, 2); ctx.closePath(); });
    const spots = [[-24, -8], [0, -14], [24, -8], [-12, -24], [13, -25]];
    const n = b ? 4 : 5;
    spots.slice(0, n).forEach(([x, y], i) => {
      shape(ctx, i % 2 ? '#e8a13f' : '#e87a3f', () => { ctx.arc(x, y, 15, 0, Math.PI * 2); });
      ctx.fillStyle = 'rgba(255,240,200,.6)'; ctx.beginPath(); ctx.arc(x - 5, y - 5, 4.4, 0, Math.PI * 2); ctx.fill();
      line(ctx, '#4d7a3a', 3, () => { ctx.moveTo(x, y - 14); ctx.quadraticCurveTo(x + 6, y - 20, x + 11, y - 18); });
    });
  },
  broom(ctx, o, b) {
    line(ctx, '#8a6238', 7, () => { ctx.moveTo(14, -78); ctx.lineTo(-4, 6); });
    shape(ctx, '#c9a85e', () => { ctx.moveTo(-8, 2); ctx.lineTo(8, 8); ctx.lineTo(26, 66); ctx.quadraticCurveTo(0, 78, -30, 62); ctx.closePath(); });
    line(ctx, '#a8843f', 2.4, () => {
      for (let i = -3; i <= 3; i++) { ctx.moveTo(i * 3, 10); ctx.lineTo(i * 8, 64); }
    });
    // binding bands: two left, three right
    const bands = b ? [16, 28, 40] : [18, 34];
    bands.forEach((y) => line(ctx, '#8a3b34', 5, () => { ctx.moveTo(-12 - y * 0.22, y); ctx.lineTo(12 + y * 0.22, y + 4); }));
  },
  bucket(ctx, o, b) {
    shape(ctx, '#3f6e9e', () => { ctx.moveTo(-30, -26); ctx.lineTo(30, -26); ctx.lineTo(24, 34); ctx.quadraticCurveTo(0, 40, -24, 34); ctx.closePath(); });
    ctx.fillStyle = b ? '#2c4a66' : '#7ab8d9';
    ctx.beginPath(); ellipse(ctx, 0, -26, 29, 7); ctx.fill();
    if (!b) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ellipse(ctx, -10, -27, 10, 3); ctx.fill(); }
    line(ctx, '#8a9aa2', 4, () => { ctx.moveTo(-30, -24); ctx.quadraticCurveTo(0, -58, 30, -24); });
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-22, -18, 9, 44);
  },
  door(ctx, o, b) {
    const cols = { door1: '#7a4a34', door2: '#3f5e6e', door3: '#6e3f52' };
    shape(ctx, cols[o.id] || '#6e4a34', () => rr(ctx, -44, -104, 88, 208, 5));
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3;
    ctx.strokeRect(-32, -88, 64, 66); ctx.strokeRect(-32, -8, 64, 92);
    ctx.fillStyle = 'rgba(255,240,210,.13)'; ctx.fillRect(-44, -104, 12, 208);
    // knob side flips on Bram's door
    const kx = o.diff === 'knob' && b ? -32 : 32;
    ctx.fillStyle = '#d9a83f'; ctx.beginPath(); ctx.arc(kx, 4, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a1f'; ctx.beginPath(); ctx.arc(kx, 16, 3, 0, Math.PI * 2); ctx.fill();
    // number plate; Sari's reads 3 left, 8 right
    shape(ctx, '#e8d9ae', () => rr(ctx, -15, -78, 30, 24, 4));
    ctx.fillStyle = '#3a2a1c'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
    const num = o.id === 'door1' ? (b ? '8' : '3') : o.id === 'door2' ? '4' : '5';
    ctx.fillText(num, 0, -60);
    if (o.diff === 'wreath' && !b) { // jasmine wreath only on the left
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? '#f6f0dc' : '#5da354';
        ctx.beginPath(); ctx.arc(Math.cos(a) * 17, 44 + Math.sin(a) * 17, 5.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (o.id === 'door1') { // a goodbye note taped up
      shape(ctx, '#f6efda', () => rr(ctx, -20, 30, 40, 30, 2));
      line(ctx, '#8a7a5e', 2, () => { ctx.moveTo(-14, 40); ctx.lineTo(14, 40); ctx.moveTo(-14, 48); ctx.lineTo(8, 48); });
    }
  },
  mailbox(ctx, o, b) {
    shape(ctx, '#4a6e7a', () => rr(ctx, -36, -30, 72, 62, 8));
    shape(ctx, '#5d8494', () => { ctx.moveTo(-36, -30); ctx.quadraticCurveTo(0, -58, 36, -30); ctx.closePath(); });
    ctx.fillStyle = '#22303a'; ctx.fillRect(-22, -18, 44, 7);
    if (!b) { // a letter pokes out on the left only
      shape(ctx, '#f6efda', () => rr(ctx, -14, -34, 30, 18, 2));
      ctx.fillStyle = '#c94f42'; ctx.fillRect(6, -32, 8, 8);
    }
    ctx.fillStyle = '#d9a83f'; ctx.beginPath(); ctx.arc(24, 12, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8d9ae'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('KOS MELATI', 0, 26);
  },
  helmet(ctx, o, b) {
    shape(ctx, '#c94f42', () => { ctx.arc(0, 8, 36, Math.PI, Math.PI * 2); ctx.lineTo(36, 14); ctx.lineTo(-36, 14); ctx.closePath(); });
    // centre stripe: cream left, teal right
    ctx.fillStyle = b ? '#2e7a7a' : '#f3e7cf';
    ctx.beginPath(); ctx.moveTo(-8, -27); ctx.quadraticCurveTo(0, -30, 8, -27); ctx.lineTo(10, 14); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill();
    shape(ctx, '#8a322b', () => rr(ctx, -40, 12, 80, 10, 5));
    line(ctx, '#3a2a24', 4, () => { ctx.moveTo(-24, 20); ctx.quadraticCurveTo(0, 36, 24, 20); });
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ellipse(ctx, -18, -14, 10, 6); ctx.fill();
  },
  bicycle(ctx, o, b) {
    const wheel = (x) => {
      ctx.strokeStyle = '#22262e'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(x, 26, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,210,220,.65)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(x, 26); ctx.lineTo(x + Math.cos(a) * 32, 26 + Math.sin(a) * 32); ctx.stroke();
      }
      ctx.fillStyle = '#8a9aa2'; ctx.beginPath(); ctx.arc(x, 26, 5, 0, Math.PI * 2); ctx.fill();
    };
    wheel(-58); wheel(58);
    line(ctx, '#b5503f', 7, () => {
      ctx.moveTo(-58, 26); ctx.lineTo(-14, -22); ctx.lineTo(38, -18); ctx.lineTo(58, 26);
      ctx.moveTo(-14, -22); ctx.lineTo(4, 26); ctx.lineTo(58, 26);
      ctx.moveTo(4, 26); ctx.lineTo(-58, 26);
    });
    line(ctx, '#3a2a24', 6, () => { ctx.moveTo(-22, -30); ctx.lineTo(-4, -30); }); // saddle
    line(ctx, '#3a2a24', 5, () => { ctx.moveTo(38, -18); ctx.lineTo(46, -34); ctx.moveTo(34, -36); ctx.quadraticCurveTo(48, -42, 56, -34); });
    if (!b) { // the brass bell, only on the left
      ctx.fillStyle = '#d9a83f'; ctx.beginPath(); ctx.arc(42, -30, 7, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(35, -31, 14, 3);
    }
    // basket with flowers
    shape(ctx, '#a87c48', () => { ctx.moveTo(52, -22); ctx.lineTo(84, -22); ctx.lineTo(78, 2); ctx.lineTo(58, 2); ctx.closePath(); });
    ['#c95f7a', '#e9c46a', '#f6f0dc'].forEach((c, i) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(60 + i * 9, -26 - (i % 2) * 5, 6, 0, Math.PI * 2); ctx.fill();
    });
  },
  shoerack(ctx, o, b) {
    shape(ctx, '#5d4630', () => rr(ctx, -64, -34, 128, 74, 4));
    ctx.fillStyle = '#3d2c1c'; ctx.fillRect(-56, -26, 112, 58);
    ctx.fillStyle = '#6e543a'; ctx.fillRect(-56, 0, 112, 5);
    const cols = ['#b53a34', '#3f6e8a', '#e8e2d2', '#4d7a44', '#c9a13f', '#7a4a72'];
    const n = b ? 5 : 6;
    for (let i = 0; i < n; i++) {
      const x = -44 + (i % 3) * 40, y = i < 3 ? -8 : 24;
      shape(ctx, cols[i], () => {
        ctx.moveTo(x - 15, y); ctx.quadraticCurveTo(x - 14, y - 12, x - 2, y - 13);
        ctx.quadraticCurveTo(x + 12, y - 8, x + 16, y); ctx.closePath();
      });
      ctx.fillStyle = '#f3e7cf'; ctx.fillRect(x - 15, y, 31, 4);
    }
  },
  umbrella(ctx, o, b) {
    shape(ctx, '#4a5e6e', () => { ctx.moveTo(-22, -6); ctx.lineTo(22, -6); ctx.lineTo(17, 52); ctx.lineTo(-17, 52); ctx.closePath(); });
    ctx.fillStyle = '#5d7484'; ctx.fillRect(-22, -6, 44, 8);
    const cols = b ? ['#2e7a7a', '#c9a13f'] : ['#c94f42', '#c9a13f'];
    cols.forEach((c, i) => {
      const x = -10 + i * 20, lean = i ? 0.16 : -0.14;
      ctx.save(); ctx.translate(x, -6); ctx.rotate(lean);
      shape(ctx, c, () => { ctx.moveTo(0, -58); ctx.quadraticCurveTo(13, -20, 8, 2); ctx.lineTo(-8, 2); ctx.quadraticCurveTo(-13, -20, 0, -58); ctx.closePath(); });
      line(ctx, '#3a2a24', 4, () => { ctx.moveTo(0, -58); ctx.lineTo(0, -70); });
      ctx.restore();
    });
  },
  mirror(ctx, o, b) {
    shape(ctx, '#8a6238', () => { ellipse(ctx, 0, 0, 34, 48); });
    const g = ctx.createLinearGradient(-30, -48, 30, 48);
    g.addColorStop(0, '#bcd4de'); g.addColorStop(0.55, '#7d9cae'); g.addColorStop(1, '#a8c2d0');
    ctx.fillStyle = g; ctx.beginPath(); ellipse(ctx, 0, 0, 27, 41); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.moveTo(-16, 30); ctx.lineTo(4, -34); ctx.lineTo(14, -34); ctx.lineTo(-6, 30); ctx.closePath(); ctx.fill();
    if (b) line(ctx, 'rgba(40,50,60,.8)', 2.2, () => { // a crack on the right
      ctx.moveTo(6, -30); ctx.lineTo(0, -12); ctx.lineTo(10, 2); ctx.lineTo(2, 20);
      ctx.moveTo(0, -12); ctx.lineTo(-12, -6); ctx.moveTo(10, 2); ctx.lineTo(20, 8);
    });
  },
  bag(ctx, o, b) {
    shape(ctx, '#3f5e4a', () => rr(ctx, -52, -24, 104, 58, 14));
    ctx.fillStyle = '#4d7059'; ctx.fillRect(-52, -24, 104, 14);
    line(ctx, '#2c4234', 5, () => { ctx.moveTo(-52, -4); ctx.lineTo(52, -4); });
    // zipper pull: closed left, half-open with a shirt peeking right
    if (b) {
      shape(ctx, '#e8e2d2', () => { ctx.moveTo(-6, -6); ctx.quadraticCurveTo(10, -26, 26, -8); ctx.quadraticCurveTo(10, 2, -6, -6); ctx.closePath(); });
      ctx.fillStyle = '#d9a83f'; ctx.fillRect(24, -10, 10, 7);
    } else {
      ctx.fillStyle = '#d9a83f'; ctx.fillRect(-46, -10, 10, 7);
    }
    line(ctx, '#2c4234', 7, () => { ctx.moveTo(-30, -24); ctx.quadraticCurveTo(0, -48, 30, -24); });
    shape(ctx, '#c9a13f', () => rr(ctx, -18, 12, 36, 16, 3));
  },
  fan(ctx, o, b) {
    line(ctx, '#4a4f66', 6, () => { ctx.moveTo(0, -34); ctx.lineTo(0, -8); });
    const blades = b ? 3 : 4;
    for (let i = 0; i < blades; i++) {
      ctx.save(); ctx.rotate((i / blades) * Math.PI * 2 + 0.4);
      shape(ctx, '#8a90b8', () => { ellipse(ctx, 44, 0, 42, 13); });
      ctx.restore();
    }
    shape(ctx, '#565d84', () => { ctx.arc(0, 0, 13, 0, Math.PI * 2); });
    ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  },
};

function paintBackdrop(ctx, scene, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const wall = ctx.createLinearGradient(x, y, x, y + h * 0.78);
  wall.addColorStop(0, scene.wall[0]); wall.addColorStop(0.6, scene.wall[1]); wall.addColorStop(1, scene.wall[2]);
  ctx.fillStyle = wall; ctx.fillRect(x, y, w, h * 0.8);
  // faint wallpaper diamonds
  ctx.fillStyle = 'rgba(255,235,200,0.05)';
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
    const px = x + 34 + i * 62, py = y + 30 + j * 58;
    ctx.beginPath(); ctx.moveTo(px, py - 9); ctx.lineTo(px + 7, py); ctx.lineTo(px, py + 9); ctx.lineTo(px - 7, py); ctx.closePath(); ctx.fill();
  }
  const floor = ctx.createLinearGradient(x, y + h * 0.78, x, y + h);
  floor.addColorStop(0, scene.floor[0]); floor.addColorStop(1, scene.floor[1]);
  ctx.fillStyle = floor; ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.78 + i * 15); ctx.lineTo(x + w, y + h * 0.78 + i * 15); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(20,12,8,0.55)'; ctx.fillRect(x, y + h * 0.78 - 7, w, 7);
  // string lights sagging across the top of every room: the last-night party
  ctx.strokeStyle = 'rgba(30,20,14,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x + 6, y + 16);
  ctx.quadraticCurveTo(x + w / 2, y + 58, x + w - 6, y + 14); ctx.stroke();
  const bulbCols = ['#ffd98a', '#ffb45e', '#f6e3c2', '#e8a0a0'];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const bx = x + 14 + t * (w - 28);
    const by = y + 16 + Math.sin(t * Math.PI) * 30;
    const bg2 = ctx.createRadialGradient(bx, by + 8, 1, bx, by + 8, 17);
    bg2.addColorStop(0, 'rgba(255,217,138,0.75)'); bg2.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(bx, by + 8, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bulbCols[i % 4];
    ctx.beginPath(); ctx.arc(bx, by + 8, 4.6, 0, Math.PI * 2); ctx.fill();
  }
  // painted wall: deterministic broad brush strokes, lighter near the lamp
  // side, so the room has a hand-painted surface instead of a flat fill
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 130; i++) {
    const bx = x + rnd() * w, by = y + rnd() * h * 0.76;
    const len = 26 + rnd() * 64, ang = (rnd() - 0.5) * 0.5;
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255,226,190,0.055)' : 'rgba(16,8,6,0.07)';
    ctx.lineWidth = 5 + rnd() * 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len); ctx.stroke();
  }
  // floorboards in perspective, converging to the back wall
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5 + (i - 4) * w * 0.055, y + h * 0.78);
    ctx.lineTo(x + (i / 8) * w, y + h); ctx.stroke();
  }
  const pool = ctx.createRadialGradient(x + w * 0.4, y + h * 0.9, 10, x + w * 0.4, y + h * 0.9, w * 0.55);
  pool.addColorStop(0, 'rgba(255,196,110,0.20)'); pool.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = pool; ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
  const glow = ctx.createRadialGradient(x + w * 0.42, y + h * 0.42, 30, x + w * 0.42, y + h * 0.42, w * 0.75);
  glow.addColorStop(0, scene.glow); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
  // vignette corners for the painted feel
  const vg = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.36, x + w / 2, y + h / 2, w * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,5,3,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function paintObject(ctx, obj, side, dimmed) {
  const painter = PAINTERS[obj.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.scale(obj.s, obj.s);
  if (dimmed) ctx.globalAlpha = 0.52;
  painter(ctx, obj, side === 1 && !!obj.diff);
  ctx.restore();
  if (dimmed) {
    ctx.save();
    const g = ctx.createRadialGradient(obj.x, obj.y, 6, obj.x, obj.y, 62 * obj.s);
    g.addColorStop(0, 'rgba(8,6,14,0.55)'); g.addColorStop(1, 'rgba(8,6,14,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(obj.x, obj.y, 62 * obj.s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// The ghost a vanished object leaves: a dashed outline and a small name tag,
// so a found difference reads as a thing the room forgot, not a ring alone.
function paintGhost(ctx, obj, pulse) {
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.strokeStyle = 'rgba(255,214,140,0.9)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 6]);
  ctx.beginPath(); ellipse(ctx, 0, 0, 36 * obj.s, 33 * obj.s); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = `rgba(255,170,90,${0.35 + pulse * 0.3})`;
  ctx.lineWidth = 5;
  ctx.beginPath(); ellipse(ctx, 0, 0, 42 * obj.s, 39 * obj.s); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'italic 15px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('gone', 0, 50 * obj.s);
  ctx.restore();
}

function paintMarker(ctx, obj) {
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.strokeStyle = '#7ee2a0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 30 * obj.s, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(126,226,160,0.4)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(0, 0, 30 * obj.s, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
