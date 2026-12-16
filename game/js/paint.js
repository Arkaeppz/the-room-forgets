// paint.js — Kos Melati at dusk, painted in code as a layered room scene.
// Each panel is one boarding-house room on its last evening: rain on the
// arched window, moon over the rooftops, two hanging lamps pooling warm
// light, wardrobe, bed and desk silhouettes behind the forty hunted
// objects, floorboards running to a patterned rug. The objects stand on
// the room's own surfaces — picture rail, counter, dresser, bedside,
// floor — so the hunt happens inside a lived-in room, never on shelves
// pasted over a flat plate.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

// Deterministic speckle so both panels share one wall, one rain.
function speckle(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function paintRoom(ctx, room, px, py, pw, ph, side, state) {
  const [wall, floor, trim, accent] = room.palette;
  const rand = speckle(4242 + room.index * 131);
  ctx.save();
  rr(ctx, px, py, pw, ph, 14); ctx.clip();

  // ---- Wall: deep dusk gradient, tinted per room, warm at the centre.
  const wg = ctx.createLinearGradient(px, py, px, py + ph);
  wg.addColorStop(0, '#2c3557');
  wg.addColorStop(0.45, '#4d3a58');
  wg.addColorStop(0.78, '#6b4a44');
  wg.addColorStop(1, '#3a2a30');
  ctx.fillStyle = wg; ctx.fillRect(px, py, pw, ph);
  ctx.globalAlpha = 0.16; ctx.fillStyle = trim;
  ctx.fillRect(px, py, pw, ph * 0.78); ctx.globalAlpha = 1;
  // Wallpaper stripes and grain.
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,230,190,0.045)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(px + i * pw / 24, py, pw / 24, ph * 0.78);
  }
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,210,0.05)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(px + rand() * pw, py + rand() * ph * 0.78, 2.2, 2.2);
  }
  // Wainscot rail and skirting.
  ctx.fillStyle = 'rgba(20,14,24,0.55)';
  ctx.fillRect(px, py + ph * 0.755, pw, 7);
  ctx.fillStyle = 'rgba(255,205,140,0.20)';
  ctx.fillRect(px, py + ph * 0.755, pw, 2);

  // ---- Arched window: evening sky, moon, rain, rooftops, cat on sill.
  const wx = px + pw * 0.305, wy = py + ph * 0.018, ww = pw * 0.39, wh = ph * 0.47;
  ctx.save();
  rr(ctx, wx, wy, ww, wh, 78); ctx.clip();
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, '#1d2a5e');
  sky.addColorStop(0.5, '#5a4a86');
  sky.addColorStop(0.82, '#d96f4e');
  sky.addColorStop(1, '#f7b267');
  ctx.fillStyle = sky; ctx.fillRect(wx, wy, ww, wh);
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = `rgba(255,246,220,${0.35 + rand() * 0.6})`;
    circ(ctx, wx + rand() * ww, wy + rand() * wh * 0.55, 1 + rand() * 1.6, ctx.fillStyle);
  }
  // Crescent moon with halo.
  const mx = wx + ww * 0.80, my = wy + wh * 0.17;
  const halo = ctx.createRadialGradient(mx, my, 4, mx, my, 58);
  halo.addColorStop(0, 'rgba(255,240,200,0.55)');
  halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo; ctx.fillRect(mx - 60, my - 60, 120, 120);
  circ(ctx, mx, my, 25, '#f7e8bd');
  circ(ctx, mx + 12, my - 7, 21, '#2c3568');
  // Rooftop silhouettes with lit windows.
  ctx.fillStyle = '#1b1e33';
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, wy + wh * 0.78); ctx.lineTo(wx + ww * 0.22, wy + wh * 0.66);
  ctx.lineTo(wx + ww * 0.44, wy + wh * 0.78); ctx.lineTo(wx + ww * 0.44, wy + wh * 0.70);
  ctx.lineTo(wx + ww * 0.68, wy + wh * 0.60); ctx.lineTo(wx + ww * 0.90, wy + wh * 0.72);
  ctx.lineTo(wx + ww, wy + wh * 0.72); ctx.lineTo(wx + ww, wy + wh);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = rand() > 0.35 ? 'rgba(255,196,96,0.95)' : 'rgba(160,190,230,0.7)';
    ctx.fillRect(wx + 8 + rand() * (ww - 18), wy + wh * (0.70 + rand() * 0.24), 5, 7);
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200,222,255,0.4)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) {
    const rx = wx + rand() * ww, ry = wy + rand() * wh;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15 + rand() * 12); ctx.stroke();
  }
  ctx.restore();
  // Window frame, mullions, curtains, sill.
  ctx.strokeStyle = '#17121f'; ctx.lineWidth = 10; rr(ctx, wx, wy, ww, wh, 78); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,140,0.35)'; ctx.lineWidth = 2; rr(ctx, wx + 6, wy + 6, ww - 12, wh - 12, 72); ctx.stroke();
  ctx.strokeStyle = '#17121f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy + 4); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx + 4, wy + wh * 0.52); ctx.lineTo(wx + ww - 4, wy + wh * 0.52); ctx.stroke();
  for (const dir of [-1, 1]) {
    const cx0 = dir < 0 ? wx - 6 : wx + ww + 6;
    const cg = ctx.createLinearGradient(cx0, 0, cx0 - dir * 44, 0);
    cg.addColorStop(0, trim); cg.addColorStop(1, 'rgba(20,12,26,0.9)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx0, wy - 4);
    ctx.quadraticCurveTo(cx0 - dir * 40, wy + wh * 0.4, cx0 - dir * 26, wy + wh + 16);
    ctx.lineTo(cx0 + dir * 12, wy + wh + 16);
    ctx.quadraticCurveTo(cx0 + dir * 4, wy + wh * 0.4, cx0 + dir * 14, wy - 4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
    for (let f = 1; f < 4; f++) {
      ctx.beginPath();
      ctx.moveTo(cx0 - dir * f * 9, wy + 6);
      ctx.quadraticCurveTo(cx0 - dir * (f * 9 + 8), wy + wh * 0.5, cx0 - dir * f * 6, wy + wh + 10);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#241a2e'; ctx.fillRect(wx - 18, wy + wh, ww + 36, 12);
  ctx.fillStyle = 'rgba(255,205,140,0.28)'; ctx.fillRect(wx - 18, wy + wh, ww + 36, 3);
  paintCat(ctx, wx + ww * 0.24, wy + wh - 2, 1);
  paintSilhouettePlant(ctx, wx + ww * 0.86, wy + wh - 2, 0.8);

  // ---- Hanging lamps: cord, enamel shade, warm pool of light.
  for (const lx of [px + pw * 0.13, px + pw * 0.87]) {
    const ly = py + ph * 0.115;
    const pool = ctx.createRadialGradient(lx, ly + 16, 6, lx, ly + 16, pw * 0.34);
    pool.addColorStop(0, 'rgba(255,196,96,0.34)');
    pool.addColorStop(0.55, 'rgba(255,170,80,0.13)');
    pool.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = pool; ctx.fillRect(lx - pw * 0.34, ly - 60, pw * 0.68, ph * 0.62);
    ctx.strokeStyle = 'rgba(10,8,16,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, py); ctx.lineTo(lx, ly - 14); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(lx - 30, ly + 14); ctx.quadraticCurveTo(lx, ly - 26, lx + 30, ly + 14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(lx, ly + 14, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, lx, ly + 17, 8, '#ffe6a8');
    circ(ctx, lx, ly + 17, 15, 'rgba(255,214,130,0.35)');
  }
  // String of small warm bulbs under the ceiling line.
  ctx.strokeStyle = 'rgba(12,10,20,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const bx = px + i * pw / 40, by = py + 10 + Math.sin(i / 40 * Math.PI) * 20;
    if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
  }
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const bx = px + (i + 0.5) * pw / 13, by = py + 12 + Math.sin((i + 0.5) / 13 * Math.PI) * 20;
    circ(ctx, bx, by + 7, 7, 'rgba(255,200,110,0.30)');
    circ(ctx, bx, by + 7, 3.4, '#ffd98c');
  }

  // ---- Furniture silhouettes behind the hunted objects.
  paintWardrobe(ctx, px + 6, py + ph * 0.30, pw * 0.155, ph * 0.47, trim);
  paintClothesLine(ctx, px + pw * 0.80, py + ph * 0.20, pw * 0.19, accent, trim);
  paintBed(ctx, px + pw * 0.03, py + ph * 0.80, pw * 0.44, ph * 0.17, accent, trim);
  paintDesk(ctx, px + pw * 0.60, py + ph * 0.78, pw * 0.37, ph * 0.19, trim);
  // Muted wall frames between the rows (decor, never a difference).
  for (const [fx, fy, fw2, fh2] of [[0.20, 0.47, 0.09, 0.13], [0.72, 0.46, 0.08, 0.11], [0.50, 0.63, 0.07, 0.10]]) {
    ctx.fillStyle = 'rgba(18,13,26,0.75)';
    rr(ctx, px + fx * pw, py + fy * ph, fw2 * pw, fh2 * ph, 4); ctx.fill();
    ctx.fillStyle = 'rgba(232,210,170,0.20)';
    ctx.fillRect(px + fx * pw + 5, py + fy * ph + 5, fw2 * pw - 10, fh2 * ph - 10);
    circ(ctx, px + (fx + fw2 / 2) * pw, py + (fy + fh2 * 0.38) * ph, fw2 * pw * 0.20, 'rgba(20,16,30,0.55)');
  }

  // ---- Floor: perspective boards, patterned rug, light spill.
  const fy0 = py + ph * 0.78;
  const fg = ctx.createLinearGradient(0, fy0, 0, py + ph);
  fg.addColorStop(0, '#4a3040'); fg.addColorStop(1, '#241722');
  ctx.fillStyle = fg; ctx.fillRect(px, fy0, pw, ph * 0.22);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(px + pw / 2 + i * pw * 0.045, fy0);
    ctx.lineTo(px + pw / 2 + i * pw * 0.11, py + ph);
    ctx.stroke();
  }
  for (let i = 1; i < 4; i++) {
    const yy = fy0 + Math.pow(i / 4, 1.6) * ph * 0.22;
    ctx.beginPath(); ctx.moveTo(px, yy); ctx.lineTo(px + pw, yy); ctx.stroke();
  }
  const spill = ctx.createRadialGradient(px + pw / 2, fy0 + 8, 10, px + pw / 2, fy0 + 8, pw * 0.42);
  spill.addColorStop(0, 'rgba(255,180,100,0.20)'); spill.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = spill; ctx.fillRect(px, fy0, pw, ph * 0.22);
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.ellipse(px + pw / 2, py + ph * 0.925, pw * 0.34, ph * 0.058, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.ellipse(px + pw / 2, py + ph * 0.925, pw * 0.27, ph * 0.043, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,200,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(px + pw / 2, py + ph * 0.925, pw * 0.305, ph * 0.050, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const dx = px + pw * (0.26 + i * 0.06), dy = py + ph * 0.925;
    ctx.fillStyle = 'rgba(255,240,210,0.75)';
    ctx.beginPath();
    ctx.moveTo(dx, dy - 7); ctx.lineTo(dx + 8, dy); ctx.lineTo(dx, dy + 7); ctx.lineTo(dx - 8, dy);
    ctx.closePath(); ctx.fill();
  }

  // ---- Surfaces the objects stand on, one per row, room furniture.
  const surfaces = [
    ['#5a3d33', '#3c2822'], ['#6b4630', '#462c1e'], ['#54382e', '#38241d'],
    ['#63422c', '#402a1b'], ['#4a3040', '#2e1d2a'],
  ];
  for (let row = 0; row < 5; row++) {
    const sy = py + ph * (0.13 + row * 0.185) + 36;
    const [top, front] = surfaces[row];
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(px + 12, sy + 12, pw - 24, 16);
    ctx.fillStyle = front; ctx.fillRect(px + 10, sy, pw - 20, 13);
    ctx.fillStyle = top; ctx.fillRect(px + 10, sy - 4, pw - 20, 6);
    ctx.fillStyle = 'rgba(255,214,150,0.35)'; ctx.fillRect(px + 10, sy - 4, pw - 20, 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 1.6;
    for (let gLine = 0; gLine < 7; gLine++) {
      const gy = sy + 2 + gLine * 1.7;
      ctx.beginPath(); ctx.moveTo(px + 14, gy); ctx.lineTo(px + pw - 14, gy + (gLine % 2 ? 1 : -1)); ctx.stroke();
    }
    if (row < 4) {
      ctx.fillStyle = 'rgba(16,11,22,0.8)';
      ctx.fillRect(px + 26, sy + 13, 9, 15); ctx.fillRect(px + pw - 35, sy + 13, 9, 15);
    }
  }

  // ---- Objects, differences applied on the right panel.
  const diffBySlot = new Map(room.diffs.map((d) => [d.slot, d]));
  for (const obj of room.objects) {
    const diff = diffBySlot.get(obj.slot);
    const found = diff && state.found.has(diff.id);
    const cx = px + obj.x * pw, cy = py + obj.y * ph;
    if (found) { paintGhost(ctx, cx, cy, diff); continue; }
    const altered = diff && side === 1 && !state.blink;
    const dimmed = diff && diff.shielded && state.anchorTaken && !found;
    paintObject(ctx, obj, cx, cy, altered ? diff.type : null, dimmed);
    if (diff && diff.anchor && !state.anchorTaken) {
      circ(ctx, cx + 25, cy - 32, 12, '#f5c542');
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#7d5a08'; ctx.stroke();
      ctx.fillStyle = '#5c4304'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('⚓', cx + 25, cy - 26);
    }
  }

  // ---- Found markers: numbered gold rings, spread over both panels.
  for (const diff of room.diffs) {
    if (!state.found.has(diff.id)) continue;
    const obj = room.objects[diff.slot];
    const cx = px + obj.x * pw, cy = py + obj.y * ph;
    circ(ctx, cx, cy, 23, 'rgba(24,16,8,0.62)');
    ctx.lineWidth = 6; ctx.strokeStyle = '#f5c542'; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,246,214,0.9)';
    circ(ctx, cx, cy, 27); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 25px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(String(state.foundOrder.indexOf(diff.id) + 1), cx, cy + 9);
  }
  if (state.hintSlot !== null && state.hintSlot !== undefined) {
    const obj = room.objects[state.hintSlot];
    ctx.strokeStyle = '#ff5a4e'; ctx.lineWidth = 5; ctx.setLineDash([10, 7]);
    circ(ctx, px + obj.x * pw, py + obj.y * ph, 42); ctx.stroke(); ctx.setLineDash([]);
  }

  // ---- Dust motes in the lamp light, then vignette.
  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = `rgba(255,226,170,${0.10 + rand() * 0.22})`;
    circ(ctx, px + rand() * pw, py + rand() * ph * 0.8, 1.3 + rand() * 1.8, ctx.fillStyle);
  }
  const vg = ctx.createRadialGradient(px + pw / 2, py + ph / 2, pw * 0.32, px + pw / 2, py + ph / 2, pw * 0.78);
  vg.addColorStop(0, 'rgba(8,6,16,0)');
  vg.addColorStop(1, 'rgba(8,6,16,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(px, py, pw, ph);
  ctx.restore();

  // Panel frame and label.
  ctx.strokeStyle = '#120d1c'; ctx.lineWidth = 7; rr(ctx, px, py, pw, ph, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(245,197,66,0.55)'; ctx.lineWidth = 2; rr(ctx, px + 4, py + 4, pw - 8, ph - 8, 11); ctx.stroke();
  ctx.fillStyle = 'rgba(16,12,26,0.82)'; rr(ctx, px + 14, py + 12, 128, 36, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(245,197,66,0.7)'; ctx.lineWidth = 2; rr(ctx, px + 14, py + 12, 128, 36, 9); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(side === 0 ? 'BEFORE' : (state.blink ? 'KEDIP!' : 'AFTER'), px + 78, py + 37);
}

function paintCat(ctx, cx, baseY, s) {
  ctx.fillStyle = '#14101f';
  ctx.beginPath(); ctx.ellipse(cx, baseY - 16 * s, 17 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  circ(ctx, cx + 4 * s, baseY - 40 * s, 12 * s, '#14101f');
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + 4 * s + dir * 11 * s, baseY - 46 * s);
    ctx.lineTo(cx + 4 * s + dir * 13 * s, baseY - 60 * s);
    ctx.lineTo(cx + 4 * s + dir * 3 * s, baseY - 52 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#14101f'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 14 * s, baseY - 6 * s);
  ctx.quadraticCurveTo(cx - 34 * s, baseY - 10 * s, cx - 30 * s, baseY - 34 * s);
  ctx.stroke();
  circ(ctx, cx + 8 * s, baseY - 42 * s, 2.2 * s, '#ffd98c');
}

function paintSilhouettePlant(ctx, cx, baseY, s) {
  ctx.fillStyle = '#1c1428';
  ctx.beginPath();
  ctx.moveTo(cx - 13 * s, baseY - 20 * s); ctx.lineTo(cx + 13 * s, baseY - 20 * s);
  ctx.lineTo(cx + 9 * s, baseY); ctx.lineTo(cx - 9 * s, baseY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#16281e'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(cx, baseY - 18 * s);
    ctx.quadraticCurveTo(cx + i * 12 * s, baseY - 44 * s, cx + i * 17 * s, baseY - (52 + (2 - Math.abs(i)) * 9) * s);
    ctx.stroke();
    ctx.fillStyle = '#1e3a2a';
    ctx.beginPath();
    ctx.ellipse(cx + i * 17 * s, baseY - (54 + (2 - Math.abs(i)) * 9) * s, 8 * s, 4.5 * s, i * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWardrobe(ctx, x, y, w, h, trim) {
  ctx.fillStyle = 'rgba(22,15,30,0.82)'; rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,205,140,0.10)'; ctx.fillRect(x, y, w, 5);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 7, y + 12, w / 2 - 12, h - 30);
  ctx.strokeRect(x + w / 2 + 5, y + 12, w / 2 - 12, h - 30);
  circ(ctx, x + w / 2 - 9, y + h * 0.48, 4, '#f5c542');
  circ(ctx, x + w / 2 + 9, y + h * 0.48, 4, '#f5c542');
  ctx.fillStyle = trim; ctx.globalAlpha = 0.5;
  ctx.fillRect(x, y - 8, w, 8); ctx.globalAlpha = 1;
}

function paintClothesLine(ctx, x, y, w, accent, trim) {
  ctx.strokeStyle = 'rgba(230,220,200,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y + 20, x + w, y - 4); ctx.stroke();
  const cols = [accent, trim, '#e8dcc0'];
  for (let i = 0; i < 3; i++) {
    const cx0 = x + 8 + i * w / 3, cy0 = y + 8 + Math.sin(i / 2 * Math.PI) * 7;
    ctx.fillStyle = cols[i]; ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + w / 3 - 14, cy0 - 3);
    ctx.lineTo(cx0 + w / 3 - 18, cy0 + 52); ctx.quadraticCurveTo(cx0 + w / 6, cy0 + 62, cx0 + 4, cy0 + 52);
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(cx0 + 8, cy0 + 4, 5, 46); ctx.fillRect(cx0 + w / 3 - 26, cy0 + 2, 5, 46);
  }
}

function paintBed(ctx, x, y, w, h, accent, trim) {
  ctx.fillStyle = 'rgba(24,16,32,0.9)';
  rr(ctx, x, y - h * 0.55, w * 0.10, h * 1.5, 6); ctx.fill();
  ctx.fillStyle = '#e8dcc8'; rr(ctx, x + w * 0.08, y, w * 0.92, h * 0.42, 8); ctx.fill();
  ctx.fillStyle = '#fff6e6'; rr(ctx, x + w * 0.12, y - h * 0.16, w * 0.26, h * 0.34, 10); ctx.fill();
  ctx.fillStyle = accent; rr(ctx, x + w * 0.34, y + h * 0.04, w * 0.66, h * 0.52, 8); ctx.fill();
  ctx.fillStyle = trim;
  for (let i = 0; i < 4; i++) ctx.fillRect(x + w * (0.40 + i * 0.15), y + h * 0.04, w * 0.055, h * 0.52);
  ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.fillRect(x + w * 0.08, y + h * 0.42, w * 0.92, h * 0.16);
}

function paintDesk(ctx, x, y, w, h, trim) {
  ctx.fillStyle = 'rgba(26,17,34,0.92)';
  ctx.fillRect(x, y, w, 12);
  ctx.fillRect(x + 10, y + 12, 12, h - 12);
  ctx.fillRect(x + w - 22, y + 12, 12, h - 12);
  ctx.fillRect(x + w * 0.58, y + 12, w * 0.34, h * 0.52);
  ctx.strokeStyle = 'rgba(255,205,140,0.30)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + w * 0.61, y + 20, w * 0.28, h * 0.20);
  ctx.strokeRect(x + w * 0.61, y + 20 + h * 0.24, w * 0.28, h * 0.20);
  circ(ctx, x + w * 0.75, y + 20 + h * 0.10, 3.5, '#f5c542');
  circ(ctx, x + w * 0.75, y + 20 + h * 0.34, 3.5, '#f5c542');
  ctx.fillStyle = trim; ctx.globalAlpha = 0.65;
  ctx.fillRect(x + w * 0.08, y - 26, w * 0.20, 26); ctx.globalAlpha = 1;
}

function paintGhost(ctx, cx, cy, diff) {
  circ(ctx, cx, cy, 31, 'rgba(10,8,18,0.45)');
  ctx.strokeStyle = 'rgba(245,197,66,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
  circ(ctx, cx, cy, 31); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,233,168,0.9)'; ctx.font = 'italic bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('gone', cx, cy + 47);
}

function paintObject(ctx, obj, cx, cy, alter, dimmed) {
  const s = 32 * obj.scale * (alter === 'grow' ? 1.42 : 1);
  let hue = obj.hue;
  if (alter === 'colour') hue = (hue + 160) % 360;
  const main = `hsl(${hue} 78% ${dimmed ? 66 : 54}%)`;
  const dark = `hsl(${hue} 72% ${dimmed ? 52 : 34}%)`;
  const light = `hsl(${hue} 88% ${dimmed ? 82 : 74}%)`;
  // Contact shadow and warm rim so the object sits in the lamplight.
  ctx.fillStyle = 'rgba(6,4,12,0.45)';
  ctx.beginPath(); ctx.ellipse(cx + 4, cy + s * 1.10, s * 0.82, s * 0.20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  if (alter === 'flip') ctx.scale(-1, 1);
  if (alter === 'missing') { ctx.restore(); return; }
  ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(24,12,20,0.72)';
  const kind = alter === 'shape' ? 'ball' : obj.kind;
  switch (kind) {
    case 'book':
      ctx.fillStyle = main; rr(ctx, -s * 0.62, -s, s * 1.24, s * 2, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff8e7'; ctx.fillRect(-s * 0.42, -s * 0.8, s * 0.84, s * 1.1);
      ctx.fillStyle = dark; ctx.font = `bold ${s * 0.72}px Georgia`; ctx.textAlign = 'center';
      ctx.fillText(String(alter === 'number' ? obj.num + 3 : obj.num), 0, s * 0.15);
      ctx.fillStyle = light; ctx.fillRect(-s * 0.62, -s, s * 0.16, s * 2);
      break;
    case 'jar': case 'bottle': case 'vase': {
      const g = ctx.createLinearGradient(-s * 0.55, 0, s * 0.55, 0);
      g.addColorStop(0, dark); g.addColorStop(0.38, light); g.addColorStop(1, main);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-s * 0.55, s); ctx.lineTo(-s * 0.55, -s * 0.3);
      ctx.quadraticCurveTo(-s * 0.55, -s * 0.8, -s * 0.25, -s * 0.9);
      ctx.lineTo(s * 0.25, -s * 0.9); ctx.quadraticCurveTo(s * 0.55, -s * 0.8, s * 0.55, -s * 0.3);
      ctx.lineTo(s * 0.55, s); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.3, -s * 1.08, s * 0.6, s * 0.22);
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(-s * 0.40, -s * 0.4, s * 0.17, s * 1.25);
      break;
    }
    case 'cup': case 'mug':
      ctx.fillStyle = main; rr(ctx, -s * 0.7, -s * 0.55, s * 1.25, s * 1.35, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(s * 0.72, s * 0.1, s * 0.42, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = '#4a2408'; ctx.beginPath(); ctx.ellipse(-s * 0.08, -s * 0.5, s * 0.55, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-s * 0.58, -s * 0.35, s * 0.18, s * 0.95);
      break;
    case 'plant':
      ctx.fillStyle = '#b03a2e'; ctx.beginPath();
      ctx.moveTo(-s * 0.6, s * 0.2); ctx.lineTo(s * 0.6, s * 0.2); ctx.lineTo(s * 0.42, s); ctx.lineTo(-s * 0.42, s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#1e8449'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(0, s * 0.2);
        ctx.quadraticCurveTo(i * s * 0.4, -s * 0.5, i * s * 0.55, -s * (0.75 + (2 - Math.abs(i)) * 0.18)); ctx.stroke();
        circ(ctx, i * s * 0.55, -s * (0.78 + (2 - Math.abs(i)) * 0.18), s * 0.24, i % 2 ? '#27ae60' : '#e74c3c');
      }
      break;
    case 'clock':
      circ(ctx, 0, 0, s, '#fff3d6'); ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * (alter === 'number' ? -0.55 : 0.55), s * 0.3); ctx.stroke();
      circ(ctx, 0, 0, 5, '#c0392b');
      break;
    case 'poster': case 'frame':
      ctx.fillStyle = dark; rr(ctx, -s * 0.78, -s, s * 1.56, s * 2, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = light; ctx.fillRect(-s * 0.62, -s * 0.84, s * 1.24, s * 1.68);
      circ(ctx, 0, -s * 0.3, s * 0.34, main);
      ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(0, s * 0.55, s * 0.48, s * 0.36, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.moveTo(-s * 0.62, s * 0.84); ctx.lineTo(s * 0.1, -s * 0.84);
      ctx.lineTo(s * 0.45, -s * 0.84); ctx.lineTo(-s * 0.25, s * 0.84); ctx.closePath(); ctx.fill();
      break;
    case 'box': case 'radio':
      ctx.fillStyle = main; rr(ctx, -s * 0.85, -s * 0.6, s * 1.7, s * 1.45, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.85, -s * 0.6, s * 1.7, s * 0.32);
      circ(ctx, -s * 0.35, s * 0.28, s * 0.3, '#fff3d6'); circ(ctx, s * 0.42, s * 0.28, s * 0.2, dark);
      ctx.strokeStyle = dark; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(s * 0.6, -s * 0.6); ctx.lineTo(s * 1.05, -s * 1.25); ctx.stroke();
      circ(ctx, s * 1.05, -s * 1.25, 4, '#f5c542');
      break;
    case 'lamp': case 'candle': {
      const glow = ctx.createRadialGradient(0, -s * 0.55, 2, 0, -s * 0.55, s * 1.5);
      glow.addColorStop(0, 'rgba(255,205,110,0.55)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = glow; ctx.fillRect(-s * 1.5, -s * 2.05, s * 3, s * 3);
      ctx.fillStyle = '#f39c12';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.62, s * 0.3, s * 0.52, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f9e79f';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 0.16, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = main; rr(ctx, -s * 0.42, -s * 0.1, s * 0.84, s * 1.05, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.62, s * 0.92, s * 1.24, s * 0.18);
      break;
    }
    case 'shoe':
      ctx.fillStyle = main; ctx.beginPath();
      ctx.moveTo(-s * 0.9, s * 0.75); ctx.lineTo(-s * 0.9, -s * 0.35); ctx.lineTo(-s * 0.25, -s * 0.35);
      ctx.quadraticCurveTo(s * 0.2, s * 0.25, s * 0.95, s * 0.45); ctx.lineTo(s * 0.95, s * 0.75);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-s * 0.9, s * 0.72, s * 1.85, s * 0.24);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(-s * (0.55 - i * 0.22), -s * 0.18 + i * s * 0.16);
        ctx.lineTo(-s * (0.15 - i * 0.22), -s * 0.02 + i * s * 0.16); ctx.stroke();
      }
      break;
    case 'hat':
      ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 1.05, s * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, s * 0.28, s * 0.58, s * 0.62, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.58, s * 0.12, s * 1.16, s * 0.2);
      break;
    case 'fruit':
      ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(0, s * 0.55, s * 0.95, s * 0.42, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
      circ(ctx, -s * 0.48, s * 0.28, s * 0.4, '#e74c3c'); circ(ctx, 0, s * 0.05, s * 0.44, '#f39c12');
      circ(ctx, s * 0.5, s * 0.3, s * 0.38, '#27ae60');
      circ(ctx, -s * 0.60, s * 0.14, s * 0.12, 'rgba(255,255,255,0.55)');
      circ(ctx, -s * 0.14, -s * 0.10, s * 0.13, 'rgba(255,255,255,0.55)');
      break;
    case 'toy':
      ctx.fillStyle = '#f9e79f'; ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.8, s * 0.52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      circ(ctx, s * 0.55, -s * 0.28, s * 0.42, '#f9e79f'); ctx.stroke();
      ctx.fillStyle = '#e67e22'; ctx.beginPath();
      ctx.moveTo(s * 0.9, -s * 0.32); ctx.lineTo(s * 1.25, -s * 0.15); ctx.lineTo(s * 0.88, -s * 0.05); ctx.closePath(); ctx.fill();
      circ(ctx, s * 0.62, -s * 0.38, 4.5, '#2c3e50');
      ctx.strokeStyle = 'rgba(180,120,40,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-s * 0.1, s * 0.35, s * 0.38, 0.4, 2.6); ctx.stroke();
      break;
    case 'kettle': {
      const g = ctx.createLinearGradient(-s * 0.8, 0, s * 0.8, 0);
      g.addColorStop(0, dark); g.addColorStop(0.4, light); g.addColorStop(1, main);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.78, s * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.55, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = dark; ctx.beginPath();
      ctx.moveTo(-s * 0.7, s * 0.1); ctx.lineTo(-s * 1.15, -s * 0.35); ctx.lineTo(-s * 0.55, -s * 0.3); ctx.closePath(); ctx.fill();
      break;
    }
    case 'bag':
      ctx.fillStyle = main; rr(ctx, -s * 0.72, -s * 0.35, s * 1.44, s * 1.3, 10); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.45, Math.PI, 0); ctx.stroke();
      circ(ctx, 0, s * 0.3, s * 0.3, light);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-s * 0.72, -s * 0.35, s * 0.2, s * 1.3);
      break;
    case 'globe':
      circ(ctx, 0, -s * 0.18, s * 0.78, '#5dade2'); ctx.stroke();
      ctx.fillStyle = '#27ae60';
      ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.4, s * 0.34, s * 0.22, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.35, s * 0.05, s * 0.3, s * 0.4, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(-s * 0.34, -s * 0.52, s * 0.22, s * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.08, s * 0.55, s * 0.16, s * 0.4);
      ctx.fillRect(-s * 0.55, s * 0.92, s * 1.1, s * 0.16);
      break;
    case 'ball': {
      const g = ctx.createRadialGradient(-s * 0.3, -s * 0.35, s * 0.1, 0, 0, s * 0.9);
      g.addColorStop(0, light); g.addColorStop(1, dark);
      circ(ctx, 0, 0, s * 0.85, g); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0.4, 2.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 3.4, 5.4); ctx.stroke();
      break;
    }
    case 'key':
      ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      circ(ctx, -s * 0.45, -s * 0.35, s * 0.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.05); ctx.lineTo(s * 0.85, s * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.45, s * 0.45); ctx.lineTo(s * 0.85, s * 0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.7, s * 0.7); ctx.lineTo(s * 1.05, s * 0.55); ctx.stroke();
      break;
    case 'fan':
      ctx.fillStyle = main;
      ctx.beginPath(); ctx.moveTo(0, s * 0.85);
      ctx.arc(0, s * 0.85, s * 1.25, Math.PI * 1.15, Math.PI * 1.85); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1.2 + i * 0.15);
        ctx.beginPath(); ctx.moveTo(0, s * 0.85);
        ctx.lineTo(Math.cos(a) * s * 1.2, s * 0.85 + Math.sin(a) * s * 1.2); ctx.stroke();
      }
      circ(ctx, 0, s * 0.85, 5, '#f5c542');
      break;
    default:
      circ(ctx, 0, 0, s * 0.8, main); ctx.stroke();
  }
  // Warm rim light from the hanging lamps, top-left of every object.
  ctx.strokeStyle = 'rgba(255,214,150,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, s * 0.92, Math.PI * 1.08, Math.PI * 1.52); ctx.stroke();
  if (alter === 'stripe') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-s * 0.85, -s * 0.18, s * 1.7, s * 0.34);
    ctx.fillRect(-s * 0.85, s * 0.42, s * 1.7, s * 0.34);
  }
  if (alter === 'star') {
    ctx.fillStyle = '#ffd93d'; ctx.strokeStyle = '#b7950b'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? s * 0.34 : s * 0.72;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad - s * 0.1;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
