// Canvas primitives, item icons and the environment shell of the workshop.
export const W = 1280;
export const H = 800;
export const SCENE_H = 672;
export const HUD_Y = 672;

// ---------------------------------------------------------------- primitives

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export function rr(ctx, x, y, w, h, r, fill, stroke, lw = 1) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

export function rad(ctx, cx, cy, r0, r1, stops) {
  const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

export function circle(ctx, x, y, r, fill, stroke, lw = 1) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke, lw = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function text(ctx, str, x, y, font, fill, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

export function easeOutCubic(v) {
  const x = Math.max(0, Math.min(1, v));
  return 1 - Math.pow(1 - x, 3);
}

// ---------------------------------------------------------------- item icons

export function gearPath(ctx, cx, cy, r, teeth, depth, phase = 0) {
  const step = (Math.PI * 2) / teeth;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = phase + i * step;
    const pts = [
      [r, a],
      [r, a + step * 0.3],
      [r - depth, a + step * 0.42],
      [r - depth, a + step * 0.62],
    ];
    pts.forEach(([radius, ang], j) => {
      const px = cx + Math.cos(ang) * radius;
      const py = cy + Math.sin(ang) * radius;
      if (i === 0 && j === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
  }
  ctx.closePath();
}

export function drawGear(ctx, cx, cy, r, teeth, rot, colors, opts = {}) {
  const { depth = r * 0.18, hole = r * 0.24, spokes = 0 } = opts;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  gearPath(ctx, cx, cy, r, teeth, depth, rot);
  ctx.fillStyle = lin(ctx, cx - r, cy - r, cx + r, cy + r, [
    [0, colors.light],
    [0.45, colors.mid],
    [1, colors.dark],
  ]);
  ctx.fill();
  ctx.restore();

  gearPath(ctx, cx, cy, r, teeth, depth, rot);
  ctx.strokeStyle = 'rgba(45,22,8,0.85)';
  ctx.lineWidth = Math.max(1.2, r * 0.06);
  ctx.stroke();

  circle(ctx, cx, cy, r * 0.62, null, 'rgba(255,240,200,0.35)', Math.max(1, r * 0.045));
  circle(ctx, cx, cy, r * 0.5, null, 'rgba(40,20,8,0.3)', Math.max(1, r * 0.05));

  for (let i = 0; i < spokes; i++) {
    const a = rot + (i * Math.PI * 2) / Math.max(1, spokes);
    circle(
      ctx,
      cx + Math.cos(a) * r * 0.34,
      cy + Math.sin(a) * r * 0.34,
      r * 0.12,
      'rgba(35,18,10,0.72)',
    );
  }
  circle(ctx, cx, cy, hole, '#3c2413', 'rgba(255,225,160,0.45)', 1.2);
  circle(ctx, cx - hole * 0.3, cy - hole * 0.3, hole * 0.3, 'rgba(255,240,200,0.35)');
}

export function drawMasterCog(ctx, cx, cy, r, rot = 0, glow = false) {
  if (glow) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    circle(ctx, cx, cy, r * 1.5, rad(ctx, cx, cy, r * 0.5, r * 1.5, [
      [0, 'rgba(255,214,120,0.55)'],
      [1, 'rgba(255,214,120,0)'],
    ]));
    ctx.restore();
  }
  drawGear(
    ctx,
    cx,
    cy,
    r,
    12,
    rot,
    { light: '#ffe9a8', mid: '#e8b34a', dark: '#8a5a14' },
    { depth: r * 0.2, hole: r * 0.2, spokes: 6 },
  );
  circle(ctx, cx, cy, r * 0.58, null, 'rgba(255,245,210,0.5)', Math.max(1.5, r * 0.06));
}

export function drawBrassKey(ctx, cx, cy, s = 1, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6 * s;
  ctx.shadowOffsetY = 3 * s;
  const gold = lin(ctx, -18 * s, -10 * s, 22 * s, 10 * s, [
    [0, '#fff0b8'],
    [0.4, '#e8b34a'],
    [1, '#8a5a14'],
  ]);
  // bow
  ctx.beginPath();
  ctx.arc(-15 * s, 0, 8 * s, 0, Math.PI * 2);
  ctx.arc(-15 * s, 0, 4 * s, 0, Math.PI * 2, true);
  ctx.fillStyle = gold;
  ctx.fill('evenodd');
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#5b3a10';
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.arc(-15 * s, 0, 8 * s, 0, Math.PI * 2);
  ctx.stroke();
  // shaft and teeth
  rr(ctx, -8 * s, -2.5 * s, 31 * s, 5 * s, 2 * s, gold, '#5b3a10', 1.3 * s);
  rr(ctx, 8 * s, 2 * s, 4 * s, 7 * s, 1 * s, gold, '#5b3a10', 1.1 * s);
  rr(ctx, 15 * s, 2 * s, 4 * s, 9 * s, 1 * s, gold, '#5b3a10', 1.1 * s);
  rr(ctx, 21 * s, 2 * s, 4 * s, 6 * s, 1 * s, gold, '#5b3a10', 1.1 * s);
  // glint
  ctx.strokeStyle = 'rgba(255,250,220,0.75)';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.moveTo(-6 * s, -1.2 * s);
  ctx.lineTo(18 * s, -1.2 * s);
  ctx.stroke();
  ctx.restore();
}

export function drawMagnifier(ctx, cx, cy, s = 1, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6 * s;
  ctx.shadowOffsetY = 3 * s;
  const brass = lin(ctx, -18 * s, -18 * s, 16 * s, 16 * s, [[0, '#fff0b8'], [0.45, '#d9a441'], [1, '#7a5418']]);
  ctx.strokeStyle = '#7a4a18';
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8 * s, 8 * s);
  ctx.lineTo(22 * s, 22 * s);
  ctx.stroke();
  ctx.strokeStyle = brass;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(8 * s, 8 * s);
  ctx.lineTo(22 * s, 22 * s);
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.save();
  ctx.shadowColor = 'rgba(180,225,230,0.45)';
  ctx.shadowBlur = 10 * s;
  circle(ctx, -4 * s, -4 * s, 14 * s, lin(ctx, -16 * s, -16 * s, 10 * s, 10 * s, [[0, 'rgba(235,255,255,0.7)'], [0.5, 'rgba(140,205,215,0.45)'], [1, 'rgba(65,120,135,0.55)']]), '#5b3a10', 4 * s);
  ctx.restore();
  circle(ctx, -4 * s, -4 * s, 13 * s, null, brass, 3.2 * s);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.arc(-4 * s, -4 * s, 8.5 * s, Math.PI * 1.05, Math.PI * 1.55);
  ctx.stroke();
  ctx.restore();
}

export function drawLoreNote(ctx, cx, cy, s = 1, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6 * s;
  ctx.shadowOffsetY = 3 * s;
  rr(ctx, -18 * s, -13 * s, 36 * s, 26 * s, 2 * s, lin(ctx, -18 * s, -13 * s, 18 * s, 13 * s, [[0, '#f4e4bc'], [0.55, '#dcc594'], [1, '#b79b68']]), '#5b4630', 1.4 * s);
  ctx.shadowColor = 'transparent';
  rr(ctx, -18 * s, -13 * s, 8 * s, 26 * s, 2 * s, 'rgba(120,90,50,0.18)');
  ctx.strokeStyle = 'rgba(85,62,38,0.55)';
  ctx.lineWidth = 1.2 * s;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-6 * s, (-7 + i * 5) * s);
    ctx.lineTo((12 - (i % 2) * 4) * s, (-7 + i * 5) * s);
    ctx.stroke();
  }
  circle(ctx, 10 * s, 8 * s, 3.5 * s, '#b33a2e', '#5b1a14', 1 * s);
  ctx.restore();
}

