// paint.js — a bright, crowded Kos Melati room, painted in code.
// Forty objects stand on five shelves in each panel; wallpaper dots,
// bunting, a big window, rug and floorboards fill every corner so the
// hunt happens inside a lived-in room, never on an empty plate.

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

function paintRoom(ctx, room, px, py, pw, ph, side, state) {
  const [wall, floor, trim, accent] = room.palette;
  ctx.save();
  rr(ctx, px, py, pw, ph, 14); ctx.clip();
  // Wall and floor.
  ctx.fillStyle = wall; ctx.fillRect(px, py, pw, ph * 0.78);
  ctx.fillStyle = floor; ctx.fillRect(px, py + ph * 0.78, pw, ph * 0.22);
  // Wallpaper dots.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 16; i++) for (let j = 0; j < 11; j++) {
    circ(ctx, px + 18 + i * 38 + (j % 2) * 19, py + 16 + j * 40, 3.2, 'rgba(255,255,255,0.35)');
  }
  // Floorboards and rug.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(px, py + ph * 0.78 + i * 15); ctx.lineTo(px + pw, py + ph * 0.78 + i * 15); ctx.stroke();
  }
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.ellipse(px + pw / 2, py + ph * 0.9, pw * 0.36, ph * 0.075, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.ellipse(px + pw / 2, py + ph * 0.9, pw * 0.27, ph * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  // Big arched window, the room hero, with curtains and a cat silhouette.
  const wx = px + pw * 0.36, wy = py + 14, ww = pw * 0.28, wh = ph * 0.3;
  ctx.fillStyle = '#aee6ff'; rr(ctx, wx, wy, ww, wh, 60); ctx.fill();
  circ(ctx, wx + ww * 0.72, wy + 42, 24, '#ffd93d');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(wx + 52, wy + 48, 34, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(wx + 84, wy + 40, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#58b368';
  ctx.beginPath(); ctx.ellipse(wx + ww / 2, wy + wh, ww * 0.62, 34, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = trim; ctx.lineWidth = 7; rr(ctx, wx, wy, ww, wh, 60); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.moveTo(wx - 8, wy); ctx.lineTo(wx + 34, wy); ctx.lineTo(wx + 18, wy + wh); ctx.lineTo(wx - 8, wy + wh); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(wx + ww + 8, wy); ctx.lineTo(wx + ww - 34, wy); ctx.lineTo(wx + ww - 18, wy + wh); ctx.lineTo(wx + ww + 8, wy + wh); ctx.closePath(); ctx.fill();
  // Bunting across the top.
  const bunt = ['#e74c3c', '#f39c12', '#27ae60', '#2980b9', '#8e44ad', '#e67e22'];
  for (let i = 0; i < 14; i++) {
    const bx = px + 8 + i * (pw - 16) / 14, by = py + 6 + Math.sin(i / 13 * Math.PI) * 16;
    ctx.fillStyle = bunt[(i + room.index) % bunt.length];
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 17, by + 30); ctx.closePath(); ctx.fill();
  }
  // Alternating shelf bands so no wall reads flat.
  for (let row = 0; row < 5; row++) {
    ctx.fillStyle = row % 2 ? 'rgba(255,255,255,0.28)' : 'rgba(180,90,20,0.10)';
    ctx.fillRect(px + 10, py + ph * (0.045 + row * 0.185), pw - 20, ph * 0.17);
  }
  // Five shelves.
  for (let row = 0; row < 5; row++) {
    const sy = py + ph * (0.13 + row * 0.185) + 34;
    ctx.fillStyle = '#8b5a2b'; ctx.fillRect(px + 14, sy, pw - 28, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(px + 14, sy, pw - 28, 3);
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(px + 30, sy + 9, 8, 14); ctx.fillRect(px + pw - 38, sy + 9, 8, 14);
  }
  // Objects, with differences applied on the right panel.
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
      circ(ctx, cx + 24, cy - 30, 11, '#ffd93d');
      ctx.fillStyle = '#7d6608'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('⚓', cx + 24, cy - 25);
    }
  }
  // Numbered markers on everything already found, both panels.
  for (const diff of room.diffs) {
    if (!state.found.has(diff.id)) continue;
    const obj = room.objects[diff.slot];
    const cx = px + obj.x * pw, cy = py + obj.y * ph;
    circ(ctx, cx, cy, 21, '#27ae60');
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(String(state.foundOrder.indexOf(diff.id) + 1), cx, cy + 8);
  }
  if (state.hintSlot !== null && state.hintSlot !== undefined) {
    const obj = room.objects[state.hintSlot];
    ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 5; ctx.setLineDash([10, 7]);
    circ(ctx, px + obj.x * pw, py + obj.y * ph, 40); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  // Panel frame and label.
  ctx.strokeStyle = trim; ctx.lineWidth = 6; rr(ctx, px, py, pw, ph, 14); ctx.stroke();
  ctx.fillStyle = trim; rr(ctx, px + 14, py + 10, 132, 34, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(side === 0 ? 'BEFORE' : (state.blink ? 'KEDIP!' : 'AFTER'), px + 80, py + 34);
}

function paintGhost(ctx, cx, cy, diff) {
  ctx.strokeStyle = 'rgba(90,60,20,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
  circ(ctx, cx, cy, 30); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(90,60,20,0.75)'; ctx.font = 'italic bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('gone', cx, cy + 42);
}

function paintObject(ctx, obj, cx, cy, alter, dimmed) {
  const s = 30 * obj.scale * (alter === 'grow' ? 1.45 : 1);
  let hue = obj.hue;
  if (alter === 'colour') hue = (hue + 160) % 360;
  const main = `hsl(${hue} 75% ${dimmed ? 72 : 52}%)`;
  const dark = `hsl(${hue} 70% ${dimmed ? 60 : 36}%)`;
  const light = `hsl(${hue} 85% ${dimmed ? 86 : 72}%)`;
  ctx.fillStyle = 'rgba(90,50,10,0.22)';
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 1.08, s * 0.78, s * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  if (alter === 'flip') ctx.scale(-1, 1);
  if (alter === 'missing') { ctx.restore(); return; }
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(60,35,10,0.65)';
  const kind = alter === 'shape' ? 'ball' : obj.kind;
  switch (kind) {
    case 'book':
      ctx.fillStyle = main; rr(ctx, -s * 0.62, -s, s * 1.24, s * 2, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff8e7'; ctx.fillRect(-s * 0.42, -s * 0.8, s * 0.84, s * 1.1);
      ctx.fillStyle = dark; ctx.font = `bold ${s * 0.72}px Georgia`; ctx.textAlign = 'center';
      ctx.fillText(String(alter === 'number' ? obj.num + 3 : obj.num), 0, s * 0.15);
      break;
    case 'jar': case 'bottle': case 'vase':
      ctx.fillStyle = main;
      ctx.beginPath(); ctx.moveTo(-s * 0.55, s); ctx.lineTo(-s * 0.55, -s * 0.3);
      ctx.quadraticCurveTo(-s * 0.55, -s * 0.8, -s * 0.25, -s * 0.9);
      ctx.lineTo(s * 0.25, -s * 0.9); ctx.quadraticCurveTo(s * 0.55, -s * 0.8, s * 0.55, -s * 0.3);
      ctx.lineTo(s * 0.55, s); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.3, -s * 1.08, s * 0.6, s * 0.22);
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-s * 0.38, -s * 0.4, s * 0.2, s * 1.2);
      break;
    case 'cup': case 'mug':
      ctx.fillStyle = main; rr(ctx, -s * 0.7, -s * 0.55, s * 1.25, s * 1.35, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(s * 0.72, s * 0.1, s * 0.42, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = '#6e2c00'; ctx.beginPath(); ctx.ellipse(-s * 0.08, -s * 0.5, s * 0.55, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'plant':
      ctx.fillStyle = '#c0392b'; ctx.beginPath();
      ctx.moveTo(-s * 0.6, s * 0.2); ctx.lineTo(s * 0.6, s * 0.2); ctx.lineTo(s * 0.42, s); ctx.lineTo(-s * 0.42, s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#1e8449'; ctx.lineWidth = 5;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(0, s * 0.2);
        ctx.quadraticCurveTo(i * s * 0.4, -s * 0.5, i * s * 0.55, -s * (0.75 + (2 - Math.abs(i)) * 0.18)); ctx.stroke();
        circ(ctx, i * s * 0.55, -s * (0.78 + (2 - Math.abs(i)) * 0.18), s * 0.24, i % 2 ? '#27ae60' : '#e74c3c');
      }
      break;
    case 'clock':
      circ(ctx, 0, 0, s, '#fff8e7'); ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * (alter === 'number' ? -0.55 : 0.55), s * 0.3); ctx.stroke();
      circ(ctx, 0, 0, 5, '#c0392b');
      break;
    case 'poster': case 'frame':
      ctx.fillStyle = dark; rr(ctx, -s * 0.78, -s, s * 1.56, s * 2, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = light; ctx.fillRect(-s * 0.62, -s * 0.84, s * 1.24, s * 1.68);
      circ(ctx, 0, -s * 0.3, s * 0.34, main);
      ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(0, s * 0.55, s * 0.48, s * 0.36, 0, Math.PI, 0); ctx.fill();
      break;
    case 'box': case 'radio':
      ctx.fillStyle = main; rr(ctx, -s * 0.85, -s * 0.6, s * 1.7, s * 1.45, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.85, -s * 0.6, s * 1.7, s * 0.32);
      circ(ctx, -s * 0.35, s * 0.28, s * 0.3, '#fff8e7'); circ(ctx, s * 0.42, s * 0.28, s * 0.2, dark);
      ctx.strokeStyle = dark; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(s * 0.6, -s * 0.6); ctx.lineTo(s * 1.05, -s * 1.25); ctx.stroke();
      break;
    case 'lamp': case 'candle':
      ctx.fillStyle = '#f39c12';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.62, s * 0.3, s * 0.52, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f9e79f';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 0.16, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = main; rr(ctx, -s * 0.42, -s * 0.1, s * 0.84, s * 1.05, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.62, s * 0.92, s * 1.24, s * 0.18);
      break;
    case 'shoe':
      ctx.fillStyle = main; ctx.beginPath();
      ctx.moveTo(-s * 0.9, s * 0.75); ctx.lineTo(-s * 0.9, -s * 0.35); ctx.lineTo(-s * 0.25, -s * 0.35);
      ctx.quadraticCurveTo(s * 0.2, s * 0.25, s * 0.95, s * 0.45); ctx.lineTo(s * 0.95, s * 0.75);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-s * 0.9, s * 0.72, s * 1.85, s * 0.24);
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
      break;
    case 'toy':
      ctx.fillStyle = '#f9e79f'; ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.8, s * 0.52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      circ(ctx, s * 0.55, -s * 0.28, s * 0.42, '#f9e79f'); ctx.stroke();
      ctx.fillStyle = '#e67e22'; ctx.beginPath();
      ctx.moveTo(s * 0.9, -s * 0.32); ctx.lineTo(s * 1.25, -s * 0.15); ctx.lineTo(s * 0.88, -s * 0.05); ctx.closePath(); ctx.fill();
      circ(ctx, s * 0.62, -s * 0.38, 4.5, '#2c3e50');
      break;
    case 'kettle':
      ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.78, s * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.55, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = dark; ctx.beginPath();
      ctx.moveTo(-s * 0.7, s * 0.1); ctx.lineTo(-s * 1.15, -s * 0.35); ctx.lineTo(-s * 0.55, -s * 0.3); ctx.closePath(); ctx.fill();
      break;
    case 'bag':
      ctx.fillStyle = main; rr(ctx, -s * 0.72, -s * 0.35, s * 1.44, s * 1.3, 10); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.45, Math.PI, 0); ctx.stroke();
      circ(ctx, 0, s * 0.3, s * 0.3, light);
      break;
    case 'globe':
      circ(ctx, 0, -s * 0.18, s * 0.78, '#5dade2'); ctx.stroke();
      ctx.fillStyle = '#27ae60';
      ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.4, s * 0.34, s * 0.22, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.35, s * 0.05, s * 0.3, s * 0.4, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark; ctx.fillRect(-s * 0.08, s * 0.55, s * 0.16, s * 0.4);
      ctx.fillRect(-s * 0.55, s * 0.92, s * 1.1, s * 0.16);
      break;
    case 'ball':
      circ(ctx, 0, 0, s * 0.85, main); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0.4, 2.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 3.4, 5.4); ctx.stroke();
      break;
    case 'key':
      ctx.strokeStyle = '#b7950b'; ctx.lineWidth = 9;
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
      break;
    default:
      circ(ctx, 0, 0, s * 0.8, main); ctx.stroke();
  }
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
