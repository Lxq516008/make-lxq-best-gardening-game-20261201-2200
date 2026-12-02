// Sound, synthesised with Web Audio so the game ships no sound files: a water pour, a soft
// plant pluck, a harvest chime, a coin clink, a hoe thunk, a no-can-do bump, a lullaby at the end
// of the day, and a gentle music-box tune of our own that loops while you garden (M toggles it).

let ac = null;
let master = null;
let musicOn = true;
let musicTimer = null;

export function unlockAudio() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  master = ac.createGain();
  master.gain.value = 0.5;
  master.connect(ac.destination);
  if (musicOn) startMusic();
}

function tone(freq, start, dur, type = 'sine', vol = 0.2, slide = 0) {
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, start + dur);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
  o.connect(g).connect(master);
  o.start(start);
  o.stop(start + dur + 0.05);
}

function noise(start, dur, freq, vol) {
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = 0.9;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(start);
}

export function sfx(kind) {
  if (!ac) return;
  const t = ac.currentTime;
  switch (kind) {
    case 'water':
      noise(t, 0.35, 1800, 0.35);
      tone(660, t + 0.05, 0.12, 'sine', 0.05, 1.4);
      break;
    case 'plant':
      tone(392, t, 0.18, 'triangle', 0.18);
      tone(587, t + 0.06, 0.2, 'triangle', 0.12);
      break;
    case 'harvest':
      tone(784, t, 0.25, 'sine', 0.16);
      tone(988, t + 0.07, 0.25, 'sine', 0.14);
      tone(1319, t + 0.14, 0.35, 'sine', 0.12);
      break;
    case 'coin':
      tone(1568, t, 0.12, 'square', 0.05);
      tone(2093, t + 0.06, 0.2, 'square', 0.05);
      break;
    case 'hoe':
      noise(t, 0.12, 400, 0.4);
      tone(140, t, 0.12, 'triangle', 0.2, 0.6);
      break;
    case 'refill':
      noise(t, 0.6, 900, 0.25);
      tone(330, t, 0.4, 'sine', 0.06, 2);
      break;
    case 'nope':
      tone(220, t, 0.12, 'square', 0.06, 0.8);
      break;
    case 'click':
      tone(880, t, 0.05, 'triangle', 0.08);
      break;
    case 'night':
      [523, 440, 392, 330, 262].forEach((f, i) => tone(f, t + i * 0.22, 0.6, 'sine', 0.12));
      break;
    case 'ribbon':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.1, 0.4, 'triangle', 0.12));
      break;
    default:
      break;
  }
}

// "Thimble Waltz": a 3/4 music-box line over a soft bass, written for this game.
const MELODY = [72, 0, 76, 79, 0, 76, 74, 0, 72, 71, 0, 74, 72, 0, 76, 79, 81, 79, 77, 0, 76, 74, 0, 0];
const BASS = [48, 55, 52, 50, 57, 53, 48, 55, 52, 53, 55, 48];

function startMusic() {
  if (!ac || musicTimer) return;
  let step = 0;
  const beat = 0.36;
  musicTimer = setInterval(() => {
    if (!musicOn || !ac) return;
    const t = ac.currentTime + 0.05;
    const m = MELODY[step % MELODY.length];
    if (m) tone(440 * 2 ** ((m - 69) / 12), t, 0.9, 'sine', 0.045);
    if (step % 2 === 0) {
      const b = BASS[(step / 2) % BASS.length];
      tone(440 * 2 ** ((b - 69) / 12), t, 1.1, 'triangle', 0.035);
    }
    step++;
  }, beat * 1000);
}

export function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) startMusic();
  return musicOn;
}

export function isMusicOn() {
  return musicOn;
}
