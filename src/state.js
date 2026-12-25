// Pelin tila yhtenä oliona tallennusta varten. getState kerää tilan, applyState palauttaa sen.
import { level, enterCave, enterHome } from './level.js';
import { progress, syncItems } from './items.js';
import { CAVE } from './style.js';

export function getState(player) {
  return { versio: 1, taso: level.name, x: Math.floor(player.x), y: Math.floor(player.y), hp: player.hp,
    kristallit: [...progress.crystals], avain: progress.key, ovi: progress.doorOpen, pomo: progress.bossDead };
}
export function applyState(player, s) {
  progress.crystals = Array.isArray(s.kristallit) ? s.kristallit.filter(Number.isInteger) : [];
  progress.key = !!s.avain; progress.doorOpen = !!s.ovi; progress.bossDead = !!s.pomo;
  if (s.taso === 'luola') enterCave(player, CAVE.siemen, CAVE, true); else enterHome(player, true);
  if (Number.isFinite(s.x) && Number.isFinite(s.y)) { player.x = s.x; player.y = s.y; }
  if (Number.isFinite(s.hp) && s.hp > 0) player.hp = s.hp;
  syncItems();
}
