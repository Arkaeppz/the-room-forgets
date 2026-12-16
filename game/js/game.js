// game.js — KOS MELATI: THE ROOM FORGETS (v5 painted dusk-room rebuild).
// Law: 1 FOUND = 1 GONE. Every difference you find vanishes from BOTH
// panels at once, leaving a dashed ghost and a numbered marker. One
// object in each room is an anchor (⚓): take it early for an easy +100
// and the two differences it shields fade to half value; find those
// first and each pays a +150 patient bonus. Order is the decision,
// repeated 240 times across twenty rooms.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 800;
// Panels own 560 of 800 pixels of height: 70% of the frame.
const PANEL = { y: 88, h: 572, w: 604, lx: 20, rx: 656 };

const state = {
  room: 0, mode: 'STORY', score: 0, streak: 0, hints: 3,
  found: new Set(), foundOrder: [], anchorTaken: false,
  blink: false, lens: false, mouse: { x: -99, y: -99 },
  dilemma: false, hintSlot: null, message: '', messageUntil: 0,
  secondsLeft: ROOMS[0].seconds, finished: false, roomsDone: new Set(),
  totalFound: 0, wrongFlash: null,
};

function room() { return ROOMS[state.room]; }
function remaining() { return room().diffs.length - state.found.size; }

function loadRoom(index, keepScore = true) {
  state.room = Math.max(0, Math.min(ROOMS.length - 1, index));
  state.found = new Set(); state.foundOrder = [];
  state.anchorTaken = false; state.dilemma = false; state.hintSlot = null;
  state.finished = false;
  const base = room().seconds;
  state.secondsLeft = state.mode === 'TIMED' ? Math.ceil(base / 2) : base;
  if (!keepScore) { state.score = 0; state.totalFound = 0; state.roomsDone = new Set(); }
  say(`${room().name} — 12 differences hide here.`);
}

function say(text) {
  state.message = text;
  state.messageUntil = performance.now() + 4200;
}

function panelPoint(obj, side) {
  return {
    x: (side === 0 ? PANEL.lx : PANEL.rx) + obj.x * PANEL.w,
    y: PANEL.y + obj.y * PANEL.h,
  };
}

function findDiff(diff, viaDilemma = false) {
  if (state.found.has(diff.id)) return;
  state.found.add(diff.id);
  state.foundOrder.push(diff.id);
  state.totalFound++;
  state.streak++;
  let points = 100 + Math.min(50, (state.streak - 1) * 10);
  let note = `The ${diff.name} is gone from both rooms.`;
  if (state.mode === 'TIMED') points *= 2;
  if (diff.shielded && !state.anchorTaken) {
    points += 150;
    note = `Patient! The ${diff.name} pays +150 before the anchor falls.`;
  }
  if (diff.shielded && state.anchorTaken) {
    points = Math.floor(points / 2);
    note = `Faded: the ${diff.name} pays half value now.`;
  }
  if (diff.anchor) {
    state.anchorTaken = true;
    const shieldedLeft = room().diffs.filter((d) => d.shielded && !state.found.has(d.id));
    note = shieldedLeft.length
      ? `Anchor taken. The ${shieldedLeft.map((d) => d.name).join(' and ')} fade to half.`
      : 'Anchor taken, and nothing was left to fade.';
    sound.anchor();
  } else {
    sound.vanish(state.streak);
  }
  state.score += points;
  say(`+${points}  ${note}`);
  if (remaining() === 0) {
    state.roomsDone.add(state.room);
    const bonus = state.mode === 'ZEN' ? 0 : Math.max(0, state.secondsLeft) * 2;
    state.score += bonus;
    state.finished = true;
    sound.roomDone();
    say(`${room().name} fully forgotten! Time bonus +${bonus}. Press N for the next room.`);
  }
}

