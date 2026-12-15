// scenes.js — the three rooms of Kos Melati on the last night before moving out.
// Every object may carry a difference (diff) between the left and right picture.
// An anchor difference, taken before the differences it shields are found, dims
// those shielded differences: the room forgets its own clues. Order is the game.
//
// Object fields: id, name (shown in the vanish log), kind (painter), x/y in panel
// space (560x460), s = scale, diff = how the right picture changes, anchor =
// { shields: [ids], dark: what goes dark, loser: who loses }, value = points.

const PANEL_W = 560;
const PANEL_H = 460;

const SCENES = [
  {
    id: 'sari-room',
    title: "SARI'S ROOM",
    subtitle: 'Kos Melati · the last night · she moves at dawn',
    seconds: 180,
    wall: ['#4a2e2a', '#5d3a30', '#6e4636'],
    floor: ['#3a241c', '#2c1a13'],
    glow: 'rgba(255,183,92,0.20)',
    objects: [
      { id: 'window', name: 'the moon window', kind: 'window', x: 96, y: 108, s: 1.15, diff: 'moon', value: 100 },
      { id: 'photo', name: "Sari's graduation photo", kind: 'photo', x: 228, y: 84, s: 1, diff: 'tilt', value: 100 },
      { id: 'clock', name: 'the wall clock', kind: 'clock', x: 330, y: 78, s: 1, diff: 'time', value: 120 },
      { id: 'poster', name: 'the wayang poster', kind: 'poster', x: 448, y: 96, s: 1, diff: 'color', value: 100 },
      { id: 'shelf', name: 'the book shelf', kind: 'shelf', x: 452, y: 212, s: 1, diff: 'books', value: 130,
        anchor: { shields: ['guitar', 'plant'], dark: 'the shelf shadow swallows the corner', loser: "Bram's guitar" } },
      { id: 'lamp', name: "Sari's desk lamp", kind: 'lamp', x: 150, y: 252, s: 1.25, diff: 'shade', value: 100,
        anchor: { shields: ['key', 'mug'], dark: 'the corner goes dark', loser: "Sari's key" } },
      { id: 'desk', name: 'the study desk', kind: 'desk', x: 196, y: 330, s: 1.1, diff: null },
      { id: 'key', name: "Sari's room key", kind: 'key', x: 252, y: 300, s: 1, diff: 'teeth', value: 250 },
      { id: 'mug', name: 'the kopi mug', kind: 'mug', x: 118, y: 306, s: 1, diff: 'steam', value: 110 },
      { id: 'cat', name: 'Milo the cat', kind: 'cat', x: 356, y: 372, s: 1.2, diff: 'tail', value: 140,
        anchor: { shields: ['shoes', 'rug'], dark: 'Milo leaves, and takes the warm spot with him', loser: 'the red shoes' } },
      { id: 'guitar', name: "Bram's guitar", kind: 'guitar', x: 492, y: 338, s: 1.1, diff: 'strings', value: 150 },
      { id: 'plant', name: 'the monstera', kind: 'plant', x: 404, y: 312, s: 0.82, diff: 'leaf', value: 120 },
      { id: 'suitcase', name: 'the packed suitcase', kind: 'suitcase', x: 84, y: 398, s: 1.1, diff: 'sticker', value: 110 },
      { id: 'shoes', name: 'the red shoes', kind: 'shoes', x: 196, y: 424, s: 0.92, diff: 'lace', value: 130 },
      { id: 'rug', name: 'the woven rug', kind: 'rug', x: 268, y: 436, s: 1.2, diff: 'stripe', value: 100 },
      { id: 'chair', name: 'the rattan chair', kind: 'chair', x: 36, y: 300, s: 1, diff: null },
    ],
  },
  {
    id: 'shared-kitchen',
    title: 'THE SHARED KITCHEN',
    subtitle: 'Ibu Rani counts the plates one last time',
    seconds: 200,
    wall: ['#2e3a34', '#3a4a40', '#46584c'],
    floor: ['#2a2118', '#1f1811'],
    glow: 'rgba(255,214,140,0.16)',
    objects: [
      { id: 'kwindow', name: 'the kitchen window', kind: 'window', x: 84, y: 100, s: 1.05, diff: 'curtain', value: 100 },
      { id: 'fridge', name: "Ibu Rani's fridge", kind: 'fridge', x: 478, y: 210, s: 1.15, diff: 'magnet', value: 120,
        anchor: { shields: ['jars', 'towel'], dark: 'the fridge hum stops, the corner cools', loser: 'the spice jars' } },
      { id: 'stove', name: 'the gas stove', kind: 'stove', x: 196, y: 330, s: 1.1, diff: 'flame', value: 140,
        anchor: { shields: ['kettle', 'pan'], dark: 'the blue flame dies', loser: 'the kettle' } },
      { id: 'kettle', name: 'the whistling kettle', kind: 'kettle', x: 168, y: 268, s: 1, diff: 'spout', value: 150 },
      { id: 'pan', name: 'the hanging pan', kind: 'pan', x: 292, y: 150, s: 1, diff: 'handle', value: 120 },
      { id: 'jars', name: 'the spice jars', kind: 'jars', x: 404, y: 128, s: 1, diff: 'count', value: 130 },
      { id: 'towel', name: 'the striped towel', kind: 'towel', x: 404, y: 238, s: 1, diff: 'stripe', value: 110 },
      { id: 'plates', name: "Ibu Rani's plates", kind: 'plates', x: 330, y: 300, s: 1, diff: 'count', value: 130 },
      { id: 'rice', name: 'the rice cooker', kind: 'ricecooker', x: 84, y: 300, s: 1, diff: 'light', value: 110 },
      { id: 'table', name: 'the eating table', kind: 'table', x: 330, y: 392, s: 1.15, diff: null },
      { id: 'teapot', name: 'the clay teapot', kind: 'teapot', x: 286, y: 348, s: 1, diff: 'lid', value: 120 },
      { id: 'fruit', name: 'the mango bowl', kind: 'fruit', x: 388, y: 352, s: 1, diff: 'count', value: 120 },
      { id: 'cat2', name: 'Milo, begging', kind: 'cat', x: 120, y: 404, s: 1.05, diff: 'eyes', value: 140,
        anchor: { shields: ['broom', 'bucket'], dark: 'Milo slips out the door', loser: 'the broom corner' } },
      { id: 'broom', name: 'the coconut broom', kind: 'broom', x: 516, y: 352, s: 1, diff: 'bands', value: 110 },
      { id: 'bucket', name: 'the blue bucket', kind: 'bucket', x: 452, y: 414, s: 1, diff: 'water', value: 110 },
      { id: 'clock2', name: 'the kitchen clock', kind: 'clock', x: 196, y: 76, s: 0.9, diff: 'time', value: 120 },
      { id: 'poster2', name: 'the recipe card', kind: 'poster', x: 300, y: 84, s: 0.85, diff: 'color', value: 100 },
    ],
  },
  {
    id: 'hallway',
    title: 'THE HALLWAY OF DOORS',
    subtitle: 'six doors, one key each, nobody stays',
    seconds: 220,
    wall: ['#2c2a44', '#38355a', '#443f6e'],
    floor: ['#241d2e', '#191422'],
    glow: 'rgba(170,180,255,0.14)',
    objects: [
      { id: 'door1', name: "Sari's door, No. 3", kind: 'door', x: 78, y: 216, s: 1.2, diff: 'number', value: 130 },
      { id: 'door2', name: "Bram's door, No. 4", kind: 'door', x: 196, y: 216, s: 1.2, diff: 'knob', value: 120 },
      { id: 'door3', name: "Ibu Rani's door", kind: 'door', x: 314, y: 216, s: 1.2, diff: 'wreath', value: 120 },
      { id: 'lamp3', name: 'the hallway lamp', kind: 'lamp', x: 452, y: 96, s: 1.1, diff: 'shade', value: 110,
        anchor: { shields: ['mailbox', 'helmet'], dark: 'the hallway goes dark', loser: 'the mailbox' } },
      { id: 'mailbox', name: 'the tin mailbox', kind: 'mailbox', x: 452, y: 220, s: 1, diff: 'letter', value: 180 },
      { id: 'helmet', name: "Bram's helmet", kind: 'helmet', x: 516, y: 300, s: 1, diff: 'stripe', value: 130 },
      { id: 'bicycle', name: "Sari's bicycle", kind: 'bicycle', x: 150, y: 392, s: 1.15, diff: 'bell', value: 150,
        anchor: { shields: ['shoes3', 'umbrella'], dark: 'the bicycle rolls away', loser: 'the umbrella stand' } },
      { id: 'shoes3', name: 'the shoe rack', kind: 'shoerack', x: 330, y: 392, s: 1, diff: 'count', value: 130 },
      { id: 'umbrella', name: 'the umbrella stand', kind: 'umbrella', x: 452, y: 392, s: 1, diff: 'color', value: 120 },
      { id: 'mirror', name: 'the hallway mirror', kind: 'mirror', x: 392, y: 120, s: 0.95, diff: 'crack', value: 140 },
      { id: 'plant3', name: 'the hallway fern', kind: 'plant', x: 36, y: 392, s: 0.95, diff: 'leaf', value: 110 },
      { id: 'bag', name: "Bram's travel bag", kind: 'bag', x: 252, y: 420, s: 1, diff: 'zipper', value: 120 },
      { id: 'fan', name: 'the ceiling fan', kind: 'fan', x: 252, y: 56, s: 1, diff: 'blades', value: 130,
        anchor: { shields: ['poster3', 'clock3'], dark: 'the fan stops, the air goes still', loser: 'the notice board' } },
      { id: 'poster3', name: 'the notice board', kind: 'poster', x: 96, y: 84, s: 0.85, diff: 'color', value: 110 },
      { id: 'clock3', name: 'the hallway clock', kind: 'clock', x: 330, y: 72, s: 0.85, diff: 'time', value: 120 },
      { id: 'cat3', name: 'Milo, asleep', kind: 'cat', x: 516, y: 420, s: 0.95, diff: 'tail', value: 140 },
      { id: 'rug3', name: 'the hallway runner', kind: 'rug', x: 268, y: 442, s: 1.25, diff: 'stripe', value: 100 },
    ],
  },
];

function diffObjects(scene) {
  return scene.objects.filter((o) => o.diff);
}
function totalDiffs() {
  return SCENES.reduce((n, s) => n + diffObjects(s).length, 0);
}
function totalAnchors() {
  return SCENES.reduce((n, s) => n + s.objects.filter((o) => o.anchor).length, 0);
}
