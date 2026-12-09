// Pelin pääohjelma. Selain ajaa tämän, kun index.html avataan.
import { drawMap } from "./map.js";
import {updatePlayer} from "./player.js";
import { player } from "./player.js";
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// Piirrä kaikki ruudulle.
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap(ctx); // kartta ensin, jotta pelaaja piirtyy sen päälle
  ctx.fillStyle = player.color;
   ctx.fillRect(player.x, player.y, player.size, player.size);
}

// Pelisilmukka: päivitä, piirrä ja pyydä selainta kutsumaan uudestaan.
let lastTime = null
function loop(time) {
   if (lastTime === null) lastTime = time;   
  const dt = (time - lastTime) / 1000;     
  lastTime = time;
  updatePlayer(dt);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
