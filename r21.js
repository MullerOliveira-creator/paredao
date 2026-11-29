/* Paredão Player — rodada 21: sincronia com o Spotify
   - Trocou de música no celular, no app do Spotify ou em outro lugar: o Paredão percebe em até 10 s (antes, até 25 s).
   - Com a letra na tela, confere a cada 6 s.
   - Com a janelinha flutuante, o mini player ou o programa do Windows na frente, a consulta continua mesmo
     com a aba do site escondida (antes ela parava, e a janelinha ficava presa na música anterior).
   - Voltou para a aba ou para a janelinha: confere na hora. */
(function () {
  const dpw = () => window.documentPictureInPicture && documentPictureInPicture.window;
  window.PD_KEEP = () => !!(dpw() || document.pictureInPictureElement || /ParedaoDesk/.test(navigator.userAgent) || (document.getElementById("stg") && document.getElementById("stg").classList.contains("on")));
  const kick = () => { try { if (window.SPOT && SPOT.on) SPOT.kickAt = Date.now() + 150; } catch (e) {} };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
  addEventListener("focus", kick);
  // a janelinha (Document PiP) fica visível mesmo com a aba escondida, e o navegador não desacelera os relógios dela:
  // o relógio da consulta passa a bater por ela
  setInterval(() => {
    const w = dpw(); if (!w || w._pd21) return; w._pd21 = 1;
    try {
      w.setInterval(() => { if (document.hidden && window.PD_POLL) PD_POLL(); }, 1000);
      w.addEventListener("focus", kick); w.document.addEventListener("pointerdown", kick, true);
    } catch (e) {}
    kick();
  }, 700);
})();

/* ---------- faces do cubo: "Sobre você e o artista" (uma face só) e o Termômetro no lugar que sobrou ----------
   Sobre você: vem do seu histórico completo do Spotify (o arquivo que o Spotify manda por e-mail).
   Enquanto ele não for importado, a face mostra um EXEMPLO, marcado como exemplo. */
