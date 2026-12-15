// paint.js — every object in the wreck of the S.S. Arunika, inked as a plate:
// hatched shading, brass, teal water-light. Sinta the octopus is the hero.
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
  // ink-plate hatching: diagonal strokes pooling in the shade, so every
  // form reads engraved rather than flat-filled
  ctx.save(); ctx.beginPath(); fn(); ctx.clip();
  ctx.strokeStyle = 'rgba(18,10,8,0.14)'; ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let i = -6; i < 12; i++) { ctx.moveTo(-95, 34 + i * 9); ctx.lineTo(95, -30 + i * 9); }
  ctx.stroke();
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
    // a brass porthole: riveted ring, sea beyond, moon on the water
    shade(ctx, 0, 66, 58, 9, '#000');
    shape(ctx, '#8a6a34', () => { ctx.arc(0, 0, 63, 0, Math.PI * 2); });
    shape(ctx, '#c9a13f', () => { ctx.arc(0, 0, 57, 0, Math.PI * 2); });
    const sea = ctx.createLinearGradient(0, -52, 0, 52);
    sea.addColorStop(0, '#1d5a74'); sea.addColorStop(0.6, '#14455e'); sea.addColorStop(1, '#0c2f42');
    ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.clip();
    // moon: full on the left plate, a crescent bite on the right
    shape(ctx, '#f6e3ae', () => { ctx.arc(16, -26, 15, 0, Math.PI * 2); });
    if (o.diff === 'moon' && b) { ctx.fillStyle = '#174b66'; ctx.beginPath(); ctx.arc(25, -31, 13, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(246,227,174,0.5)';
    for (let i = 0; i < 5; i++) ctx.fillRect(4 + i * 3, -6 + i * 11, 22 - i * 3, 2.6);
    // fish silhouettes crossing the glass
    ctx.fillStyle = 'rgba(8,26,36,0.85)';
    [[-26, 8, 1], [-8, 26, -1], [24, 34, 1]].forEach(([fx, fy, d]) => {
      ctx.beginPath(); ctx.ellipse(fx, fy, 11, 4.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(fx - d * 10, fy); ctx.lineTo(fx - d * 18, fy - 6); ctx.lineTo(fx - d * 18, fy + 6); ctx.closePath(); ctx.fill();
    });
    // kelp curtains; on the right plate they hang longer (galley/surgeon diff)
    const drop = o.diff === 'curtain' && b ? 62 : 34;
    [-44, -34, 36, 46].forEach((kx, i) => {
      line(ctx, i % 2 ? '#2e7a5e' : '#3f9a72', 6, () => {
        ctx.moveTo(kx, -52);
        ctx.quadraticCurveTo(kx + 8, -52 + drop * 0.5, kx - 3, -52 + drop);
      });
    });
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath(); ctx.moveTo(-38, 34); ctx.lineTo(-6, -44); ctx.lineTo(6, -44); ctx.lineTo(-24, 38); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39;
      ctx.fillStyle = '#5d451f'; ctx.beginPath();
      ctx.arc(Math.cos(a) * 57, Math.sin(a) * 57, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e9c46a'; ctx.beginPath();
      ctx.arc(Math.cos(a) * 57 - 1, Math.sin(a) * 57 - 1, 1.4, 0, Math.PI * 2); ctx.fill();
    }
  },
  photo(ctx, o, b) {
    ctx.save(); if (b) ctx.rotate(-0.09);
    shape(ctx, '#7a5230', () => rr(ctx, -34, -42, 68, 84, 4));
    ctx.fillStyle = '#e8d9b8'; ctx.fillRect(-27, -35, 54, 70);
    shape(ctx, '#8fb4c9', () => rr(ctx, -27, -35, 54, 44, 2));
    // the captain in his dress coat and white beard
    shape(ctx, '#31456e', () => { ctx.moveTo(-14, 35); ctx.quadraticCurveTo(-12, 2, 0, 0); ctx.quadraticCurveTo(12, 2, 14, 35); ctx.closePath(); });
    shape(ctx, '#e8b48c', () => { ctx.arc(0, -12, 11, 0, Math.PI * 2); });
    ctx.fillStyle = '#241a14'; ctx.beginPath(); ctx.arc(0, -16, 11.5, Math.PI, Math.PI * 2); ctx.fill();
    shape(ctx, '#e8e2d2', () => { ctx.moveTo(-10, -6); ctx.quadraticCurveTo(0, 14, 10, -6); ctx.quadraticCurveTo(0, 0, -10, -6); ctx.closePath(); });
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
    // a sea chart pinned to the bulkhead: ship, route, compass rose
    shape(ctx, '#e6d7b4', () => rr(ctx, -36, -50, 72, 100, 3));
    const field = b ? '#7a3b34' : '#1d526e';
    ctx.fillStyle = field; ctx.fillRect(-30, -44, 60, 72);
    ctx.strokeStyle = 'rgba(246,227,194,0.75)'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(-26, 20); ctx.quadraticCurveTo(-6, -6, 12, 2); ctx.quadraticCurveTo(22, 6, 27, -12); ctx.stroke();
    ctx.setLineDash([]);
    // the Arunika herself, in silhouette
    ctx.fillStyle = '#101c26';
    ctx.beginPath(); ctx.moveTo(-22, 8); ctx.lineTo(20, 8); ctx.lineTo(13, 20); ctx.lineTo(-14, 20); ctx.closePath(); ctx.fill();
    ctx.fillRect(-14, -2, 26, 10);
    line(ctx, '#101c26', 3.4, () => { ctx.moveTo(-8, -2); ctx.lineTo(-8, -30); ctx.moveTo(8, -2); ctx.lineTo(8, -26); });
    ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.arc(17, -16, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-20, -32, 7, 0, Math.PI * 2); ctx.stroke();
    line(ctx, '#e9c46a', 1.8, () => { ctx.moveTo(-20, -40); ctx.lineTo(-20, -24); ctx.moveTo(-28, -32); ctx.lineTo(-12, -32); });
    ctx.strokeStyle = 'rgba(190,225,235,0.8)'; ctx.lineWidth = 2;
    [-24, -8, 8].forEach((wx) => {
      ctx.beginPath(); ctx.arc(wx, 24, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    });
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(-22, 34, 44, 4); ctx.fillRect(-15, 42, 30, 4);
    ctx.fillStyle = '#c94f42'; ctx.beginPath(); ctx.arc(0, -47, 3.6, 0, Math.PI * 2); ctx.fill();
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
    // a brass dive light in its cage: the air pocket's heart. Amber on the
    // left plate, drowned teal on the right.
    const beam = ctx.createRadialGradient(0, -40, 4, 0, -40, 118);
    beam.addColorStop(0, b ? 'rgba(110,220,205,0.50)' : 'rgba(255,205,110,0.58)');
    beam.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.arc(0, -40, 118, 0, Math.PI * 2); ctx.fill();
    shape(ctx, '#5d451f', () => { ellipse(ctx, 0, 46, 32, 9); });
    line(ctx, '#8a6a34', 7, () => { ctx.moveTo(0, 44); ctx.quadraticCurveTo(-4, 6, 0, -12); });
    shape(ctx, '#8a6a34', () => rr(ctx, -24, -16, 48, 14, 4));
    const glass = ctx.createRadialGradient(-6, -52, 3, 0, -40, 34);
    if (b) { glass.addColorStop(0, '#d8fff4'); glass.addColorStop(0.5, '#4fb8a8'); glass.addColorStop(1, '#1d6e66'); }
    else { glass.addColorStop(0, '#fff6d8'); glass.addColorStop(0.5, '#ffc46e'); glass.addColorStop(1, '#d97a2e'); }
    ctx.fillStyle = glass;
    ctx.beginPath(); ctx.moveTo(-22, -16); ctx.quadraticCurveTo(-24, -62, 0, -70);
    ctx.quadraticCurveTo(24, -62, 22, -16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // cage bars over the glass
    line(ctx, '#5d451f', 3.6, () => {
      ctx.moveTo(-15, -17); ctx.quadraticCurveTo(-17, -56, -7, -67);
      ctx.moveTo(0, -17); ctx.lineTo(0, -69);
      ctx.moveTo(15, -17); ctx.quadraticCurveTo(17, -56, 7, -67);
      ctx.moveTo(-22, -38); ctx.quadraticCurveTo(0, -30, 22, -38);
    });
    shape(ctx, '#8a6a34', () => rr(ctx, -16, -80, 32, 12, 5));
    line(ctx, '#5d451f', 4.4, () => { ctx.moveTo(-13, -79); ctx.quadraticCurveTo(0, -96, 13, -79); });
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ellipse(ctx, -7, -56, 6, 10); ctx.fill();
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
  octopus(ctx, o, b) {
    // Sinta, who moved into the wreck: tall mantle, big eyes, arms everywhere.
    // The hero of every plate — drawn large, anatomy first.
    shade(ctx, 0, 48, 74, 11, '#000');
    const arm = (pts, w0) => {
      for (let i = 0; i < pts.length - 1; i++) {
        line(ctx, '#c65a3a', Math.max(4, w0 - i * 3.2), () => {
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.quadraticCurveTo(pts[i + 1][0], pts[i + 1][1], pts[i + 1][0], pts[i + 1][1]);
        });
      }
      // suckers along the arm
      ctx.fillStyle = 'rgba(246,221,186,0.9)';
      pts.slice(1).forEach(([ax, ay]) => { ctx.beginPath(); ctx.arc(ax, ay + 3, 3.1, 0, Math.PI * 2); ctx.fill(); });
    };
    // back arms spread wide along the deck
    arm([[-24, 14], [-58, 26], [-86, 30], [-96, 16]], 15);
    arm([[24, 14], [58, 26], [86, 32], [97, 20]], 15);
    arm([[-16, 24], [-42, 42], [-66, 48], [-80, 40]], 14);
    arm([[16, 24], [42, 42], [66, 48], [81, 41]], 14);
    // the telling arm: curled high on the left plate, flat on the right
    if (o.diff === 'tail' && b) arm([[26, 4], [58, 10], [84, 8], [96, -2]], 13);
    else arm([[26, 4], [56, -8], [74, -34], [66, -58]], 13);
    arm([[-26, 4], [-54, -4], [-70, -24], [-62, -42]], 13);
    // web skirt + mantle
    shape(ctx, '#d97a4a', () => { ellipse(ctx, 0, 8, 44, 27); });
    shape(ctx, '#e08a52', () => {
      ctx.moveTo(-36, 6); ctx.quadraticCurveTo(-40, -52, -14, -74);
      ctx.quadraticCurveTo(0, -84, 14, -74); ctx.quadraticCurveTo(40, -52, 36, 6);
      ctx.quadraticCurveTo(0, 20, -36, 6); ctx.closePath();
    });
    // spots + a pale brow band so the face reads at judge size
    ctx.fillStyle = 'rgba(246,221,186,0.75)';
    [[-20, -58, 5], [16, -64, 4], [26, -40, 4.4], [-28, -34, 3.8], [2, -72, 3.4]].forEach(([sx, sy, sr]) => {
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    });
    shape(ctx, '#f0c08a', () => { ellipse(ctx, 0, -14, 27, 15); });
    const closed = o.diff === 'eyes' && b;
    if (closed) {
      line(ctx, '#3a1e10', 3.6, () => {
        ctx.moveTo(-22, -24); ctx.quadraticCurveTo(-14, -18, -6, -24);
        ctx.moveTo(6, -24); ctx.quadraticCurveTo(14, -18, 22, -24);
      });
    } else {
      [-14, 14].forEach((ex) => {
        ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ellipse(ctx, ex, -25, 9, 11); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#1c2c34'; ctx.beginPath(); ellipse(ctx, ex, -24, 4.6, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 2, -29, 2, 0, Math.PI * 2); ctx.fill();
      });
      line(ctx, '#8a3f26', 3.4, () => {
        ctx.moveTo(-24, -40); ctx.quadraticCurveTo(-14, -45, -5, -40);
        ctx.moveTo(5, -40); ctx.quadraticCurveTo(14, -45, 24, -40);
      });
    }
    // small round mouth, cheeks
    ctx.fillStyle = '#7a3428'; ctx.beginPath(); ellipse(ctx, 0, -6, 5, 6.4); ctx.fill();
    ctx.fillStyle = 'rgba(232,130,110,0.55)';
    ctx.beginPath(); ellipse(ctx, -24, -8, 7, 4.6); ctx.fill();
    ctx.beginPath(); ellipse(ctx, 24, -8, 7, 4.6); ctx.fill();
    // front arms curling toward the viewer
    arm([[-12, 26], [-24, 44], [-14, 54], [-2, 48]], 13);
    arm([[12, 26], [24, 44], [15, 54], [3, 48]], 13);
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
      line(ctx, '#256354', 4, () => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(tx * 0.4, ty * 0.6, tx, ty); });
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(a + Math.PI / 2);
      shape(ctx, i % 2 ? '#2e7a6a' : '#3f9a7a', () => { ellipse(ctx, 0, -16, 13, 22); });
      line(ctx, '#356030', 2, () => { ctx.moveTo(0, 4); ctx.lineTo(0, -34); });
      ctx.restore();
    }
    if (b) { // the fallen leaves on the floor
      shape(ctx, '#7a9a4a', () => { ellipse(ctx, -34, 48, 12, 5); });
      shape(ctx, '#8aa854', () => { ellipse(ctx, 30, 50, 11, 5); });
    }
  },
  suitcase(ctx, o, b) {
    shape(ctx, '#6e4a2f', () => rr(ctx, -58, -34, 116, 76, 12));
    ctx.fillStyle = '#c9a13f'; ctx.fillRect(-40, -34, 8, 76); ctx.fillRect(32, -34, 8, 76);
    ctx.fillStyle = '#7d5836'; ctx.fillRect(-58, -34, 116, 16);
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
    shape(ctx, '#8fb0a8', () => rr(ctx, -46, -104, 92, 208, 10));
    ctx.fillStyle = '#6e4a2f'; ctx.fillRect(-46, -60, 92, 7); ctx.fillRect(-46, 44, 92, 7);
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
    // knob side flips on cabin door No. 4
    const kx = o.diff === 'knob' && b ? -32 : 32;
    ctx.fillStyle = '#d9a83f'; ctx.beginPath(); ctx.arc(kx, 4, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a1f'; ctx.beginPath(); ctx.arc(kx, 16, 3, 0, Math.PI * 2); ctx.fill();
    // the watertight wheel
    ctx.strokeStyle = '#c9a13f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -34, 15, 0, Math.PI * 2); ctx.stroke();
    line(ctx, '#c9a13f', 3.4, () => {
      ctx.moveTo(-15, -34); ctx.lineTo(15, -34); ctx.moveTo(0, -49); ctx.lineTo(0, -19);
      ctx.moveTo(-11, -45); ctx.lineTo(11, -23); ctx.moveTo(11, -45); ctx.lineTo(-11, -23);
    });
    // number plate; cabin 3 reads 3 left, 8 right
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
    ctx.fillText('ARUNIKA', 0, 26);
  },
  helmet(ctx, o, b) {
    shape(ctx, '#b87333', () => { ctx.arc(0, 8, 36, Math.PI, Math.PI * 2); ctx.lineTo(36, 14); ctx.lineTo(-36, 14); ctx.closePath(); });
    // centre stripe: cream left, teal right
    ctx.fillStyle = b ? '#2e7a7a' : '#f3e7cf';
    ctx.beginPath(); ctx.moveTo(-8, -27); ctx.quadraticCurveTo(0, -30, 8, -27); ctx.lineTo(10, 14); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill();
    shape(ctx, '#7a4a24', () => rr(ctx, -40, 12, 80, 10, 5));
    shape(ctx, '#5d451f', () => { ctx.arc(0, -6, 15, 0, Math.PI * 2); });
    ctx.fillStyle = '#9fd4dc'; ctx.beginPath(); ctx.arc(0, -6, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ellipse(ctx, -4, -10, 4, 6); ctx.fill();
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
  // riveted bulkhead seams: this is a ship, not a room
  ctx.strokeStyle = 'rgba(6,18,22,0.55)'; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h * 0.78); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.4); ctx.lineTo(x + w, y + h * 0.4); ctx.stroke();
  ctx.fillStyle = 'rgba(220,190,130,0.5)';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) {
    ctx.beginPath(); ctx.arc(x + (w / 4) * i + 8, y + 18 + j * 50, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // god rays slanting through the water from above
  for (let i = 0; i < 4; i++) {
    const rx = x + 40 + i * 140;
    const ray = ctx.createLinearGradient(rx, y, rx + 90, y + h);
    ray.addColorStop(0, 'rgba(190,235,225,0.20)'); ray.addColorStop(1, 'rgba(190,235,225,0)');
    ctx.fillStyle = ray;
    ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + 54, y); ctx.lineTo(rx + 150, y + h * 0.8); ctx.lineTo(rx + 60, y + h * 0.8); ctx.closePath(); ctx.fill();
  }
  // ink hatching on the bulkhead, engraved-plate texture
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  ctx.strokeStyle = 'rgba(8,20,24,0.16)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 90; i++) {
    const bx = x + rnd() * w, by = y + rnd() * h * 0.74, len = 14 + rnd() * 30;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + len, by + len * 0.36); ctx.stroke();
  }
  // bubbles + plankton drifting up
  for (let i = 0; i < 46; i++) {
    const bx = x + rnd() * w, by = y + rnd() * h * 0.9, br = 1.4 + rnd() * 3.6;
    ctx.strokeStyle = 'rgba(210,240,240,0.4)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(bx - br * 0.35, by - br * 0.35, br * 0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(230,245,240,0.35)';
  for (let i = 0; i < 70; i++) { ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h, 1.1, 0, Math.PI * 2); ctx.fill(); }
  // kelp silhouettes framing the plate edges
  [-6, w - 14].forEach((kx, side) => {
    for (let i = 0; i < 3; i++) {
      line(ctx, 'rgba(16,64,54,0.85)', 7 - i, () => {
        ctx.moveTo(x + kx + i * 12 * (side ? -1 : 1), y + h);
        ctx.quadraticCurveTo(x + kx + (side ? -26 : 26), y + h * 0.62, x + kx + i * 9 * (side ? -1 : 1), y + h * (0.34 + i * 0.1));
      });
    }
  });
  // deck: planks under silt, sand drifted against the bulkhead
  const floor = ctx.createLinearGradient(x, y + h * 0.78, x, y + h);
  floor.addColorStop(0, scene.floor[0]); floor.addColorStop(1, scene.floor[1]);
  ctx.fillStyle = floor; ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5 + (i - 4) * w * 0.055, y + h * 0.78);
    ctx.lineTo(x + (i / 8) * w, y + h); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(196,170,120,0.34)';
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.8);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.75, x + w * 0.55, y + h * 0.81);
  ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.86, x + w, y + h * 0.8);
  ctx.lineTo(x + w, y + h * 0.84); ctx.lineTo(x, y + h * 0.84); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(10,24,28,0.6)'; ctx.fillRect(x, y + h * 0.78 - 6, w, 6);
  const glow = ctx.createRadialGradient(x + w * 0.42, y + h * 0.42, 30, x + w * 0.42, y + h * 0.42, w * 0.75);
  glow.addColorStop(0, scene.glow); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
  const vg = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.36, x + w / 2, y + h / 2, w * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,14,18,0.46)');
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

// The ghost a sunk object leaves: a dashed outline and a small name tag,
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
  ctx.fillText('sunk', 0, 52 * obj.s);
  ctx.strokeStyle = 'rgba(210,240,240,0.65)'; ctx.lineWidth = 1.6;
  [[-14, -30, 4], [8, -44, 5.4], [20, -26, 3.4]].forEach(([bx, by, br]) => {
    ctx.beginPath(); ctx.arc(bx * obj.s, by * obj.s, br, 0, Math.PI * 2); ctx.stroke();
  });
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
