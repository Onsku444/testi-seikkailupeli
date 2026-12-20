export function toSave(state){
    const text = JSON.stringify(state);
    return text
}
export function fromSave(text){
    try {
        const state = JSON.parse(text)
    if (state.versio !== 1){
        return null
    }
    return state} 
    catch (virhe) {
  return null
}
}