export const THEME = {
  mapSrc: "assets/map.png",
  // Stage dot positions in percent (x,y) relative to map container
  stageDots: [
    { id: 1, x: 25, y: 72, label: "1" },
    { id: 2, x: 38, y: 56, label: "2" },
    { id: 3, x: 55, y: 48, label: "3" },
    { id: 4, x: 70, y: 36, label: "4" },
    { id: 5, x: 82, y: 22, label: "5" },
  ],
  // Plugin-style shop button (bottom-right)
  shopBtn: {
    icon: "assets/items/item_omamori.png",
    title: "神使商店",
    subtitle: "祝具奉納所",
  }
};

export const RULES = {
  unlockAccuracy: 70,   // %
  damageOnWrong: 1,
  questionsPerStage: 10,
};

export const STAGES = [
  { id: 1, name: "葦原入口",   mode: "mcq-class", timeLimitSec: null, noMistake: false },
  { id: 2, name: "神木之丘",   mode: "mcq-te",    timeLimitSec: null, noMistake: false },
  { id: 3, name: "岩戶參道",   mode: "input-te",  timeLimitSec: null, noMistake: false },
  { id: 4, name: "雲海觀測台", mode: "input-te",  timeLimitSec: 10,   noMistake: false },
  { id: 5, name: "岩戶神殿",   mode: "input-te",  timeLimitSec: 10,   noMistake: true  },
];

export const SHOP_ITEMS = [
  { id:"omamori",   name:"言靈御守",  price:10, icon:"assets/items/item_omamori.png",   desc:"本關可吸收一次錯誤（分數照常計算）。" },
  { id:"whisper",   name:"神木低語",  price:20, icon:"assets/items/item_whisper.png",   desc:"本關最多2題顯示分類方向（不給答案）。" },
  { id:"memory",    name:"記憶殘響",  price:15, icon:"assets/items/item_memory.png",    desc:"答錯時顯示該題屬於 I/II/III 類。" },
  { id:"barrier",   name:"時之結界",  price:20, icon:"assets/items/item_barrier.png",   desc:"限時關：延長作答時間（此模板先不啟用效果）。" },
  { id:"amaterasu", name:"天照之光",  price:30, icon:"assets/items/item_amaterasu.png", desc:"高階祝福（此模板先不啟用效果）。" },
  { id:"key",       name:"岩戶之鍵",  price:30, icon:"assets/items/item_key.png",       desc:"可重來一次（此模板先不啟用效果）。" },
];