// Pelin pääohjelma. Selain ajaa tämän, kun index.html avataan.
import { normalize } from "./vector.js";
import { drawMap } from "./map.js";
import { collides } from "./collision.js";
import { TILE_SIZE } from "./map.js";
import { map } from "./map.js";
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Pelaajan tila: sijainti, koko, nopeus ja väri.
const player = { x: 304, y: 224, size: 32, speed: 180, color: '#00f349' };

// Mitkä näppäimet ovat juuri nyt pohjassa.
const keys = {};
window.addEventListener('keydown', (e) => { keys[e.key] = true; });
window.addEventListener('keyup', (e) => { keys[e.key] = false; });

// Päivitä pelin tila yhden ruudunpäivityksen verran.
function update(dt) {
  let dx=0
  let dy=0
let oldX = player.x;
let oldY = player.y;
  if (keys['ArrowLeft']) dx-= player.speed
  if (keys['ArrowRight']) dx+= player.speed
  if (keys['ArrowUp']) dy-= player.speed
  if (keys['ArrowDown']) dy+= player.speed
  if (keys['s']) dy+= player.speed
  if (keys['w']) dy-= player.speed
  if (keys['d']) dx+= player.speed
  if (keys['a']) dx-= player.speed
  let dir =normalize(dx, dy)
  player.x+=dir.x*player.speed*dt
  if(collides(map, player.x, player.y, player.size, player.size, TILE_SIZE)){
    player.x = oldX;
  }
  player.y+=dir.y*player.speed*dt
  if(collides(map, player.x, player.y, player.size, player.size, TILE_SIZE)){
    player.y = oldY;
  }
}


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
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
