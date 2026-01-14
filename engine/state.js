import { makeSafeStorage, safeParse } from "./storage.js";

const store = makeSafeStorage("takamagahara:");

export function defaultState(){
  return {
    name: "無名的言靈行者",
    level: 1,
    title: "言靈行者",
    gold: 0,
    hp: 20,
    maxHp: 20,
    inv: {},
    progress: {
      // best accuracy per stage
      best: { "1":0, "2":0, "3":0, "4":0, "5":0 },
      // unlocked stages: stage 1 always unlocked
      unlocked: { "1": true, "2": false, "3": false, "4": false, "5": false },
    },
    // settings you may expand per skin
    settings: {}
  };
}

export function loadState(){
  const raw = store.get("state");
  const st = safeParse(raw, null);
  if(!st) return defaultState();
  // minimal migration / validation
  const def = defaultState();
  return {
    ...def,
    ...st,
    inv: st.inv || {},
    progress: {
      ...def.progress,
      ...(st.progress || {}),
      best: { ...def.progress.best, ...((st.progress||{}).best||{}) },
      unlocked: { ...def.progress.unlocked, ...((st.progress||{}).unlocked||{}) },
    }
  };
}

export function saveState(state){
  store.set("state", JSON.stringify(state));
}

export function resetState(){
  store.remove("state");
  return defaultState();
}