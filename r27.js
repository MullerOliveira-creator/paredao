/* Paredão Player — rodada 27
   1. Buscar sem sair do player: a lupa (no lugar da fila) abre a busca por cima do player; escolheu, toca e continua ali.
   2. "Tocando agora" na tela inicial do site e no cartão de início do programa: um toque volta para o player. */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const sf = $("#sf"), res = $("#res"), sq = $("#sq"); if (!sf || !res) return;
  const homeF = { p: sf.parentNode, n: sf.nextSibling }, homeR = { p: res.parentNode, n: res.nextSibling };
  const desk = () => document.documentElement.classList.contains("desk");

  /* ---------- 1. busca por cima do player ---------- */
  const ov = document.createElement("div"); ov.id = "ps27";
  ov.innerHTML = `<div class="pan"><div class="hd"><span>Buscar música</span><button type="button" class="x" aria-label="Fechar">×</button></div><div class="sl"></div><div class="rl"></div></div>`;
  document.body.appendChild(ov);
  let open = false;
  function back() {
    if (sf.parentNode === ov.querySelector(".sl")) { homeF.p.insertBefore(sf, homeF.n && homeF.n.parentNode === homeF.p ? homeF.n : null); homeR.p.insertBefore(res, homeR.n && homeR.n.parentNode === homeR.p ? homeR.n : null); }
  }
  function show() {
    open = true; ov.querySelector(".sl").appendChild(sf); ov.querySelector(".rl").appendChild(res);
    sf.classList.add("open"); res.innerHTML = ""; sq.value = ""; ov.classList.add("on"); document.body.classList.add("ps27on");
    setTimeout(() => sq.focus({ preventScroll: true }), 120);
  }
  function hide() { if (!open) return; open = false; ov.classList.remove("on"); document.body.classList.remove("ps27on"); setTimeout(() => { if (!open) back(); }, 260); }
  window.PD_PSEARCH = { show, hide };
  ov.addEventListener("click", e => {
    if (e.target === ov || e.target.closest(".x")) { hide(); return; }
    if (e.target.closest("#res [data-k]")) setTimeout(hide, 250); // tocou: fecha e fica no player
  });
  addEventListener("keydown", e => { if (open && e.key === "Escape") hide(); });
  // Enter na busca: toca o primeiro resultado (em vez de ir para outra tela)
  sf.addEventListener("submit", e => { if (!open) return; e.preventDefault(); e.stopImmediatePropagation(); const f = res.querySelector("[data-k]"); if (f) f.click(); }, true);

  /* ---------- 2. tocando agora ---------- */
  const spOn = () => !!(window.SPOT && SPOT.on);
  const cur = () => { try { if (typeof S === "undefined" || S.i == null || !T[S.i]) return null; if (!spOn() && !S.p) return null; if (spOn() && !SPOT.real) return null; /* #53: conectado, só mostra o que o Spotify disse que está tocando */ return { k: S.i, t: T[S.i], p: !!S.p }; } catch (e) { return null; } };
  const chip = cls => { const b = document.createElement("button"); b.type = "button"; b.className = "np27 " + cls; b.hidden = true;
    b.innerHTML = `<i class="cv"></i><span class="tx"><small>Tocando agora</small><b></b></span><span class="go">Abrir player<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="eq"><i></i><i></i><i></i></span>`; return b; };
  const hc = chip("hm"); const exp = $("#exp"); if (exp) exp.parentNode.insertBefore(hc, exp.nextSibling);
  hc.addEventListener("click", () => { try { scr("pl"); } catch (e) {} });
  let dc = null;
  function paint(b, c) {
    b.hidden = !c; if (!c) return;
    let u = ""; try { u = art(c.k).u; } catch (e) {}
    b.querySelector(".cv").style.backgroundImage = u ? `url(${u})` : ""; b.querySelector("b").textContent = c.t[0] + " · " + c.t[1];
    b.querySelector("small").textContent = c.p ? "Tocando agora" : "Pausada"; b.classList.toggle("pl", c.p);
  }
  setInterval(() => {
    const c = cur(); paint(hc, c);
    const card = document.querySelector("#ds26 .dsc");
    if (card && !dc) { dc = chip("dk"); card.insertBefore(dc, card.querySelector(".act")); dc.addEventListener("click", e => { e.stopPropagation(); try { PD_START.leave(); } catch (er) {} }); }
    if (dc) paint(dc, c);
  }, 800);
})();
