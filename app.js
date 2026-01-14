import { THEME, STAGES, SHOP_ITEMS, RULES } from "./content/config.js";
import { loadState, saveState, resetState } from "./engine/state.js";
import { computeUnlocked, updateBest } from "./engine/stageEngine.js";
import { buy, canBuy } from "./engine/shopEngine.js";
import { buildQuestions } from "./engine/questionBank.js";

let state = loadState();
state.progress.unlocked = computeUnlocked(state.progress.best);
saveState(state);

const $ = (sel)=>document.querySelector(sel);

let session = null; // current stage session

function renderPanel(){
  $("#pName").textContent = state.name;
  $("#pLv").textContent = `Lv.${state.level}`;
  $("#pTitle").textContent = state.title;
  $("#pGold").textContent = state.gold;
  $("#pHp").textContent = `${state.hp} / ${state.maxHp}`;
  $("#nameInput").value = state.name;
}

function renderMap(){
  $("#map").src = THEME.mapSrc;

  const layer = $("#dotLayer");
  layer.innerHTML = "";

  THEME.stageDots.forEach(dotCfg=>{
    const stage = STAGES.find(s=>s.id===dotCfg.id);
    const unlocked = !!state.progress.unlocked[String(stage.id)];

    const dot = document.createElement("div");
    dot.className = "stageDot" + (unlocked ? "" : " locked");
    dot.style.left = dotCfg.x + "%";
    dot.style.top  = dotCfg.y + "%";
    dot.textContent = dotCfg.label || String(stage.id);
    dot.title = unlocked ? `${stage.id}. ${stage.name}` : `${stage.id}. ${stage.name}（未開放）`;

    dot.onclick = ()=>{
      if(!unlocked){
        alert(`此關卡尚未開放：前一關需達到 ${RULES.unlockAccuracy}% 正確率（以最佳紀錄判定）`);
        return;
      }
      openStage(stage.id);
    };

    layer.appendChild(dot);
  });

  // plugin-style shop button
  const shopBtn = $("#shopPluginBtn");
  shopBtn.querySelector("img").src = THEME.shopBtn.icon;
  shopBtn.querySelector(".t").textContent = THEME.shopBtn.title;
  shopBtn.querySelector(".s").textContent = THEME.shopBtn.subtitle;
}

function openShop(){
  const modal = $("#shopModal");
  const grid = $("#shopGrid");
  grid.innerHTML = "";
  SHOP_ITEMS.forEach(item=>{
    const card = document.createElement("div");
    card.className = "item";

    const icon = document.createElement("div");
    icon.className = "iconBox";
    const img = document.createElement("img");
    img.alt = item.name;
    img.src = item.icon;
    icon.appendChild(img);

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = item.name;

    const desc = document.createElement("div");
    desc.className = "desc";
    desc.textContent = item.desc;

    const bottom = document.createElement("div");
    bottom.className = "bottom";

    const price = document.createElement("div");
    price.className = "small";
    price.textContent = `🪙 ${item.price}｜持有：${state.inv[item.id]||0}`;

    const b = document.createElement("button");
    b.className = "btn";
    b.textContent = "奉納";
    b.disabled = !canBuy(state,item);
    b.onclick = ()=>{
      const r = buy(state,item);
      if(r.ok){
        saveState(state);
        openShop();
        renderPanel();
      }
    };

    bottom.appendChild(price);
    bottom.appendChild(b);

    card.appendChild(icon);
    card.appendChild(name);
    card.appendChild(desc);
    card.appendChild(bottom);

    grid.appendChild(card);
  });

  modal.classList.remove("hidden");
}

function closeShop(){ $("#shopModal").classList.add("hidden"); }

function clearTimer(){
  if(session && session.timer){
    clearInterval(session.timer);
    session.timer = null;
  }
}

function openStage(stageId){
  const stage = STAGES.find(s=>s.id===stageId);

  session = {
    stage,
    idx: 0,
    total: RULES.questionsPerStage,
    correct: 0,
    timer: null,
    remaining: stage.timeLimitSec || null,
    usedShield: false, // reserved for omamori later
    questions: buildQuestions(stage, RULES.questionsPerStage)
  };

  $("#stageTitle").textContent = `第${stage.id}關｜${stage.name}`;
  $("#stageModal").classList.remove("hidden");
  renderQuestion();
}

function endStage(reason){
  clearTimer();
  const acc = session.total ? Math.round((session.correct / session.total) * 100) : 0;

  state.progress.best = updateBest(state.progress.best, session.stage.id, acc);
  state.progress.unlocked = computeUnlocked(state.progress.best);
  saveState(state);

  const best = state.progress.best[String(session.stage.id)] || 0;
  alert(`${reason}\n本次正確率：${acc}%\n最佳紀錄：${best}%`);

  session = null;
  $("#stageModal").classList.add("hidden");
  renderPanel();
  renderMap();
}

function timeOutWrong(){
  // timeout is a wrong answer
  handleWrong("時間到");
}

