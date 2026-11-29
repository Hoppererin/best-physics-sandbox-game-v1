// TOPPLEWORKS — physics world: engine, body factory, slingshot, TNT blasts,
// balloon lift and star-crate detection. All Matter.js calls live here.

function toppleCreateEngine() {
  const engine = Matter.Engine.create({
    positionIterations: 8,
    velocityIterations: 6,
  });
  engine.gravity.y = TW_CONFIG.gravityY;
  return engine;
}

// Static yard: ground, ceiling and side walls so nothing ever leaves the view.
function toppleAddYard(engine) {
  const W = TW_CONFIG.viewWidth;
  const G = TW_CONFIG.groundY;
  const ground = Matter.Bodies.rectangle(W / 2, G + 40, W + 400, 80, {
    isStatic: true, label: 'ground', friction: 0.9,
  });
  const left = Matter.Bodies.rectangle(-30, 430, 60, 1200, { isStatic: true, label: 'wall' });
  const right = Matter.Bodies.rectangle(W + 30, 430, 60, 1200, { isStatic: true, label: 'wall' });
  const ceiling = Matter.Bodies.rectangle(W / 2, -60, W + 400, 80, { isStatic: true, label: 'wall' });
  Matter.Composite.add(engine.world, [ground, left, right, ceiling]);
}

// One part spec (from levels.js) becomes a Matter body. `meta` is attached to the
// body so rendering, sound and scoring can read what each body is.
function toppleSpawnBody(engine, spec) {
  const common = { label: spec.kind, friction: 0.55, frictionStatic: 0.7, restitution: 0.08 };
  let body;
  if (spec.kind === 'ball' || spec.kind === 'balloon') {
    body = Matter.Bodies.circle(spec.x, spec.y, spec.w / 2, {
      ...common,
      density: spec.kind === 'balloon' ? 0.0004 : 0.004,
      frictionAir: spec.kind === 'balloon' ? 0.02 : 0.008,
      restitution: spec.kind === 'balloon' ? 0.3 : 0.25,
    });
  } else {
    body = Matter.Bodies.rectangle(spec.x, spec.y, spec.w, spec.h, {
      ...common,
      density: spec.kind === 'steel' ? 0.004 : 0.0012,
      angle: spec.angle || 0,
      chamfer: spec.kind === 'star' ? { radius: 6 } : undefined,
    });
  }
  body.plugin.topple = {
    kind: spec.kind,
    w: spec.w,
    h: spec.h,
    startX: spec.x,
    startY: spec.y,
    isStar: spec.kind === 'star',
    starDown: false,
    isTnt: spec.kind === 'tnt',
    isBalloon: spec.kind === 'balloon',
    exploded: false,
    hue: spec.kind === 'balloon' ? (spec.x * 7) % 360 : 0,
  };
  Matter.Composite.add(engine.world, body);
  return body;
}

// Balloons pull upward every tick; ropes (constraints) carry whatever hangs under them.
function toppleUpdateBalloons(engine) {
  const bodies = Matter.Composite.allBodies(engine.world);
  for (const b of bodies) {
    const meta = b.plugin.topple;
    if (meta && meta.isBalloon && !b.isStatic) {
      const lift = b.mass * engine.gravity.y * 0.016 * 2.4;
      Matter.Body.applyForce(b, b.position, { x: 0, y: -lift });
      if (b.velocity.y < -3.5) Matter.Body.setVelocity(b, { x: b.velocity.x, y: -3.5 });
    }
  }
}

// Tie a balloon to a plank (or any body) with a rope constraint.
function toppleTieBalloon(engine, balloon, target, attachX, attachY) {
  const rope = Matter.Constraint.create({
    bodyA: balloon,
    pointA: { x: 0, y: 26 },
    bodyB: target,
    pointB: { x: attachX - target.position.x, y: attachY - target.position.y },
    length: 110,
    stiffness: 0.08,
    damping: 0.08,
    label: 'rope',
  });
  Matter.Composite.add(engine.world, rope);
  return rope;
}

// --- Slingshot ---------------------------------------------------------------

// The wrecking ball hangs from the anchor by an elastic band while aimed.
function toppleLoadBall(engine, anchor) {
  const ball = Matter.Bodies.circle(anchor.x, anchor.y, 26, {
    label: 'wrecker',
    density: 0.006,
    friction: 0.4,
    frictionAir: 0.006,
    restitution: 0.2,
  });
  ball.plugin.topple = { kind: 'wrecker', w: 52, h: 52, startX: anchor.x, startY: anchor.y };
  const band = Matter.Constraint.create({
    pointA: { x: anchor.x, y: anchor.y },
    bodyB: ball,
    pointB: { x: 0, y: 0 },
    stiffness: 0.045,
    damping: 0.06,
    length: 0,
    label: 'band',
  });
  Matter.Composite.add(engine.world, [ball, band]);
  return { ball, band };
}

