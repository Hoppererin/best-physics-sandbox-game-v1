// TOPPLEWORKS — level layouts. Every layout is a fixed list of part specs, so a
// level always builds exactly the same way (deterministic; no random numbers here).
// A spec: { kind, x, y, w, h, angle }. Ground top is TW_CONFIG.groundY (800).

function toppleLevelSpec(index) {
  const G = TW_CONFIG.groundY;
  const box = (x, y, w, h, kind, angle) => ({ kind: kind || 'wood', x, y, w, h, angle: angle || 0 });
  const star = (x, y) => ({ kind: 'star', x, y, w: 62, h: 62 });
  const tnt = (x, y) => ({ kind: 'tnt', x, y, w: 62, h: 62 });
  const balloon = (x, y) => ({ kind: 'balloon', x, y, w: 64, h: 78 });
  const plank = (x, y, w) => ({ kind: 'plank', x, y, w, h: 20 });
  const ball = (x, y) => ({ kind: 'ball', x, y, w: 56, h: 56 });

  switch (index) {
    case 0: { // First Timber — one small tower, one star.
      return [
        box(905, G - 35, 70, 70), box(995, G - 35, 70, 70),
        plank(950, G - 80, 230),
        star(950, G - 121),
      ];
    }
    case 1: { // Twin Stacks — two towers with a plank between them.
      return [
        box(835, G - 35, 70, 70), box(835, G - 105, 70, 70),
        star(835, G - 171),
        box(1085, G - 35, 70, 70), box(1085, G - 105, 70, 70),
        star(1085, G - 171),
        plank(960, G - 210, 250),
        ball(960, G - 250),
      ];
    }
    case 2: { // The Bridge — TNT under the bridge, stars on the deck.
      return [
        box(820, G - 35, 70, 70), box(820, G - 105, 70, 70),
        box(1090, G - 35, 70, 70), box(1090, G - 105, 70, 70),
        plank(955, G - 150, 340),
        star(860, G - 191), star(1050, G - 191),
        tnt(955, G - 31),
      ];
    }
    case 3: { // Steel Fort — heavy steel pillars, wood top, TNT on the ground between them.
      return [
        box(850, G - 35, 70, 70, 'steel'), box(1030, G - 35, 70, 70, 'steel'),
        tnt(940, G - 31),
        box(895, G - 105, 70, 70), box(985, G - 105, 70, 70),
        plank(940, G - 150, 280),
        box(895, G - 195, 70, 70), box(985, G - 195, 70, 70),
        star(895, G - 261), star(985, G - 261),
      ];
    }
    case 4: { // Balloon Lift — a platform held up by balloons, stars riding it.
      return [
        box(830, G - 35, 70, 70), box(830, G - 105, 70, 70),
        box(1100, G - 35, 70, 70), box(1100, G - 105, 70, 70),
        plank(965, G - 250, 330),
        star(875, G - 291), star(965, G - 291), star(1055, G - 291),
        balloon(880, G - 380), balloon(1050, G - 380),
      ];
    }
    default: { // Grand Topple — the castle: three columns, two floors, TNT at the feet.
      return [
        box(800, G - 35, 70, 70, 'steel'), box(900, G - 35, 70, 70, 'steel'),
        box(1000, G - 35, 70, 70, 'steel'), box(1100, G - 35, 70, 70, 'steel'),
        box(850, G - 105, 70, 70), box(950, G - 105, 70, 70), box(1050, G - 105, 70, 70),
        plank(950, G - 150, 380),
        box(880, G - 195, 70, 70), box(1020, G - 195, 70, 70),
        tnt(950, G - 191),
        plank(950, G - 240, 300),
        star(880, G - 281), star(950, G - 281), star(1020, G - 281),
        tnt(700, G - 31),
        ball(1200, G - 28),
      ];
    }
  }
}

// Sandbox opening scene: a small starter tower so the mode is never an empty yard.
function toppleSandboxSpec() {
  const G = TW_CONFIG.groundY;
  return [
    { kind: 'wood', x: 700, y: G - 35, w: 70, h: 70 },
    { kind: 'wood', x: 790, y: G - 35, w: 70, h: 70 },
    { kind: 'plank', x: 745, y: G - 80, w: 230, h: 20 },
    { kind: 'star', x: 745, y: G - 121, w: 62, h: 62 },
    { kind: 'tnt', x: 900, y: G - 31, w: 62, h: 62 },
    { kind: 'balloon', x: 1010, y: G - 120, w: 64, h: 78 },
    { kind: 'ball', x: 1080, y: G - 28, w: 56, h: 56 },
  ];
}

// A demo tower behind the title screen (pure decoration, never scored).
function toppleTitleSpec() {
  const G = TW_CONFIG.groundY;
  return [
    { kind: 'steel', x: 950, y: G - 35, w: 70, h: 70 },
    { kind: 'wood', x: 1040, y: G - 35, w: 70, h: 70 },
    { kind: 'plank', x: 995, y: G - 80, w: 230, h: 20 },
    { kind: 'star', x: 995, y: G - 121, w: 62, h: 62 },
    { kind: 'tnt', x: 1130, y: G - 31, w: 62, h: 62 },
    { kind: 'balloon', x: 850, y: G - 160, w: 64, h: 78 },
  ];
}
