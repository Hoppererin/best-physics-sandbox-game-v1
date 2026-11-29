// TOPPLEWORKS — mouse, touch and keyboard input. Pointer coordinates are mapped
// from the displayed canvas back into the 1280x860 game space.

function toppleAttachInput(canvas, state, actions) {
  const input = {
    pointer: { x: 0, y: 0, down: false },
    draggingBody: null,
    dragConstraint: null,
    slingDragging: false,
  };

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = TW_CONFIG.viewWidth / rect.width;
    const scaleY = TW_CONFIG.viewHeight / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function hit(rect, p) {
    return p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
  }

  function findButton(p) {
    for (const b of state.ui.buttons || []) if (hit(b, p)) return b;
    return null;
  }

  function findCard(p) {
    for (const c of state.ui.cards || []) if (hit(c, p)) return c;
    return null;
  }

  function findToolbar(p) {
    for (const t of state.ui.toolbar || []) if (hit(t, p)) return t;
    return null;
  }

  function bodyAt(p) {
    if (!state.engine) return null;
    const bodies = Matter.Composite.allBodies(state.engine.world);
    const found = Matter.Query.point(bodies, p);
    // Never grab the ground, walls, or the loaded wrecking ball (the slingshot owns it).
    return found.find((b) => b.label !== 'ground' && b.label !== 'wall' && b.label !== 'wrecker') || null;
  }

  function startBodyDrag(body, p) {
    const c = Matter.Constraint.create({
      pointA: { x: p.x, y: p.y },
      bodyB: body,
      pointB: { x: p.x - body.position.x, y: p.y - body.position.y },
      stiffness: 0.12,
      damping: 0.08,
      length: 0,
      label: 'drag',
    });
    Matter.Composite.add(state.engine.world, c);
    input.dragConstraint = c;
    input.draggingBody = body;
  }

  function endDrag() {
    if (input.dragConstraint && state.engine) {
      Matter.Composite.remove(state.engine.world, input.dragConstraint);
    }
    input.dragConstraint = null;
    input.draggingBody = null;
    input.slingDragging = false;
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    state.sound.ensure();
    const p = toGame(e);
    input.pointer = { ...p, down: true };

    // 1. Buttons first (they sit above the world).
    const btn = findButton(p);
    if (btn) {
      actions.onButton(btn.id);
      return;
    }
    // 2. Level cards on the select screen.
    if (state.mode === 'select') {
      const card = findCard(p);
      if (card) actions.onCard(card.id);
      return;
    }
    // 3. Sandbox toolbar.
    if (state.mode === 'sandbox') {
      const cell = findToolbar(p);
      if (cell) {
        actions.onToolbar(cell.id.replace('part:', ''));
        return;
      }
    }
    if (state.mode !== 'play' && state.mode !== 'sandbox') return;

    // 4. Slingshot: grab the loaded ball when the pointer is near it.
    if (state.mode === 'play' && state.sling && state.sling.ball && state.ballState === 'ready') {
      const b = state.sling.ball.position;
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d < 70) {
        input.slingDragging = true;
        state.ballState = 'aiming';
        // Pin the ball while aiming: the band would otherwise spring it back
        // to the anchor between pointer moves.
        Matter.Body.setStatic(state.sling.ball, true);
        state.sound.stretch();
        return;
      }
    }
    // 5. Sandbox: click TNT to detonate, balloon to pop, otherwise drag the body.
    const body = bodyAt(p);
    if (body) {
      const meta = body.plugin.topple || {};
      if (state.mode === 'sandbox' && meta.isTnt) {
        actions.onDetonate(body);
        return;
      }
      if (state.mode === 'sandbox' && meta.isBalloon) {
        actions.onPopBalloon(body);
        return;
      }
      startBodyDrag(body, p);
      return;
    }
    // 6. Sandbox: empty yard with a part selected spawns it there.
    if (state.mode === 'sandbox' && state.selectedPart) {
      actions.onSpawn(state.selectedPart, p.x, p.y);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    input.pointer = { ...p, down: input.pointer.down };
    if (input.slingDragging && state.sling && state.sling.ball) {
      const a = TW_CONFIG.slingAnchor;
      let dx = p.x - a.x;
      let dy = p.y - a.y;
      const len = Math.hypot(dx, dy);
      const max = TW_CONFIG.slingMaxStretch;
      if (len > max) {
        dx = (dx / len) * max;
        dy = (dy / len) * max;
      }
      Matter.Body.setPosition(state.sling.ball, { x: a.x + dx, y: a.y + dy });
      Matter.Body.setVelocity(state.sling.ball, { x: 0, y: 0 });
      return;
    }
    if (input.dragConstraint) {
      input.dragConstraint.pointA = { x: p.x, y: p.y };
    }
  });

  function releasePointer(e) {
    if (!input.pointer.down) return;
    input.pointer.down = false;
    if (input.slingDragging && state.sling && state.sling.ball) {
      const a = TW_CONFIG.slingAnchor;
      const b = state.sling.ball.position;
      const stretch = Math.hypot(b.x - a.x, b.y - a.y);
      Matter.Body.setStatic(state.sling.ball, false);
      if (stretch > 18) {
        actions.onFire();
      } else {
        // Too small a pull: snap the ball back to the anchor.
        Matter.Body.setPosition(state.sling.ball, { x: a.x, y: a.y });
        Matter.Body.setVelocity(state.sling.ball, { x: 0, y: 0 });
        state.ballState = 'ready';
      }
    }
    endDrag();
  }

  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('pointerleave', () => {
    if (input.pointer.down) releasePointer();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') actions.onButton('restart');
    else if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') actions.onButton('menu');
    else if (state.mode === 'sandbox') {
      const part = TW_PARTS.find((pt) => pt.key === e.key);
      if (part) actions.onToolbar(part.id);
    }
  });

  return input;
}
