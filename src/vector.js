export function length(x, y){
    return(Math.sqrt(x*x+y*y))
}
export function normalize(x, y){
    let Length = length(x, y);
     if (x===0 && y===0){
        x=0
        y=0
     }
     else{
    x=x/Length
    y=y/Length
     }
return{ x, y }
}