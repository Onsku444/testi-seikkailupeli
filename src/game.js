// Pelin pääohjelma. Selain ajaa tämän, kun index.html avataan.
import { cameraPosition } from "./camera.js";
import { drawMap, map, TILE_SIZE } from "./map.js"
import {updatePlayer, player} from "./player.js";
import { updateSprite, drawSprite } from "./sprite.js";
import { THEMES } from "./gfx/themes.js";
import { STYLE, LIGHT, CAVE } from "./style.js";
import { torches, glows } from "./props.js";
import { drawProps, propLights} from "./gfx/props.js";
import { createLighting } from "./gfx/light.js";
import {useGate} from "./level.js";
import { updateWorld, drawWorld, worldLights, drawOverlay } from "./gfx/world.js";
import  "./gfx/fx.js";
import  "./gfx/hud.js";
import "./enemies.js";
import "./items.js";
import "./gfx/sound.js"
import "./boss.js"
import { screen, drawScreen } from "./gfx/screens.js";
import {getState, applyState} from "./state.js"
import { toSave, fromSave } from "./save.js";


const theme = THEMES[STYLE]
const WORLD_W = map[0].length*TILE_SIZE
const WORLD_H = map.length*TILE_SIZE
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false; // pikselit pysyvät terävinä
const lighting = createLighting(canvas.width, canvas.height);
// Piirrä kaikki ruudulle.
let oldCamX = 0
let oldCamY = 0
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  let cam = cameraPosition(player.x + player.size/2, player.y + player.size/2, canvas.width, canvas.height, WORLD_W, WORLD_H)
  oldCamX = (cam.x - oldCamX)/10 + oldCamX
    oldCamY = (cam.y - oldCamY)/10 + oldCamY
  ctx.save();
  ctx.translate(Math.round(-oldCamX), Math.round(-oldCamY))
  drawMap(ctx); // kartta ensin, jotta pelaaja piirtyy sen päälle
  drawProps(ctx, {torches, glows}, theme, TILE_SIZE, performance.now() / 1000)
  drawWorld(ctx, player);
  drawSprite(ctx, player);
  ctx.restore();

  // Valot: pelaajan oma valo ja koristeiden valot. Maailman koordinaatit muutetaan ruudun koordinaateiksi.
  const time = performance.now() / 1000;
  const camX = Math.round(oldCamX), camY = Math.round(oldCamY);
  const lights = [{ x: player.x + player.size / 2 - camX, y: player.y - camY, r: LIGHT.pelaaja, a: 0.97, color: [90, 200, 255], tint: 0.1 }];
  for (const l of propLights({ torches, glows }, theme, TILE_SIZE, time, LIGHT)) {
    lights.push({ ...l, x: l.x - camX, y: l.y - camY });
  }
  for (const l of worldLights(player)) {
    lights.push({ ...l, x: l.x - camX, y: l.y - camY });
  }
  lighting.render(ctx, lights, [...theme.ambient, LIGHT.pimeys]);
  drawOverlay(ctx, player, camX, camY);
  drawScreen(ctx); // alkuruutu ja voittoruutu pelin päälle
}

// Pelisilmukka: päivitä, piirrä ja pyydä selainta kutsumaan uudestaan.
let lastTime = null
let timer = 0
function loop(time) {
   if (lastTime === null) lastTime = time;   
  let dt = (time - lastTime) / 1000;     
  lastTime = time;
  if (dt > 0.05){
    dt = 0.05
  }
    timer += dt
  if(timer >= 5){
    timer =  0
    if (screen.state === "play"){
  let tallenna =  toSave(getState(player))
  localStorage.setItem("peli", tallenna)}
  } 
   if (screen.state === "play"){
  updatePlayer(dt);
  let playerMiddleX = Math.floor((player.x + player.size/2)/TILE_SIZE)
  let playerMiddleY =Math.floor((player.y + player.size/2)/TILE_SIZE)
  if (map[playerMiddleY][playerMiddleX]===3 ){
    useGate(player, CAVE.siemen, CAVE)
  }
  updateWorld(dt, player);
  updateSprite(dt, player);}
  draw();
  requestAnimationFrame(loop);
}
let game = localStorage.getItem("peli")
let tallennus = fromSave(game)
// Alkuruutu kutsuu tätä, kun pelaaja valitsee: mode on 'new' (uusi peli) tai 'continue' (jatka).
screen.hasSave = tallennus !== null
screen.onStart = (mode) => {
  if (mode === 'continue' && tallennus !== null){
    applyState(player, tallennus)
  }
}
requestAnimationFrame(loop);