// Release the band and fling the ball away from the anchor.
function toppleFireBall(engine, sling) {
  const anchor = TW_CONFIG.slingAnchor;
  const dx = anchor.x - sling.ball.position.x;
  const dy = anchor.y - sling.ball.position.y;
  Matter.Composite.remove(engine.world, sling.band);
  Matter.Body.setVelocity(sling.ball, {
    x: dx * TW_CONFIG.launchPower,
    y: dy * TW_CONFIG.launchPower,
  });
  sling.band = null;
  return sling.ball;
}

// --- TNT ---------------------------------------------------------------------

// Detonate one TNT body: radial impulse, particles, chain-detonate neighbours.
function toppleExplode(engine, tntBody, state) {
  const meta = tntBody.plugin.topple;
  if (!meta || meta.exploded) return;
  meta.exploded = true;
  const p = tntBody.position;
  const bodies = Matter.Composite.allBodies(engine.world);
  for (const b of bodies) {
    if (b === tntBody || b.isStatic) continue;
    const d = Matter.Vector.magnitude(Matter.Vector.sub(b.position, p));
    if (d < TW_CONFIG.blastRadius && d > 1) {
      const dir = Matter.Vector.normalise(Matter.Vector.sub(b.position, p));
      const falloff = 1 - d / TW_CONFIG.blastRadius;
      const force = TW_CONFIG.blastPower * falloff;
      Matter.Body.applyForce(b, b.position, { x: dir.x * force * b.mass, y: dir.y * force * b.mass - 0.35 * falloff * b.mass * 0.016 });
      Matter.Body.setAngularVelocity(b, b.angularVelocity + (dir.x > 0 ? 0.2 : -0.2) * falloff);
    }
  }
  // Chain: other TNT inside the blast goes off a moment later.
  for (const b of bodies) {
    const m = b.plugin.topple;
    if (m && m.isTnt && !m.exploded && b !== tntBody) {
      const d = Matter.Vector.magnitude(Matter.Vector.sub(b.position, p));
      if (d < TW_CONFIG.blastRadius) {
        state.pendingBooms.push({ body: b, at: state.nowMs + TW_CONFIG.tntChainDelayMs });
      }
    }
  }
  toppleSpawnBlastParticles(state, p.x, p.y);
  Matter.Composite.remove(engine.world, tntBody);
  state.shake = 14;
  if (state.sound) state.sound.boom();
}

function toppleSpawnBlastParticles(state, x, y) {
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + 0.11;
    const speed = 2 + ((i * 37) % 10) * 0.9;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 2,
      life: 42 + ((i * 13) % 26),
      maxLife: 68,
      size: 3 + ((i * 29) % 7),
      color: ['#ff9d2e', '#ff5a2e', '#ffd34d', '#7a7a7a', '#3a3a3a'][(i * 11) % 5],
      gravity: 0.12,
    });
  }
  state.flashes.push({ x, y, life: 9, maxLife: 9, radius: 120 });
}

// --- Stars -------------------------------------------------------------------

// A star crate is "down" once it has dropped well below its perch or hit the floor.
function toppleStarIsDown(body) {
  const meta = body.plugin.topple;
  if (!meta || !meta.isStar) return false;
  return (
    body.position.y > meta.startY + TW_CONFIG.starDropDistance ||
    body.position.y > TW_CONFIG.starGroundLine
  );
}

function toppleCountStars(engine) {
  const bodies = Matter.Composite.allBodies(engine.world);
  let total = 0;
  let down = 0;
  for (const b of bodies) {
    const meta = b.plugin.topple;
    if (meta && meta.isStar) {
      total++;
      if (toppleStarIsDown(b)) {
        down++;
        if (!meta.starDown) {
          meta.starDown = true;
          if (typeof window !== 'undefined' && window.__toppleHooks && window.__toppleHooks.onStarDown) {
            window.__toppleHooks.onStarDown();
          }
        }
      }
    }
  }
  return { total, down };
}

// Remove bodies that rolled out of the yard (should not happen with walls, but be safe).
function toppleCleanup(engine) {
  const W = TW_CONFIG.viewWidth;
  const H = TW_CONFIG.viewHeight;
  for (const b of Matter.Composite.allBodies(engine.world)) {
    if (b.isStatic) continue;
    const meta = b.plugin.topple;
    if (meta && meta.kind === 'wrecker') continue;
    if (b.position.x < -200 || b.position.x > W + 200 || b.position.y > H + 300) {
      Matter.Composite.remove(engine.world, b);
    }
  }
}
