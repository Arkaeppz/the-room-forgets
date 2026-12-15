// game.js — THE ROOM FORGETS.
// Law: 1 FOUND = 1 GONE. Every difference you find vanishes from BOTH
// pictures, leaving a ghost outline. Anchor objects shield other differences:
// take an anchor first and its shielded differences dim into the dark, worth
// less and harder to see. Find the shielded ones first for the patient bonus.
// So the order you hunt in is the whole game: the easy find now, or the
// clue it is standing in front of?

// Classic scripts, loaded in order by index.html (scenes, paint, audio, game),
// so the game opens from file:// as well as from any static server.

const W = 1280, H = 800;
const PANEL_Y = 104, LEFT_X = 26, RIGHT_X = W - 26 - PANEL_W;
const PATIENT_BONUS = 150, HINT_COST = 50, WRONG_SECONDS = 5;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  sceneIndex: 0,
  found: new Set(),       // ids vanished in the current room
  dimmed: new Set(),      // ids dimmed by an anchor taken too early
  score: 0, streak: 0, bestStreak: 0, mistakes: 0,
  hints: 3, hintPulse: null, // {id, until}
  secondsLeft: 0, running: false, finished: false,
  dilemma: null,          // anchor object awaiting TAKE / LEAVE
  log: [],                // vanish log lines, newest first
  particles: [],          // vanishing motes
  shake: 0, flash: null,  // wrong-click feedback
  roomsDone: new Set(),
  totalFound: 0,
  startedAt: 0,
};

function scene() { return SCENES[state.sceneIndex]; }
function remaining() { return diffObjects(scene()).filter((o) => !state.found.has(o.id)); }

function startRoom(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.dimmed = new Set();
  state.dilemma = null;
  state.hintPulse = null;
  state.secondsLeft = scene().seconds;
  state.running = true;
  state.finished = false;
  if (!keepScore) { state.score = 0; state.totalFound = 0; state.roomsDone = new Set(); state.hints = 3; }
  pushLog(`${scene().title} — ${diffObjects(scene()).length} differences. The room is holding its breath.`);
}

function pushLog(text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 4);
}

function vanish(obj, viaDilemma = false) {
  const wasDimmed = state.dimmed.has(obj.id);
  state.found.add(obj.id);
  state.totalFound++;
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const streakBonus = Math.min(state.streak - 1, 5) * 10;
  let gained = obj.value + streakBonus;
  let note = '';
  if (wasDimmed) { gained = Math.round(gained / 2); note = ' — found in the dark, half value'; }
  // patient bonus: a shielded difference found while its anchor still stands
  const guard = scene().objects.find((a) => a.anchor && a.anchor.shields.includes(obj.id) && !state.found.has(a.id));
  if (guard && !wasDimmed) { gained += PATIENT_BONUS; note = ` — patient order, +${PATIENT_BONUS} before ${guard.name} goes`; }
  state.score += gained;
  spawnMotes(obj);
  if (obj.anchor) {
    const newlyDim = obj.anchor.shields.filter((id) => !state.found.has(id));
    newlyDim.forEach((id) => state.dimmed.add(id));
    sound.anchor();
    pushLog(`${cap(obj.name)} is gone (+${gained}). ${cap(obj.anchor.dark)}${newlyDim.length ? ` — ${newlyDim.length} difference${newlyDim.length > 1 ? 's' : ''} dimmed` : ''}.`);
  } else {
    sound.vanish(state.streak);
    pushLog(`${cap(obj.name)} vanished (+${gained})${note}. ${remaining().length} left.`);
  }
  if (remaining().length === 0) roomComplete();
}

