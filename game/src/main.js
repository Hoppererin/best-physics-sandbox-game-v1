// TOPPLEWORKS — game state machine and main loop: title, level select, challenge
// play, sandbox, win and fail. Fixed-step simulation, requestAnimationFrame render.

const toppleState = {
  mode: 'title',
  levelIndex: 0,
  levelName: '',
  levelHint: '',
  ballsLeft: 0,
  ballsTotal: 0,
  engine: null,
  sling: null,
  ballState: 'ready', // ready | aiming | flying | done
  ballLaunchedAt: 0,
  sound: toppleCreateSound(),
  selectedPart: 'wood',
  placedCount: 0,
  toppledCount: 0,
  wonStars: 0,
  particles: [],
  flashes: [],
  shake: 0,
  nowMs: 0,
  time: 0,
  frozen: false,
  shotMode: null,
  ui: { buttons: [], cards: [], toolbar: [] },
  winAt: 0,
  failAt: 0,
};

// --- world setup -------------------------------------------------------------

function toppleClearWorld() {
  if (toppleState.engine) {
    Matter.Engine.clear(toppleState.engine);
    Matter.World.clear(toppleState.engine.world, false);
  }
  toppleState.engine = toppleCreateEngine();
  toppleAddYard(toppleState.engine);
  // Collision sounds live on the current engine (a new engine is made per level).
  Matter.Events.on(toppleState.engine, 'collisionStart', (e) => {
    for (const pair of e.pairs) {
      const speed = Math.max(
        Math.abs(pair.bodyA.velocity.x) + Math.abs(pair.bodyA.velocity.y),
        Math.abs(pair.bodyB.velocity.x) + Math.abs(pair.bodyB.velocity.y),
      );
      if (speed > 5) toppleState.sound.thud(speed);
    }
  });
  toppleState.particles = [];
  toppleState.flashes = [];
  toppleState.pendingBooms = [];
  toppleState.sling = null;
  toppleState.ballState = 'ready';
  toppleState.shake = 0;
}

function toppleBuildFromSpecs(specs) {
  const bodies = specs.map((s) => toppleSpawnBody(toppleState.engine, s));
  // Balloon Lift: tie each balloon to the plank it holds up.
  const balloons = bodies.filter((b) => b.plugin.topple.isBalloon);
  const planks = bodies.filter((b) => b.plugin.topple.kind === 'plank');
  for (const bal of balloons) {
    let best = null;
    let bestD = Infinity;
    for (const pl of planks) {
      const d = Math.hypot(pl.position.x - bal.position.x, pl.position.y - bal.position.y);
      if (d < bestD) {
        bestD = d;
        best = pl;
      }
    }
    if (best && bestD < 260) {
      toppleTieBalloon(toppleState.engine, bal, best, bal.position.x, best.position.y - 10);
    }
  }
  return bodies;
}

function toppleStartLevel(index) {
  toppleClearWorld();
  toppleState.levelIndex = index;
  toppleState.levelName = TW_LEVELS[index].name;
  toppleState.levelHint = TW_LEVELS[index].hint;
  toppleState.ballsTotal = TW_LEVELS[index].balls;
  toppleState.ballsLeft = TW_LEVELS[index].balls;
  toppleBuildFromSpecs(toppleLevelSpec(index));
  toppleState.sling = toppleLoadBall(toppleState.engine, TW_CONFIG.slingAnchor);
  toppleState.ballState = 'ready';
  toppleState.mode = 'play';
  toppleState.winAt = 0;
  toppleState.failAt = 0;
}

function toppleStartSandbox() {
  toppleClearWorld();
  toppleState.placedCount = 0;
  toppleState.toppledCount = 0;
  toppleState.selectedPart = 'wood';
  toppleBuildFromSpecs(toppleSandboxSpec());
  toppleState.sling = toppleLoadBall(toppleState.engine, TW_CONFIG.slingAnchor);
  toppleState.ballState = 'ready';
  toppleState.ballsLeft = Infinity;
  toppleState.ballsTotal = Infinity;
  toppleState.mode = 'sandbox';
}

