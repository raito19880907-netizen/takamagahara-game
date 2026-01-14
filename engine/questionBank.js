/**
 * Question Bank (N5~N4 friendly)
 * - Stage 1: classify verb into I/II/III
 * - Stage 2: choose te-form (multiple choice)
 * - Stage 3~5: input te-form
 */

export const VERBS = [
  // I類（五段）
  { dict:"行く", masu:"行きます", cls:"I" },
  { dict:"書く", masu:"書きます", cls:"I" },
  { dict:"聞く", masu:"聞きます", cls:"I" },
  { dict:"歩く", masu:"歩きます", cls:"I" },
  { dict:"泳ぐ", masu:"泳ぎます", cls:"I" },
  { dict:"急ぐ", masu:"急ぎます", cls:"I" },
  { dict:"話す", masu:"話します", cls:"I" },
  { dict:"貸す", masu:"貸します", cls:"I" },
  { dict:"探す", masu:"探します", cls:"I" },
  { dict:"待つ", masu:"待ちます", cls:"I" },
  { dict:"立つ", masu:"立ちます", cls:"I" },
  { dict:"持つ", masu:"持ちます", cls:"I" },
  { dict:"勝つ", masu:"勝ちます", cls:"I" },
  { dict:"取る", masu:"取ります", cls:"I" },
  { dict:"撮る", masu:"撮ります", cls:"I" },
  { dict:"作る", masu:"作ります", cls:"I" },
  { dict:"売る", masu:"売ります", cls:"I" },
  { dict:"帰る", masu:"帰ります", cls:"I" },
  { dict:"入る", masu:"入ります", cls:"I" },
  { dict:"走る", masu:"走ります", cls:"I" },
  { dict:"切る", masu:"切ります", cls:"I" },
  { dict:"送る", masu:"送ります", cls:"I" },
  { dict:"読む", masu:"読みます", cls:"I" },
  { dict:"飲む", masu:"飲みます", cls:"I" },
  { dict:"休む", masu:"休みます", cls:"I" },
  { dict:"遊ぶ", masu:"遊びます", cls:"I" },
  { dict:"飛ぶ", masu:"飛びます", cls:"I" },
  { dict:"死ぬ", masu:"死にます", cls:"I" },
  { dict:"学ぶ", masu:"学びます", cls:"I" },
  { dict:"買う", masu:"買います", cls:"I" },
  { dict:"会う", masu:"会います", cls:"I" },

  // II類（一段）
  { dict:"見る", masu:"見ます", cls:"II" },
  { dict:"食べる", masu:"食べます", cls:"II" },
  { dict:"寝る", masu:"寝ます", cls:"II" },
  { dict:"起きる", masu:"起きます", cls:"II" },
  { dict:"教える", masu:"教えます", cls:"II" },
  { dict:"開ける", masu:"開けます", cls:"II" },
  { dict:"閉める", masu:"閉めます", cls:"II" },
  { dict:"出る", masu:"出ます", cls:"II" },
  { dict:"入れる", masu:"入れます", cls:"II" },
  { dict:"借りる", masu:"借ります", cls:"II" },
  { dict:"浴びる", masu:"浴びます", cls:"II" },
  { dict:"できる", masu:"できます", cls:"II" },

  // III類（不規則）
  { dict:"する", masu:"します", cls:"III" },
  { dict:"来る", masu:"来ます", cls:"III" },
];

function randInt(n){ return Math.floor(Math.random()*n); }
function pick(arr){ return arr[randInt(arr.length)]; }
function shuffle(a){
  const b=a.slice();
  for(let i=b.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [b[i],b[j]]=[b[j],b[i]];
  }
  return b;
}

export function teForm(verb){
  // Use dictionary form endings
  const d = verb.dict;
  if(verb.cls==="III"){
    if(d==="する") return "して";
    if(d==="来る") return "来て";
  }
  if(verb.cls==="II"){
    // drop る
    if(d.endsWith("る")) return d.slice(0,-1) + "て";
    return d + "て";
  }
  // I類（五段）
  // special: 行く -> 行って
  if(d==="行く") return "行って";
  const last = d.slice(-1);
  const stem = d.slice(0,-1);
  if(last==="う" || last==="つ" || last==="る") return stem + "って";
  if(last==="む" || last==="ぶ" || last==="ぬ") return stem + "んで";
  if(last==="く") return stem + "いて";
  if(last==="ぐ") return stem + "いで";
  if(last==="す") return stem + "して";
  // fallback
  return d + "て";
}

function toKanaLabel(cls){
  if(cls==="I") return "I類";
  if(cls==="II") return "II類";
  return "III類";
}

function makeTeDistractors(correct){
  const set = new Set();

  // swap て/で
  if(correct.includes("て")) set.add(correct.replace("て","で"));
  if(correct.includes("で")) set.add(correct.replace("で","て"));

  // common wrong: た / った / んだ
  set.add(correct.replace(/て$/,"た"));
  set.add(correct.replace(/で$/,"た"));
  set.add(correct.replace("って","た"));
  set.add(correct.replace("んで","んた"));
  set.add(correct.replace("いて","いって"));
  set.add(correct.replace("いって","いて"));

  // ensure unique and not equal
  const arr = [...set].filter(x=>x && x!==correct);
  // return 2 distractors (for 3-choice total)
  return shuffle(arr).slice(0,2);
}

export function buildQuestions(stage, count){
  const qs = [];
  for(let i=0;i<count;i++){
    const v = pick(VERBS);
    if(stage.mode==="mcq-class"){
      const base = ["I","II","III"];
      const order = shuffle(base);
      qs.push({
        kind:"mcq",
        prompt:`「${v.masu}」はどの動詞？`,
        choices: order.map(toKanaLabel),
        answerIndex: order.indexOf(v.cls),
        meta:{ verb:v }
      });
      continue;
    }

    const correct = teForm(v);

    if(stage.mode==="mcq-te"){
      const distractors = makeTeDistractors(correct);
      const options = shuffle([correct, ...distractors]);
      qs.push({
        kind:"mcq",
        prompt:`${v.masu} の て形は？`,
        choices: options,
        answerIndex: options.indexOf(correct),
        meta:{ verb:v, correct }
      });
      continue;
    }

    // input-te
    qs.push({
      kind:"input",
      prompt:`${v.masu} の て形を入力してください`,
      answerText: correct,
      meta:{ verb:v, correct }
    });
  }
  return qs;
}