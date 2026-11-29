/* =========================================================
   KATALOG ITEM — dibangun dari data.js
   Setiap item = satu kartu SRS dengan id stabil.
   ========================================================= */
const SECTIONS = []; // {id, level, name}
const ITEMS = [];
const ITEM_BY_ID = {};

function addSection(id, level, name){ SECTIONS.push({id, level, name}); }
function addItem(it){ ITEMS.push(it); ITEM_BY_ID[it.id] = it; }

// ---- Dasar: kana ----
(function buildKanaItems(){
  const defs = [
    ["hira","Hiragana", {base:HIRAGANA_ROWS, dakuten:[DAKUTEN_HIRAGANA_ROWS, HANDAKUTEN_HIRAGANA_ROWS], yoon:YOON_HIRAGANA_ROWS}],
    ["kata","Katakana", {base:KATAKANA_ROWS, dakuten:[DAKUTEN_KATAKANA_ROWS, HANDAKUTEN_KATAKANA_ROWS], yoon:YOON_KATAKANA_ROWS}],
  ];
  const titles = {base:"Dasar", dakuten:"Dakuten & Handakuten", yoon:"Yōon"};
  defs.forEach(([script, label, sets])=>{
    ["base","dakuten","yoon"].forEach(kind=>{
      const rowSets = kind==="dakuten" ? sets.dakuten : [sets[kind]];
      let flat = [];
      rowSets.forEach(rows=>{ flat = flat.concat(flattenKana(rows)); });
      const secId = "dasar-" + (script==="hira"?"hiragana":"katakana") + "-" + kind;
      addSection(secId, "dasar", label + " " + titles[kind]);
      const count = {};
      flat.forEach(([r])=>{ count[r] = (count[r]||0)+1; });
      flat.forEach(([romaji, kana])=>{
        addItem({
          id: "k|" + script + "|" + kana, type:"kana", level:"dasar", section:secId,
          kana, romaji, ambiguous: count[romaji] > 1, pool: flat,
        });
      });
    });
  });
})();

// ---- N5–N2: kosakata + soal latihan ----
LEVELS.forEach(level=>{
  if(!level.groups) return;
  const levelVocab = [];
  level.groups.forEach(g=>g.vocab.forEach(v=>levelVocab.push(v)));
  level.groups.forEach(g=>{
    const secId = level.id + "-" + g.id;
    addSection(secId, level.id, level.name + " · " + g.name);
    g.vocab.forEach(([jp, reading, meaning])=>{
      addItem({
        id: "v|" + secId + "|" + jp, type:"vocab", level:level.id, section:secId,
        jp, reading, meaning, pool: levelVocab,
      });
    });
    g.quiz.forEach((q, i)=>{
      addItem({
        id: "q|" + secId + "|" + i, type:"quiz", level:level.id, section:secId,
        q: q.q, options: q.options, answer: q.answer, explain: q.explain || "",
      });
    });
  });
});

// ---- helper query ----
function itemsOfSection(secId){ return ITEMS.filter(i=>i.section===secId); }
function itemsOfLevel(levelId){ return ITEMS.filter(i=>i.level===levelId); }
function sectionsOfLevel(levelId){ return SECTIONS.filter(s=>s.level===levelId); }
