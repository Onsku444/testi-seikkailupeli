import { normalize } from "./vector.js"; 
import { collides } from "./collision.js";
import { TILE_SIZE } from "./map.js";
import { map, START } from "./map.js";
import { keys } from "./keys.js";
export const player = { x: START.col*TILE_SIZE+5, y: START.row*TILE_SIZE+5, size: 22, speed: 180, color: '#00f349', hp: 5, attack: 0 };
export function updatePlayer(dt) {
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
     if (player.attack > 0){
      player.attack -= dt
    }
    if (keys[" "] && player.attack <= 0){
player.attack = 0.25
    }
}