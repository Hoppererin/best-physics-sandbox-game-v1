// TOPPLEWORKS — everything drawn: sky, yard, bodies, slingshot, particles, HUD,
// toolbar and all screens. Canvas 2D only, system fonts only, nothing loaded.

function toppleRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function toppleStarPath(ctx, x, y, r, points) {
  const n = points || 5;
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function toppleDrawBackground(ctx, state) {
  const C = TW_COLORS;
  const W = TW_CONFIG.viewWidth;
  const H = TW_CONFIG.viewHeight;
  const G = TW_CONFIG.groundY;
  const grad = ctx.createLinearGradient(0, 0, 0, G);
  grad.addColorStop(0, C.skyTop);
  grad.addColorStop(0.55, C.skyMid);
  grad.addColorStop(1, C.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Sun.
  ctx.fillStyle = 'rgba(255, 226, 150, 0.9)';
  ctx.beginPath();
  ctx.arc(1120, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 226, 150, 0.25)';
  ctx.beginPath();
  ctx.arc(1120, 110, 72, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds (positions fixed; drift frozen in shot mode).
  const t = state.frozen ? 0 : state.time * 0.008;
  const clouds = [[180, 90, 90], [520, 150, 120], [880, 70, 80], [300, 220, 70], [1050, 200, 100]];
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (const [cx, cy, s] of clouds) {
    const x = ((cx + t * 12) % (W + 240)) - 120;
    ctx.beginPath();
    ctx.ellipse(x, cy, s, s * 0.36, 0, 0, Math.PI * 2);
    ctx.ellipse(x - s * 0.5, cy + 8, s * 0.6, s * 0.28, 0, 0, Math.PI * 2);
    ctx.ellipse(x + s * 0.5, cy + 6, s * 0.65, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hills.
  ctx.fillStyle = C.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, G);
  ctx.quadraticCurveTo(320, G - 150, 640, G - 40);
  ctx.quadraticCurveTo(960, G - 170, W, G - 60);
  ctx.lineTo(W, G);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, G);
  ctx.quadraticCurveTo(240, G - 90, 560, G - 20);
  ctx.quadraticCurveTo(900, G - 110, W, G - 30);
  ctx.lineTo(W, G);
  ctx.closePath();
  ctx.fill();
  // Ground.
  ctx.fillStyle = C.ground;
  ctx.fillRect(0, G, W, H - G);
  ctx.fillStyle = C.groundTop;
  ctx.fillRect(0, G, W, 10);
  ctx.fillStyle = C.grass;
  ctx.fillRect(0, G, W, 6);
  // Fence posts along the yard.
  ctx.fillStyle = '#6d5136';
  for (let x = 40; x < W; x += 90) {
    ctx.fillRect(x, G - 34, 8, 34);
  }
  ctx.fillRect(0, G - 30, W, 5);
}

function toppleDrawBody(ctx, body) {
  const meta = body.plugin.topple || {};
  const kind = meta.kind || body.label;
  const x = body.position.x;
  const y = body.position.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(body.angle);
  if (kind === 'wood' || kind === 'plank') {
    const w = meta.w || 70;
    const h = meta.h || 70;
    ctx.fillStyle = TW_COLORS.wood;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = TW_COLORS.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(-w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3);
    ctx.strokeStyle = 'rgba(138, 92, 40, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, 0);
    ctx.lineTo(w / 2 - 6, 0);
    if (h > 40) {
      ctx.moveTo(0, -h / 2 + 6);
      ctx.lineTo(0, h / 2 - 6);
    }
    ctx.stroke();
    ctx.fillStyle = TW_COLORS.woodDark;
    for (const [nx, ny] of [[-w / 2 + 8, -h / 2 + 8], [w / 2 - 8, -h / 2 + 8], [-w / 2 + 8, h / 2 - 8], [w / 2 - 8, h / 2 - 8]]) {
      ctx.beginPath();
      ctx.arc(nx, ny, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'steel') {
    const w = meta.w || 70;
    const h = meta.h || 70;
    ctx.fillStyle = TW_COLORS.steel;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = TW_COLORS.steelDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(-w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3);
    ctx.strokeStyle = TW_COLORS.steelLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 4, -h / 2 + 4);
    ctx.lineTo(w / 2 - 4, h / 2 - 4);
    ctx.moveTo(w / 2 - 4, -h / 2 + 4);
    ctx.lineTo(-w / 2 + 4, h / 2 - 4);
    ctx.stroke();
    ctx.fillStyle = TW_COLORS.steelDark;
    for (const [nx, ny] of [[-w / 2 + 7, -h / 2 + 7], [w / 2 - 7, -h / 2 + 7], [-w / 2 + 7, h / 2 - 7], [w / 2 - 7, h / 2 - 7]]) {
      ctx.beginPath();
      ctx.arc(nx, ny, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'star') {
    const w = meta.w || 62;
    const h = meta.h || 62;
    ctx.fillStyle = TW_COLORS.gold;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = TW_COLORS.goldDark;
    ctx.lineWidth = 4;
    ctx.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
    ctx.fillStyle = '#fff3c4';
    toppleStarPath(ctx, 0, 0, Math.min(w, h) * 0.34);
    ctx.fill();
    ctx.strokeStyle = TW_COLORS.goldDark;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (kind === 'tnt') {
    const w = meta.w || 62;
    const h = meta.h || 62;
    ctx.fillStyle = TW_COLORS.tntRed;
    toppleRoundRect(ctx, -w / 2, -h / 2, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = TW_COLORS.tntDark;
    ctx.lineWidth = 3;
    toppleRoundRect(ctx, -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, 7);
    ctx.stroke();
    ctx.fillStyle = '#ffe9d6';
    ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TNT', 0, 1);
    // Fuse spark.
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -h / 2);
    ctx.quadraticCurveTo(8, -h / 2 - 10, 16, -h / 2 - 8);
    ctx.stroke();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath();
    ctx.arc(17, -h / 2 - 9, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'balloon') {
    const w = meta.w || 64;
    const h = meta.h || 78;
    const hue = meta.hue || 0;
    ctx.fillStyle = `hsl(${hue}, 75%, 55%)`;
    ctx.beginPath();
    ctx.ellipse(0, -6, w / 2, h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-w / 5, -h / 4, w / 7, h / 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h / 2 - 10);
    ctx.quadraticCurveTo(6, h / 2 + 12, 0, h / 2 + 26);
    ctx.stroke();
  } else if (kind === 'ball' || kind === 'wrecker') {
    const r = (meta.w || 52) / 2;
    const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    grad.addColorStop(0, TW_COLORS.ballLight);
    grad.addColorStop(1, TW_COLORS.ball);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#14161a';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Bolt studs around the rim.
    ctx.fillStyle = '#8b93a3';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function toppleDrawSlingshot(ctx, state) {
  const C = TW_COLORS;
  const a = TW_CONFIG.slingAnchor;
  // Wooden fork.
  ctx.strokeStyle = '#6d4a26';
  ctx.lineCap = 'round';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(a.x - 26, TW_CONFIG.groundY);
  ctx.lineTo(a.x - 12, a.y - 6);
  ctx.moveTo(a.x + 26, TW_CONFIG.groundY);
  ctx.lineTo(a.x + 12, a.y - 6);
  ctx.stroke();
  ctx.fillStyle = '#8a5c28';
  ctx.beginPath();
  ctx.arc(a.x, a.y, 8, 0, Math.PI * 2);
  ctx.fill();
  // Elastic band to the loaded ball.
  if (state.sling && state.sling.ball && state.ballState !== 'flying') {
    const b = state.sling.ball.position;
    ctx.strokeStyle = C.rope;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(a.x - 10, a.y - 4);
    ctx.lineTo(b.x, b.y);
    ctx.moveTo(a.x + 10, a.y - 4);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
}

function toppleDrawParticles(ctx, state) {
  for (const p of state.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  for (const f of state.flashes) {
    const alpha = Math.max(0, f.life / f.maxLife);
    ctx.globalAlpha = alpha * 0.85;
    const grad = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.radius);
    grad.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
    grad.addColorStop(0.5, 'rgba(255, 140, 50, 0.7)');
    grad.addColorStop(1, 'rgba(255, 90, 30, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function toppleDrawButton(ctx, btn) {
  ctx.fillStyle = btn.hot ? '#ffd34d' : 'rgba(244, 234, 210, 0.92)';
  toppleRoundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 28, 40, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1d2733';
  ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
}

function toppleDrawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(18, 26, 38, 0.88)';
  toppleRoundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 211, 77, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function toppleDrawStarIcon(ctx, x, y, r, filled) {
  ctx.save();
  toppleStarPath(ctx, x, y, r);
  ctx.fillStyle = filled ? TW_COLORS.gold : 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.strokeStyle = filled ? TW_COLORS.goldDark : 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function toppleDrawHud(ctx, state) {
  const C = TW_COLORS;
  const W = TW_CONFIG.viewWidth;
  state.ui.buttons = [];
  // Top bar.
  ctx.fillStyle = C.hudBg;
  toppleRoundRect(ctx, 16, 14, W - 32, 56, 12);
  ctx.fill();
  ctx.fillStyle = C.hudText;
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const title = state.mode === 'sandbox' ? 'SANDBOX — free build' : `LEVEL ${state.levelIndex + 1} · ${state.levelName}`;
  ctx.fillText(title, 34, 43);
  // Balls left (challenge) or infinity (sandbox).
  if (state.mode === 'play') {
    ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('BALLS', 560, 43);
    for (let i = 0; i < state.ballsTotal; i++) {
      ctx.fillStyle = i < state.ballsLeft ? '#e8ecf2' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(625 + i * 30, 42, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#14161a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Stars down / total.
  const stars = toppleCountStars(state.engine);
  ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = C.hudText;
  ctx.fillText('STARS', 800, 43);
  for (let i = 0; i < stars.total; i++) {
    toppleDrawStarIcon(ctx, 865 + i * 34, 42, 13, i < stars.down);
  }
  if (state.mode === 'sandbox') {
    ctx.fillText(`PLACED ${state.placedCount} · TOPPLED ${state.toppledCount}`, 560, 43);
  }
  // Buttons: Menu / Restart / Sound — sized to fit inside the bar (bar ends at W-16).
  const defs = [
    { id: 'menu', label: 'Menu', x: W - 274, w: 76 },
    { id: 'restart', label: 'Restart', x: W - 190, w: 84 },
    { id: 'sound', label: state.sound.enabled ? 'Sound' : 'Muted', x: W - 98, w: 82 },
  ];
  for (const d of defs) {
    const btn = { id: d.id, label: d.label, x: d.x, y: 24, w: d.w, h: 36 };
    state.ui.buttons.push(btn);
    toppleDrawButton(ctx, btn);
  }
  // Hint line under the bar, on its own dark pill so it reads over clouds.
  if (state.mode === 'play') {
    ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
    const tw = ctx.measureText(state.levelHint).width;
    ctx.fillStyle = 'rgba(20, 28, 40, 0.65)';
    toppleRoundRect(ctx, 28, 78, tw + 24, 28, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 234, 210, 0.92)';
    ctx.textAlign = 'left';
    ctx.fillText(state.levelHint, 40, 93);
  }
}

function toppleDrawToolbar(ctx, state) {
  const W = TW_CONFIG.viewWidth;
  const H = TW_CONFIG.viewHeight;
  const cell = 104;
  const total = TW_PARTS.length * cell + 20;
  const x0 = (W - total) / 2;
  const y0 = H - 78;
  state.ui.toolbar = [];
  ctx.fillStyle = TW_COLORS.hudBg;
  toppleRoundRect(ctx, x0, y0, total, 64, 12);
  ctx.fill();
  TW_PARTS.forEach((part, i) => {
    const x = x0 + 10 + i * cell;
    const selected = state.selectedPart === part.id;
    const cellBtn = { id: 'part:' + part.id, label: part.name, x, y: y0 + 6, w: cell - 6, h: 52, hot: selected };
    state.ui.toolbar.push(cellBtn);
    ctx.fillStyle = selected ? '#ffd34d' : 'rgba(244, 234, 210, 0.16)';
    toppleRoundRect(ctx, x, y0 + 6, cell - 6, 52, 9);
    ctx.fill();
    ctx.fillStyle = selected ? '#1d2733' : TW_COLORS.hudText;
    ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(part.name, x + (cell - 6) / 2, y0 + 20);
    ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = selected ? '#1d2733' : 'rgba(244, 234, 210, 0.7)';
    ctx.fillText('key ' + part.key, x + (cell - 6) / 2, y0 + 40);
  });
  // Hint line under the HUD, on a dark pill so it reads over the sky.
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  const hint = 'Click a part, then click the yard to place it · Drag any body · Click TNT to detonate · Click a balloon to pop it';
  const hw = ctx.measureText(hint).width;
  ctx.fillStyle = 'rgba(20, 28, 40, 0.65)';
  toppleRoundRect(ctx, (W - hw) / 2 - 12, 84, hw + 24, 28, 9);
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 234, 210, 0.92)';
  ctx.textAlign = 'center';
  ctx.fillText(hint, W / 2, 99);
}

function toppleDrawTitle(ctx, state) {
  const W = TW_CONFIG.viewWidth;
  const H = TW_CONFIG.viewHeight;
  ctx.fillStyle = 'rgba(12, 18, 28, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = TW_COLORS.accent;
  ctx.font = 'bold 92px "Trebuchet MS", Verdana, sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  ctx.fillText('TOPPLEWORKS', W / 2, 250);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('A physics sandbox of towers, TNT and wrecking balls', W / 2, 330);
  ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(244, 234, 210, 0.9)';
  ctx.fillText('6 challenge levels · free sandbox · slingshot, balloons, chain explosions', W / 2, 372);
  const pulse = state.frozen ? 1 : 0.65 + 0.35 * Math.sin(state.time * 0.006);
  ctx.globalAlpha = pulse;
  toppleDrawPanel(ctx, W / 2 - 210, 440, 420, 72);
  ctx.globalAlpha = 1;
  ctx.fillStyle = TW_COLORS.accent;
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('CLICK TO PLAY', W / 2, 477);
  ctx.fillStyle = 'rgba(244, 234, 210, 0.75)';
  ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Drag the wrecking ball, let go, and bring every star crate down.', W / 2, 560);
  ctx.fillText('Mouse + keyboard · sound on · 100% offline', W / 2, 588);
  state.ui.buttons = [{ id: 'play', label: 'PLAY', x: W / 2 - 210, y: 440, w: 420, h: 72 }];
}

function toppleDrawSelect(ctx, state) {
  const W = TW_CONFIG.viewWidth;
  ctx.fillStyle = 'rgba(12, 18, 28, 0.55)';
  ctx.fillRect(0, 0, W, TW_CONFIG.viewHeight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = TW_COLORS.accent;
  ctx.font = 'bold 52px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('CHOOSE YOUR YARD', W / 2, 110);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Knock every golden star crate down to clear a level.', W / 2, 160);
  state.ui.cards = [];
  const cardW = 360;
  const cardH = 150;
  const gap = 28;
  const x0 = (W - (cardW * 3 + gap * 2)) / 2;
  const y0 = 210;
  TW_LEVELS.forEach((lv, i) => {
    const cx = x0 + (i % 3) * (cardW + gap);
    const cy = y0 + Math.floor(i / 3) * (cardH + gap);
    toppleDrawPanel(ctx, cx, cy, cardW, cardH);
    ctx.fillStyle = TW_COLORS.accent;
    ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`LEVEL ${i + 1}`, cx + 22, cy + 34);
    ctx.fillStyle = '#f4ead2';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(lv.name, cx + 22, cy + 68);
    ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = 'rgba(244, 234, 210, 0.85)';
    ctx.fillText(`${lv.balls} balls · ${lv.hint}`, cx + 22, cy + 104);
    for (let b = 0; b < lv.balls; b++) {
      ctx.fillStyle = '#e8ecf2';
      ctx.beginPath();
      ctx.arc(cx + 24 + b * 22, cy + 128, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    state.ui.cards.push({ id: 'level:' + i, x: cx, y: cy, w: cardW, h: cardH });
  });
  const sy = y0 + 2 * (cardH + gap) + 8;
  toppleDrawPanel(ctx, x0, sy, cardW * 3 + gap * 2, 96);
  ctx.fillStyle = TW_COLORS.accent;
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SANDBOX — FREE BUILD', x0 + 22, sy + 32);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('7 parts · TNT chains · balloons · drag anything · no balls limit', x0 + 22, sy + 64);
  state.ui.cards.push({ id: 'sandbox', x: x0, y: sy, w: cardW * 3 + gap * 2, h: 96 });
  state.ui.buttons = [{ id: 'back-title', label: 'Back', x: 24, y: 24, w: 80, h: 36 }];
  toppleDrawButton(ctx, state.ui.buttons[0]);
}

function toppleDrawWin(ctx, state) {
  const W = TW_CONFIG.viewWidth;
  const H = TW_CONFIG.viewHeight;
  ctx.fillStyle = 'rgba(12, 18, 28, 0.6)';
  ctx.fillRect(0, 0, W, H);
  toppleDrawPanel(ctx, W / 2 - 300, H / 2 - 190, 600, 380);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = TW_COLORS.accent;
  ctx.font = 'bold 56px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('LEVEL CLEAR!', W / 2, H / 2 - 120);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Every star crate is down in ${state.levelName}.`, W / 2, H / 2 - 66);
  for (let i = 0; i < 3; i++) {
    toppleDrawStarIcon(ctx, W / 2 - 90 + i * 90, H / 2 - 6, 34, i < state.wonStars);
  }
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(244, 234, 210, 0.85)';
  ctx.fillText(`Balls left: ${state.ballsLeft} of ${state.ballsTotal}`, W / 2, H / 2 + 52);
  state.ui.buttons = [
    { id: 'next', label: state.levelIndex < 5 ? 'Next Level' : 'Play Again', x: W / 2 - 220, y: H / 2 + 84, w: 200, h: 56 },
    { id: 'replay', label: 'Replay', x: W / 2 + 20, y: H / 2 + 84, w: 200, h: 56 },
  ];
  for (const b of state.ui.buttons) toppleDrawButton(ctx, b);
}

function toppleDrawFail(ctx, state) {
  const W = TW_CONFIG.viewWidth;
  const H = TW_CONFIG.viewHeight;
  ctx.fillStyle = 'rgba(12, 18, 28, 0.6)';
  ctx.fillRect(0, 0, W, H);
  toppleDrawPanel(ctx, W / 2 - 300, H / 2 - 170, 600, 340);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff7a5c';
  ctx.font = 'bold 56px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('OUT OF BALLS', W / 2, H / 2 - 100);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  const stars = toppleCountStars(state.engine);
  ctx.fillText(`${stars.total - stars.down} star crate${stars.total - stars.down === 1 ? '' : 's'} still standing in ${state.levelName}.`, W / 2, H / 2 - 46);
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(244, 234, 210, 0.85)';
  ctx.fillText('Aim lower, use the TNT, and let gravity do the work.', W / 2, H / 2 - 10);
  state.ui.buttons = [
    { id: 'retry', label: 'Retry Level', x: W / 2 - 220, y: H / 2 + 44, w: 200, h: 56 },
    { id: 'menu', label: 'Level Select', x: W / 2 + 20, y: H / 2 + 44, w: 200, h: 56 },
  ];
  for (const b of state.ui.buttons) toppleDrawButton(ctx, b);
}

// Main entry: draw one frame. `state.ui` is rebuilt here every frame so input
// hit-testing always matches what is on screen.
function toppleRender(ctx, state) {
  const W = TW_CONFIG.viewWidth;
  const H = TW_CONFIG.viewHeight;
  ctx.save();
  if (state.shake > 0.5) {
    const s = state.shake;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  toppleDrawBackground(ctx, state);
  if (state.engine) {
    for (const b of Matter.Composite.allBodies(state.engine.world)) {
      if (b.label === 'ground' || b.label === 'wall') continue;
      toppleDrawBody(ctx, b);
    }
    // Ropes from balloons to their planks.
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 2;
    for (const c of Matter.Composite.allConstraints(state.engine.world)) {
      if (c.label !== 'rope' || !c.bodyA || !c.bodyB) continue;
      const a = Matter.Vector.add(c.bodyA.position, c.pointA);
      const b = Matter.Vector.add(c.bodyB.position, c.pointB);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  if (state.mode === 'play' || state.mode === 'sandbox' || state.mode === 'win' || state.mode === 'fail') {
    toppleDrawSlingshot(ctx, state);
  }
  toppleDrawParticles(ctx, state);
  ctx.restore();
  if (state.mode === 'play' || state.mode === 'sandbox') {
    toppleDrawHud(ctx, state);
    if (state.mode === 'sandbox') toppleDrawToolbar(ctx, state);
  } else if (state.mode === 'title') {
    toppleDrawTitle(ctx, state);
  } else if (state.mode === 'select') {
    toppleDrawSelect(ctx, state);
  } else if (state.mode === 'win') {
    toppleDrawHud(ctx, state);
    toppleDrawWin(ctx, state);
  } else if (state.mode === 'fail') {
    toppleDrawHud(ctx, state);
    toppleDrawFail(ctx, state);
  }
}
