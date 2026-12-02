// Keyboard and mouse, in canvas coordinates: keys held, keys pressed this frame, the pointer,
// clicks and the wheel. The canvas is letterboxed, so pointer positions are mapped back to the
// 1280x720 drawing space.

import { VIEW } from './config.js';

export function makeInput(canvas) {
  const input = {
    down: new Set(),
    pressed: new Set(),
    mouse: { x: VIEW.w / 2, y: VIEW.h / 2, inside: false },
    clicks: [],
    wheel: 0,
    mouseHeld: false,
  };
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * VIEW.w, y: ((e.clientY - r.top) / r.height) * VIEW.h };
  };
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    if (!input.down.has(e.code)) input.pressed.add(e.code);
    input.down.add(e.code);
  });
  window.addEventListener('keyup', (e) => input.down.delete(e.code));
  window.addEventListener('blur', () => input.down.clear());
  canvas.addEventListener('pointermove', (e) => {
    Object.assign(input.mouse, toCanvas(e), { inside: true });
  });
  canvas.addEventListener('pointerleave', () => {
    input.mouse.inside = false;
    input.mouseHeld = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toCanvas(e);
    Object.assign(input.mouse, p, { inside: true });
    input.clicks.push({ ...p, button: e.button });
    if (e.button === 0) input.mouseHeld = true;
  });
  window.addEventListener('pointerup', () => {
    input.mouseHeld = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    input.wheel += Math.sign(e.deltaY);
  }, { passive: false });
  return input;
}

/** Forget this frame's presses, clicks and wheel once the frame has used them. */
export function endFrame(input) {
  input.pressed.clear();
  input.clicks.length = 0;
  input.wheel = 0;
}
