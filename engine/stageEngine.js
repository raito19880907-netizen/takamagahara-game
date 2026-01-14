export function computeUnlocked(progressBest){
  // stage1 always unlocked; stage N unlocked if stage N-1 best >= 70
  const unlocked = { "1": true, "2": false, "3": false, "4": false, "5": false };
  for(let n=2;n<=5;n++){
    const prev = String(n-1);
    unlocked[String(n)] = (progressBest[prev] ?? 0) >= 70;
  }
  return unlocked;
}

export function updateBest(progressBest, stageId, accuracy){
  const key = String(stageId);
  const prev = progressBest[key] ?? 0;
  progressBest[key] = Math.max(prev, accuracy);
  return progressBest;
}