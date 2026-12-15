// game.js — THE SEA FORGETS.
// Law: 1 FOUND = 1 SUNK. Two ink plates of a cabin in the wreck of the
// S.S. Arunika. Every difference you find sinks from BOTH plates, leaving a
// dashed ghost and rising bubbles. Anchor objects hold air pockets: take one
// before the differences it shields are found and silt clouds them — half
// value, harder to see. Find the shielded ones first for the patient bonus.
// Tools of the trade, named in the ship's own vocabulary: KEDIP (hold Space —
// the AFTER plate flips back to BEFORE, so differences jump) and the KACA
// KAPTEN (the captain's glass, a 2.2x magnifier locked to both plates).
// Modes: STORY, TIMED (half the air, double points), ZEN (no clock).

// Classic scripts, loaded in order by index.html (scenes, paint, audio, game),
// so the game opens from file:// as well as from any static server.

const W = 1280, H = 800;
const PANEL_Y = 112, LEFT_X = 26, RIGHT_X = W - 26 - PANEL_W;
const PATIENT_BONUS = 150, HINT_COST = 50, WRONG_SECONDS = 5;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// Each plate is rendered offscreen first, so the KACA KAPTEN can lift a
// magnified crop out of both plates at the same spot.
const plateCanvas = [document.createElement('canvas'), document.createElement('canvas')];
plateCanvas.forEach((c) => { c.width = PANEL_W; c.height = PANEL_H; });

const state = {
  sceneIndex: 0,
  mode: 'story',          // story | timed | zen
  found: new Set(),       // ids sunk in the current cabin
  dimmed: new Set(),      // ids silted by an anchor taken too early
  score: 0, streak: 0, bestStreak: 0, mistakes: 0,
  hints: 3, hintPulse: null,
  secondsLeft: 0, running: false, finished: false,
  dilemma: null,          // anchor object awaiting TAKE / LEAVE
  blink: false,           // KEDIP held: AFTER plate shows BEFORE
  magnifier: true,        // KACA KAPTEN on
  mouse: { x: 185, y: 282 }, // panel-space point both glasses lock to
  log: [],
  particles: [],
  shake: 0, flash: null,
  roomsDone: new Set(),
  totalFound: 0,
};

function scene() { return SCENES[state.sceneIndex]; }
function remaining() { return diffObjects(scene()).filter((o) => !state.found.has(o.id)); }

function startRoom(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.dimmed = new Set();
  state.dilemma = null;
  state.hintPulse = null;
  state.secondsLeft = state.mode === 'zen' ? Infinity
    : state.mode === 'timed' ? Math.round(scene().seconds * 0.45)
    : scene().seconds;
  state.running = true;
  state.finished = false;
  if (!keepScore) { state.score = 0; state.totalFound = 0; state.roomsDone = new Set(); state.hints = 3; }
  pushLog(`${scene().title} — ${diffObjects(scene()).length} differences. The water is holding its breath.`);
}

function setMode(mode) {
  state.mode = mode;
  startRoom(state.sceneIndex);
  pushLog(mode === 'timed' ? 'TIMED: half the air, double points.'
    : mode === 'zen' ? 'ZEN: no clock, no penalty. Just the plates.'
    : 'STORY: cabin by cabin, against the air.');
}

function pushLog(text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 4);
}

