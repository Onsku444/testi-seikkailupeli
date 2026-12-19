// Pelin säännöt. Nämä funktiot ovat pelin tekijän omia: grafiikka kysyy niiltä, mitä tapahtuu.
import { player } from "./player.js";
import { normalize, length } from "./vector.js";

// SÄÄNTÖ 1: vihollisen liike. Palauttaa nopeuden { x, y } pikseleinä sekunnissa.
// enemy.x ja enemy.y ovat vihollisen paikka, player.x ja player.y pelaajan.
export function enemyStep(enemy, player, dt) {
    let Ydistance = player.y -  enemy.y
    let Xdistance = player.x - enemy.x
    let distance = length(Xdistance, Ydistance)
 if (distance > 100){
    return { x: 0, y: 0 }
}
let direction = normalize(Xdistance, Ydistance)
return{x: direction.x * 120, y: direction.y*120 }
}