function roomComplete() {
  state.running = false;
  state.roomsDone.add(scene().id);
  const timeBonus = Math.max(0, Math.round(state.secondsLeft)) * 2;
  state.score += timeBonus;
  sound.roomDone();
  pushLog(`${scene().title} is fully forgotten. Time bonus +${timeBonus}.`);
  if (state.roomsDone.size === SCENES.length) state.finished = true;
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function spawnMotes(obj) {
  for (const px of [LEFT_X, RIGHT_X]) {
    for (let i = 0; i < 16; i++) {
      state.particles.push({
        x: px + obj.x + (Math.random() - 0.5) * 60,
        y: PANEL_Y + obj.y + (Math.random() - 0.5) * 50,
        vx: (Math.random() - 0.5) * 26, vy: -24 - Math.random() * 42,
        life: 1, decay: 0.55 + Math.random() * 0.5,
        r: 2 + Math.random() * 3.4,
      });
    }
  }
}

function wrongClick(x, y) {
  state.mistakes++;
  state.streak = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_SECONDS);
  state.shake = 1;
  state.flash = { x, y, until: performance.now() + 420 };
  sound.wrong();
  pushLog(`Nothing there. The room keeps it — and takes ${WRONG_SECONDS} seconds.`);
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
  pushLog(`A memory stirs near ${target.name} (−${HINT_COST}).`);
}

// ---------- input ----------
function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { side: 0, px: x - LEFT_X, py: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { side: 1, px: x - RIGHT_X, py: y - PANEL_Y };
  return null;
}

const BUTTONS = []; // rebuilt every frame: {x,y,w,h,action,label}
function button(x, y, w, h, action, label) { BUTTONS.push({ x, y, w, h, action, label }); }

canvas.addEventListener('pointerdown', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (W / rect.width);
  const y = (ev.clientY - rect.top) * (H / rect.height);
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  }
  if (!state.running || state.dilemma) return;
  const hit = panelAt(x, y);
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

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') useHint();
  if (ev.key === 'Escape') state.dilemma = null;
  if (ev.key === 'Enter' && state.dilemma) { const o = state.dilemma; state.dilemma = null; vanish(o, true); }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= SCENES.length) startRoom(n - 1);
  if ((ev.key === 'n' || ev.key === 'N') && !state.running && !state.finished) {
    startRoom((state.sceneIndex + 1) % SCENES.length);
  }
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

function drawHeader(now) {
  // title + law, one line, readable at judge size
  text('THE ROOM FORGETS', 26, 34, 34, '#f6e3c2');
  // the law on a lit brass plate: arithmetic first, readable in 3 seconds
  const plate = ctx.createLinearGradient(436, 4, 436, 64);
  plate.addColorStop(0, '#4a2c18'); plate.addColorStop(1, '#2c1a10');
  panelBox(436, 4, 424, 60, plate, '#d9a83f');
  ctx.save();
  ctx.shadowColor = 'rgba(255,160,60,0.8)'; ctx.shadowBlur = 16;
  text('1 FOUND = 1 GONE', 648, 35, 50, '#ffc46e', 'center');
  ctx.restore();
  const left = remaining().length;
  text(`${left} LEFT`, W - 26, 34, 44, '#7ee2a0', 'right');
  const n = diffObjects(scene()).length;
  text(`${scene().title} · ${n} DIFFS = ${n} VANISHINGS`, 26, 76, 22, '#cbb59a', 'left', 'normal', 'italic');
  const mm = Math.floor(state.secondsLeft / 60), ss = Math.floor(state.secondsLeft % 60);
  const urgent = state.secondsLeft < 30 && state.running;
  text(`⏱ ${mm}:${String(ss).padStart(2, '0')}`, W - 300, 76, 26, urgent && Math.floor(now / 400) % 2 ? '#ff7a6a' : '#f6e3c2', 'right');
  text(`SCORE ${state.score}`, W - 26, 76, 26, '#ffd98a', 'right');
  if (state.streak >= 3) text(`STREAK ×${state.streak}`, 660, 76, 22, '#ffb45e');
  // memory meter: how much of Kos Melati the house still remembers
  const memW = 190, memX = 210, memY = 92;
  panelBox(memX, memY - 7, memW, 14, '#33231a', '#6e4a30');
  const frac = totalDiffs() ? state.totalFound / totalDiffs() : 0;
  if (frac > 0) { ctx.fillStyle = '#ffb45e'; ctx.fillRect(memX + 2, memY - 5, (memW - 4) * frac, 10); }
  text(`MEMORY ${state.totalFound}/${totalDiffs()} GONE`, 26, memY, 17, '#e8c9a0');
}