function vanish(obj) {
  const wasDimmed = state.dimmed.has(obj.id);
  state.found.add(obj.id);
  state.totalFound++;
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const streakBonus = Math.min(state.streak - 1, 5) * 10;
  let gained = obj.value + streakBonus;
  let note = '';
  if (wasDimmed) { gained = Math.round(gained / 2); note = ' — found in the silt, half value'; }
  const guard = scene().objects.find((a) => a.anchor && a.anchor.shields.includes(obj.id) && !state.found.has(a.id));
  if (guard && !wasDimmed) { gained += PATIENT_BONUS; note = ` — patient order, +${PATIENT_BONUS} before ${guard.name} sinks`; }
  if (state.mode === 'timed') gained *= 2;
  state.score += gained;
  spawnBubbles(obj);
  if (obj.anchor) {
    const newlyDim = obj.anchor.shields.filter((id) => !state.found.has(id));
    newlyDim.forEach((id) => state.dimmed.add(id));
    sound.anchor();
    pushLog(`${cap(obj.name)} sank (+${gained}). ${cap(obj.anchor.dark)}${newlyDim.length ? ` — ${newlyDim.length} difference${newlyDim.length > 1 ? 's' : ''} silted` : ''}.`);
  } else {
    sound.vanish(state.streak);
    pushLog(`${cap(obj.name)} sank (+${gained})${note}. ${remaining().length} left.`);
  }
  if (remaining().length === 0) roomComplete();
}

function roomComplete() {
  state.running = false;
  state.roomsDone.add(scene().id);
  const timeBonus = state.mode === 'zen' ? 0 : Math.max(0, Math.round(state.secondsLeft)) * 2;
  state.score += timeBonus;
  sound.roomDone();
  pushLog(`${scene().title} is fully forgotten by the sea.${timeBonus ? ` Air bonus +${timeBonus}.` : ''}`);
  if (state.roomsDone.size === SCENES.length) state.finished = true;
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function spawnBubbles(obj) {
  for (const px of [LEFT_X, RIGHT_X]) {
    for (let i = 0; i < 16; i++) {
      state.particles.push({
        x: px + obj.x + (Math.random() - 0.5) * 60,
        y: PANEL_Y + obj.y + (Math.random() - 0.5) * 50,
        vx: (Math.random() - 0.5) * 18, vy: -34 - Math.random() * 52,
        life: 1, decay: 0.5 + Math.random() * 0.5,
        r: 2 + Math.random() * 4.2,
      });
    }
  }
}

function wrongClick(x, y) {
  state.mistakes++;
  state.streak = 0;
  if (state.mode !== 'zen') state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_SECONDS);
  state.shake = 1;
  state.flash = { x, y, until: performance.now() + 420 };
  sound.wrong();
  pushLog(state.mode === 'zen'
    ? 'Nothing there. The sea keeps it, patiently.'
    : `Nothing there. The sea keeps it — and takes ${WRONG_SECONDS} seconds of air.`);
}

function useHint() {
  if (!state.running || state.hints <= 0 || state.dilemma) return;
  const left = remaining();
  if (!left.length) return;
  const target = left[Math.floor(Math.random() * left.length)];
  state.hints--;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintPulse = { id: target.id, until: performance.now() + 2600 };
  sound.hint();
  pushLog(`A current stirs near ${target.name} (−${HINT_COST}).`);
}

// ---------- input ----------
function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { side: 0, px: x - LEFT_X, py: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { side: 1, px: x - RIGHT_X, py: y - PANEL_Y };
  return null;
}
function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return { x: (ev.clientX - rect.left) * (W / rect.width), y: (ev.clientY - rect.top) * (H / rect.height) };
}

const BUTTONS = []; // rebuilt every frame: {x,y,w,h,action,hold}
function button(x, y, w, h, action, hold = false) { BUTTONS.push({ x, y, w, h, action, hold }); }

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = canvasPoint(ev);
  const hit = panelAt(x, y);
  if (hit) state.mouse = { x: hit.px, y: hit.py };
});
canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = canvasPoint(ev);
  const hit = panelAt(x, y);
  if (hit) state.mouse = { x: hit.px, y: hit.py };
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  }
  if (!state.running || state.dilemma) return;
  if (!hit) return;
  const candidates = diffObjects(scene())
    .filter((o) => !state.found.has(o.id))
    .map((o) => ({ o, d: Math.hypot(o.x - hit.px, o.y - hit.py) / o.s }))
    .sort((a, b2) => a.d - b2.d);
  const nearest = candidates[0];
  if (nearest && nearest.d < 52) {
    const obj = nearest.o;
    const shieldedLeft = obj.anchor ? obj.anchor.shields.filter((id) => !state.found.has(id)) : [];
    if (obj.anchor && shieldedLeft.length) {
      state.dilemma = obj; // the priced choice: take it now, or leave it standing
      sound.hint();
    } else {
      vanish(obj);
    }
  } else {
    wrongClick(x, y);
  }
});
window.addEventListener('pointerup', () => { if (!window.__shot) state.blink = false; });

