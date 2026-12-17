export function isWall(map, col, row){
    if(row >= map.length || row<0 || col>= map[0].length || col<0){
        return(true)
    }
    else{
}                     
    let tile = map[row][col]
    if(tile === 1 ||tile === 4){
        return(true)
    }
    else{
        return(false)
    }
}

export function collides(map, x, y, w, h, tileSize){
    let vasenSarake  = Math.floor(x / tileSize)
let oikeaSarake  = Math.floor((x + w - 1) / tileSize)
let ylinRivi     = Math.floor(y/tileSize)
let alinRivi     = Math.floor((y+h-1)/tileSize)
    for (let row = ylinRivi; row <= alinRivi; row++) {     
  for (let col = vasenSarake; col <= oikeaSarake; col++) {    
    if (isWall(map, col, row)){
        return(true)
    }
}
    }
    return(false)
}