function startTimer(){
  if(!session.stage.timeLimitSec) return;
  session.remaining = session.stage.timeLimitSec;
  const timerEl = $("#timer");
  timerEl.textContent = `⏱ ${session.remaining}s`;

  clearTimer();
  session.timer = setInterval(()=>{
    session.remaining -= 1;
    timerEl.textContent = `⏱ ${session.remaining}s`;
    if(session.remaining <= 0){
      clearTimer();
      timeOutWrong();
    }
  }, 1000);
}

function handleWrong(label){
  // stage5: no mistakes allowed
  state.hp = Math.max(0, state.hp - RULES.damageOnWrong);
  saveState(state);

  if(session.stage.noMistake){
    endStage(`❌ ${label}｜不可答錯，挑戰失敗！`);
    return;
  }
  if(state.hp <= 0){
    endStage("❌ HP 歸零，挑戰失敗！");
    return;
  }

  session.idx += 1;
  if(session.idx >= session.total){
    endStage("✅ 挑戰結束！");
    return;
  }
  renderQuestion();
}

function handleRight(){
  session.correct += 1;
  session.idx += 1;
  if(session.idx >= session.total){
    endStage("✅ 挑戰結束！");
    return;
  }
  renderQuestion();
}

function normalizeInput(s){
  return (s || "").trim();
}

function renderQuestion(){
  clearTimer();

  const q = session.questions[session.idx];
  const stage = session.stage;

  $("#stageBody").innerHTML = "";
  const box = document.createElement("div");
  box.style.padding = "16px";
  box.style.display = "flex";
  box.style.flexDirection = "column";
  box.style.gap = "12px";

  const top = document.createElement("div");
  top.className = "row";
  top.style.justifyContent = "space-between";

  const left = document.createElement("div");
  left.className = "small";
  left.textContent = `Q${session.idx+1}/${session.total}｜✔ ${session.correct}｜HP ${state.hp}/${state.maxHp}`;

  const timer = document.createElement("div");
  timer.id = "timer";
  timer.className = "small";
  timer.textContent = stage.timeLimitSec ? `⏱ ${stage.timeLimitSec}s` : "";

  top.appendChild(left);
  top.appendChild(timer);

  const prompt = document.createElement("div");
  prompt.style.fontWeight = "1000";
  prompt.style.fontSize = "22px";
  prompt.style.lineHeight = "1.35";
  prompt.textContent = q.prompt;

  box.appendChild(top);
  box.appendChild(prompt);

  if(q.kind === "mcq"){
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gap = "10px";
    grid.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))";

    q.choices.forEach((c, i)=>{
      const b = document.createElement("button");
      b.className = "btn secondary";
      b.style.padding = "14px 12px";
      b.style.borderRadius = "14px";
      b.style.fontSize = "16px";
      b.style.fontWeight = "1000";
      b.textContent = c;
      b.onclick = ()=>{
        if(i === q.answerIndex) handleRight();
        else handleWrong("答錯");
      };
      grid.appendChild(b);
    });

    box.appendChild(grid);
  }else{
    const row = document.createElement("div");
    row.className = "row";
    row.style.gap = "10px";

    const input = document.createElement("input");
    input.className = "input";
    input.placeholder = "例：して／来て／読んで／書いて";
    input.autocomplete = "off";

    const submit = document.createElement("button");
    submit.className = "btn";
    submit.textContent = "送出";
    submit.onclick = ()=>{
      const ans = normalizeInput(input.value);
      if(ans === q.answerText) handleRight();
      else handleWrong("答錯");
    };

    input.addEventListener("keydown", (e)=>{
      if(e.key === "Enter") submit.click();
    });

    row.appendChild(input);
    row.appendChild(submit);
    box.appendChild(row);

    const note = document.createElement("div");
    note.className = "small";
    note.textContent = "※ 所有關卡均無提示（你設定的規則）。";
    box.appendChild(note);
  }

  // Inject
  const stageBody = $("#stageBody");
  stageBody.style.gridTemplateColumns = "1fr";
  stageBody.style.alignContent = "start";
  stageBody.innerHTML = "";
  stageBody.appendChild(box);

  // Start timer if needed
  if(stage.timeLimitSec){
    startTimer();
  }
}

function bindUI(){
  $("#shopPluginBtn").onclick = openShop;
  $("#closeShop").onclick = closeShop;

  $("#closeStage").onclick = ()=>{
    clearTimer();
    $("#stageModal").classList.add("hidden");
    session = null;
  };

  $("#applyName").onclick = ()=>{
    const newName = $("#nameInput").value.trim();
    if(!newName) return;

    // Per your rule: changing name resets game.
    state = resetState();
    state.name = newName;
    // ensure unlock stage1
    state.progress.unlocked = computeUnlocked(state.progress.best);
    saveState(state);

    renderAll();
  };
}

function renderAll(){
  renderPanel();
  renderMap();
}

bindUI();
renderAll();