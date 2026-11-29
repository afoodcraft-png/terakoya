/* =========================================================
   STATE
   ========================================================= */
let currentUser = null; // {username, streak, daily, settings, stats, srs, placement}
let currentTab = "beranda";
let openLevelId = null;
let openGroupId = null;
let reviewScope = "all";

const $authScreen = document.getElementById("authScreen");
const $app = document.getElementById("app");
const $main = document.getElementById("mainContent");
const $tabs = document.getElementById("mainTabs");

/* =========================================================
   UTIL
   ========================================================= */
async function api(path, opts){
  const res = await fetch(path, Object.assign({headers:{"Content-Type":"application/json"}}, opts));
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || "Terjadi kesalahan");
  return data;
}
function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
function relTime(ms){
  const m = Math.max(1, Math.round(ms/60000));
  if(m < 60) return m + " menit";
  const h = Math.round(m/60);
  if(h < 48) return h + " jam";
  return Math.round(h/24) + " hari";
}
function toast(msg){
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(()=>t.classList.add("show"), 20);
  setTimeout(()=>{ t.classList.remove("show"); setTimeout(()=>t.remove(), 300); }, 2800);
}
function pctBar(pct){
  return `<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;
}

/* =========================================================
   SRS HELPERS (sisi klien — hanya membaca currentUser.srs)
   ========================================================= */
function boxOf(item){ const e = currentUser.srs[item.id]; return e ? e.box : 0; }
function pctOf(items){
  if(!items.length) return 0;
  let sum = 0; items.forEach(i=>{ sum += boxOf(i); });
  const v = sum / (5*items.length) * 100;
  return v > 0 && v < 10 ? Math.round(v*10)/10 : Math.round(v); // di bawah 10% tampil 1 desimal
}
function masteredOf(items){ return items.filter(i=>boxOf(i)>=4).length; }
function splitScope(items){
  const now = Date.now();
  const due = items.filter(i=>{ const e=currentUser.srs[i.id]; return e && e.due<=now; })
                   .sort((a,b)=>currentUser.srs[a.id].due - currentUser.srs[b.id].due);
  const fresh = items.filter(i=>!currentUser.srs[i.id]);
  return {due, fresh};
}
function overallPct(){ return pctOf(ITEMS); }

/* =========================================================
   AUTH
   ========================================================= */
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

tabLogin.onclick = ()=>{
  tabLogin.classList.add("active"); tabRegister.classList.remove("active");
  loginForm.classList.remove("hidden"); registerForm.classList.add("hidden");
};
tabRegister.onclick = ()=>{
  tabRegister.classList.add("active"); tabLogin.classList.remove("active");
  registerForm.classList.remove("hidden"); loginForm.classList.add("hidden");
};
loginForm.onsubmit = async (e)=>{
  e.preventDefault();
  const errBox = document.getElementById("loginError"); errBox.textContent = "";
  try{
    const data = await api("/api/login", {method:"POST", body:JSON.stringify({
      username: document.getElementById("loginUsername").value.trim(),
      password: document.getElementById("loginPassword").value})});
    onAuthed(data.user);
  }catch(err){ errBox.textContent = err.message; }
};
registerForm.onsubmit = async (e)=>{
  e.preventDefault();
  const errBox = document.getElementById("registerError"); errBox.textContent = "";
  try{
    const data = await api("/api/register", {method:"POST", body:JSON.stringify({
      username: document.getElementById("regUsername").value.trim(),
      password: document.getElementById("regPassword").value})});
    onAuthed(data.user);
  }catch(err){ errBox.textContent = err.message; }
};
document.getElementById("logoutBtn").onclick = async ()=>{
  await api("/api/logout", {method:"POST"});
  currentUser = null; currentTab = "beranda"; openLevelId = null; openGroupId = null;
  $app.classList.add("hidden"); $authScreen.classList.remove("hidden");
};
function onAuthed(user){
  currentUser = user;
  $authScreen.classList.add("hidden");
  $app.classList.remove("hidden");
  updateHeader();
  render();
}

/* =========================================================
   HEADER: streak + target harian
   ========================================================= */
const STREAK_TIERS = [
  {min:0,   cls:"",               label:""},
  {min:10,  cls:"tier-cool",      label:"Api Biru"},
  {min:30,  cls:"tier-rare",      label:"Api Ungu"},
  {min:60,  cls:"tier-epic",      label:"Api Emas"},
  {min:100, cls:"tier-legendary", label:"Api Legendaris"},
];
function getStreakTier(count){
  let t = STREAK_TIERS[0];
  STREAK_TIERS.forEach(x=>{ if(count>=x.min) t=x; });
  return t;
}
function updateHeader(){
  const s = currentUser.streak;
  document.getElementById("streakCount").textContent = s.count;
  document.getElementById("streakEmoji").className = "streak-emoji " + getStreakTier(s.count).cls;
  const d = currentUser.daily;
  const pct = Math.min(100, Math.round(d.answers / d.goal * 100));
  document.getElementById("goalFill").style.width = pct + "%";
  document.getElementById("goalFill").classList.toggle("done", d.goalMet);
  document.getElementById("goalText").textContent = d.goalMet
    ? `Target harian tercapai ✓ (${d.answers})`
    : `${d.answers}/${d.goal} jawaban hari ini`;
}

/* =========================================================
   TABS
   ========================================================= */
const TABS = [
  {id:"beranda", label:"Beranda"},
  {id:"review", label:"Review"},
  {id:"belajar", label:"Belajar"},
  {id:"tes", label:"Tes Penempatan"},
  {id:"statistik", label:"Statistik"},
];
function renderTabs(){
  $tabs.innerHTML = "";
  TABS.forEach(t=>{
    const b = document.createElement("button");
    b.textContent = t.label;
    b.className = t.id===currentTab ? "active" : "";
    b.onclick = ()=>{ currentTab = t.id; render(); };
    $tabs.appendChild(b);
  });
}
function render(){
  renderTabs();
  if(currentTab==="beranda") renderBeranda();
  else if(currentTab==="review") renderReview();
  else if(currentTab==="belajar") renderBelajarHome();
  else if(currentTab==="tes") renderTes();
  else if(currentTab==="statistik") renderStatistik();
}

/* =========================================================
   BERANDA
   ========================================================= */
function levelCardsHtml(){
  return LEVELS.map(l=>`
    <div class="level-card" data-lv="${l.id}">
      <div class="lv-pct">${pctOf(itemsOfLevel(l.id))}%</div>
      <div class="lv-tag">${l.name}</div>
      <div class="lv-name">${l.full}</div>
    </div>`).join("");
}
function renderBeranda(){
  const streak = currentUser.streak;
  const tier = getStreakTier(streak.count);
  const nextTier = STREAK_TIERS.find(t=>t.min > streak.count);
  const {due, fresh} = splitScope(ITEMS);
  const placement = currentUser.placement;
  const d = currentUser.daily;
  $main.innerHTML = `
    <div class="card">
      <div class="row" style="gap:14px;">
        <div class="streak-flame-big"><span class="streak-emoji ${tier.cls}">🔥</span></div>
        <div>
          <h2 style="margin:0;">${streak.count} hari beruntun</h2>
          ${tier.label ? `<div class="streak-tier-label ${tier.cls}">${tier.label}</div>` : ""}
          <p class="muted" style="margin:2px 0 0;">Rekor terbaik: ${streak.longest} hari · ${streak.freezeAvailable ? "❄️ freeze siap" : "❄️ freeze terpakai (pulih tiap 7 hari)"}</p>
          ${nextTier ? `<p class="muted" style="margin:2px 0 0;">${nextTier.min - streak.count} hari lagi menuju ${nextTier.label}</p>` : ""}
        </div>
      </div>
      <p class="muted" style="margin-top:10px;">${d.goalMet ? "Target harian sudah tercapai, streak aman hari ini." : `Jawab ${d.goal - d.answers} soal lagi hari ini untuk menjaga streak.`}</p>
    </div>

    <div class="card">
      <h2>Review Hari Ini</h2>
      <p><b>${due.length}</b> kartu jatuh tempo · <b>${fresh.length}</b> kartu baru tersedia</p>
      <button class="btn btn-block" id="startAll" style="margin-top:8px;">${due.length+fresh.length ? "Mulai Review" : "Latihan Ekstra"}</button>
    </div>

    <div class="card">
      <h2>Progres Keseluruhan: ${overallPct()}%</h2>
      ${pctBar(overallPct())}
      <p class="muted" style="margin-top:6px;">${masteredOf(ITEMS)} dari ${ITEMS.length} kartu dikuasai</p>
    </div>

    ${placement ? "" : `<div class="card"><h2>Belum tahu level kamu?</h2><p class="muted">Coba tes penempatan dulu untuk tahu titik mulai.</p><button class="btn" id="goTes">Mulai Tes Penempatan</button></div>`}

    <div class="card">
      <h2>Level</h2>
      <div class="level-grid" style="margin-top:10px;">${levelCardsHtml()}</div>
    </div>
  `;
  document.getElementById("startAll").onclick = ()=>launch(ITEMS, "Semua level");
  const goTes = document.getElementById("goTes");
  if(goTes) goTes.onclick = ()=>{ currentTab="tes"; render(); };
  document.querySelectorAll(".level-card").forEach(el=>{
    el.onclick = ()=>{ currentTab="belajar"; openLevel(el.dataset.lv); };
  });
}

/* =========================================================
   REVIEW (SRS)
   ========================================================= */
function renderReview(){
  const scopes = [{id:"all", label:"Semua"}].concat(LEVELS.map(l=>({id:l.id, label:l.name})));
  const scopeItems = reviewScope==="all" ? ITEMS : itemsOfLevel(reviewScope);
  const {due, fresh} = splitScope(scopeItems);
  const label = reviewScope==="all" ? "Semua level" : LEVELS.find(l=>l.id===reviewScope).name;
  $main.innerHTML = `
    <div class="card">
      <h2>Review (Spaced Repetition)</h2>
      <p class="muted">Kartu yang kamu jawab benar akan muncul lagi dengan jeda makin panjang (10 menit → 1 → 3 → 7 → 14 → 30 hari). Kartu yang salah muncul lagi lebih cepat.</p>
    </div>
    <div class="section-tabs" id="scopeTabs">
      ${scopes.map(s=>`<button data-s="${s.id}" class="${s.id===reviewScope?'active':''}">${s.label}</button>`).join("")}
    </div>
    <div class="card">
      <div class="stat-row"><span>Jatuh tempo</span><b>${due.length}</b></div>
      <div class="stat-row"><span>Kartu baru</span><b>${fresh.length}</b></div>
      <div class="stat-row"><span>Dikuasai</span><b>${masteredOf(scopeItems)}/${scopeItems.length}</b></div>
      <div class="stat-row"><span>Progres</span><b>${pctOf(scopeItems)}%</b></div>
      ${pctBar(pctOf(scopeItems))}
      <button class="btn btn-block" id="startReview" style="margin-top:12px;">${due.length+fresh.length ? "Mulai Review" : "Latihan Ekstra"}</button>
    </div>
  `;
  document.querySelectorAll("#scopeTabs button").forEach(b=>{
    b.onclick = ()=>{ reviewScope = b.dataset.s; renderReview(); };
  });
  document.getElementById("startReview").onclick = ()=>launch(scopeItems, label);
}

/* =========================================================
   SESI KARTU
   ========================================================= */
function pickDistractors(pool, getLabel, correctLabel, n){
  const seen = new Set([correctLabel]); const out = [];
  shuffle(pool).forEach(p=>{
    const l = getLabel(p);
    if(out.length < n && !seen.has(l)){ seen.add(l); out.push(l); }
  });
  return out;
}
function buildCard(item){
  if(item.type==="kana"){
    const dir = (item.ambiguous || Math.random()<0.5) ? "read" : "pick";
    if(dir==="read"){
      const wrong = pickDistractors(item.pool, p=>p[0], item.romaji, 3);
      return {
        prompt:`<div class="big-kana jp">${item.kana}</div><div class="muted center">Bunyinya apa?</div>`,
        options: shuffle([{label:item.romaji, correct:true}].concat(wrong.map(l=>({label:l, correct:false})))),
        optClass:"", after:`${item.kana} dibaca "${item.romaji}"`,
      };
    }
    const wrong = pickDistractors(item.pool.filter(p=>p[0]!==item.romaji), p=>p[1], item.kana, 3);
    return {
      prompt:`<div class="big-romaji">${item.romaji}</div><div class="muted center">Pilih hurufnya</div>`,
      options: shuffle([{label:item.kana, correct:true}].concat(wrong.map(l=>({label:l, correct:false})))),
      optClass:"kana-opt jp", after:`"${item.romaji}" ditulis ${item.kana}`,
    };
  }
  if(item.type==="vocab"){
    const wrong = pickDistractors(item.pool, v=>v[2], item.meaning, 3);
    return {
      prompt:`<div class="big-word jp">${item.jp}</div><div class="muted center">Apa artinya?</div>`,
      options: shuffle([{label:item.meaning, correct:true}].concat(wrong.map(l=>({label:l, correct:false})))),
      optClass:"", after:`${item.jp} (${item.reading}) = ${item.meaning}`,
    };
  }
  return {
    prompt:`<div class="quiz-q jp">${item.q}</div>`,
    options: shuffle(item.options.map((o,i)=>({label:o, correct:i===item.answer}))),
    optClass:"jp", after:item.explain,
  };
}

function launch(scope, label){
  const {due, fresh} = splitScope(scope);
  const list = shuffle(due.slice(0,20).concat(fresh.slice(0,10)));
  if(list.length===0){ renderNothingDue(scope, label); return; }
  runSession(list, {scope, label, extra:false});
}
function launchExtra(scope, label){
  const picked = shuffle(scope).sort((a,b)=>boxOf(a)-boxOf(b)).slice(0,10);
  runSession(shuffle(picked), {scope, label, extra:true});
}
function renderNothingDue(scope, label){
  const dues = scope.map(i=>currentUser.srs[i.id]).filter(Boolean).map(e=>e.due);
  const next = dues.length ? Math.min.apply(null, dues) : null;
  $main.innerHTML = `
    <div class="card result-box">
      <div style="font-size:38px;">✅</div>
      <h2>Semua review selesai</h2>
      <p class="muted">${next ? `Kartu berikutnya jatuh tempo dalam ${relTime(next-Date.now())}.` : "Belum ada kartu di bagian ini."}</p>
      <p class="muted">Mau latihan lagi? Latihan ekstra tetap dihitung untuk target harian, tapi tidak mengubah jadwal SRS.</p>
      <button class="btn" id="extraBtn" style="margin-top:8px;">Latihan Ekstra (10 kartu)</button>
      <button class="btn secondary" id="backBtn" style="margin-top:8px;">Kembali</button>
    </div>`;
  document.getElementById("extraBtn").onclick = ()=>launchExtra(scope, label);
  document.getElementById("backBtn").onclick = ()=>render();
}

function runSession(items, opts){
  const queue = items.map(it=>({item:it, retry:false}));
  let pos = 0, firstTotal = 0, firstCorrect = 0;

  function showCard(){
    if(pos >= queue.length){ return showSummary(); }
    const entry = queue[pos];
    const item = entry.item;
    const card = buildCard(item);
    const sec = SECTIONS.find(s=>s.id===item.section);
    const blur = currentUser.settings.blur;
    $main.innerHTML = `
      <div class="card session-card">
        <div class="row between" style="margin-bottom:10px;">
          <span class="muted">${sec ? sec.name : ""}${entry.retry ? " · ulang" : ""}${opts.extra ? " · ekstra" : ""}</span>
          <span class="muted">${pos+1}/${queue.length}</span>
        </div>
        ${pctBar(Math.round(pos/queue.length*100))}
        <div class="prompt">${card.prompt}</div>
        <div class="choices ${blur?"blurred":""}" id="choices">
          ${card.options.map((o,i)=>`<button class="opt ${card.optClass}" data-i="${i}">${o.label}</button>`).join("")}
          ${blur ? `<button class="reveal" id="reveal">Coba ingat dulu, lalu ketuk untuk menampilkan pilihan</button>` : ""}
        </div>
        <div id="feedback"></div>
        <button class="skip-link" id="quitBtn">Keluar sesi</button>
      </div>`;
    const choices = document.getElementById("choices");
    if(blur){
      document.getElementById("reveal").onclick = ()=>{
        choices.classList.remove("blurred");
        document.getElementById("reveal").remove();
      };
    }
    document.getElementById("quitBtn").onclick = ()=>render();
    const btns = choices.querySelectorAll(".opt");
    btns.forEach(btn=>{
      btn.onclick = async ()=>{
        const chosen = card.options[parseInt(btn.dataset.i)];
        btns.forEach(b=>b.disabled = true);
        choices.classList.remove("blurred");
        const rv = document.getElementById("reveal"); if(rv) rv.remove();
        btns.forEach((b,i)=>{ if(card.options[i].correct) b.classList.add("correct"); });
        if(!chosen.correct) btn.classList.add("wrong");
        if(!entry.retry){ firstTotal++; if(chosen.correct) firstCorrect++; }
        if(!chosen.correct && !entry.retry) queue.push({item, retry:true});

        document.getElementById("feedback").innerHTML = `
          ${card.after ? `<div class="explain jp">${card.after}</div>` : ""}
          <button class="btn btn-block" id="nextBtn" style="margin-top:12px;">${pos+1<queue.length ? "Lanjut →" : "Selesai"}</button>`;
        document.getElementById("nextBtn").onclick = ()=>{ pos++; showCard(); };

        try{
          const wasMet = currentUser.daily.goalMet;
          const data = await api("/api/answer", {method:"POST", body:JSON.stringify({
            itemId:item.id, level:item.level, correct:chosen.correct, noSrs: entry.retry || opts.extra})});
          currentUser = data.user;
          updateHeader();
          if(!wasMet && currentUser.daily.goalMet) toast("Target harian tercapai! Streak aman 🔥");
        }catch(err){ toast("Gagal menyimpan jawaban: " + err.message); }
      };
    });
  }

  function showSummary(){
    const pct = firstTotal ? Math.round(firstCorrect/firstTotal*100) : 0;
    $main.innerHTML = `
      <div class="card result-box">
        <p class="muted">${opts.label}</p>
        <div class="result-score">${firstCorrect}/${firstTotal}</div>
        <p class="muted">Benar pada percobaan pertama (${pct}%)</p>
        <p style="margin-top:10px;">Progres bagian ini: <b>${pctOf(opts.scope)}%</b></p>
        ${pctBar(pctOf(opts.scope))}
        <div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button class="btn" id="againBtn">Sesi Lagi</button>
          <button class="btn secondary" id="doneBtn">Selesai</button>
        </div>
      </div>`;
    document.getElementById("againBtn").onclick = ()=> opts.extra ? launchExtra(opts.scope, opts.label) : launch(opts.scope, opts.label);
    document.getElementById("doneBtn").onclick = ()=>render();
  }
  showCard();
}

/* =========================================================
   BELAJAR
   ========================================================= */
function renderBelajarHome(){
  if(openLevelId){ renderLevelDetail(openLevelId); return; }
  $main.innerHTML = `
    <div class="card">
      <h2>Pilih Level</h2>
      <p class="muted">Baca materinya di sini, lalu latih lewat kartu SRS. Mulai dari Dasar jika baru belajar, atau sesuaikan dengan hasil tes penempatan.</p>
    </div>
    <div class="level-grid">${levelCardsHtml()}</div>`;
  document.querySelectorAll(".level-card").forEach(el=>{ el.onclick = ()=>openLevel(el.dataset.lv); });
}
function openLevel(id){ openLevelId = id; openGroupId = null; render(); }

function renderLevelDetail(id){
  const level = LEVELS.find(l=>l.id===id);
  if(id==="dasar"){ renderDasarDetail(); return; }
  if(openGroupId){ renderGroupDetail(level, openGroupId); return; }
  $main.innerHTML = `
    <button class="btn secondary" id="backBtn" style="margin-bottom:12px;">← Kembali</button>
    <div class="card">
      <h2>${level.name} — ${level.full}</h2>
      <p class="muted">Progres level: <b>${pctOf(itemsOfLevel(id))}%</b></p>
      ${pctBar(pctOf(itemsOfLevel(id)))}
    </div>
    ${level.groups.map(g=>{
      const items = itemsOfSection(level.id+"-"+g.id);
      const pct = pctOf(items);
      return `
      <div class="card" data-g="${g.id}" style="cursor:pointer;">
        <div class="row between">
          <div>
            <h2 style="margin-bottom:2px;">${g.name}</h2>
            <p class="muted" style="margin:0;">${g.vocab.length} kosakata · ${g.grammar.length} pola · ${items.length} kartu</p>
          </div>
          <div class="badge">${pct}%</div>
        </div>
        ${pctBar(pct)}
      </div>`;
    }).join("")}`;
  document.getElementById("backBtn").onclick = ()=>{ openLevelId=null; render(); };
  document.querySelectorAll("[data-g]").forEach(el=>{ el.onclick = ()=>{ openGroupId = el.dataset.g; render(); }; });
}

function renderGroupDetail(level, groupId){
  const g = level.groups.find(x=>x.id===groupId);
  const secId = level.id+"-"+g.id;
  const items = itemsOfSection(secId);
  $main.innerHTML = `
    <button class="btn secondary" id="backBtn" style="margin-bottom:12px;">← Kembali</button>
    <div class="card">
      <h2>${g.name}</h2>
      <p class="muted">Progres: <b>${pctOf(items)}%</b> · dikuasai ${masteredOf(items)}/${items.length} kartu</p>
      ${pctBar(pctOf(items))}
    </div>
    <div class="section-tabs" id="secTabs">
      <button class="active" data-s="vocab">Kosakata</button>
      <button data-s="grammar">Tata Bahasa</button>
      <button data-s="drill">Latihan</button>
    </div>
    <div id="secContent"></div>`;
  document.getElementById("backBtn").onclick = ()=>{ openGroupId=null; render(); };
  function renderSec(sec){
    document.querySelectorAll("#secTabs button").forEach(b=>b.classList.toggle("active", b.dataset.s===sec));
    const c = document.getElementById("secContent");
    if(sec==="vocab"){
      c.innerHTML = `<div class="card">${g.vocab.map(([jp,r,id])=>`
        <div class="vocab-item">
          <div><span class="vocab-jp jp">${jp}</span><span class="vocab-reading">${r}</span></div>
          <div class="vocab-id">${id}</div>
        </div>`).join("")}</div>`;
    } else if(sec==="grammar"){
      c.innerHTML = `<div class="card">${g.grammar.map(gr=>`
        <div class="gram-item">
          <div class="gram-pattern jp">${gr.p}</div>
          <p>${gr.note}</p>
          <div class="gram-ex"><span class="jp">${gr.ex}</span><br><span class="muted">${gr.exid}</span></div>
        </div>`).join("")}</div>`;
    } else {
      const {due, fresh} = splitScope(items);
      c.innerHTML = `<div class="card">
        <div class="stat-row"><span>Jatuh tempo</span><b>${due.length}</b></div>
        <div class="stat-row"><span>Kartu baru</span><b>${fresh.length}</b></div>
        <button class="btn btn-block" id="drillBtn" style="margin-top:12px;">${due.length+fresh.length ? "Mulai Latihan" : "Latihan Ekstra"}</button>
      </div>`;
      document.getElementById("drillBtn").onclick = ()=>launch(items, g.name);
    }
  }
  document.querySelectorAll("#secTabs button").forEach(b=>{ b.onclick = ()=>renderSec(b.dataset.s); });
  renderSec("vocab");
}

function renderDasarDetail(){
  $main.innerHTML = `
    <button class="btn secondary" id="backBtn" style="margin-bottom:12px;">← Kembali</button>
    <div class="card">
      <h2>Dasar — Hiragana &amp; Katakana</h2>
      <p class="muted">Progres: <b>${pctOf(itemsOfLevel("dasar"))}%</b></p>
      ${pctBar(pctOf(itemsOfLevel("dasar")))}
    </div>
    <div class="section-tabs" id="secTabs">
      <button class="active" data-s="hira">Hiragana</button>
      <button data-s="kata">Katakana</button>
    </div>
    <div id="secContent"></div>`;
  document.getElementById("backBtn").onclick = ()=>{ openLevelId=null; render(); };

  function kanaTable(rows, cols3){
    return `<div class="kana-grid ${cols3?'cols-3':''}">${rows.map(row=>row.map(c=>
      c ? `<div class="kana-cell"><div class="k jp">${c[1]}</div><div class="r">${c[0]}</div></div>` : `<div class="kana-cell empty"></div>`
    ).join("")).join("")}</div>`;
  }
  function drillRow(secId, label){
    const items = itemsOfSection(secId);
    const {due, fresh} = splitScope(items);
    return `
      <div class="row between" style="margin:12px 0 4px;">
        <span class="muted">Progres <b>${pctOf(items)}%</b> · ${due.length} jatuh tempo · ${fresh.length} baru</span>
        <button class="btn" data-drill="${secId}" data-label="${label}">Latihan</button>
      </div>${pctBar(pctOf(items))}`;
  }
  function renderSec(sec){
    document.querySelectorAll("#secTabs button").forEach(b=>b.classList.toggle("active", b.dataset.s===sec));
    const c = document.getElementById("secContent");
    const isHira = sec==="hira";
    const label = isHira ? "Hiragana" : "Katakana";
    const baseRows = isHira ? HIRAGANA_ROWS : KATAKANA_ROWS;
    const dakuRows = isHira ? DAKUTEN_HIRAGANA_ROWS : DAKUTEN_KATAKANA_ROWS;
    const handRows = isHira ? HANDAKUTEN_HIRAGANA_ROWS : HANDAKUTEN_KATAKANA_ROWS;
    const yoonRows = isHira ? YOON_HIRAGANA_ROWS : YOON_KATAKANA_ROWS;
    const prefix = "dasar-" + (isHira ? "hiragana" : "katakana");
    c.innerHTML = `
      <div class="card">
        <h2>${label} Dasar (Gojūon)</h2>
        <p class="muted">46 huruf pokok. Hafalkan dulu sebelum lanjut.</p>
        ${kanaTable(baseRows)}
        ${drillRow(prefix+"-base", label+" Dasar")}
      </div>
      <div class="card">
        <h2>Dakuten (゛) &amp; Handakuten (゜)</h2>
        <div class="kana-note">
          <b>Dakuten (濁点)</b>: tanda dua titik kecil di kanan atas yang membuat bunyi jadi bersuara, misalnya か (ka) → が (ga).
          <b>Handakuten (半濁点)</b>: tanda lingkaran kecil, hanya untuk baris は, mengubahnya jadi bunyi "p", misalnya は (ha) → ぱ (pa).
        </div>
        <div class="kana-subhead">Dakuten</div>
        ${kanaTable(dakuRows)}
        <div class="kana-subhead">Handakuten</div>
        ${kanaTable(handRows)}
        ${drillRow(prefix+"-dakuten", label+" Dakuten & Handakuten")}
      </div>
      <div class="card">
        <h2>Yōon (拗音)</h2>
        <div class="kana-note">
          <b>Yōon</b>: huruf baris i (き・し・ち・に・ひ・み・り, termasuk versi dakuten/handakuten) digabung dengan や・ゆ・よ kecil menjadi satu bunyi. Contoh: きゃ dibaca "kya", bukan "ki-ya".
        </div>
        ${kanaTable(yoonRows, true)}
        ${drillRow(prefix+"-yoon", label+" Yōon")}
      </div>`;
    c.querySelectorAll("[data-drill]").forEach(btn=>{
      btn.onclick = ()=>launch(itemsOfSection(btn.dataset.drill), btn.dataset.label);
    });
  }
  document.querySelectorAll("#secTabs button").forEach(b=>{ b.onclick = ()=>renderSec(b.dataset.s); });
  renderSec("hira");
}

/* =========================================================
   TES PENEMPATAN
   ========================================================= */
function renderTes(){
  const placement = currentUser.placement;
  $main.innerHTML = `
    <div class="card">
      <h2>Tes Penempatan</h2>
      <p class="muted">${PLACEMENT_TEST.length} soal campuran N5–N2 untuk memperkirakan level kamu. Hasilnya hanya titik awal, bukan sertifikasi, dan tidak mengubah jadwal SRS.</p>
      <button class="btn btn-block" id="startPlacement">Mulai Tes</button>
    </div>
    ${placement ? `
    <div class="card">
      <h2>Hasil Terakhir</h2>
      <p>Perkiraan level: <b style="color:var(--beni)">${placement.estLevel.toUpperCase()}</b></p>
      <p class="muted">Skor: ${placement.correct}/${placement.total} (${new Date(placement.ts).toLocaleDateString('id-ID')})</p>
    </div>` : ""}`;
  document.getElementById("startPlacement").onclick = runPlacementTest;
}

function runPlacementTest(){
  let idx = 0, correct = 0;
  const perLevel = {n5:{c:0,t:0}, n4:{c:0,t:0}, n3:{c:0,t:0}, n2:{c:0,t:0}};
  const total = PLACEMENT_TEST.length;
  function renderQ(){
    if(idx>=total){ finish(); return; }
    const q = PLACEMENT_TEST[idx];
    perLevel[q.level].t++;
    $main.innerHTML = `
      <div class="card">
        <p class="muted">Soal ${idx+1} dari ${total}</p>
        <div class="quiz-q jp">${q.q}</div>
        <div id="opts">${q.options.map((o,i)=>`<button class="opt jp" data-i="${i}">${o}</button>`).join("")}</div>
      </div>`;
    const optBtns = document.querySelectorAll(".opt");
    optBtns.forEach(btn=>{
      btn.onclick = ()=>{
        const chosen = parseInt(btn.dataset.i);
        optBtns.forEach(b=>b.disabled=true);
        if(chosen===q.answer){ btn.classList.add("correct"); correct++; perLevel[q.level].c++; }
        else { btn.classList.add("wrong"); optBtns[q.answer].classList.add("correct"); }
        const nextBtn = document.createElement("button");
        nextBtn.className="btn btn-block"; nextBtn.style.marginTop="12px";
        nextBtn.textContent = idx+1<total ? "Lanjut →" : "Lihat Hasil";
        nextBtn.onclick = ()=>{ idx++; renderQ(); };
        document.querySelector(".card").appendChild(nextBtn);
      };
    });
  }
  async function finish(){
    const order = ["n5","n4","n3","n2"];
    let est = "dasar";
    order.forEach(lv=>{ const s=perLevel[lv]; if(s.t>0 && s.c/s.t>=0.6) est=lv; });
    const result = {estLevel:est, correct, total, ts:Date.now(), perLevel};
    try{
      const data = await api("/api/placement", {method:"POST", body:JSON.stringify({result})});
      currentUser = data.user;
    }catch(e){ toast("Gagal menyimpan hasil tes"); }
    $main.innerHTML = `
      <div class="card result-box">
        <p class="muted">Perkiraan level kamu</p>
        <div class="result-score">${est.toUpperCase()}</div>
        <p style="margin-top:10px;">Skor total: ${correct}/${total}</p>
        <div style="text-align:left; margin-top:16px;">
          ${order.map(lv=>{ const s=perLevel[lv]; const p=s.t?Math.round(s.c/s.t*100):0;
            return `<p class="muted">${lv.toUpperCase()}: ${s.c}/${s.t} benar (${p}%)</p>`; }).join("")}
        </div>
        <button class="btn" id="goBelajar" style="margin-top:10px;">Mulai Belajar dari ${est==="dasar"?"Dasar":est.toUpperCase()}</button>
      </div>`;
    document.getElementById("goBelajar").onclick = ()=>{
      currentTab="belajar"; openLevelId = est; openGroupId = null; render();
    };
  }
  renderQ();
}

/* =========================================================
   STATISTIK
   ========================================================= */
function renderStatistik(){
  const st = currentUser.stats;
  const tot = st.total;
  const acc = tot.answers ? Math.round(tot.correct/tot.answers*100) : 0;
  const goals = [5,10,20,30,50];
  if(goals.indexOf(currentUser.settings.dailyGoal) < 0) goals.push(currentUser.settings.dailyGoal);
  goals.sort((a,b)=>a-b);
  $main.innerHTML = `
    <div class="card">
      <h2>Ringkasan</h2>
      <div class="stat-row"><span>Progres keseluruhan</span><b>${overallPct()}%</b></div>
      ${pctBar(overallPct())}
      <div class="stat-row" style="margin-top:8px;"><span>Kartu dikuasai</span><b>${masteredOf(ITEMS)}/${ITEMS.length}</b></div>
      <div class="stat-row"><span>Total jawaban</span><b>${tot.answers}</b></div>
      <div class="stat-row"><span>Akurasi</span><b>${acc}%</b></div>
      <div class="stat-row"><span>Streak</span><b>${currentUser.streak.count} hari (rekor ${currentUser.streak.longest})</b></div>
    </div>

    ${LEVELS.map(l=>{
      const items = itemsOfLevel(l.id);
      const lv = st.byLevel[l.id] || {answers:0, correct:0};
      const lacc = lv.answers ? Math.round(lv.correct/lv.answers*100) : null;
      const secs = sectionsOfLevel(l.id);
      return `
      <div class="card">
        <div class="row between">
          <h2 style="margin:0;">${l.name} — ${l.full}</h2>
          <span class="badge">${pctOf(items)}%</span>
        </div>
        ${pctBar(pctOf(items))}
        <p class="muted" style="margin:6px 0;">Dikuasai ${masteredOf(items)}/${items.length} · akurasi ${lacc===null ? "—" : lacc+"%"} (${lv.answers} jawaban)</p>
        ${secs.map(s=>`<div class="stat-row"><span style="font-size:13.5px;">${s.name}</span><span class="muted">${pctOf(itemsOfSection(s.id))}%</span></div>`).join("")}
      </div>`;
    }).join("")}

    <div class="card">
      <h2>Pengaturan</h2>
      <div class="stat-row"><span>Target harian (jawaban)</span>
        <select id="goalSel">${goals.map(g=>`<option value="${g}" ${g===currentUser.settings.dailyGoal?"selected":""}>${g}</option>`).join("")}</select>
      </div>
      <label class="stat-row" style="cursor:pointer;"><span>Blur pilihan sampai diketuk</span>
        <input type="checkbox" id="blurChk" ${currentUser.settings.blur?"checked":""}>
      </label>
      <p class="muted" style="margin-top:6px;">Streak bertambah saat target harian tercapai. Melewatkan satu hari diselamatkan otomatis oleh freeze (maks. sekali per 7 hari).</p>
    </div>`;
  document.getElementById("goalSel").onchange = async (e)=>{
    const data = await api("/api/settings", {method:"POST", body:JSON.stringify({dailyGoal:parseInt(e.target.value)})});
    currentUser = data.user; updateHeader(); toast("Target harian diperbarui");
  };
  document.getElementById("blurChk").onchange = async (e)=>{
    const data = await api("/api/settings", {method:"POST", body:JSON.stringify({blur:e.target.checked})});
    currentUser = data.user;
  };
}

/* =========================================================
   INIT
   ========================================================= */
(async function init(){
  try{
    const data = await api("/api/me");
    if(data.user) onAuthed(data.user);
  }catch(e){ /* belum login */ }
})();
