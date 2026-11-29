// TOPPLEWORKS — screenshot scenes. `?shot=title|play|collapse|win` puts the game
// into a fixed, deterministic state so screenshots are real renders of the game
// itself, taken the same way every time. No randomness: fixed levels, fixed steps.

function toppleApplyShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;
  const s = toppleState;
  s.shotMode = shot;
  s.frozen = true;

  if (shot === 'title') {
    toppleGoTitle();
    // Let the title yard settle so the tower stands still.
    for (let i = 0; i < 30; i++) {
      s.nowMs += TW_CONFIG.stepMs;
      toppleStep();
    }
  } else if (shot === 'play') {
    // Level 3, The Bridge: ball pulled back on the slingshot, tower intact.
    toppleStartLevel(2);
    const a = TW_CONFIG.slingAnchor;
    Matter.Body.setPosition(s.sling.ball, { x: a.x - 78, y: a.y + 42 });
    Matter.Body.setVelocity(s.sling.ball, { x: 0, y: 0 });
    s.ballState = 'aiming';
    for (let i = 0; i < 20; i++) {
      s.nowMs += TW_CONFIG.stepMs;
      toppleStep();
    }
    // Re-pin the ball: the settle steps let the band pull it back.
    Matter.Body.setPosition(s.sling.ball, { x: a.x - 78, y: a.y + 42 });
    Matter.Body.setVelocity(s.sling.ball, { x: 0, y: 0 });
    s.ballState = 'aiming';
  } else if (shot === 'collapse') {
    // Level 6, Grand Topple: fire the ball at the castle, blow the TNT,
    // and freeze mid-collapse with debris and blast particles in the air.
    toppleStartLevel(5);
    const a = TW_CONFIG.slingAnchor;
    Matter.Body.setPosition(s.sling.ball, { x: a.x - 105, y: a.y + 30 });
    toppleActions.onFire();
    for (let i = 0; i < 55; i++) {
      s.nowMs += TW_CONFIG.stepMs;
      toppleStep();
    }
    toppleActions.onDetonate(
      Matter.Composite.allBodies(s.engine.world).find(
        (b) => b.plugin.topple && b.plugin.topple.isTnt,
      ),
    );
    for (let i = 0; i < 26; i++) {
      s.nowMs += TW_CONFIG.stepMs;
      toppleStep();
    }
  } else if (shot === 'sandbox') {
    // Free-build mode: toolbar on screen, a player-built stack with a balloon,
    // TNT and a star crate, plus the slingshot ready on the left.
    toppleStartSandbox();
    // A tidy player-built mini-tower: two boxes, a plank, a star on top.
    toppleSpawnBody(toppleState.engine, { kind: 'wood', x: 950, y: TW_CONFIG.groundY - 35, w: 70, h: 70 });
    toppleSpawnBody(toppleState.engine, { kind: 'wood', x: 1040, y: TW_CONFIG.groundY - 35, w: 70, h: 70 });
    toppleSpawnBody(toppleState.engine, { kind: 'plank', x: 995, y: TW_CONFIG.groundY - 80, w: 230, h: 20 });
    toppleSpawnBody(toppleState.engine, { kind: 'star', x: 995, y: TW_CONFIG.groundY - 121, w: 62, h: 62 });
    toppleSpawnBody(toppleState.engine, { kind: 'balloon', x: 1150, y: TW_CONFIG.groundY - 200, w: 64, h: 78 });
    toppleState.placedCount = 5;
    for (let i = 0; i < 25; i++) {
      s.nowMs += TW_CONFIG.stepMs;
      toppleStep();
    }
  } else if (shot === 'win') {
    // Level 1 cleared: the star crate is down on the ground, win panel up.
    toppleStartLevel(0);
    const bodies = Matter.Composite.allBodies(s.engine.world);
    const star = bodies.find((b) => b.plugin.topple && b.plugin.topple.isStar);
    if (star) {
      Matter.Body.setPosition(star, { x: 700, y: TW_CONFIG.groundY - 31 });
      Matter.Body.setAngle(star, 0.35);
      Matter.Body.setVelocity(star, { x: 0, y: 0 });
    }
    for (let i = 0; i < 10; i++) {
      s.nowMs += TW_CONFIG.stepMs;
      toppleStep();
    }
    s.ballsLeft = 2;
    s.wonStars = 3;
    s.mode = 'win';
  }
}