(function () {
  const faces = [...document.querySelectorAll("#cu > .f")]; if (faces.length < 6) return;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { you: ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'), art: ico('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'), th: ico('<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>') };
  const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s*[\(\[-].*$/, "").replace(/[^a-z0-9]+/g, " ").trim();

  /* --- face 5: as duas partes --- */
  const F5 = faces[5], F4 = faces[4];
  const xa = F5.querySelector(".xf"), h5 = F5.querySelector("h4.fh"); if (!xa) return;
  if (h5) h5.style.display = "none";
  const box = document.createElement("div"); box.className = "xf xf21";
  box.innerHTML = `<div class="sh21">${I.you}Sobre você</div><div id="you21"></div><div class="sh21 sep">${I.art}Sobre o artista</div>`;
  F5.appendChild(box); box.appendChild(xa); xa.classList.add("xa21");

  /* --- face 4: Termômetro (exemplo até as fontes reais entrarem) --- */
  [...F4.children].forEach(c => { if (!c.classList.contains("tg")) c.style.display = "none"; });
  const t4 = document.createElement("div"); t4.className = "xf xf21"; F4.appendChild(t4);

  /* --- histórico importado --- */
  const LS = "pd_shist";
  let HX = null; try { HX = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
  function findTrack() {
    if (!HX) return null;
    let uri = ""; try { const m = SPOT && SPOT.SP && SPOT.SP[S.i]; uri = m && m.uri || ""; } catch (e) {}
    const k = T[S.i] ? norm(T[S.i][0]) + "|" + norm(String(T[S.i][1]).split(",")[0]) : "";
    const id = (uri && HX.u[uri] != null) ? HX.u[uri] : (HX.k[k] != null ? HX.k[k] : -1);
    if (id < 0) return { none: true };
    const r = HX.t[id]; return { n: r[0], f: r[1] * 1000, min: r[2], h: r[3] ? r[3].split(".").map(Number) : null, rank: r[4] };
  }
  const DEMO = { demo: true, n: 137, f: Date.UTC(2019, 2, 14, 2, 12), min: 412, rank: 23, h: [2, 1, 0, 0, 0, 0, 0, 1, 2, 3, 2, 2, 4, 3, 2, 3, 4, 6, 9, 12, 15, 18, 14, 7] };
  let lastY = "";
  function renderYou() {
    const el = document.getElementById("you21"); if (!el) return;
    let d = findTrack(); const hasFile = !!HX;
    if (!d || d.none) d = d && d.none ? { none: true } : DEMO;
    const key = S.i + "|" + JSON.stringify(d) + hasFile; if (key === lastY) return; lastY = key;
    if (d.none) { el.innerHTML = `<div class="xk">Essa ainda não aparece no seu histórico do Spotify: é novidade para você.</div>${btn(hasFile)}`; return; }
    const f = new Date(d.f), mx = d.h ? Math.max(1, ...d.h) : 1, hh = Math.floor(d.min / 60), mm = d.min % 60;
    el.innerHTML = (d.demo ? `<div class="demo21">Exemplo · importe seu histórico para ver o seu</div>` : "") +
      `<div class="hst">
        <div><b>${d.n}</b><span>vezes que você ouviu</span></div>
        <div><b>${f.getDate()} ${MES[f.getMonth()]} <small>${f.getFullYear()}</small></b><span>a primeira vez</span></div>
        <div><b>${hh ? hh + "h" + String(mm).padStart(2, "0") : mm + " min"}</b><span>ouvindo essa</span></div>
        ${d.rank ? `<div><b>#${d.rank}</b><span>das suas mais ouvidas</span></div>` : ""}
      </div>` +
      (d.h ? `<div class="hbars">${d.h.map((v, i) => `<i style="--v:${(v / mx).toFixed(2)}" title="${i}h"></i>`).join("")}</div><div class="hax"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div>` : "") +
      btn(hasFile);
  }
  const btn = has => `<button type="button" class="imp21" data-imp21="1">${has ? "Atualizar meu histórico" : "Importar meu histórico do Spotify"}</button>`;

  /* --- importar: aceita o .zip que o Spotify manda ou os arquivos Streaming_History_Audio_*.json --- */
  const inp = document.createElement("input"); inp.type = "file"; inp.multiple = true; inp.accept = ".zip,.json,application/zip,application/json"; inp.style.display = "none"; document.body.appendChild(inp);
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-imp21]")) { e.stopPropagation(); e.preventDefault(); inp.value = ""; inp.click(); } }, true);
  async function unzip(buf) {
    const v = new DataView(buf), out = []; let i = buf.byteLength - 22;
    while (i > 0 && v.getUint32(i, true) !== 0x06054b50) i--; if (i <= 0) return out;
    let p = v.getUint32(i + 16, true); const n = v.getUint16(i + 10, true);
    for (let k = 0; k < n; k++) {
      const meth = v.getUint16(p + 10, true), csz = v.getUint32(p + 20, true), fl = v.getUint16(p + 28, true), el = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      const name = new TextDecoder().decode(new Uint8Array(buf, p + 46, fl)); p += 46 + fl + el + cl;
      if (!/Streaming_History_Audio.*\.json$/i.test(name) && !/StreamingHistory_?music.*\.json$/i.test(name)) continue;
      const lo = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), data = new Uint8Array(buf, lo, csz);
      let txt; if (meth === 0) txt = new TextDecoder().decode(data);
      else txt = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
      out.push(txt);
    }
    return out;
  }
  inp.addEventListener("change", async () => {
    const files = [...inp.files]; if (!files.length) return;
    const say2 = m => { try { say(m); } catch (e) {} };
    say2("Lendo seu histórico…");
    try {
      const texts = [];
      for (const f of files) { if (/\.zip$/i.test(f.name)) texts.push(...await unzip(await f.arrayBuffer())); else texts.push(await f.text()); }
      const agg = new Map();
      for (const t of texts) { let a; try { a = JSON.parse(t); } catch (e) { continue; } if (!Array.isArray(a)) continue;
        for (const r of a) {
          const name = r.master_metadata_track_name || r.trackName, art = r.master_metadata_album_artist_name || r.artistName, ms = r.ms_played != null ? r.ms_played : r.msPlayed;
          if (!name || !art || !(ms >= 30000)) continue;
          const ts = Date.parse(r.ts || (r.endTime ? r.endTime.replace(" ", "T") + "Z" : "")); if (!ts) continue;
          const k = norm(name) + "|" + norm(art); let o = agg.get(k);
          if (!o) { o = { n: 0, f: ts, ms: 0, h: Array(24).fill(0), u: r.spotify_track_uri || "" }; agg.set(k, o); }
          o.n++; o.ms += ms; if (ts < o.f) o.f = ts; o.h[new Date(ts).getHours()]++; if (!o.u && r.spotify_track_uri) o.u = r.spotify_track_uri;
        } }
      if (!agg.size) { say2("Não achei músicas nesse arquivo. Use o .zip do Spotify (Histórico de streaming estendido)."); return; }
      const arr = [...agg.entries()].sort((a, b) => b[1].n - a[1].n);
      const H = { v: 1, at: Date.now(), t: [], k: {}, u: {} };
      arr.forEach(([k, o], i) => { H.k[k] = i; if (o.u) H.u[o.u] = i; H.t.push([o.n, Math.round(o.f / 1000), Math.round(o.ms / 60000), o.n >= 3 ? o.h.join(".") : "", i + 1]); });
      try { localStorage.setItem(LS, JSON.stringify(H)); } catch (e) { H.t.forEach(r => r[3] = ""); localStorage.setItem(LS, JSON.stringify(H)); }
      HX = H; lastY = "";
      say2(`Histórico importado: ${arr.length} músicas, desde ${new Date(Math.min(...arr.map(x => x[1].f))).getFullYear()}.`);
    } catch (e) { say2("Não consegui ler o arquivo do histórico."); }
  });

  /* --- Termômetro (exemplo) --- */
  function renderTh() {
    if (t4._d) return; t4._d = 1;
    const bar = (l, v, s) => `<div class="tb21"><span>${l}</span><i style="--v:${v}"></i><b>${s}</b></div>`;
    t4.innerHTML = `<div class="sh21">${I.th}Termômetro da música</div><div class="demo21">Exemplo · dados reais em breve</div>` +
      bar("Dançabilidade", .82, "82%") + bar("Energia", .74, "74%") + bar("Alto astral", .68, "68%") +
      `<div class="hst"><div><b>104</b><span>BPM</span></div><div><b>Pra cima</b><span>clima</span></div></div>` +
      `<div class="sh21 sep">🌎 Onde ela está bombando</div>` +
      [["🇧🇷", "Brasil", 3], ["🇵🇹", "Portugal", 12], ["🇲🇽", "México", 27], ["🇪🇸", "Espanha", 41]].map(([f, n, p]) => `<div class="xrow"><span>${f} ${n}</span><b>#${p}</b></div>`).join("");
  }
  setInterval(() => { try { renderYou(); renderTh(); } catch (e) {} }, 500);
})();

/* ---------- 1ª carga: nada do fundo azul listrado antigo; a página aparece já na cor que você escolheu ---------- */
(function () { const go = () => requestAnimationFrame(() => document.documentElement.classList.remove("thpend")); if (document.readyState === "complete") go(); else addEventListener("load", go); setTimeout(go, 600); })();

/* ---------- letra em tela cheia: sinais de que dá para virar para os lados ----------
   Nas 4 bordas da janela, setinhas de luz bem pálidas acendem em sequência, como uma onda indo para fora,
   de vez em quando (e logo que a letra abre). Chegou o mouse perto de uma borda, aquela acende mais.
   Tocar/clicar nelas vira o cubo para aquele lado; arrastar continua funcionando em qualquer lugar. */
(function () {
  const B = document.body, wrap = document.createElement("div"); wrap.id = "eh21"; wrap.setAttribute("aria-hidden", "true");
  const sides = { l: [0, 90], r: [0, -90], u: [90, 0], d: [-90, 0] };
  wrap.innerHTML = Object.keys(sides).map(k => `<button type="button" class="eh ${k}" data-eh="${k}" tabindex="-1"><i><b></b><b></b><b></b></i></button>`).join("");
  B.appendChild(wrap);
  wrap.addEventListener("click", e => { const b = e.target.closest("[data-eh]"); if (!b) return; e.stopPropagation(); const [x, y] = sides[b.dataset.eh]; try { turn(x, y); } catch (er) {} });
  // posição: lados no meio da altura; cima logo abaixo das bolinhas; baixo logo acima dos botões de tocar
  setInterval(() => {
    const on = B.classList.contains("holo"); wrap.classList.toggle("on", on); if (!on) return;
    const fd = document.getElementById("fdots"), tr = document.querySelector("#stage .tr");
    const top = fd ? fd.getBoundingClientRect().bottom + 6 : 70, bot = tr ? tr.getBoundingClientRect().top - 44 : innerHeight - 140;
    wrap.style.setProperty("--ehu", top + "px"); wrap.style.setProperty("--ehd", bot + "px");
  }, 300);
  // onda de tempos em tempos, e mais forte logo que a letra abre
  let was = false;
  setInterval(() => { const on = B.classList.contains("holo"); if (on && !was) { wrap.classList.remove("wave"); void wrap.offsetWidth; wrap.classList.add("wave"); } was = on; }, 200);
  setInterval(() => { if (!B.classList.contains("holo")) return; wrap.classList.remove("wave"); void wrap.offsetWidth; wrap.classList.add("wave"); }, 9000);
  addEventListener("mousemove", e => {
    if (!B.classList.contains("holo")) return; const W = innerWidth, H = innerHeight, m = Math.min(160, W * .12);
    wrap.querySelector(".l").classList.toggle("near", e.clientX < m); wrap.querySelector(".r").classList.toggle("near", e.clientX > W - m);
    wrap.querySelector(".u").classList.toggle("near", e.clientY < H * .2 && Math.abs(e.clientX - W / 2) < W * .25);
    wrap.querySelector(".d").classList.toggle("near", e.clientY > H * .62 && e.clientY < H - 110 && Math.abs(e.clientX - W / 2) < W * .25);
  });
})();

/* ---------- fundo da letra = o mesmo fundo do cubo do player (copiado da face, ampliado) ---------- */
(function () {
  const h = document.getElementById("holo"); if (!h) return;
  const P = ["background-image", "background-color", "box-shadow", "backdrop-filter", "-webkit-backdrop-filter"];
  let was = "";
  setInterval(() => {
    const on = document.body.classList.contains("holo") && document.body.dataset.hl === "cubo";
    if (!on) { if (was) { P.forEach(p => h.style.removeProperty(p)); was = ""; } return; }
    const f = document.querySelector("#cu > .f"); if (!f) return;
    const c = getComputedStyle(f), v = P.map(p => c.getPropertyValue(p)).join("|"); if (v === was) return; was = v;
    P.forEach(p => { let x = c.getPropertyValue(p); if (!x) return; if (p === "opacity") x = Math.max(.85, parseFloat(x) || 1); h.style.setProperty(p, String(x), "important"); });
  }, 400);
})();

/* ---------- programa do Windows: barrinha vira um botão de menu; barrinha some de verdade; letra em cima ou embaixo ---------- */
(function () {
  const de = document.documentElement;
  const desk = () => de.classList.contains("desk"), full = () => de.classList.contains("deskfull");
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };
  if (LS("pd_dlyp") === "t") de.classList.add("dlytop");
  let bar = null, panel = null, mb = null, open = false, lastMove = 0, mx = -1, my = -1;
  const ICM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="s" d="M5 7h14M5 12h14M5 17h14"/></svg>';
  function build() {
    bar = document.getElementById("dtb"); if (!bar) return false;
    if (!mb) {
      mb = document.createElement("button"); mb.type = "button"; mb.className = "mb21"; mb.title = "Menu"; mb.innerHTML = ICM;
      panel = document.createElement("div"); panel.className = "dm21";
      const dh = bar.querySelector(".dh"); bar.insertBefore(mb, dh ? dh.nextSibling : bar.firstChild); bar.appendChild(panel);
      mb.addEventListener("click", e => { e.stopPropagation(); setOpen(!open); });
    }
    // tudo que não é o arrastar nem o menu vai para dentro do menu (os cliques continuam funcionando: são tratados na barrinha)
    [...bar.children].forEach(c => { if (c === mb || c === panel || c.classList.contains("dh")) return; panel.appendChild(c); });
    return true;
  }
  function setOpen(v) {
    open = v; if (!panel) return; bar.classList.toggle("open21", v); mb.classList.toggle("on", v);
    window.PD_DX = v ? () => ({ w: 230, h: panel.offsetHeight + 20 }) : null;
    try { window.PD_FIT && PD_FIT(); } catch (e) {}
    if (v) bar.classList.add("vis");
  }
  setInterval(build, 600);
  document.addEventListener("pointerdown", e => { if (open && !(e.target.closest && e.target.closest("#dtb"))) setOpen(false); }, true);
  // fechar o menu depois de escolher (menos no volume)
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".dm21 [data-d],.dm21 [data-dnd]"); if (b && !/^(mn|pl)$/.test(b.dataset.d || "")) setTimeout(() => setOpen(false), 120); });
  // letra: embaixo → em cima → desligada → embaixo
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#dtb [data-d=ly]"); if (!b) return;
    const on = LS("pd_dly") !== "0", top = de.classList.contains("dlytop");
    if (on && !top) { e.stopImmediatePropagation(); e.preventDefault(); de.classList.add("dlytop"); LS("pd_dlyp", "t"); setTimeout(() => { try { PD_FIT && PD_FIT(); } catch (er) {} }, 300); }
    else if (on && top) { de.classList.remove("dlytop"); LS("pd_dlyp", "b"); } // o r13 desliga
  }, true);
  setInterval(() => { const b = document.querySelector("#dtb [data-d=ly]"); if (!b) return; const on = LS("pd_dly") !== "0"; b.dataset.st = !on ? "off" : de.classList.contains("dlytop") ? "top" : "bot"; }, 500);
  // aparecer e sumir: só perto do mini player (ou no topo, no player completo); some sozinha se o mouse parar de mandar sinal
  function near(x, y) {
    if (full()) return y < 70 && Math.abs(x - innerWidth / 2) < 260;
    const stg = document.getElementById("stg"), pad = 26;
    return [stg && stg.getBoundingClientRect(), bar && bar.getBoundingClientRect()].some(r => r && r.width && x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad);
  }
  addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; lastMove = performance.now(); }, true);
  setInterval(() => {
    if (!bar || !(desk() || full())) return;
    const idle = performance.now() - lastMove > 2200;
    // menu aberto e o mouse foi embora (ou parou longe): fecha sozinho
    if (open) { const pr = panel && panel.getBoundingClientRect(), inP = pr && mx > pr.left - 30 && mx < pr.right + 30 && my > pr.top - 50 && my < pr.bottom + 30; if (!inP && !near(mx, my) && (idle || performance.now() - (bar._o21 || 0) > 1500)) setOpen(false); else bar._o21 = performance.now(); }
    const show = open || (!idle && near(mx, my));
    bar.classList.toggle("vis", show); bar.classList.toggle("hid21", !show);
  }, 150);
  // não perturbe: tocar nas barrinhas só sai do modo (não deixa o toque chegar no mini player e trocar de música)
  ["pointerdown", "pointerup", "pointermove", "click"].forEach(t => addEventListener(t, e => {
    const stg = document.getElementById("stg"); if (!stg || !stg.classList.contains("dnd") || !(e.target.closest && e.target.closest("#stg"))) return;
    if (t === "pointerdown" && desk() && !(e.target.closest("#dndq"))) return; // arrastar a janela continua
    e.stopImmediatePropagation(); if (t !== "pointermove") e.preventDefault();
    if (t === "click" && e.target.closest("#dndq")) { try { PD_DND(false); } catch (er) {} }
  }, true));
})();

