// Pelin säännöt. Nämä funktiot ovat pelin tekijän omia: grafiikka kysyy niiltä, mitä tapahtuu.
import { normalize, length, } from "./vector.js";
import { pathDir } from "./path.js";
// SÄÄNTÖ 1: vihollisen liike. Palauttaa nopeuden { x, y } pikseleinä sekunnissa.
// enemy.x ja enemy.y ovat vihollisen paikka, player.x ja player.y pelaajan.
const ENEMY_SPEED = 120;
export function enemyStep(enemy, player, dt) {
    let Ydistance = player.y -  enemy.y
    let Xdistance = player.x - enemy.x
    let distance = length(Xdistance, Ydistance)
 if (distance > 100){
    return { x: 0, y: 0 }
}
let route = pathDir(enemy)
if (route !== null){
return {x: route.x * ENEMY_SPEED, y: route.y*ENEMY_SPEED}
}
let direction = normalize(Xdistance, Ydistance)
return{x: direction.x * ENEMY_SPEED, y: direction.y*ENEMY_SPEED }
}

// SÄÄNTÖ 2: onko piste (ax, ay) enintään matkan dist päässä pisteestä (bx, by)?
export function isNear(ax, ay, bx, by, dist) {
let X = bx-ax
let Y = by-ay
let distance = length(X, Y)
return (distance <= dist)
}

// SÄÄNTÖ 3: aukeaako ovi? inv = { crystals, total, key }
export function canOpenDoor(inv) {
  if(inv.key && inv.crystals === inv.total){
    return true
  }
  return false
}

// SÄÄNTÖ 4: pomon vaihe 1–3 sen mukaan, paljonko elämää on jäljellä. Vaihe 2 on 35 % nopeampi, vaihe 3 70 %.
export function bossPhase(hp, maxHp) {
  if (hp <= 4)
  {
    return 3
  }
  else if (hp <= 8){
    return 2
  }
  else{
  return 1
  }
}
