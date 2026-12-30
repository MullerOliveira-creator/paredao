/* Paredão Player — rodada 26: tela de início do programa do Windows
   Sem música tocando, o programa abre num cartão do Paredão (logo, Pesquisar, Explorar), que nasce de uma pílula de
   pesquisa. Tocou uma música (aqui ou em outro aparelho), vira o mini player. O menu ☰ ganha "Início" para voltar. */
(function () {
  if (!window.paredaoDesk && !/ParedaoDesk\//.test(navigator.userAgent)) return;
  const de = document.documentElement, stg = document.getElementById("stg"); if (!stg) return;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const sf = document.getElementById("sf"), res = document.getElementById("res"), sq = document.getElementById("sq");
  const home = sf && { p: sf.parentNode, n: sf.nextSibling }, homeR = res && { p: res.parentNode, n: res.nextSibling };
  const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;
  const LUPA = "M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 20 20", BUS = "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM15.5 8.5l-2 5-5 2 2-5z", VOLTA = "M15 6l-6 6 6 6";
  const PH26 = "Hora do Show! O que vai tocar agora?"; // lido por leitores de tela; na caixa aparece em duas linhas (.ph26)
  const box = document.createElement("div"); box.id = "ds26";
  box.innerHTML = `<div class="dsc"><div class="glow"></div>` +
    `<div class="top"><button type="button" class="bk" data-ds="h" title="Voltar">${I(VOLTA)}</button><img class="lg" src="marca.webp" alt="Paredão"></div>` +
    `<div class="act"><button type="button" data-ds="s" class="lupa26" aria-label="Pesquisar">${(document.querySelector("#sf .lens") || {}).innerHTML || I(LUPA)}</button><button type="button" data-ds="e" class="xp26">${(document.querySelector("#exp") || {}).innerHTML || I(BUS) + "<span>Explorar</span>"}</button></div>` +
    `<div class="sx"><div class="sxh"><span class="ph26" aria-hidden="true">Hora do Show!<br>O que vai tocar agora?</span></div><div class="ds26l"></div></div>` +
    `<div class="pill">${I(LUPA)}<span>Pesquisar…</span></div><div class="lgin" hidden><span>Entre no Spotify para tocar qualquer música</span><button type="button" data-ds="cf">Entrar</button></div></div>`;
  stg.appendChild(box);
  const card = box.querySelector(".dsc"), sx = box.querySelector(".sx"), sxh = box.querySelector(".sxh"), list = box.querySelector(".ds26l");
  let mode = "h", on = false;
  const spOn = () => !!(window.SPOT && SPOT.on);
  function putSearch(inCard) {
    if (!sf || !res) return;
    if (inCard) { if (sf.parentNode !== sxh) { sxh.appendChild(sf); list.appendChild(res); } }
    else if (sf.parentNode === sxh) { home.p.insertBefore(sf, home.n && home.n.parentNode === home.p ? home.n : null); homeR.p.insertBefore(res, homeR.n && homeR.n.parentNode === homeR.p ? homeR.n : null); }
  }
  function setMode(m) {
    mode = m; card.dataset.m = m;
    if (m === "s") { putSearch(true); res.innerHTML = ""; if (sq) { sq.value = ""; sq.placeholder = PH26; setTimeout(() => sq.focus(), 260); } }
    else if (m === "e") { putSearch(true); explore(); }
    box.querySelector(".lgin").hidden = spOn() || m === "h";
  }
  function explore() {
    // descobertas: o que você ouve + o que está em alta e parecido (Deezer), misturado a cada abertura
    let ks = [];
    try { ks = (typeof REC !== "undefined" ? REC.slice() : []).sort(() => Math.random() - .5).slice(0, 6); } catch (e) {}
    try { const raw = JSON.parse(localStorage.getItem("pd_disc23") || "null"); const P = raw && raw.l ? raw.l.slice().sort(() => Math.random() - .5).slice(0, 6) : [];
      if (window.PD_PEND) P.forEach(o => { const i = PD_PEND(o); if (i >= 0 && !ks.includes(i)) ks.push(i); }); } catch (e) {}
    if (!ks.length && typeof T !== "undefined") ks = T.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 8);
    ks = ks.sort(() => Math.random() - .5).slice(0, 10);
    if (sq) { sq.value = ""; sq.placeholder = PH26; }
    res.innerHTML = `<p class="lbl">Descobertas para você</p>` + ks.map(i => { let u = ""; try { u = art(i).u; } catch (e) {} const t = T[i] || ["", ""];
      return `<button type="button" data-k="${i}"><i style="background-image:url(${u})"></i><span><b>${esc(t[0])}</b><small>${esc(t[1])}</small></span></button>`; }).join("");
  }
  // 28/12: "Início" apertado com música tocando voltava sozinho para o mini player em menos de 1 s (o vigia abaixo via a música e saía).
  // Agora o vigia só sai do início quando uma música COMEÇA (troca de faixa ou dá play) depois que você entrou nele.
  let auto = true, key0 = "";
  const nowKey = () => { try { return (typeof S !== "undefined" ? S.i + ":" + (S.p ? 1 : 0) : ""); } catch (e) { return ""; } };
  function enter(first) {
    auto = !!first; key0 = nowKey();
    on = true; de.classList.add("dstart"); setMode("h");
    card.classList.remove("born"); void card.offsetWidth; card.classList.add("born");
    try { window.PD_FIT && PD_FIT(); } catch (e) {}
  }
  function leave() {
    if (!on) return; on = false; putSearch(false); if (sq) sq.placeholder = "Busque sua música, artista...";
    de.classList.remove("dstart"); try { window.PD_FIT && PD_FIT(); } catch (e) {}
  }
  // botões, busca e lista do cartão: o toque fica com eles (o mini player da página prende o ponteiro para arrastar)
  box.addEventListener("pointerdown", e => { if (e.target.closest("button,input,#res,.ds26l")) e.stopPropagation(); });
  window.PD_START = { enter, leave, get on() { return on; } };
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-ds]");
    if (b) { e.stopPropagation(); const d = b.dataset.ds;
      if (d === "cf") { const c = document.querySelector("#dtb [data-d=cf]"); if (c) c.click(); return; }
      setMode(d); return; }
    if (e.target.closest("#res [data-k]")) setTimeout(leave, 350); // escolheu: o mini player assume
  });
  // começa no cartão; se já houver música tocando (aqui ou em outro aparelho), vai direto para o mini player
  enter(true);
  let t0 = performance.now();
  setInterval(() => {
    if (!on) return;
    const playing = !!(typeof S !== "undefined" && S.p) && spOn();
    if (playing && mode === "h" && (auto || nowKey() !== key0)) leave();
  }, 700);
  // deixar o player completo devolve a busca para o lugar dela
  new MutationObserver(() => { if (de.classList.contains("deskfull")) putSearch(false); else if (on && mode !== "h") putSearch(true); }).observe(de, { attributes: true, attributeFilter: ["class"] });
  // menu ☰: Início
  setInterval(() => {
    const panel = document.querySelector("#dtb .dm21"); if (!panel || panel.querySelector("[data-d26]")) return;
    const b = document.createElement("button"); b.type = "button"; b.dataset.d26 = "h"; b.title = "Início"; b.innerHTML = I("M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z");
    b.addEventListener("click", e => { e.stopPropagation(); if (de.classList.contains("deskfull")) { const c = document.querySelector("#dtb [data-d=cf]"); if (c) c.click(); } enter(); const m = document.querySelector("#dtb.open21 .mb21"); if (m) m.click(); });
    panel.insertBefore(b, panel.firstChild);
  }, 500);
})();