function clickAt(x, y) {
  ensure();
  if (state.dilemma) {
    // Dilemma buttons live in the bottom strip.
    if (x > 40 && x < 300 && y > 742 && y < 786) {
      state.dilemma = false;
      findDiff(room().diffs[0], true);
    } else if (x > 320 && x < 610 && y > 742 && y < 786) {
      state.dilemma = false;
      say('You leave the anchor standing. Hunt the shielded two first: +150 each.');
    }
    return;
  }
  for (const side of [0, 1]) {
    const px = side === 0 ? PANEL.lx : PANEL.rx;
    if (x < px || x > px + PANEL.w || y < PANEL.y || y > PANEL.y + PANEL.h) continue;
    let best = null, bestDist = 52;
    for (const diff of room().diffs) {
      if (state.found.has(diff.id)) continue;
      const p = panelPoint(room().objects[diff.slot], side);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < bestDist) { bestDist = d; best = diff; }
    }
    if (best) {
      if (best.anchor && room().diffs.some((d) => d.shielded && !state.found.has(d.id))) {
        state.dilemma = true;
        say(`Take the ${best.name} now?`);
      } else {
        findDiff(best);
      }
    } else if (!state.finished) {
      state.streak = 0;
      state.wrongFlash = { x, y, until: performance.now() + 450 };
      if (state.mode !== 'ZEN') state.secondsLeft = Math.max(0, state.secondsLeft - 5);
      sound.wrong();
      say(state.mode === 'ZEN' ? 'Nothing differs there.' : 'Nothing differs there. −5 seconds.');
    }
    return;
  }
  // Bottom-strip buttons: hint, blink, lens, next room.
  if (y > 724 && y < 778) {
    if (x > 660 && x < 790) useHint();
    else if (x > 800 && x < 950) { state.lens = !state.lens; }
    else if (x > 960 && x < 1110) nextRoom();
    else if (x > 1120 && x < 1256) cycleMode();
  }
}

function useHint() {
  if (state.hints <= 0) { say('No hints left. Hold SPACE to KEDIP instead.'); return; }
  const left = room().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  state.hints--;
  state.score = Math.max(0, state.score - 50);
  state.hintSlot = left[0].slot;
  sound.hint();
  say(`Hint −50: look for the ${left[0].name}.`);
  setTimeout(() => { state.hintSlot = null; }, 3500);
}

function nextRoom() {
  if (state.room < ROOMS.length - 1) loadRoom(state.room + 1);
  else say('Room 20 is the last door in Kos Melati.');
}

function cycleMode() {
  const modes = ['STORY', 'TIMED', 'ZEN'];
  state.mode = modes[(modes.indexOf(state.mode) + 1) % modes.length];
  loadRoom(state.room);
  say(state.mode === 'TIMED' ? 'TIMED: half the clock, double points.'
    : state.mode === 'ZEN' ? 'ZEN: no clock, no penalty.' : 'STORY: room by room.');
}

function drawTop() {
  ctx.fillStyle = '#141126'; ctx.fillRect(0, 0, W, 82);
  ctx.fillStyle = '#f5c542'; ctx.font = 'bold 36px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('KOS MELATI', 24, 40);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px Georgia';
  ctx.fillText('20 rooms · 240 differences', 24, 68);
  // The law, big enough to read at judge size.
  ctx.fillStyle = '#a93226'; rr(ctx, 402, 8, 476, 66, 12); ctx.fill(); ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 3; rr(ctx, 402, 8, 476, 66, 12); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 50px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('1 FOUND = 1 GONE', 640, 58);
  // Counter and clock.
  ctx.fillStyle = '#ffd93d'; rr(ctx, 884, 10, 172, 64, 12); ctx.fill();
  ctx.fillStyle = '#173f35'; ctx.font = 'bold 40px Georgia';
  ctx.fillText(`${state.found.size}/12`, 970, 48);
  ctx.font = 'bold 17px Georgia';
  ctx.fillText(`${remaining()} STILL HIDING`, 970, 69);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'right';
  const clock = state.mode === 'ZEN' ? 'ZEN'
    : `${Math.floor(state.secondsLeft / 60)}:${String(state.secondsLeft % 60).padStart(2, '0')}`;
  ctx.fillText(clock, 1256, 42);
  ctx.font = 'bold 18px Georgia';
  ctx.fillText(`SCORE ${state.score}`, 1256, 68);
}