// ---------------------------------------------------------------- environment

export function drawWall(ctx) {
  ctx.fillStyle = lin(ctx, 0, 0, 0, 540, [
    [0, '#1c120e'],
    [0.34, '#342118'],
    [0.7, '#4a2e1e'],
    [1, '#3a2418'],
  ]);
  ctx.fillRect(0, 0, W, 540);

  ctx.fillStyle = rad(ctx, 760, 400, 40, 620, [
    [0, 'rgba(255,176,96,0.20)'],
    [0.45, 'rgba(220,130,70,0.08)'],
    [1, 'rgba(120,60,30,0)'],
  ]);
  ctx.fillRect(0, 0, W, 540);

  // deterministic plaster patches
  for (let i = 0; i < 26; i++) {
    const x = (i * 211 + 67) % W;
    const y = (i * 97 + 53) % 400;
    const fill = i % 2 ? 'rgba(255,220,180,0.025)' : 'rgba(20,10,6,0.05)';
    ellipse(ctx, x, y, 40 + (i * 13) % 70, 10 + (i * 7) % 26, fill);
  }

  ctx.fillStyle = 'rgba(20,10,6,0.28)';
  ctx.fillRect(0, 0, W, 18);
  ctx.fillStyle = 'rgba(255,210,150,0.08)';
  ctx.fillRect(0, 18, W, 3);

  // wainscot panelling
  const top = 414;
  ctx.fillStyle = lin(ctx, 0, top, 0, 540, [
    [0, '#2b1a11'],
    [1, '#1c100a'],
  ]);
  ctx.fillRect(0, top + 10, W, 540 - top - 10);
  for (let x = 0; x < W; x += 64) {
    rr(ctx, x + 7, top + 24, 50, 82, 4, 'rgba(255,200,140,0.035)', 'rgba(10,5,3,0.45)', 2);
    ctx.fillStyle = 'rgba(255,220,170,0.05)';
    ctx.fillRect(x + 7, top + 24, 2, 82);
  }
  ctx.fillStyle = lin(ctx, 0, top, 0, top + 14, [
    [0, '#8a5a32'],
    [0.35, '#5d3a21'],
    [1, '#2c190e'],
  ]);
  ctx.fillRect(0, top, W, 12);
  ctx.fillStyle = 'rgba(255,220,160,0.28)';
  ctx.fillRect(0, top, W, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, top + 12, W, 3);
  ctx.fillStyle = '#1a0f0a';
  ctx.fillRect(0, 528, W, 14);
}

