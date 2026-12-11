// Pelin pääohjelma. Selain ajaa tämän, kun index.html avataan.
import { drawMap } from "./map.js";
import {updatePlayer} from "./player.js";
import { player } from "./player.js";
import { updateSprite, drawSprite } from "./sprite.js";
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false; // pikselit pysyvät terävinä
// Piirrä kaikki ruudulle.
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap(ctx); // kartta ensin, jotta pelaaja piirtyy sen päälle
  drawSprite(ctx, player);
}

// Pelisilmukka: päivitä, piirrä ja pyydä selainta kutsumaan uudestaan.
let lastTime = null
function loop(time) {
   if (lastTime === null) lastTime = time;   
  const dt = (time - lastTime) / 1000;     
  lastTime = time;
  updatePlayer(dt);
  updateSprite(dt, player);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