function toppleGoTitle() {
  toppleClearWorld();
  toppleBuildFromSpecs(toppleTitleSpec());
  toppleState.mode = 'title';
}

function toppleGoSelect() {
  toppleClearWorld();
  toppleBuildFromSpecs(toppleTitleSpec());
  toppleState.mode = 'select';
}

// --- actions (called from input.js) ------------------------------------------

const toppleActions = {
  onButton(id) {
    const s = toppleState;
    s.sound.click();
    if (id === 'play') toppleGoSelect();
    else if (id === 'back-title') toppleGoTitle();
    else if (id === 'menu') toppleGoSelect();
    else if (id === 'restart') {
      if (s.mode === 'sandbox') toppleStartSandbox();
      else toppleStartLevel(s.levelIndex);
    } else if (id === 'sound') {
      s.sound.enabled = !s.sound.enabled;
      if (s.sound.enabled) s.sound.click();
    } else if (id === 'next') {
      if (s.levelIndex < TW_LEVELS.length - 1) toppleStartLevel(s.levelIndex + 1);
      else toppleStartLevel(0);
    } else if (id === 'replay' || id === 'retry') {
      toppleStartLevel(s.levelIndex);
    }
  },

  onCard(id) {
    const s = toppleState;
    s.sound.click();
    if (id === 'sandbox') toppleStartSandbox();
    else if (id.startsWith('level:')) toppleStartLevel(Number(id.slice(6)));
  },

  onToolbar(partId) {
    toppleState.selectedPart = partId;
    toppleState.sound.click();
  },

  onSpawn(partId, x, y) {
    const s = toppleState;
    const part = TW_PARTS.find((p) => p.id === partId);
    if (!part || !s.engine) return;
    const cy = Math.min(y, TW_CONFIG.groundY - part.h / 2 - 4);
    toppleSpawnBody(s.engine, { kind: partId, x, y: cy, w: part.w, h: part.h });
    s.placedCount++;
    s.sound.pop();
  },

  onDetonate(body) {
    toppleExplode(toppleState.engine, body, toppleState);
  },

  onPopBalloon(body) {
    const s = toppleState;
    // Remove the balloon and its ropes, with a pop and a puff.
    for (const c of Matter.Composite.allConstraints(s.engine.world)) {
      if (c.label === 'rope' && c.bodyA === body) Matter.Composite.remove(s.engine.world, c);
    }
    const p = body.position;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      s.particles.push({
        x: p.x, y: p.y,
        vx: Math.cos(a) * 3, vy: Math.sin(a) * 3,
        life: 26, maxLife: 26, size: 4,
        color: '#ffffff', gravity: 0.02,
      });
    }
    Matter.Composite.remove(s.engine.world, body);
    s.sound.pop();
  },

  onFire() {
    const s = toppleState;
    if (!s.sling || !s.sling.ball) return;
    toppleFireBall(s.engine, s.sling);
    s.ballState = 'flying';
    s.ballLaunchedAt = s.nowMs;
    s.sound.release();
  },
};

// --- win / fail ---------------------------------------------------------------

