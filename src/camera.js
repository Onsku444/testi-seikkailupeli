export function cameraPosition(targetX, targetY, viewW, viewH, worldW, worldH){
   let x = targetX-viewW/2
   let y = targetY-viewH/2
   if (y < 0 ){
    y = 0
   }
   if(y > worldH - viewH){
    y = worldH - viewH
   }
   if (x < 0){
    x = 0
   }
   if (x > worldW - viewW){
    x = worldW - viewW
   }
   if (worldW-viewW < 0){
    x = 0
   }
 if (worldH-viewH < 0){
    y = 0
   }
return { x, y }
}