export function drawFloor(ctx) {
  ctx.fillStyle = lin(ctx, 0, 530, 0, SCENE_H, [
    [0, '#4b2e1b'],
    [0.45, '#3b2316'],
    [1, '#24140d'],
  ]);
  ctx.fillRect(0, 530, W, SCENE_H - 530);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 530, W, SCENE_H - 530);
  ctx.clip();

  // floorboards fanning out from a vanishing point
  for (let i = -12; i <= 24; i++) {
    const bx = i * 92 - 180;
    ctx.strokeStyle = 'rgba(18,9,5,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(640 + (bx - 640) * 0.28, 530);
    ctx.lineTo(bx, SCENE_H);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,150,0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(640 + (bx - 636) * 0.28, 530);
    ctx.lineTo(bx + 4, SCENE_H);
    ctx.stroke();
  }
  for (const y of [556, 592, 634]) {
    ctx.strokeStyle = 'rgba(15,8,5,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // evening light spilling from the window
  ctx.fillStyle = lin(ctx, 60, 330, 420, 660, [
    [0, 'rgba(255,176,104,0.24)'],
    [0.6, 'rgba(255,150,86,0.10)'],
    [1, 'rgba(255,150,86,0)'],
  ]);
  ctx.beginPath();
  ctx.moveTo(70, 532);
  ctx.lineTo(238, 532);
  ctx.lineTo(640, 660);
  ctx.lineTo(360, 668);
  ctx.closePath();
  ctx.fill();

  // warm pool from the desk lamp
  ctx.fillStyle = rad(ctx, 720, 620, 10, 330, [
    [0, 'rgba(255,180,96,0.20)'],
    [1, 'rgba(255,150,80,0)'],
  ]);
  ctx.fillRect(300, 520, 760, 152);
  ctx.restore();

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 530, W, 5);
}

