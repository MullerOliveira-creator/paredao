/* Paredão Player — rodada 25: menu do programa do Windows compacto, sem mexer na janela; letra legível; posição da letra escolhida direto */
(function () {
  const de = document.documentElement;
  if (!window.paredaoDesk && !/ParedaoDesk\//.test(navigator.userAgent)) return;
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };
  const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="s" d="${d}"/></svg>`;
  let seg = null;
  function build() {
    const panel = document.querySelector("#dtb .dm21"); if (!panel || seg) return;
    seg = document.createElement("div"); seg.className = "ly25";
    seg.innerHTML = `<span class="t">Letra</span>` +
      `<button type="button" data-l="t" title="Letra em cima">${I("M12 19V6M6.5 11.5 12 6l5.5 5.5")}<b>Em cima</b></button>` +
      `<button type="button" data-l="b" title="Letra embaixo">${I("M12 5v13M6.5 12.5 12 18l5.5-5.5")}<b>Embaixo</b></button>` +
      `<button type="button" data-l="o" title="Sem letra">${I("M5 5l14 14M4 8h6M4 12h4M14 12h6M4 16h11")}<b>Sem</b></button>`;
    panel.appendChild(seg);
    seg.addEventListener("click", e => {
      const b = e.target.closest("[data-l]"); if (!b) return; e.stopPropagation();
      const want = b.dataset.l, on = LS("pd_dly") !== "0", orig = document.querySelector("#dtb [data-d=ly]");
      if (want === "o") { if (on && orig) orig.click(); }
      else { if (!on && orig) orig.click(); de.classList.toggle("dlytop", want === "t"); LS("pd_dlyp", want === "t" ? "t" : "b"); }
      paint();
      setTimeout(() => { const m = document.querySelector("#dtb.open21 .mb21"); if (m) m.click(); }, 160); // fecha o menu para mostrar a letra no lugar novo
    });
  }
  function paint() {
    if (!seg) return;
    const on = LS("pd_dly") !== "0", st = !on ? "o" : de.classList.contains("dlytop") ? "t" : "b";
    seg.querySelectorAll("[data-l]").forEach(b => b.classList.toggle("on", b.dataset.l === st));
  }
  setInterval(() => { build(); paint(); }, 500);
})();