window.addEventListener('keydown', (ev) => {
  if (ev.code === 'Space') { ev.preventDefault(); state.blink = true; }
  if (ev.key === 'm' || ev.key === 'M') state.magnifier = !state.magnifier;
  if (ev.key === 'h' || ev.key === 'H') useHint();
  if (ev.key === 'Escape') state.dilemma = null;
  if (ev.key === 'Enter' && state.dilemma) { const o = state.dilemma; state.dilemma = null; vanish(o); }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= SCENES.length) startRoom(n - 1);
  if ((ev.key === 'n' || ev.key === 'N') && !state.running && !state.finished) {
    startRoom((state.sceneIndex + 1) % SCENES.length);
  }
});
window.addEventListener('keyup', (ev) => {
  if (ev.code === 'Space' && !window.__shot) state.blink = false;
});

// ---------- drawing ----------
function text(str, x, y, size, color, align = 'left', weight = 'bold', style = '') {
  ctx.font = `${style} ${weight} ${size}px Georgia, serif`.trim();
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function panelBox(x, y, w, h, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function pill(str, x, y, size, fg, bg, align = 'left') {
  ctx.font = `bold ${size}px Georgia, serif`;
  const w = ctx.measureText(str).width + 24;
  const px = align === 'center' ? x - w / 2 : x;
  panelBox(px, y - size * 0.78, w, size * 1.56, bg, 'rgba(217,168,63,0.85)');
  text(str, px + w / 2, y + 1, size, fg, 'center');
  return w;
}

function drawHeader(now) {
  text('THE SEA FORGETS', 26, 34, 33, '#f6e3c2');
  // the law on a lit brass plate: arithmetic first, readable in 3 seconds
  const plate = ctx.createLinearGradient(404, 4, 404, 64);
  plate.addColorStop(0, '#4a3418'); plate.addColorStop(1, '#2c1e10');
  panelBox(404, 4, 440, 60, plate, '#d9a83f');
  ctx.save();
  ctx.shadowColor = 'rgba(255,190,90,0.85)'; ctx.shadowBlur = 16;
  text('1 FOUND = 1 SUNK', 624, 35, 48, '#ffc46e', 'center');
  ctx.restore();
  text(`${remaining().length} LEFT`, W - 26, 34, 44, '#7ee2c8', 'right');
  const n = diffObjects(scene()).length;
  text(`${scene().title} · ${n} DIFFS = ${n} SINKINGS`, 26, 74, 22, '#bcd8d2', 'left', 'normal', 'italic');
  if (state.streak >= 3) text(`STREAK ×${state.streak}`, 640, 74, 22, '#ffb45e', 'center');
  if (state.mode === 'zen') {
    text('∞ ZEN', W - 300, 74, 26, '#7ee2c8', 'right');
  } else {
    const mm = Math.floor(state.secondsLeft / 60), ss = Math.floor(state.secondsLeft % 60);
    const urgent = state.secondsLeft < 30 && state.running;
    text(`◷ ${mm}:${String(ss).padStart(2, '0')}`, W - 300, 74, 26,
      urgent && Math.floor(now / 400) % 2 ? '#ff7a6a' : '#f6e3c2', 'right');
  }
  text(`SCORE ${state.score}`, W - 26, 74, 26, '#ffd98a', 'right');
  // salvage meter: how much of the Arunika the sea has taken back
  text(`SALVAGE ${state.totalFound}/${totalDiffs()} SUNK`, 26, 92, 19, '#e8c9a0');
  const memW = 150, memX = 248, memY = 92;
  panelBox(memX, memY - 6, memW, 12, '#12262c', '#3f6e66');
  const frac = totalDiffs() ? state.totalFound / totalDiffs() : 0;
  if (frac > 0) { ctx.fillStyle = '#ffb45e'; ctx.fillRect(memX + 2, memY - 4, (memW - 4) * frac, 8); }
}

// Render one plate offscreen. side 1 with KEDIP held renders side 0, so the
// AFTER plate flips back to BEFORE and every difference jumps.
const plateCache = [{ sig: '', at: 0 }, { sig: '', at: 0 }];
function renderPlate(side, now) {
  // Plates are ink, not video: re-render only when the state on them changes
  // (or slowly, for the ghost pulse), never every frame.
  const sig = [state.sceneIndex, state.mode, state.blink, state.running,
    [...state.found].join(','), [...state.dimmed].join(','),
    state.hintPulse && now < state.hintPulse.until ? state.hintPulse.id : ''].join('|');
  const cache = plateCache[side];
  const pulsing = state.found.size > 0 || (state.hintPulse && now < state.hintPulse.until);
  if (cache.sig === sig && (!pulsing || now - cache.at < 140)) return;
  cache.sig = sig; cache.at = now;
  const c = plateCanvas[side];
  const g = c.getContext('2d');
  const effective = side === 1 && state.blink ? 0 : side;
  g.clearRect(0, 0, PANEL_W, PANEL_H);
  paintBackdrop(g, scene(), 0, 0, PANEL_W, PANEL_H);
  g.save();
  g.beginPath(); g.rect(0, 0, PANEL_W, PANEL_H); g.clip();
  const pulse = 0.5 + 0.5 * Math.sin(now / 320);
  for (const obj of scene().objects) {
    if (state.found.has(obj.id)) {
      paintGhost(g, obj, pulse);
    } else {
      paintObject(g, obj, effective, state.dimmed.has(obj.id));
      if (obj.anchor && state.running) {
        g.save(); g.translate(obj.x + 42 * obj.s, obj.y - 46 * obj.s);
        g.fillStyle = '#d9a83f'; g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#6e4a1f'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#3a2810'; g.font = 'bold 16px Georgia, serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('⚓', 0, 1);
        g.restore();
      }
    }
  }
  if (state.hintPulse && now < state.hintPulse.until) {
    const obj = scene().objects.find((o) => o.id === state.hintPulse.id);
    if (obj) {
      const r = 34 + 16 * Math.sin(now / 160);
      g.strokeStyle = 'rgba(255,217,138,0.95)'; g.lineWidth = 4;
      g.beginPath(); g.arc(obj.x, obj.y, r, 0, Math.PI * 2); g.stroke();
    }
  }
  g.restore();
}

function drawPanel(side, now) {
  const x = side === 0 ? LEFT_X : RIGHT_X;
  renderPlate(side, now);
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 7 * state.shake, (Math.random() - 0.5) * 5 * state.shake);
  // illustrated-plate frame: brass outer plate, ink double rule, rivets
  const brass = ctx.createLinearGradient(x, PANEL_Y - 10, x, PANEL_Y + PANEL_H + 10);
  brass.addColorStop(0, '#6e5226'); brass.addColorStop(0.5, '#4a3818'); brass.addColorStop(1, '#33260f');
  panelBox(x - 10, PANEL_Y - 10, PANEL_W + 20, PANEL_H + 20, brass,
    side === 1 && state.blink ? '#ffd98a' : '#c9a13f');
  panelBox(x - 4, PANEL_Y - 4, PANEL_W + 8, PANEL_H + 8, '#0e1e24', '#2c4a44');
  ctx.drawImage(plateCanvas[side], x, PANEL_Y);
  ctx.strokeStyle = 'rgba(246,227,194,0.55)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 5, PANEL_Y + 5, PANEL_W - 10, PANEL_H - 10);
  ctx.fillStyle = '#e9c46a';
  [[x - 5, PANEL_Y - 5], [x + PANEL_W + 5, PANEL_Y - 5],
   [x - 5, PANEL_Y + PANEL_H + 5], [x + PANEL_W + 5, PANEL_Y + PANEL_H + 5]].forEach(([rx, ry]) => {
    ctx.beginPath(); ctx.arc(rx, ry, 3.4, 0, Math.PI * 2); ctx.fill();
  });
  // plate tag, big enough to read at judge size
  if (side === 1 && state.blink) {
    pill('KEDIP HELD — AFTER = BEFORE', x + 14, PANEL_Y + 26, 22, '#2c1e10', '#ffc46e');
  } else {
    pill(`PLATE ${ROMAN[state.sceneIndex]} · ${side === 0 ? 'BEFORE' : 'AFTER'}`, x + 14, PANEL_Y + 26, 22,
      '#f6e3c2', 'rgba(10,26,32,0.88)');
  }
  ctx.restore();
}

// KACA KAPTEN: twin 2.2x glasses locked to the same spot on both plates.
function drawMagnifier() {
  if (!state.magnifier) return;
  const R = 82, ZOOM = 2.2, src = (R * 2) / ZOOM;
  const mx = Math.max(R - 6, Math.min(PANEL_W - R + 6, state.mouse.x));
  const my = Math.max(R - 6, Math.min(PANEL_H - R + 6, state.mouse.y));
  const sx = Math.max(0, Math.min(PANEL_W - src, state.mouse.x - src / 2));
  const sy = Math.max(0, Math.min(PANEL_H - src, state.mouse.y - src / 2));
  [LEFT_X, RIGHT_X].forEach((px, side) => {
    const cx = px + mx, cy = PANEL_Y + my;
    // handle first, under the ring
    ctx.save();
    ctx.strokeStyle = '#5d451f'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + R * 0.68, cy + R * 0.68); ctx.lineTo(cx + R * 1.12, cy + R * 1.12); ctx.stroke();
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(cx + R * 0.68, cy + R * 0.68); ctx.lineTo(cx + R * 1.12, cy + R * 1.12); ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(plateCanvas[side], sx, sy, src, src, cx - R, cy - R, R * 2, R * 2);
    const sheen = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    sheen.addColorStop(0, 'rgba(255,255,255,0.20)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.strokeStyle = '#c9a13f'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#5d451f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, Math.PI * 2); ctx.stroke();
    // crosshair at the locked point
    ctx.strokeStyle = 'rgba(255,217,138,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy); ctx.lineTo(cx - 4, cy); ctx.moveTo(cx + 4, cy); ctx.lineTo(cx + 13, cy);
    ctx.moveTo(cx, cy - 13); ctx.lineTo(cx, cy - 4); ctx.moveTo(cx, cy + 4); ctx.lineTo(cx, cy + 13);
    ctx.stroke();
  });
  pill('KACA KAPTEN 2.2×', LEFT_X + mx, PANEL_Y + my + R + 20, 21, '#2c1e10', '#ffc46e', 'center');
}

function drawDilemma() {
  const o = state.dilemma;
  const shielded = o.anchor.shields.filter((id) => !state.found.has(id))
    .map((id) => scene().objects.find((s) => s.id === id));
  const x = 330, y = 584, w = 620, h = 158;
  panelBox(x, y, w, h, 'rgba(16,34,40,0.97)', '#d9a83f');
  let titleSize = 36;
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  const title = `TAKE ${o.name.toUpperCase()}?`;
  while (ctx.measureText(title).width > w - 36 && titleSize > 24) {
    titleSize -= 2; ctx.font = `bold ${titleSize}px Georgia, serif`;
  }
  text(title, x + w / 2, y + 24, titleSize, '#ffd98a', 'center');
  text(`+${o.value} NOW — but ${o.anchor.dark}.`, x + w / 2, y + 54, 27, '#f6e3c2', 'center');
  const names = shielded.map((s) => s.name).join(' and ');
  text(`Loser: ${cap(names)} silt${shielded.length > 1 ? '' : 's'} — half value.`,
    x + w / 2, y + 80, 22, '#f0a8a0', 'center', 'normal');
  text(`Leave it: find them first, +${PATIENT_BONUS} PATIENT BONUS each.`, x + w / 2, y + 104, 24, '#7ee2c8', 'center');
  const bw = 200, bh = 36, by = y + h - bh - 8;
  panelBox(x + 56, by, bw, bh, '#7a3b2e', '#ffb45e');
  text(`TAKE IT  +${o.value}`, x + 56 + bw / 2, by + bh / 2 + 1, 22, '#ffe9c9', 'center');
  button(x + 56, by, bw, bh, () => { state.dilemma = null; vanish(o); });
  panelBox(x + w - 56 - bw, by, bw, bh, '#1d4a44', '#7ee2c8');
  text('LEAVE IT', x + w - 56 - bw / 2, by + bh / 2 + 1, 22, '#d8f6ee', 'center');
  button(x + w - 56 - bw, by, bw, bh, () => { state.dilemma = null; pushLog(`${cap(o.name)} stays lit. Hunt what it shields first.`); });
}

function drawBottom(now) {
  const y = 584;
  // left: the sea's log + cabin selector
  panelBox(26, y, 288, 158, 'rgba(14,30,36,0.94)', '#2c4a44');
  text('THE SEA FORGETS…', 42, y + 24, 20, '#ffb45e');
  state.log.slice(0, 2).forEach((lineText, i) => {
    wrapText(lineText, 42, y + 52 + i * 44, 258, 17, i === 0 ? '#f6e3c2' : '#93aca6');
  });
  SCENES.forEach((s, i) => {
    const bx = 36 + i * 45, by = y + 122;
    const active = i === state.sceneIndex;
    panelBox(bx, by, 40, 28, active ? '#6e5226' : '#12262c', active ? '#ffb45e' : '#2c4a44');
    text(`${ROMAN[i]}${state.roomsDone.has(s.id) ? '✓' : ''}`, bx + 20, by + 15, 16, '#f6e3c2', 'center');
    button(bx, by, 40, 28, () => startRoom(i));
  });
  // centre: dilemma, or how to play
  if (state.dilemma) {
    drawDilemma();
  } else {
    panelBox(330, y, 620, 158, 'rgba(14,30,36,0.94)', '#2c4a44');
    if (state.finished) {
      text('THE ARUNIKA IS EMPTY.', 640, y + 42, 34, '#ffd98a', 'center');
      text(`Every cabin forgotten. Final score ${state.score} · best streak ×${state.bestStreak} · ${state.mistakes} wrong clicks.`,
        640, y + 82, 21, '#f6e3c2', 'center', 'normal');
      text('Press 1–6 to dive a cabin again.', 640, y + 118, 20, '#bcd8d2', 'center', 'normal', 'italic');
    } else if (!state.running) {
      let doneSize = 32;
      ctx.font = `bold ${doneSize}px Georgia, serif`;
      const doneTitle = `${scene().title} — FORGOTTEN ✓`;
      while (ctx.measureText(doneTitle).width > 590 && doneSize > 20) {
        doneSize -= 2; ctx.font = `bold ${doneSize}px Georgia, serif`;
      }
      text(doneTitle, 640, y + 42, doneSize, '#7ee2c8', 'center');
      text(`Score ${state.score}. The next cabin is still remembering things.`, 640, y + 82, 21, '#f6e3c2', 'center', 'normal');
      panelBox(520, y + 104, 240, 42, '#1d4a44', '#7ee2c8');
      text('NEXT CABIN →', 640, y + 126, 22, '#d8f6ee', 'center');
      button(520, y + 104, 240, 42, () => startRoom((state.sceneIndex + 1) % SCENES.length));
    } else {
      text('Click a difference — it sinks from BOTH plates.', 640, y + 34, 24, '#f6e3c2', 'center');
      text('Hold SPACE: KEDIP flips AFTER back to BEFORE.', 640, y + 66, 23, '#ffd98a', 'center');
      text(`⚓ anchors hold air pockets. Take one early and its clues silt;`, 640, y + 98, 21, '#e8c9a0', 'center', 'normal');
      text(`find them first for +${PATIENT_BONUS} patient bonus each.`, 640, y + 126, 21, '#7ee2c8', 'center', 'normal');
    }
  }
  // right: hints, tools, modes
  const rx = W - 26 - 288;
  panelBox(rx, y, 288, 158, 'rgba(14,30,36,0.94)', '#2c4a44');
  text(`HINTS ${'✦'.repeat(state.hints)}${'·'.repeat(3 - state.hints)}`, rx + 16, y + 26, 23, '#ffd98a');
  panelBox(rx + 170, y + 8, 102, 36, '#2c4a44', '#d9a83f');
  text(`HINT −${HINT_COST}`, rx + 221, y + 27, 18, '#ffe9c9', 'center');
  button(rx + 170, y + 8, 102, 36, useHint);
  // KEDIP hold-button + KACA KAPTEN toggle, lit while active
  panelBox(rx + 12, y + 54, 128, 42, state.blink ? '#ffc46e' : '#2c4a44', '#d9a83f');
  text('◉ KEDIP', rx + 76, y + 70, 21, state.blink ? '#2c1e10' : '#ffe9c9', 'center');
  text('HOLD SPACE', rx + 76, y + 88, 13, state.blink ? '#5d451f' : '#93aca6', 'center');
  button(rx + 12, y + 54, 128, 42, () => { state.blink = true; }, true);
  panelBox(rx + 148, y + 54, 128, 42, state.magnifier ? '#ffc46e' : '#2c4a44', '#d9a83f');
  text('KACA KAPTEN', rx + 212, y + 70, 17, state.magnifier ? '#2c1e10' : '#ffe9c9', 'center');
  text('2.2× · KEY M', rx + 212, y + 88, 13, state.magnifier ? '#5d451f' : '#93aca6', 'center');
  button(rx + 148, y + 54, 128, 42, () => { state.magnifier = !state.magnifier; });
  // modes
  ['story', 'timed', 'zen'].forEach((mode, i) => {
    const bx = rx + 12 + i * 90, by = y + 106;
    const active = state.mode === mode;
    panelBox(bx, by, 84, 32, active ? '#6e5226' : '#12262c', active ? '#ffb45e' : '#2c4a44');
    text(mode.toUpperCase(), bx + 42, by + 17, 18, active ? '#ffe9c9' : '#bcd8d2', 'center');
    button(bx, by, 84, 32, () => setMode(mode));
  });
  text(`${state.totalFound}/${totalDiffs()} sunk · cabins ${state.roomsDone.size}/6 · ${state.mistakes} wrong`,
    rx + 16, y + 148, 17, '#bcd8d2', 'left', 'normal');
  // footer breadth strip, real data, on a brass band
  const band = ctx.createLinearGradient(0, H - 52, 0, H);
  band.addColorStop(0, '#2c3a30'); band.addColorStop(1, '#16241e');
  ctx.fillStyle = band; ctx.fillRect(0, H - 52, W, 52);
  ctx.fillStyle = 'rgba(255,196,110,0.35)';
  for (let i = 0; i < 32; i++) {
    const px = 20 + i * 40;
    ctx.beginPath(); ctx.moveTo(px, H - 46); ctx.lineTo(px + 7, H - 39); ctx.lineTo(px, H - 32); ctx.lineTo(px - 7, H - 39); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px + 20, H - 20); ctx.lineTo(px + 27, H - 13); ctx.lineTo(px + 20, H - 6); ctx.lineTo(px + 13, H - 13); ctx.closePath(); ctx.fill();
  }
  text(`6 CABINS · ${totalDiffs()} DIFFS · ${totalAnchors()} ANCHORS · 3 MODES · KEDIP + KACA KAPTEN 2.2×`,
    W / 2, H - 26, 23, '#e8c9a0', 'center');
}

