// Äänet tehdään koodilla: jokainen ääni on lyhyt sävel, jonka korkeus (hertseinä) tulee tiedostosta style.js (AANET).
// Äänitiedostoja ei tarvita. Selain sallii äänet vasta, kun pelaaja on painanut jotain näppäintä.
import { on } from './world.js';
import { AANET } from '../style.js';

let ac = null;
function audio() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
window.addEventListener('keydown', audio);

// Soittaa sävelen: freq = korkeus, dur = kesto sekunteina, slide = paljonko korkeus muuttuu soidessa.
export function tone(freq, dur = 0.1, type = 'square', vol = 0.06, slide = 0, delay = 0) {
  const a = ac; if (!a || a.state !== 'running' || AANET.paalla === false || !(freq > 0)) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
on('attack', () => tone(AANET.isku, 0.08, 'sawtooth', 0.04, -AANET.isku * 0.5));
on('hit', () => tone(AANET.osuma, 0.12, 'square', 0.07, -60));
on('kill', () => { tone(AANET.osuma * 1.5, 0.1, 'square', 0.06, -100); tone(AANET.osuma * 0.7, 0.25, 'sawtooth', 0.05, -80, 0.08); });
on('hurt', () => tone(AANET.vahinko, 0.25, 'sawtooth', 0.08, -50));
on('pickup', () => { tone(AANET.kerays, 0.07, 'square', 0.05); tone(AANET.kerays * 1.5, 0.12, 'square', 0.05, 0, 0.07); });
on('key', () => [1, 1.25, 1.5, 2].forEach((m, i) => tone(AANET.avain * m, 0.1, 'triangle', 0.08, 0, i * 0.08)));
on('door', () => { tone(AANET.ovi, 0.5, 'sawtooth', 0.09, -30); tone(AANET.ovi * 2, 0.3, 'square', 0.04, 0, 0.3); });
on('gate', () => tone(AANET.portti, 0.4, 'triangle', 0.08, -120));
on('bosswake', () => { tone(70, 0.8, 'sawtooth', 0.1, -20); tone(74, 0.8, 'sawtooth', 0.08, -20, 0.05); });
on('bossdash', () => tone(110, 0.3, 'sawtooth', 0.07, 200));
on('bossshot', () => tone(500, 0.2, 'triangle', 0.05, -300));
on('bossdead', () => [1, 1.25, 1.5, 2, 2.5, 3].forEach((m, i) => tone(AANET.voitto * m, 0.22, 'square', 0.07, 0, i * 0.12)));
