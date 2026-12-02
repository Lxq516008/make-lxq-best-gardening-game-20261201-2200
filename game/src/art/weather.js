// Weather: the small icons on the calendar and the forecast, and the full-garden overlays for
// rain, snow, heat shimmer and the evening light.

import { GARDEN } from '../config.js';

export function drawWeatherIcon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (kind === 'sunny' || kind === 'heat') {
    ctx.fillStyle = kind === 'heat' ? '#f36b2c' : '#f6b73c';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    if (kind === 'cloudy') {
      ctx.fillStyle = '#f6b73c';
      ctx.beginPath();
      ctx.arc(5, -4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = kind === 'cloudy' ? '#e6ecf0' : '#b8c6d2';
    ctx.beginPath();
    ctx.arc(-4, 1, 6, 0, Math.PI * 2);
    ctx.arc(3, -1, 7, 0, Math.PI * 2);
    ctx.arc(8, 3, 4.5, 0, Math.PI * 2);
    ctx.rect(-8, 1, 17, 6);
    ctx.fill();
    ctx.strokeStyle = '#8c9aa6';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    if (kind === 'rain') {
      ctx.strokeStyle = '#3f93d1';
      ctx.lineWidth = 1.8;
      for (const dx of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(dx, 9);
        ctx.lineTo(dx - 2, 14);
        ctx.stroke();
      }
    }
    if (kind === 'snow') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#8fb0c8';
      for (const dx of [-5, 1, 7]) {
        ctx.beginPath();
        ctx.arc(dx, 12, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** Falling rain or snow over the garden, and a warm shimmer on heatwave days. */
export function drawSky(ctx, kind, t) {
  if (kind === 'rain') {
    ctx.fillStyle = 'rgba(60,80,110,0.16)';
    ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
    ctx.strokeStyle = 'rgba(200,225,255,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 120; i++) {
      const x = (i * 97 + t * 60) % GARDEN.w;
      const y = GARDEN.y + ((i * 53 + t * 520) % GARDEN.h);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 12);
    }
    ctx.stroke();
  } else if (kind === 'snow') {
    ctx.fillStyle = 'rgba(230,240,250,0.12)';
    ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 89 + Math.sin(t + i) * 18 + t * 12) % GARDEN.w;
      const y = GARDEN.y + ((i * 61 + t * 40) % GARDEN.h);
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'heat') {
    ctx.fillStyle = 'rgba(255,170,80,0.08)';
    ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
  }
}

/** Evening and night light: no tint until 17:00, amber by 19:00, blue dusk toward 22:00. */
export function drawDaylight(ctx, minutes) {
  const h = minutes / 60;
  if (h < 17) return;
  const k = Math.min(1, (h - 17) / 5);
  ctx.fillStyle = k < 0.45 ? `rgba(255,150,70,${k * 0.32})` : `rgba(40,45,100,${(k - 0.3) * 0.42})`;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
}