/* ---------- mini player novo: "Cartão do cubo" ----------
   A face do cubo em 2D, como um cartão que vira: Capa → Letra → Próximas. Setinhas (ou arrastar) viram o cartão. */
(function () {
  const stg = document.getElementById("stg"); if (!stg || !window.STAGE || !STAGE.tpl) return;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const IC = window.PD_IC || {};
  const B = (a, c) => `<button type="button" class="sab ${c || ""}" data-sa="${a}" aria-label="${a}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[a] || ""}</svg></button>`;
  const NAMES = ["Capa", "Letra", "Próximas"];
  STAGE.tpl.cartao = `<div class="ct21"><div class="ctc"><div class="ctb"></div></div><div class="ctn"><button type="button" class="ctv" data-ctv="-1" aria-label="Face anterior">‹</button><span class="ctd"></span><button type="button" class="ctv" data-ctv="1" aria-label="Próxima face">›</button></div><div class="ctk">${B("pv")}${B("pp", "big")}${B("nx")}</div></div>`;
  if (!STAGE.list.some(s => s[0] === "cartao")) STAGE.list.push(["cartao", "Cartão do cubo"]);
  let face = 1; try { face = +(localStorage.getItem("pd_ct21") || 1) % 3; } catch (e) {}
  let key = "";
  const nextList = () => { try { if (S.ql.length) return S.ql.slice(0, 3); const o = []; let k = S.i; for (let i = 0; i < 3; i++) { k = stepI(k, 1); o.push(k); } return o; } catch (e) { return []; } };
  function html() {
    const k = S.i; if (k == null || !T[k]) return "";
    if (face === 0) return `<i class="ctcv" style="background-image:url(${art(k).u})"></i><b>${esc(T[k][0])}</b><small>${esc(T[k][1])}</small>`;
    if (face === 1) { const h2 = document.querySelector("#bigly h2"), p = document.querySelectorAll("#bigly p"); const cur = h2 && h2.textContent.trim() ? h2.innerHTML : esc(T[k][0]); const nx = p.length ? p[p.length - 1].textContent : ""; return `<div class="ctl">${cur}</div>${nx ? `<small class="ctnx">${esc(nx)}</small>` : ""}`; }
    return `<div class="ctq">${nextList().map(i => T[i] ? `<div><i style="background-image:url(${art(i).u})"></i><span><b>${esc(T[i][0])}</b><small>${esc(T[i][1])}</small></span></div>` : "").join("")}</div>`;
  }
  function render(force) {
    if (stg.dataset.st !== "cartao") return;
    const b = stg.querySelector(".ctb"), d = stg.querySelector(".ctd"); if (!b) return;
    const h = html(), k2 = face + "|" + h; if (!force && k2 === key) return; key = k2; b.innerHTML = h; b.dataset.f = face;
    if (d) d.innerHTML = NAMES.map((n, i) => `<i class="${i === face ? "on" : ""}" title="${n}"></i>`).join("") + `<em>${NAMES[face]}</em>`;
  }
  function flip(dir) {
    const c = stg.querySelector(".ctc"); if (!c || c._b) return; c._b = 1;
    c.style.setProperty("--fd", dir); c.classList.remove("in"); c.classList.add("out");
    setTimeout(() => { face = (face + dir + 3) % 3; try { localStorage.setItem("pd_ct21", face); } catch (e) {} render(true); c.classList.remove("out"); void c.offsetWidth; c.classList.add("in"); setTimeout(() => { c._b = 0; }, 260); }, 190);
  }
  ["pointerdown", "pointerup"].forEach(t => stg.addEventListener(t, e => { if (e.target.closest(".ctv")) e.stopPropagation(); }, true));
  stg.addEventListener("click", e => { const v = e.target.closest(".ctv"); if (!v) return; e.stopPropagation(); e.preventDefault(); flip(+v.dataset.ctv); }, true);
  // arrastar o cartão para o lado vira (no navegador; no Windows arrastar move a janela)
  let sx = null;
  stg.addEventListener("pointerdown", e => { if (stg.dataset.st === "cartao" && e.target.closest(".ctc")) sx = e.clientX; }, true);
  stg.addEventListener("pointerup", e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) flip(dx < 0 ? 1 : -1); }, true);
  setInterval(() => render(false), 250);
  // a escolha aparece na lista do Modo palco (o r16 desenha a grade a partir de STAGE.list)
  if (STAGE.v0 === "cartao" && STAGE.cur() !== "cartao") STAGE.set("cartao");
})();