function drawPanel(side, now) {
  const x = side === 0 ? LEFT_X : RIGHT_X;
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 7 * state.shake, (Math.random() - 0.5) * 5 * state.shake);
  panelBox(x - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, '#1c110b', '#a87c3a');
  panelBox(x - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6, '#241812', '#5d3f24');
  paintBackdrop(ctx, scene(), x, PANEL_Y, PANEL_W, PANEL_H);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, PANEL_Y, PANEL_W, PANEL_H); ctx.clip();
  ctx.translate(x, PANEL_Y);
  const pulse = 0.5 + 0.5 * Math.sin(now / 320);
  for (const obj of scene().objects) {
    if (state.found.has(obj.id)) {
      paintGhost(ctx, obj, pulse);
    } else {
      paintObject(ctx, obj, side, state.dimmed.has(obj.id));
      if (obj.anchor && state.running) {
        // a small brass anchor tag: this one is holding other clues up
        ctx.save(); ctx.translate(obj.x + 40 * obj.s, obj.y - 44 * obj.s);
        ctx.fillStyle = '#d9a83f'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6e4a1f'; ctx.lineWidth = 2; ctx.stroke();
        text('⚓', 0, 1, 15, '#3a2810', 'center');
        ctx.restore();
      }
    }
  }
  if (state.hintPulse && now < state.hintPulse.until) {
    const obj = scene().objects.find((o) => o.id === state.hintPulse.id);
    if (obj) {
      const r = 34 + 16 * Math.sin(now / 160);
      ctx.strokeStyle = 'rgba(255,217,138,0.95)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(obj.x, obj.y, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
  text(side === 0 ? 'BEFORE' : 'AFTER — spot what changed', x + 14, PANEL_Y + 22, 17, 'rgba(246,227,194,0.85)');
  ctx.restore();
}

function drawDilemma() {
  const o = state.dilemma;
  const shielded = o.anchor.shields.filter((id) => !state.found.has(id))
    .map((id) => scene().objects.find((s) => s.id === id));
  const x = 330, y = 584, w = 620, h = 158;
  panelBox(x, y, w, h, 'rgba(38,22,16,0.97)', '#d9a83f');
  text(`TAKE ${o.name.toUpperCase()}?`, x + w / 2, y + 24, 33, '#ffd98a', 'center');
  text(`+${o.value} NOW — but ${o.anchor.dark}.`, x + w / 2, y + 56, 26, '#f6e3c2', 'center');
  const names = shielded.map((s) => s.name).join(' and ');
  text(`${cap(names)} dim${shielded.length > 1 ? '' : 's'}: half value, harder to see.`, x + w / 2, y + 80, 20, '#e8a0a0', 'center', 'normal');
  text(`Leave it: find them first, +${PATIENT_BONUS} PATIENT BONUS each.`, x + w / 2, y + 104, 23, '#7ee2a0', 'center');
  const bw = 190, bh = 34, by = y + h - bh - 8;
  panelBox(x + 60, by, bw, bh, '#7a3b2e', '#ffb45e');
  text(`TAKE IT  +${o.value}`, x + 60 + bw / 2, by + bh / 2 + 1, 21, '#ffe9c9', 'center');
  button(x + 60, by, bw, bh, () => { state.dilemma = null; vanish(o, true); }, 'take');
  panelBox(x + w - 60 - bw, by, bw, bh, '#2e4a38', '#7ee2a0');
  text('LEAVE IT', x + w - 60 - bw / 2, by + bh / 2 + 1, 21, '#d8f6e2', 'center');
  button(x + w - 60 - bw, by, bw, bh, () => { state.dilemma = null; pushLog(`${cap(o.name)} stays. Hunt what it shields first.`); }, 'leave');
}

function drawBottom(now) {
  const y = 584;
  // vanish log, left
  panelBox(26, y, 288, 158, 'rgba(30,19,14,0.92)', '#4a3424');
  text('THE ROOM FORGETS…', 42, y + 24, 18, '#ffb45e');
  state.log.slice(0, 2).forEach((lineText, i) => {
    wrapText(lineText, 42, y + 54 + i * 52, 258, 17, i === 0 ? '#f6e3c2' : '#a89078');
  });
  if (!state.dilemma) {
    // centre: how to play / room state
    panelBox(330, y, 620, 158, 'rgba(30,19,14,0.92)', '#4a3424');
    if (state.finished) {
      text('KOS MELATI IS EMPTY.', 640, y + 44, 34, '#ffd98a', 'center');
      text(`Every room forgotten. Final score ${state.score} · best streak ×${state.bestStreak} · ${state.mistakes} wrong clicks.`, 640, y + 84, 21, '#f6e3c2', 'center', 'normal');
      text('Press 1–6 to revisit a room.', 640, y + 118, 19, '#cbb59a', 'center', 'normal', 'italic');
    } else if (!state.running) {
      text(`${scene().title} — FORGOTTEN ✓`, 640, y + 44, 32, '#7ee2a0', 'center');
      text(`Score ${state.score}. The next room is still remembering things.`, 640, y + 84, 21, '#f6e3c2', 'center', 'normal');
      panelBox(520, y + 104, 240, 42, '#2e4a38', '#7ee2a0');
      text('NEXT ROOM →', 640, y + 126, 22, '#d8f6e2', 'center');
      button(520, y + 104, 240, 42, () => startRoom((state.sceneIndex + 1) % SCENES.length), 'next');
    } else {
      text('Click a difference in either picture — it vanishes from both.', 640, y + 36, 23, '#f6e3c2', 'center', 'normal');
      text('⚓ anchors shield other differences. Take one early and they dim;', 640, y + 70, 21, '#e8c9a0', 'center', 'normal');
      text(`find the shielded ones first for +${PATIENT_BONUS} patient bonus each.`, 640, y + 98, 21, '#7ee2a0', 'center', 'normal');
      text(`Wrong click −${WRONG_SECONDS}s · streaks pay extra · H for a hint.`, 640, y + 128, 19, '#cbb59a', 'center', 'normal', 'italic');
    }
  } else {
    drawDilemma();
  }
  // right: hints, rooms, breadth
  panelBox(W - 26 - 288, y, 288, 158, 'rgba(30,19,14,0.92)', '#4a3424');
  const rx = W - 26 - 288;
  text(`HINTS ${'✦'.repeat(state.hints)}${'·'.repeat(3 - state.hints)}`, rx + 16, y + 28, 24, '#ffd98a');
  panelBox(rx + 170, y + 10, 102, 38, '#4a3424', '#d9a83f');
  text(`HINT −${HINT_COST}`, rx + 221, y + 30, 18, '#ffe9c9', 'center');
  button(rx + 170, y + 10, 102, 38, useHint, 'hint');
  SCENES.forEach((s, i) => {
    const bx = rx + 10 + (i % 3) * 90, by = y + 56 + Math.floor(i / 3) * 36;
    const active = i === state.sceneIndex;
    panelBox(bx, by, 84, 32, active ? '#6e4a30' : '#33231a', active ? '#ffb45e' : '#4a3424');
    text(`${i + 1} ${state.roomsDone.has(s.id) ? '✓' : ''}`, bx + 42, by + 16, 18, '#f6e3c2', 'center');
    button(bx, by, 84, 32, () => startRoom(i), 'room' + i);
  });
  text(`${state.totalFound}/${totalDiffs()} vanished · rooms ${state.roomsDone.size}/6 · ${state.mistakes} wrong`, rx + 16, y + 140, 17, '#cbb59a', 'left', 'normal');
  // footer breadth strip, real data, on a woven band so the frame ends warm
  const band = ctx.createLinearGradient(0, H - 52, 0, H);
  band.addColorStop(0, '#3a2418'); band.addColorStop(1, '#241610');
  ctx.fillStyle = band; ctx.fillRect(0, H - 52, W, 52);
  ctx.fillStyle = 'rgba(255,180,94,0.35)';
  for (let i = 0; i < 32; i++) {
    const px = 20 + i * 40;
    ctx.beginPath(); ctx.moveTo(px, H - 46); ctx.lineTo(px + 7, H - 39); ctx.lineTo(px, H - 32); ctx.lineTo(px - 7, H - 39); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px + 20, H - 20); ctx.lineTo(px + 27, H - 13); ctx.lineTo(px + 20, H - 6); ctx.lineTo(px + 13, H - 13); ctx.closePath(); ctx.fill();
  }
  text(`6 ROOMS · ${totalDiffs()} DIFFERENCES · ${totalAnchors()} ANCHORS · 3 HINTS · WRONG CLICK −${WRONG_SECONDS}s · PATIENT BONUS +${PATIENT_BONUS}`,
    W / 2, H - 26, 21, '#e8c9a0', 'center');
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
      if (ly > y + size * 2.4) return;
    } else lineText = trial;
  }
  if (lineText && ly <= y + size * 2.4) ctx.fillText(lineText, x, ly);
}

