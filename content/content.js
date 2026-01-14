// Central content registry for the C-template.
// app.js expects this module to exist and export `CONTENT`.

import { THEME, STAGES, SHOP_ITEMS } from "./config.js";

// Optional progression titles (purely cosmetic).
export const TITLES = [
  { id: "t0", name: "言霊行者" },
  { id: "t1", name: "参道の修行者" },
  { id: "t2", name: "雲海の観測者" },
  { id: "t3", name: "岩戸の守人" },
];

export const CONTENT = {
  theme: THEME,
  stages: STAGES,
  shopItems: SHOP_ITEMS,
  titles: TITLES,
};