export function drawRug(ctx) {
  const cx = 650;
  const cy = 626;
  const rx = 272;
  const ry = 40;
  ellipse(ctx, cx, cy + 5, rx + 8, ry + 5, 'rgba(0,0,0,0.35)');

  // fringe
  ctx.save();
  ctx.strokeStyle = '#c79a52';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (rx - 4), cy + Math.sin(a) * (ry - 4));
    ctx.lineTo(cx + Math.cos(a) * (rx + 8), cy + Math.sin(a) * (ry + 8));
    ctx.stroke();
  }
  ctx.restore();

  ellipse(ctx, cx, cy, rx, ry, lin(ctx, cx - rx, cy - ry, cx + rx, cy + ry, [
    [0, '#8f3427'],
    [0.55, '#6e241d'],
    [1, '#45140f'],
  ]), '#2a0d09', 3);
  ellipse(ctx, cx, cy, rx - 16, ry - 6, null, '#d9a441', 2.5);
  ellipse(ctx, cx, cy, rx - 26, ry - 10, null, 'rgba(240,210,150,0.4)', 1.5);
  ellipse(ctx, cx, cy, rx * 0.55, ry * 0.55, 'rgba(30,12,8,0.3)', '#c08a3e', 2);

  drawGear(ctx, cx, cy, 24, 12, 0.2, { light: '#e9bb62', mid: '#b9802c', dark: '#6f4712' }, { depth: 5, hole: 6 });
  circle(ctx, cx, cy, 6, '#6e241d', '#e9bb62', 2);

  for (const dx of [-150, 150]) {
    ctx.save();
    ctx.translate(cx + dx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = 'rgba(217,164,65,0.75)';
    ctx.fillRect(-7, -7, 14, 14);
    ctx.fillStyle = '#5a1c16';
    ctx.fillRect(-3, -3, 6, 6);
    ctx.restore();
  }
  ellipse(ctx, cx - 60, cy - 8, rx * 0.5, ry * 0.4, 'rgba(255,200,140,0.06)');
}