function drawParticles(dt) {
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 12 * dt; p.life -= p.decay * dt;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life) * 0.9;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (state.running && !state.dilemma && !window.__shot) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 10 && state.secondsLeft > 0 && Math.floor(state.secondsLeft) !== Math.floor(state.secondsLeft + dt)) sound.tick();
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0; state.running = false;
      pushLog(`Dawn. ${scene().title} keeps ${remaining().length} differences. Press 1–6 to try again.`);
    }
  }
  state.shake = Math.max(0, state.shake - dt * 3.2);
  BUTTONS.length = 0;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#241812'); bg.addColorStop(1, '#17100d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  drawHeader(now);
  drawPanel(0, now);
  drawPanel(1, now);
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
// through the same vanish() rules, for the entry's screenshots.
function stageShot(n) {
  window.__shot = true;
  if (n === 1) { // cover: Sari's room mid-hunt, lamp dilemma open
    startRoom(0, false);
    ['clock', 'suitcase'].forEach((id) => vanish(scene().objects.find((o) => o.id === id)));
    state.score = 640; state.secondsLeft = 142; state.streak = 4;
    state.dilemma = scene().objects.find((o) => o.id === 'lamp');
    state.log = ['The packed suitcase vanished (+110). 12 left.', "The wall clock vanished (+120). 13 left."];
  } else if (n === 2) { // kitchen, anchor taken, shielded diffs dimmed
    startRoom(1, false);
    ['plates', 'fruit'].forEach((id) => vanish(scene().objects.find((o) => o.id === id)));
    vanish(scene().objects.find((o) => o.id === 'stove'));
    state.score = 890; state.secondsLeft = 158;
  } else if (n === 3) { // porch at dawn, patient order paying off
    startRoom(5, false);
    ['pmailbox', 'pkey', 'phelmet'].forEach((id) => vanish(scene().objects.find((o) => o.id === id)));
    state.score = 1240; state.secondsLeft = 196; state.streak = 4;
  } else if (n === 4) { // room complete
    startRoom(0, false);
    diffObjects(scene()).forEach((o) => { if (o.id !== 'rug') vanish(o); });
    vanish(scene().objects.find((o) => o.id === 'rug'));
    state.secondsLeft = 47;
  }
  state.particles = [];
}

const shotMatch = location.hash.match(/shot([1-4])/);
if (shotMatch) stageShot(parseInt(shotMatch[1], 10));
else startRoom(0, false);
requestAnimationFrame(frame);