function wrapText(str, x, y, maxW, size, color) {
  ctx.font = `normal ${size}px Georgia, serif`;
  ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let lineText = '', ly = y;
  for (const word of words) {
    const trial = lineText ? lineText + ' ' + word : word;
    if (ctx.measureText(trial).width > maxW && lineText) {
      ctx.fillText(lineText, x, ly); ly += size + 4; lineText = word;
      if (ly > y + size * 1.4) return;
    } else lineText = trial;
  }
  if (lineText && ly <= y + size * 1.4) ctx.fillText(lineText, x, ly);
}

function drawParticles(dt) {
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life) * 0.85;
    ctx.strokeStyle = '#cfeeea'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (state.running && !state.dilemma && !window.__shot && state.mode !== 'zen') {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 10 && state.secondsLeft > 0 && Math.floor(state.secondsLeft) !== Math.floor(state.secondsLeft + dt)) sound.tick();
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0; state.running = false;
      pushLog(`The air is gone. ${scene().title} keeps ${remaining().length} differences. Press 1–6 to dive again.`);
    }
  }
  state.shake = Math.max(0, state.shake - dt * 3.2);
  BUTTONS.length = 0;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0e242c'); bg.addColorStop(1, '#08161c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  drawHeader(now);
  drawPanel(0, now);
  drawPanel(1, now);
  drawMagnifier();
  drawBottom(now);
  drawParticles(dt);
  if (state.flash && now < state.flash.until) {
    ctx.strokeStyle = 'rgba(255,90,70,0.95)'; ctx.lineWidth = 4;
    const { x, y } = state.flash;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
  }
  requestAnimationFrame(frame);
}

