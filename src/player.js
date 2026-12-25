import { normalize } from "./vector.js"; 
import { collides } from "./collision.js";
import { TILE_SIZE, map, START } from "./map.js";
import { keys } from "./keys.js";
export const player = { x: START.col*TILE_SIZE+5, y: START.row*TILE_SIZE+5, size: 22, speed: 180, hp: 5, attack: 0 };
export function updatePlayer(dt) {
  let dx=0
  let dy=0
let oldX = player.x;
let oldY = player.y;
  if (keys['ArrowLeft'.toLowerCase()]) dx-= player.speed
  if (keys['ArrowRight'.toLowerCase()]) dx+= player.speed
  if (keys['ArrowUp'.toLowerCase()]) dy-= player.speed
  if (keys['ArrowDown'.toLowerCase()]) dy+= player.speed
  if (keys['s']) dy+= player.speed
  if (keys['w']) dy-= player.speed
  if (keys['d']) dx+= player.speed
  if (keys['a']) dx-= player.speed
  let dir =normalize(dx, dy)
  let playerFootX = Math.floor((player.x + player.size/2)/TILE_SIZE)
  let playerFootY = Math.floor((player.y + player.size)/TILE_SIZE)
  let speed = player.speed
  if (map[playerFootY][playerFootX] === 2){
    speed = speed*0.5
  }
  player.x+=dir.x*speed*dt
  if(collides(map, player.x, player.y, player.size, player.size, TILE_SIZE)){
    player.x = oldX;
  }
  player.y+=dir.y*speed*dt
  if(collides(map, player.x, player.y, player.size, player.size, TILE_SIZE)){
    player.y = oldY;
  }
     if (player.attack > 0){
      player.attack -= dt
    }
    if (keys[" "] && player.attack <= 0){
player.attack = 0.5
    }
}