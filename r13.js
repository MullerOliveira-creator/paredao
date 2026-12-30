/* Paredão Player — rodada 13: modo "Paredão para Windows"
   Quando a página abre dentro do programa de Windows (Electron), só o mini player do modo palco aparece,
   sem fundo, solto na área de trabalho. Barrinha em cima: arrastar · diminuir · aumentar · configurações · fechar.
   No navegador comum nada disso acontece. */
(function () {
  const D_ = window.paredaoDesk; if (!D_ && !/ParedaoDesk\//.test(navigator.userAgent)) return;
  const de = document.documentElement, stg = document.getElementById("stg"); if (!stg) return;
  let full = false;
  de.classList.add("desk");
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const bar = document.createElement("div"); bar.id = "dtb";
  bar.innerHTML =
    `<span class="dh" title="Arraste para mover">${icon('<circle cx="8" cy="6" r="1.6"/><circle cx="16" cy="6" r="1.6"/><circle cx="8" cy="12" r="1.6"/><circle cx="16" cy="12" r="1.6"/><circle cx="8" cy="18" r="1.6"/><circle cx="16" cy="18" r="1.6"/>')}</span>` +
    `<button type="button" data-d="mn" title="Diminuir">${icon('<path d="M5 12h14" class="s"/>')}</button>` +
    `<button type="button" data-d="pl" title="Aumentar">${icon('<path d="M5 12h14M12 5v14" class="s"/>')}</button>` +
    `<button type="button" data-d="ly" title="Letra passando embaixo (liga/desliga)">${icon('<path class="s" d="M4 7h10M4 12h16M4 17h7"/>')}</button>` +
    `<button type="button" data-d="cf" title="Abrir o player completo (login, estilos)">${icon('<path class="s" d="M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM19 12l2-1-1-3-2.2.2-1.3-1.3L16.7 4.7l-3-1-1 2h-1.4l-1-2-3 1 .2 2.2L6.2 8.2 4 8l-1 3 2 1v1.4l-2 1 1 3 2.2-.2 1.3 1.3-.2 2.2 3 1 1-2h1.4l1 2 3-1-.2-2.2 1.3-1.3 2.2.2 1-3-2-1z"/>')}</button>` +
    `<button type="button" data-d="x" title="Fechar">${icon('<path d="M6 6l12 12M18 6 6 18" class="s"/>')}</button>`;
  document.body.appendChild(bar);
  const send = (c, v) => { try { D_ && D_[c] && D_[c](v); } catch (e) {} };
  bar.addEventListener("click", e => {
    const b = e.target.closest("[data-d]"); if (!b) return; e.stopPropagation();
    const d = b.dataset.d;
    if (d === "mn") send("zoom", -.1); else if (d === "pl") send("zoom", .1); else if (d === "x") send("close");
    else if (d === "cf") setFull(!full);
    else if (d === "ly") { lyOn = !lyOn; try { localStorage.setItem("pd_dly", lyOn ? "1" : "0"); } catch (er) {} lyUpd(true); fitLater(); }
  });
  // começa direto no mini player (sem tela de espera)
  const goMini = () => { try { started = 1; } catch (e) {} document.body.dataset.s = "desk"; try { stgU(); } catch (e) {} };
  const _scr = scr;
  scr = function (n) { if (!full && n === "pl") return; return _scr(n); }; // clicar no mini player não abre o player aqui
  function setFull(v) {
    full = v; de.classList.toggle("desk", !v); de.classList.toggle("deskfull", v);
    bar.querySelector("[data-d=cf]").title = v ? "Voltar ao mini player" : "Abrir o player completo (login, estilos)";
    send("full", v);
    if (v) { try { _scr("pl"); if (typeof view !== "undefined" && view === "p") setView("n"); } catch (e) {} } else goMini();
    fitLater();
  }
  setTimeout(goMini, 300); setTimeout(goMini, 1500);
  // a janela acompanha o tamanho do mini player
  let lastFit = "";
  function fit() {
    if (full) return;
    const r = stg.getBoundingClientRect(); if (!r.width) return;
    // rodada 26: a janela já nasce do tamanho do efeito completo (cartas abertas, brilho, letra em cima e embaixo, menu),
    // assim abrir um efeito nunca fica cortado e a janela não muda de tamanho no meio do uso.
    let L = r.left, T = r.top, R = r.right, B = r.bottom;
    // o que está dentro de uma caixa que corta (overflow) não conta além da caixa
    const walk = el => { for (const e of el.children) { if (e === ly) continue; const b = e.getBoundingClientRect(); if (b.width && b.height) { L = Math.min(L, b.left); T = Math.min(T, b.top); R = Math.max(R, b.right); B = Math.max(B, b.bottom); }
      const cs = getComputedStyle(e); if (cs.display === "none") continue; if (cs.overflowX === "visible" && cs.overflowY === "visible") walk(e); } };
    walk(stg);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, ew = 2 * Math.max(cx - L, R - cx), eh = 2 * Math.max(cy - T, B - cy);
    const fs = parseFloat(getComputedStyle(stg).fontSize) || 14, LH = Math.ceil(fs * 1.35 * 1.15 * 2 + 2), M = fs * 3;
    const w = Math.ceil(Math.max(ew + 2 * M, fs * 22 + 24, 260)), h = Math.ceil(Math.max(eh + 2 * M, r.height + 2 * LH + 68, 260));
    const k = (stg.dataset.st || "") + "|" + (de.classList.contains("dstart") ? "s" : "p");
    // só cresce enquanto for o mesmo estilo (o efeito aberto conta); trocar de estilo recalcula do zero
    if (k !== fitKey) { fitKey = k; fitMax = [0, 0]; }
    fitMax = [Math.max(fitMax[0], w), Math.max(fitMax[1], h)];
    const kk = fitMax.join("x"); if (kk !== lastFit) { lastFit = kk; send("fit", { w: fitMax[0], h: fitMax[1] }); }
  }
  let fitKey = "", fitMax = [0, 0];
  const fitLater = () => setTimeout(fit, 400); window.PD_FIT = fit;
  setInterval(fit, 1000);
  // cliques "atravessam" as partes transparentes da janela
  let thru = null;
  addEventListener("mousemove", e => {
    if (full) { if (thru !== false) { thru = false; send("mouse", false); } return; }
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const hit = !!(el && el.closest && el.closest("#stg,#dtb"));
    const t = !hit; if (t !== thru) { thru = t; send("mouse", t); }
  });
  addEventListener("mouseleave", () => { if (!full) { thru = true; send("mouse", true); } });

  /* ---------- mover a janela: pela barrinha ou arrastando o próprio mini player ---------- */
  const canDrag = !!(D_ && D_.dragStart);
  if (!canDrag) bar.querySelector(".dh").classList.add("sysdrag"); // programa antigo: arrasto do sistema
  let dd = null;
  const startDrag = () => { if (dd && !dd.on) { dd.on = true; send("dragStart"); } };
  const endDrag = () => { if (dd && dd.on) { send("dragEnd"); swallowClick(); } dd = null; };
  const swallowClick = () => { const f = e => { e.stopPropagation(); e.preventDefault(); }; addEventListener("click", f, true); setTimeout(() => removeEventListener("click", f, true), 60); };
  bar.querySelector(".dh").addEventListener("pointerdown", e => { if (!canDrag) return; e.preventDefault(); dd = { x: e.screenX, y: e.screenY }; startDrag(); });
  stg.addEventListener("pointerdown", e => { if (!canDrag || full || e.button || e.target.closest(".sab,.bpp,button,input,#res,.ds26l")) return; dd = { x: e.screenX, y: e.screenY }; e.stopPropagation(); }, true);
  addEventListener("pointermove", e => { if (dd && !dd.on && Math.hypot(e.screenX - dd.x, e.screenY - dd.y) > 4) startDrag(); });
  addEventListener("pointerup", endDrag); addEventListener("pointercancel", endDrag); addEventListener("blur", endDrag);

  /* ---------- letra passando embaixo do mini player ---------- */
  let lyOn = true; try { lyOn = localStorage.getItem("pd_dly") !== "0"; } catch (e) {}
  const ly = document.createElement("div"); ly.id = "dly"; stg.appendChild(ly);
  let lyH = "";
  function lyUpd(force) {
    ly.style.display = lyOn && !full ? "" : "none";
    if (!lyOn || full) return;
    const src = document.querySelector("#bigly h2"), nx = document.querySelector("#bigly p:last-child");
    // 28/12: entre um verso e outro a letra fica vazia por um instante; a barra segura o último verso por até 4 s
    // em vez de sumir e voltar (era a barra "entrando e saindo")
    const empty = !src || !src.textContent.trim();
    if (empty && !force && ly._t && performance.now() - (ly._at || 0) < 4000) return;
    if (!empty) ly._at = performance.now();
    const h = (src ? src.innerHTML : "") + "|" + (nx ? nx.textContent : "");
    if (!force && h === lyH) return; lyH = h;
    const changed = !src || ly._t !== (src && src.textContent);
    const cur = ly.querySelector(".l1");
    if (!changed && cur && src) cur.innerHTML = src.innerHTML;
    else ly.innerHTML = src && src.textContent.trim() ? `<div class="l1${changed ? " in" : ""}">${src.innerHTML}</div>` : "";
    if (src) ly._t = src.textContent;
  }
  setInterval(lyUpd, 120);
})();