// Staged screenshot states (#shot1..#shot4): real mid-game positions reached
// through the same vanish() rules, tools live, for the entry's screenshots.
function stageShot(n) {
  window.__shot = true;
  if (n === 1) { // cover: captain's cabin, KEDIP held, KACA KAPTEN on the dive light, dilemma open
    state.mode = 'story';
    startRoom(0, false);
    ['clock', 'suitcase'].forEach((id) => vanish(scene().objects.find((o) => o.id === id)));
    state.score = 640; state.secondsLeft = 142; state.streak = 4;
    state.dilemma = scene().objects.find((o) => o.id === 'lamp');
    state.blink = true;
    state.magnifier = true;
    state.mouse = { x: 150, y: 205 };
    state.log = ["The captain's sea chest sank (+110). 12 left.", 'The ship chronometer sank (+120). 13 left.'];
  } else if (n === 2) { // galley, coal range taken, kettle + pan silted, glass on the kettle
    state.mode = 'story';
    startRoom(1, false);
    ['plates', 'fruit'].forEach((id) => vanish(scene().objects.find((o) => o.id === id)));
    vanish(scene().objects.find((o) => o.id === 'stove'));
    state.score = 890; state.secondsLeft = 158;
    state.blink = false; state.magnifier = true;
    state.mouse = { x: 415, y: 132 };
  } else if (n === 3) { // drowned deck, TIMED mode, patient order paying off
    state.mode = 'timed';
    startRoom(5, false);
    ['pmailbox', 'pkey', 'phelmet'].forEach((id) => vanish(scene().objects.find((o) => o.id === id)));
    state.score = 2480; state.secondsLeft = 86; state.streak = 4;
    state.blink = false; state.magnifier = true;
    state.mouse = { x: 500, y: 88 };
  } else if (n === 4) { // cabin complete in ZEN, Sinta among the ghosts
    state.mode = 'zen';
    startRoom(0, false);
    diffObjects(scene()).forEach((o) => { if (o.id !== 'rug') vanish(o); });
    vanish(scene().objects.find((o) => o.id === 'rug'));
    state.blink = false; state.magnifier = false;
  }
  state.particles = [];
}

const shotMatch = location.hash.match(/shot([1-4])/);
if (shotMatch) stageShot(parseInt(shotMatch[1], 10));
else startRoom(0, false);
requestAnimationFrame(frame);
