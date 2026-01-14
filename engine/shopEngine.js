export function canBuy(state, item){
  return state.gold >= item.price;
}
export function buy(state, item){
  if(!canBuy(state,item)) return { ok:false, reason:"GOLD" };
  state.gold -= item.price;
  state.inv[item.id] = (state.inv[item.id] || 0) + 1;
  return { ok:true };
}