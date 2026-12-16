// Pelin pääohjelma. Selain ajaa tämän, kun index.html avataan.
import { cameraPosition } from "./camera.js";
import { drawMap, map, TILE_SIZE } from "./map.js"
import {updatePlayer} from "./player.js";
import { player } from "./player.js";
import { updateSprite, drawSprite } from "./sprite.js";
import { torches, glows } from "./props.js";
import { THEMES } from "./gfx/themes.js";
import { STYLE } from "./style.js";
import { drawProps } from "./gfx/props.js";
const theme = THEMES[STYLE]
const WORLD_W = map[0].length*TILE_SIZE
const WORLD_H = map.length*TILE_SIZE
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false; // pikselit pysyvät terävinä
// Piirrä kaikki ruudulle.
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  let cam = cameraPosition(player.x + player.size/2, player.y + player.size/2, canvas.width, canvas.height, WORLD_W, WORLD_H)
  ctx.save();
  ctx.translate(Math.round(-cam.x), Math.round(-cam.y))
  drawMap(ctx); // kartta ensin, jotta pelaaja piirtyy sen päälle
  drawProps(ctx, {torches, glows}, theme, TILE_SIZE, performance.now() / 1000)
  drawSprite(ctx, player);
  ctx.restore();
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