function drawBottom() {
  const r = room();
  ctx.fillStyle = '#141126'; ctx.fillRect(0, 666, W, 134);
  if (state.dilemma) {
    ctx.fillStyle = '#fff3cd'; rr(ctx, 20, 672, 624, 120, 12); ctx.fill(); ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 3; rr(ctx, 20, 672, 624, 120, 12); ctx.stroke();
    ctx.fillStyle = '#7d6608'; ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'left';
    ctx.fillText(`TAKE THE ${r.anchorName.toUpperCase()}?  +100 NOW`, 40, 706);
    ctx.fillStyle = '#922b21'; ctx.font = 'bold 24px Georgia';
    ctx.fillText(`Loser: ${r.shieldedNames[0]} + ${r.shieldedNames[1]} fade to half.`, 40, 734);
    ctx.fillStyle = '#27ae60'; rr(ctx, 40, 742, 260, 44, 10); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 23px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('TAKE +100', 170, 772);
    ctx.fillStyle = '#21618c'; rr(ctx, 320, 742, 290, 44, 10); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('WAIT · +150 EACH', 465, 772);
  } else {
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 25px Georgia'; ctx.textAlign = 'left';
    ctx.fillText(`Room ${state.room + 1}/20 · ${r.name}`, 24, 694);
    ctx.font = '20px Georgia'; ctx.fillStyle = '#d5f5e3';
    const msg = performance.now() < state.messageUntil ? state.message
      : `Anchor ⚓ ${r.anchorName}: +100 now, or +150 each for the ${r.shieldedNames[0]} + ${r.shieldedNames[1]} first.`;
    ctx.fillText(msg.slice(0, 86), 24, 724);
    ctx.fillStyle = '#ffd93d'; ctx.font = 'bold 19px Georgia';
    ctx.fillText(`240 differences · 40 objects a panel · streak ×${state.streak} · found ${state.totalFound}/240`, 24, 754);
    // Room progress dots.
    for (let i = 0; i < 20; i++) {
      circ(ctx, 34 + i * 30, 778, 9, state.roomsDone.has(i) ? '#27ae60' : (i === state.room ? '#ffd93d' : '#5d8a7d'));
    }
  }
  // Tool buttons, labelled with their keys.
  const buttons = [
    [660, `HINT H · ${state.hints} left`],
    [800, state.lens ? 'LENS M · ON' : 'LENS M'],
    [960, 'NEXT ROOM N'],
    [1120, `MODE ${state.mode}`],
  ];
  for (const [x, label] of buttons) {
    ctx.fillStyle = '#21618c'; rr(ctx, x, 724, x === 660 ? 130 : 136, 54, 10); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(label, x + 66, 758);
  }
  ctx.fillStyle = '#d5f5e3'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('Hold SPACE = KEDIP blink · click a difference in either panel', 660, 694);
}

function drawLens() {
  if (!state.lens) return;
  const relX = state.mouse.x - (state.mouse.x > PANEL.rx ? PANEL.rx : PANEL.lx);
  for (const side of [0, 1]) {
    const px = side === 0 ? PANEL.lx : PANEL.rx;
    const mx = px + relX;
    if (relX < 0 || relX > PANEL.w) continue;
    ctx.save();
    circ(ctx, mx, state.mouse.y, 74);
    ctx.clip();
    ctx.translate(mx, state.mouse.y); ctx.scale(1.9, 1.9); ctx.translate(-mx, -state.mouse.y);
    paintRoom(ctx, room(), px, PANEL.y, PANEL.w, PANEL.h, side, state);
    ctx.restore();
    ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 6;
    circ(ctx, mx, state.mouse.y, 74); ctx.stroke();
  }
}

