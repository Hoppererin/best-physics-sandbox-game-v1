// TOPPLEWORKS — shared constants: view size, palette, physics tuning, part list.
// Every number the game uses lives here so levels, physics and rendering agree.

const TW_CONFIG = {
  viewWidth: 1280,
  viewHeight: 860,
  groundY: 800,
  gravityY: 1,
  // Slingshot anchor (left side of the yard).
  slingAnchor: { x: 175, y: 640 },
  slingMaxStretch: 120,
  launchPower: 0.24,
  // A star crate counts as "down" once it has dropped this far from where it started.
  starDropDistance: 150,
  starGroundLine: 730,
  // How long a launched ball may roll before the next one is loaded.
  ballSettleMs: 4500,
  // TNT blast.
  blastRadius: 280,
  blastPower: 0.055,
  tntChainDelayMs: 130,
  // Fixed simulation step (ms) so replays and screenshots are deterministic.
  stepMs: 1000 / 60,
};

// Sandbox toolbar: the seven parts a player can spawn. `key` is the hotkey.
const TW_PARTS = [
  { id: 'wood', name: 'Wood Box', key: '1', w: 70, h: 70 },
  { id: 'steel', name: 'Steel Box', key: '2', w: 70, h: 70 },
  { id: 'plank', name: 'Plank', key: '3', w: 190, h: 20 },
  { id: 'ball', name: 'Ball', key: '4', w: 56, h: 56 },
  { id: 'tnt', name: 'TNT', key: '5', w: 62, h: 62 },
  { id: 'balloon', name: 'Balloon', key: '6', w: 64, h: 78 },
  { id: 'star', name: 'Star Crate', key: '7', w: 62, h: 62 },
];

// Challenge level headers: name, balls, short hint shown under the HUD.
const TW_LEVELS = [
  { name: 'First Timber', balls: 3, hint: 'Knock the star crate off its perch.' },
  { name: 'Twin Stacks', balls: 4, hint: 'Two towers, two stars. Mind the gap.' },
  { name: 'The Bridge', balls: 4, hint: 'TNT hides under the bridge. Use it.' },
  { name: 'Steel Fort', balls: 5, hint: 'Steel is heavy. Hit the joints.' },
  { name: 'Balloon Lift', balls: 4, hint: 'Pop the balloons and the platform drops.' },
  { name: 'Grand Topple', balls: 5, hint: 'The whole castle. Bring it down.' },
];

// Palette — warm construction-yard dusk.
const TW_COLORS = {
  skyTop: '#2b4a6f',
  skyMid: '#7fa8c9',
  skyBottom: '#f2c98a',
  hillFar: '#5d7d5a',
  hillNear: '#47684a',
  ground: '#8a6b48',
  groundTop: '#a8875e',
  grass: '#6f9e4f',
  wood: '#b07a3e',
  woodDark: '#8a5c28',
  woodLight: '#d29a55',
  steel: '#7d8ea3',
  steelDark: '#55677c',
  steelLight: '#a9bccd',
  gold: '#f5b81e',
  goldDark: '#c78d08',
  tntRed: '#c93a2e',
  tntDark: '#8f2318',
  ball: '#2e3138',
  ballLight: '#565d6b',
  rope: '#5a4632',
  hudBg: 'rgba(20, 28, 40, 0.82)',
  hudText: '#f4ead2',
  accent: '#ffd34d',
};