function toppleCheckEnd() {
  const s = toppleState;
  if (s.mode !== 'play') return;
  if (s.frozen) return; // Screenshot scenes freeze the mode; shots.js sets it explicitly.
  const stars = toppleCountStars(s.engine);
  if (stars.total > 0 && stars.down === stars.total) {
    if (!s.winAt) {
      s.winAt = s.nowMs;
      s.sound.star();
      setTimeout(() => s.sound.win(), 250);
    } else if (s.nowMs - s.winAt > 700) {
      s.wonStars = Math.min(3, 1 + s.ballsLeft);
      s.mode = 'win';
    }
    return;
  }
  // A fail already decided (last ball spent, stars standing) flips to the
  // OUT OF BALLS screen on its own timer, whatever the ball is doing.
  if (s.failAt) {
    if (s.nowMs - s.failAt > 900) s.mode = 'fail';
    return;
  }
  if (s.ballState === 'flying') {
    const ball = s.sling ? s.sling.ball : null;
    const settled =
      !ball ||
      (Math.abs(ball.velocity.x) < 0.15 && Math.abs(ball.velocity.y) < 0.15 && ball.position.y > TW_CONFIG.groundY - 60) ||
      s.nowMs - s.ballLaunchedAt > TW_CONFIG.ballSettleMs;
    if (settled) {
      s.ballsLeft--;
      if (ball) Matter.Composite.remove(s.engine.world, ball);
      s.sling = null;
      if (s.ballsLeft > 0) {
        const check = toppleCountStars(s.engine);
        if (check.down < check.total) {
          s.sling = toppleLoadBall(s.engine, TW_CONFIG.slingAnchor);
          s.ballState = 'ready';
        }
      } else {
        s.ballState = 'done';
        const check = toppleCountStars(s.engine);
        if (check.down < check.total && !s.failAt) {
          s.failAt = s.nowMs;
          s.sound.lose();
        }
      }
    }
  }
}

// --- simulation step ----------------------------------------------------------

function toppleStep() {
  const s = toppleState;
  if (!s.engine) return;
  toppleUpdateBalloons(s.engine);
  Matter.Engine.update(s.engine, TW_CONFIG.stepMs);
  // Chain-detonate queued TNT.
  const due = [];
  s.pendingBooms = s.pendingBooms.filter((b) => {
    if (s.nowMs >= b.at) {
      due.push(b);
      return false;
    }
    return true;
  });
  for (const b of due) {
    if (Matter.Composite.allBodies(s.engine.world).includes(b.body)) {
      toppleExplode(s.engine, b.body, s);
    }
  }
  // Particles.
  for (const p of s.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.life--;
  }
  s.particles = s.particles.filter((p) => p.life > 0);
  for (const f of s.flashes) f.life--;
  s.flashes = s.flashes.filter((f) => f.life > 0);
  if (s.shake > 0) s.shake = Math.max(0, s.shake - 0.9);
  toppleCleanup(s.engine);
  toppleCheckEnd();
}

// --- boot and loop ------------------------------------------------------------

function toppleBoot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = TW_CONFIG.viewWidth * dpr;
  canvas.height = TW_CONFIG.viewHeight * dpr;
  ctx.scale(dpr, dpr);

  // Collision sounds: a thud scaled by impact speed.
  window.__toppleHooks = {
    onStarDown() {
      toppleState.sound.star();
    },
  };

  toppleGoTitle();
  toppleApplyShot();
  toppleAttachInput(canvas, toppleState, toppleActions);

  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(100, now - last);
    last = now;
    if (!toppleState.frozen) {
      toppleState.time += dt;
      toppleState.nowMs += dt;
      acc += dt;
      while (acc >= TW_CONFIG.stepMs) {
        toppleStep();
        acc -= TW_CONFIG.stepMs;
      }
    }
    toppleRender(ctx, toppleState);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Debug / test hooks (used by the Playwright checks, harmless in play).
  window.__topple = {
    state: toppleState,
    startLevel: (i) => toppleStartLevel(i),
    startSandbox: () => toppleStartSandbox(),
    fire: () => toppleActions.onFire(),
    step: (n) => {
      for (let i = 0; i < n; i++) {
        toppleState.nowMs += TW_CONFIG.stepMs;
        toppleStep();
      }
    },
    explodeAt: (x, y) => {
      const bodies = Matter.Composite.allBodies(toppleState.engine.world);
      const tnt = bodies.find((b) => b.plugin.topple && b.plugin.topple.isTnt);
      if (tnt) toppleExplode(toppleState.engine, tnt, toppleState);
    },
    stars: () => toppleCountStars(toppleState.engine),
  };
}

document.addEventListener('DOMContentLoaded', toppleBoot);