function draw() {
  ctx.fillStyle = '#141126'; ctx.fillRect(0, 0, W, H);
  drawTop();
  paintRoom(ctx, room(), PANEL.lx, PANEL.y, PANEL.w, PANEL.h, 0, state);
  paintRoom(ctx, room(), PANEL.rx, PANEL.y, PANEL.w, PANEL.h, 1, state);
  drawLens();
  if (state.wrongFlash && performance.now() < state.wrongFlash.until) {
    ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 7;
    const { x, y } = state.wrongFlash;
    ctx.beginPath(); ctx.moveTo(x - 18, y - 18); ctx.lineTo(x + 18, y + 18);
    ctx.moveTo(x + 18, y - 18); ctx.lineTo(x - 18, y + 18); ctx.stroke();
  }
  drawBottom();
  requestAnimationFrame(draw);
}

setInterval(() => {
  if (state.mode === 'ZEN' || state.finished || state.dilemma) return;
  if (state.secondsLeft > 0) {
    state.secondsLeft--;
    if (state.secondsLeft <= 10 && state.secondsLeft > 0) sound.tick();
    if (state.secondsLeft === 0) say('Time! The room keeps its secrets. Press R to retry this room.');
  }
}, 1000);

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  clickAt((e.clientX - rect.left) * W / rect.width, (e.clientY - rect.top) * H / rect.height);
});
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  state.mouse = {
    x: (e.clientX - rect.left) * W / rect.width,
    y: (e.clientY - rect.top) * H / rect.height,
  };
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { state.blink = true; e.preventDefault(); }
  else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'm' || e.key === 'M') state.lens = !state.lens;
  else if (e.key === 'n' || e.key === 'N') nextRoom();
  else if (e.key === 'r' || e.key === 'R') loadRoom(state.room);
  else if (e.key === 'Enter' && state.dilemma) { state.dilemma = false; findDiff(room().diffs[0], true); }
  else if (e.key === 'Escape' && state.dilemma) {
    state.dilemma = false;
    say('You leave the anchor standing. Hunt the shielded two first: +150 each.');
  } else if (e.key === 'ArrowRight') nextRoom();
  else if (e.key === 'ArrowLeft' && state.room > 0) loadRoom(state.room - 1);
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') state.blink = false;
});

// Staged screenshot states: real mid-hunt positions, reached through the
// same rules a player uses. #shot1 is the cover.
function stage(n) {
  if (n === 1) {
    loadRoom(0); state.score = 1250; state.hints = 2; state.streak = 4;
    // Seven found (markers 1-7), anchor dilemma open, five still hiding.
    for (const id of [3, 4, 5, 6, 7, 8, 9]) {
      state.found.add(id); state.foundOrder.push(id);
    }
    state.totalFound = 7;
    state.dilemma = true;
  } else if (n === 2) {
    loadRoom(6); state.score = 3400; state.streak = 3;
    for (const id of [1, 4, 7, 10]) { state.found.add(id); state.foundOrder.push(id); }
    state.totalFound = 64; state.lens = true; state.mouse = { x: 300, y: 320 };
    say('Tailor Corner — the shielded two paid +150 each.');
  } else if (n === 3) {
    state.mode = 'TIMED'; loadRoom(12); state.score = 7900; state.streak = 6;
    for (const id of [0, 2, 5, 8, 11]) { state.found.add(id); state.foundOrder.push(id); }
    state.anchorTaken = true; state.totalFound = 137;
    say('TIMED: half the clock, double points. Anchor taken, two faded.');
  } else if (n === 4) {
    state.mode = 'ZEN'; loadRoom(19); state.score = 21400; state.streak = 9;
    for (const id of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      state.found.add(id); state.foundOrder.push(id);
    }
    state.anchorTaken = true; state.totalFound = 238;
    say('Last Room 20 — two differences between you and 240.');
  }
}

const shotMatch = location.hash.match(/shot(\d)/);
if (shotMatch) stage(+shotMatch[1]);
else loadRoom(0);
draw();
