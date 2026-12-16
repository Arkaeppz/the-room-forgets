// scenes.js — KOS MELATI: twenty bright boarding-house rooms, twelve
// differences hidden in each. 20 rooms x 12 = 240 differences in all.
// Every room is generated from a seed, so the two panels always agree
// about where things stand; only the twelve chosen objects disagree.

const ROOM_NAMES = [
  'Melati Lobby', 'Bu Sari Kitchen', 'The Singer Room', 'Rain Porch',
  'Grandma Pantry', 'Student Desk', 'Tailor Corner', 'Cat Balcony',
  'Wedding Trunk Room', 'Night Guard Post', 'Batik Workshop', 'Tea Stall',
  'Clock Repair Nook', 'Twin Bunk Room', 'Flower Seller Room', 'Radio Room',
  'Baker Morning Room', 'Photographer Studio', 'Grandpa Library', 'Last Room 20',
];

// wall, floor, trim, accent — bright and saturated, a different family
// of colours for every room so no two plates read alike.
const PALETTES = [
  ['#ffe3a3', '#b5651d', '#c0392b', '#148f77'], ['#d5f5e3', '#935116', '#1a5276', '#e67e22'],
  ['#fadbd8', '#7d3c98', '#b03a2e', '#f39c12'], ['#d6eaf8', '#6e5100', '#21618c', '#e74c3c'],
  ['#fdebd0', '#a04000', '#117a65', '#c0392b'], ['#e8daef', '#4a235a', '#7d3c98', '#f1c40f'],
  ['#d1f2eb', '#7e5109', '#0e6655', '#e67e22'], ['#fcf3cf', '#935116', '#b7950b', '#2e86c1'],
  ['#f5cba7', '#6e2c00', '#a93226', '#1abc9c'], ['#aed6f1', '#1b2631', '#154360', '#f39c12'],
  ['#f9e79f', '#7d6608', '#935116', '#922b21'], ['#abebc6', '#145a32', '#1e8449', '#d35400'],
  ['#f5b7b1', '#641e16', '#922b21', '#2874a6'], ['#d2b4de', '#4a235a', '#6c3483', '#e67e22'],
  ['#f8c471', '#7e5109', '#ca6f1e', '#117a65'], ['#a3e4d7', '#0b5345', '#148f77', '#c0392b'],
  ['#fdebd0', '#935116', '#d35400', '#21618c'], ['#eaf2f8', '#2e4053', '#1a5276', '#e74c3c'],
  ['#f9ebea', '#78281f', '#922b21', '#b7950b'], ['#fef9e7', '#7d6608', '#b03a2e', '#148f77'],
];

const KINDS = [
  'book', 'jar', 'cup', 'plant', 'clock', 'poster', 'bottle', 'box',
  'lamp', 'shoe', 'hat', 'fruit', 'toy', 'frame', 'kettle', 'bag',
  'globe', 'candle', 'vase', 'radio', 'mug', 'ball', 'key', 'fan',
];

const DIFF_TYPES = ['colour', 'missing', 'star', 'number', 'flip', 'grow', 'stripe', 'shape'];

const OBJECT_NAMES = {
  book: 'red songbook', jar: 'spice jar', cup: 'enamel cup', plant: 'chilli plant',
  clock: 'wall clock', poster: 'dangdut poster', bottle: 'syrup bottle', box: 'tin box',
  lamp: 'oil lamp', shoe: 'left shoe', hat: 'straw hat', fruit: 'mango bowl',
  toy: 'wooden duck', frame: 'wedding photo', kettle: 'kettle', bag: 'market bag',
  globe: 'school globe', candle: 'birthday candle', vase: 'blue vase', radio: 'radio',
  mug: 'striped mug', ball: 'rattan ball', key: 'brass key', fan: 'paper fan',
};

// Small deterministic RNG so a room is the same on every load.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Forty standing places per panel: eight columns, five shelf rows.
// Coordinates are fractions of the panel so both panels share them.
function slotGrid() {
  const slots = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 8; col++) {
      slots.push({ x: 0.075 + col * 0.121, y: 0.13 + row * 0.185, row, col });
    }
  }
  return slots;
}

function buildRoom(index) {
  const rand = rng(7919 * (index + 1) + 104729);
  const slots = slotGrid();
  const objects = slots.map((slot, i) => ({
    slot: i,
    x: slot.x + (rand() - 0.5) * 0.012,
    y: slot.y + (rand() - 0.5) * 0.014,
    row: slot.row,
    kind: KINDS[Math.floor(rand() * KINDS.length)],
    hue: Math.floor(rand() * 360),
    scale: 0.86 + rand() * 0.3,
    num: 2 + Math.floor(rand() * 8),
  }));
  // Twelve differences, spread across rows so the hunt crosses the room.
  const order = objects.map((o) => o.slot).sort(() => rand() - 0.5);
  const diffSlots = [];
  const quota = [3, 3, 2, 2, 2]; // twelve, spread over all five shelves
  for (let row = 0; row < 5; row++) {
    let taken = 0;
    for (const s of order) {
      if (taken >= quota[row]) break;
      if (objects[s].row === row && !diffSlots.includes(s)) {
        diffSlots.push(s);
        taken++;
      }
    }
  }
  const diffs = diffSlots.map((slot, i) => ({
    id: i,
    slot,
    kind: objects[slot].kind,
    name: OBJECT_NAMES[objects[slot].kind],
    type: DIFF_TYPES[(i + index) % DIFF_TYPES.length],
    anchor: i === 0,
    shielded: i === 1 || i === 2,
  }));
  return {
    index,
    name: ROOM_NAMES[index],
    palette: PALETTES[index],
    objects,
    diffs,
    anchorName: diffs[0].name,
    shieldedNames: [diffs[1].name, diffs[2].name],
    seconds: 150 + index * 5,
  };
}

const ROOMS = ROOM_NAMES.map((_, i) => buildRoom(i));
const TOTAL_DIFFS = ROOMS.reduce((n, r) => n + r.diffs.length, 0); // 240
