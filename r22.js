/* Paredão Player — rodada 22 (iPhone em pé e ajustes)
   1. Botões de tocar não pulam mais na letra em tela cheia (duas rodadas brigavam pela posição).
   2. Some de vez a tela de demonstração "Outro app (ex.: Notas)". Se a janelinha do iPhone não abrir, volta ao player.
   3. Contorno do tempo colado na face também no Safari (com o cubo parado, mede a face direto).
   4. Lupa no player, no lugar do botão da fila (a fila já está no cubo): abre a busca.
   5. Diagonal do cubo só com diagonal bem clara (no celular, arrasto de cima para baixo virava diagonal). */
(function () {
  /* 2. sem a demonstração: se a janelinha falhar, volta */
  try {
    const _sv = setView;
    setView = function (v) {
      _sv(v);
      if (v === "p") setTimeout(() => { if (view === "p" && !document.pictureInPictureElement && !(window.documentPictureInPicture && documentPictureInPicture.window)) _sv("n"); }, 2500);
    };
  } catch (e) {}

  /* 3. contorno: com o cubo parado, usa o retângulo real da face da frente */
  const cu = document.getElementById("cu");
  const _ring = window.PD_RING;
  window.PD_RING = () => {
    const r = _ring && _ring(); if (r) return r;
    if (!cu || cu.getAnimations().some(a => a.playState === "running") || (typeof flipping !== "undefined" && flipping) || cu.style.transition === "none") return null;
    let f = -1; try { f = front(); } catch (e) {}
    const el = document.querySelectorAll("#cu > .f")[f]; if (!el) return null;
    const b = el.getBoundingClientRect(); if (!b.width) return null;
    return { left: b.left - 7, top: b.top - 7, right: b.right + 7, bottom: b.bottom + 7, face: 1 };
  };

  /* 4. lupa no lugar da fila */
  const LUPA = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/><path d="M17.5 3.5v3M16 5h3" stroke-width="1.6"/></svg>';
  setInterval(() => {
    const b = document.querySelector("#stage [data-a=qv]"); if (!b) return;
    b.dataset.a = "sr21"; b.title = "Buscar música"; b.setAttribute("aria-label", "Buscar música"); b.innerHTML = LUPA;
  }, 700);
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-a=sr21]"); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (window.PD_PSEARCH) { PD_PSEARCH.show(); return; } // rodada 27: busca por cima do player
    try { scr("home"); setTimeout(() => { try { openS(); } catch (er) {} }, 350); } catch (er) {}
  }, true);
})();