export function drawWindow(ctx, t) {
  rr(ctx, 52, 68, 204, 274, 6, 'rgba(0,0,0,0.4)');

  // outer frame
  rr(ctx, 44, 60, 204, 272, 6, lin(ctx, 44, 60, 44, 332, [
    [0, '#6b4528'],
    [0.5, '#472b19'],
    [1, '#2a180e'],
  ]), '#1b0f09', 4);
  rr(ctx, 48, 64, 196, 264, 4, null, 'rgba(255,215,160,0.22)', 1.5);

  // glass
  ctx.save();
  roundRectPath(ctx, 58, 74, 176, 244, 3);
  ctx.clip();

  ctx.fillStyle = lin(ctx, 0, 74, 0, 318, [
    [0, '#141a3a'],
    [0.3, '#33325c'],
    [0.56, '#7b4a63'],
    [0.76, '#c96a4f'],
    [0.9, '#eda55d'],
    [1, '#f6c477'],
  ]);
  ctx.fillRect(58, 74, 176, 244);

  for (let i = 0; i < 16; i++) {
    const sx = 64 + ((i * 53 + 11) % 160);
    const sy = 80 + ((i * 37 + 5) % 110);
    const tw = 0.5 + 0.4 * Math.sin(t * 1.2 + i * 2.1);
    circle(ctx, sx, sy, i % 4 === 0 ? 1.6 : 1, `rgba(255,238,200,${0.35 + tw * 0.4})`);
  }

  // moon
  ctx.save();
  ctx.shadowColor = 'rgba(255,225,170,0.8)';
  ctx.shadowBlur = 22;
  circle(ctx, 198, 106, 16, '#ffefc4');
  ctx.restore();
  circle(ctx, 203, 101, 13, '#2a2a54');

  // clouds
  ellipse(ctx, 108, 150, 46, 8, 'rgba(40,30,60,0.5)');
  ellipse(ctx, 160, 172, 36, 6, 'rgba(40,30,60,0.5)');
  ellipse(ctx, 118, 208, 60, 6, 'rgba(255,180,120,0.25)');
  ellipse(ctx, 180, 232, 48, 5, 'rgba(255,180,120,0.25)');

  // skyline — far layer
  ctx.fillStyle = '#3a2a44';
  for (const [x, y, w, h] of [[58, 268, 26, 50], [86, 256, 20, 62], [108, 272, 34, 46], [146, 262, 24, 56], [174, 274, 28, 44], [204, 260, 30, 58]]) {
    ctx.fillRect(x, y, w, h);
  }
  // skyline — near layer with roofs
  ctx.fillStyle = '#1c131d';
  for (const [x, y, w] of [[58, 286, 34], [88, 276, 30], [118, 290, 40], [158, 278, 28], [186, 288, 48]]) {
    ctx.fillRect(x, y, w, 318 - y);
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x + w / 2, y - 16);
    ctx.lineTo(x + w + 4, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x + w * 0.2, y - 20, 5, 14);
  }
  ctx.fillStyle = 'rgba(255,200,100,0.9)';
  for (const [lx, ly] of [[66, 300], [80, 306], [98, 292], [128, 300], [140, 308], [168, 296], [200, 302], [214, 310]]) {
    ctx.fillRect(lx, ly, 4, 5);
  }
  // church spire
  ctx.fillStyle = '#160f18';
  ctx.beginPath();
  ctx.moveTo(126, 318);
  ctx.lineTo(128, 250);
  ctx.lineTo(134, 236);
  ctx.lineTo(140, 250);
  ctx.lineTo(142, 318);
  ctx.closePath();
  ctx.fill();

  // reflections
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(70, 74);
  ctx.lineTo(120, 74);
  ctx.lineTo(78, 220);
  ctx.lineTo(58, 220);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(140, 74);
  ctx.lineTo(160, 74);
  ctx.lineTo(108, 270);
  ctx.lineTo(92, 270);
  ctx.closePath();
  ctx.fill();

  // mullions
  ctx.fillStyle = lin(ctx, 141, 0, 151, 0, [[0, '#3a2315'], [0.5, '#6b4528'], [1, '#2c190e']]);
  ctx.fillRect(141, 74, 10, 244);
  ctx.fillRect(58, 191, 176, 10);
  ctx.fillStyle = 'rgba(255,220,170,0.18)';
  ctx.fillRect(141, 74, 2, 244);
  ctx.fillRect(58, 191, 176, 2);
  ctx.restore();

  // curtain (left)
  ctx.fillStyle = lin(ctx, 36, 56, 84, 0, [[0, '#43141b'], [0.5, '#6e2229'], [1, '#2c0c11']]);
  ctx.beginPath();
  ctx.moveTo(38, 54);
  ctx.lineTo(84, 54);
  ctx.quadraticCurveTo(74, 140, 82, 214);
  ctx.quadraticCurveTo(54, 230, 40, 206);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,180,150,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 58);
  ctx.quadraticCurveTo(56, 140, 62, 208);
  ctx.stroke();
  rr(ctx, 42, 186, 42, 8, 4, '#c2913c', '#6b4712', 1.5);
  // curtain rod
  rr(ctx, 30, 48, 226, 8, 4, lin(ctx, 0, 48, 0, 56, [[0, '#e0b05a'], [1, '#7a5418']]), '#3c250c', 1.5);

  // sill
  rr(ctx, 34, 330, 226, 14, 4, lin(ctx, 0, 330, 0, 344, [[0, '#a06a3f'], [0.4, '#6b4528'], [1, '#3a2315']]), '#1a0f09', 2);
  ctx.fillStyle = 'rgba(255,225,180,0.25)';
  ctx.fillRect(40, 332, 214, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(38, 346, 220, 5);

  // potted plant on the sill
  ctx.fillStyle = lin(ctx, 196, 304, 232, 330, [[0, '#b5613a'], [1, '#6f321c']]);
  ctx.beginPath();
  ctx.moveTo(204, 330);
  ctx.lineTo(224, 330);
  ctx.lineTo(220, 312);
  ctx.lineTo(208, 312);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f5d35';
  ctx.lineWidth = 2.5;
  for (const [dx, dy] of [[-8, -12], [-2, -18], [5, -14], [9, -8]]) {
    ctx.beginPath();
    ctx.moveTo(214, 312);
    ctx.quadraticCurveTo(214 + dx * 0.4, 312 + dy * 0.6, 214 + dx, 312 + dy);
    ctx.stroke();
  }
  ellipse(ctx, 206, 300, 5, 8, '#3e7a45');
  ellipse(ctx, 221, 297, 5, 8, '#356b3c');
  ellipse(ctx, 214, 291, 5, 9, '#4a8a52');
}

