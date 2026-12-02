// Little bits of feedback that fly about: water droplets from the can, soil crumbs from the hoe,
// sparkles on a harvest, produce flying to the satchel and floating text ("+2 Pea", "+66").

export function makeParticles() {
  return { list: [], floats: [], flyers: [] };
}

export function splash(p, x, y) {
  for (let i = 0; i < 16; i++) {
    p.list.push({ x: x + (Math.random() - 0.5) * 20, y: y - 18 - Math.random() * 6, vx: (Math.random() - 0.5) * 50, vy: 40 + Math.random() * 90, life: 0.45 + Math.random() * 0.3, max: 0.75, color: '#7cc6f0', r: 2 + Math.random() * 1.5, gravity: 420 });
  }
}

/** The arc of drops between the can's spout and the soil, for the pouring pose in screenshots and play. */
export function pourStream(p, x0, y0, x1, y1) {
  for (let i = 0; i < 3; i++) {
    const k = Math.random();
    p.list.push({ x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k * k, vx: 0, vy: 120, life: 0.18, max: 0.18, color: '#8fd0f4', r: 2.2, gravity: 0 });
  }
}

export function crumbs(p, x, y) {
  for (let i = 0; i < 12; i++) {
    p.list.push({ x, y, vx: (Math.random() - 0.5) * 140, vy: -80 - Math.random() * 90, life: 0.5, max: 0.5, color: i % 2 ? '#6e4a30' : '#a97a52', r: 2.4, gravity: 520 });
  }
}

export function sparkle(p, x, y, color) {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    p.list.push({ x, y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110 - 30, life: 0.6, max: 0.6, color: i % 2 ? '#fff4b0' : color, r: 2.6, gravity: 180, star: true });
  }
}

export function floatText(p, x, y, text, color = '#2b2a33') {
  p.floats.push({ x, y, text, color, life: 1.2, max: 1.2 });
}

/** Send a produce icon flying from the bed to the satchel panel. */
export function flyTo(p, id, x0, y0, x1, y1) {
  p.flyers.push({ id, x0, y0, x1, y1, t: 0, dur: 0.7 });
}

export function updateParticles(p, dt) {
  for (const q of p.list) {
    q.life -= dt;
    q.vy += q.gravity * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
  }
  p.list = p.list.filter((q) => q.life > 0);
  for (const f of p.floats) {
    f.life -= dt;
    f.y -= 34 * dt;
  }
  p.floats = p.floats.filter((f) => f.life > 0);
  for (const f of p.flyers) f.t += dt;
  p.flyers = p.flyers.filter((f) => f.t < f.dur);
}

export function drawParticles(ctx, p, drawIcon) {
  for (const q of p.list) {
    ctx.globalAlpha = Math.max(0, q.life / q.max);
    ctx.fillStyle = q.color;
    ctx.beginPath();
    if (q.star) {
      ctx.moveTo(q.x, q.y - q.r * 1.6);
      ctx.lineTo(q.x + q.r * 0.5, q.y);
      ctx.lineTo(q.x, q.y + q.r * 1.6);
      ctx.lineTo(q.x - q.r * 0.5, q.y);
    } else ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of p.flyers) {
    const k = f.t / f.dur;
    const e = k * k * (3 - 2 * k);
    const x = f.x0 + (f.x1 - f.x0) * e;
    const y = f.y0 + (f.y1 - f.y0) * e - Math.sin(k * Math.PI) * 80;
    drawIcon(f.id, x, y, 26 - k * 8);
  }
  ctx.font = '700 15px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of p.floats) {
    ctx.globalAlpha = Math.min(1, f.life / 0.4);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,250,235,0.95)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