export function drawDust(ctx, t) {
  ctx.save();
  for (let i = 0; i < 46; i++) {
    const inBeam = i < 20;
    const baseX = inBeam
      ? 70 + ((i * 53 + 29) % 520)
      : 560 + ((i * 97 + 41) % 400);
    const baseY = inBeam
      ? 180 + ((i * 71 + 13) % 360)
      : 300 + ((i * 47 + 23) % 260);
    const x = baseX + Math.sin(t * 0.35 + i * 1.7) * 22 + Math.sin(t * 0.13 + i) * 12;
    const y = baseY + Math.cos(t * 0.28 + i * 2.3) * 16 + Math.sin(t * 0.5 + i * 0.6) * 6;
    const tw = 0.5 + 0.5 * Math.sin(t * 0.9 + i * 2.1);
    const r = 0.9 + (i % 5) * 0.32;
    ctx.fillStyle = `rgba(255,220,150,${0.10 + tw * 0.28})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawVignette(ctx) {
  ctx.save();
  ctx.fillStyle = rad(ctx, 640, 330, 240, 760, [
    [0, 'rgba(8,4,3,0)'],
    [0.72, 'rgba(8,4,3,0.26)'],
    [1, 'rgba(6,3,2,0.68)'],
  ]);
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.restore();
}

export function drawHover(ctx, spot, t) {
  if (!spot) return;
  const pad = 6;
  const pulse = 0.72 + 0.28 * Math.sin(t * 4.2);
  ctx.save();
  ctx.shadowColor = `rgba(255,205,110,${0.9 * pulse})`;
  ctx.shadowBlur = 20;
  ctx.strokeStyle = `rgba(255,224,150,${0.75 + 0.25 * pulse})`;
  ctx.lineWidth = 3;
  roundRectPath(ctx, spot.x - pad, spot.y - pad, spot.w + pad * 2, spot.h + pad * 2, (spot.radius || 8) + 4);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,246,215,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // tooltip label
  ctx.save();
  const font = 'bold 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.font = font;
  const tw = ctx.measureText(spot.label).width;
  const bw = tw + 28;
  const bh = 30;
  let bx = spot.x + spot.w / 2 - bw / 2;
  bx = Math.max(8, Math.min(W - bw - 8, bx));
  let by = spot.y - bh - 12;
  if (by < 6) by = spot.y + spot.h + 12;
  if (by + bh > SCENE_H - 6) by = spot.y + spot.h - bh - 8;
  rr(ctx, bx, by, bw, bh, 8, 'rgba(24,14,9,0.94)', 'rgba(230,185,95,0.9)', 1.5);
  ctx.fillStyle = 'rgba(255,224,150,0.95)';
  ctx.beginPath();
  ctx.arc(bx + 11, by + bh / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, spot.label, bx + 20, by + bh / 2 + 1, font, '#ffe9bd', 'left', 'middle');
  ctx.restore();
}
