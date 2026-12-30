/* Paredão Player — rodada 34 (29/12, aprovado pelo MMs): brilho que passa pelos ícones.
   Uma faixa de luz bem leve desce por cada ícone de vez em quando, um ícone depois do outro, em loop.
   Fica desligado com "reduzir movimento" do aparelho. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const NS = "http://www.w3.org/2000/svg";
  const A = []; let n = 0; // cada passada leva 1,4 s; um ícone começa 0,45 s depois do outro, em loop
  function grad(k) {
    const id = "g34-" + k; if (document.getElementById(id)) return id;
    const base = document.getElementById("g33g-" + k), defs = base && base.parentNode; if (!defs) return null;
    const y1 = +base.getAttribute("y1"), y2 = +base.getAttribute("y2"), h = y2 - y1;
    const g = document.createElementNS(NS, "linearGradient");
    g.id = id; g.setAttribute("gradientUnits", "userSpaceOnUse"); g.setAttribute("x1", "0"); g.setAttribute("x2", "0");
    g.setAttribute("y1", String(y1)); g.setAttribute("y2", String(y2));
    g.innerHTML = '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset=".5" stop-color="#fff" stop-opacity=".62"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>';
    // parado, a faixa de luz fica fora do ícone (invisível). A animação só roda na hora da passada (1,4 s), um ícone de cada vez,
    // e não fica rodando o tempo todo em todos (assim a tela não redesenha à toa: mais leve na Echo)
    g.setAttribute("gradientTransform", `translate(0 ${h})`);
    const a = document.createElementNS(NS, "animateTransform");
    a.setAttribute("attributeName", "gradientTransform"); a.setAttribute("type", "translate");
    a.setAttribute("values", `0 ${-h}; 0 ${h}`); a.setAttribute("dur", "1.4s"); a.setAttribute("begin", "indefinite"); a.setAttribute("fill", "remove");
    A.push(a);
    g.appendChild(a); defs.appendChild(g); return id;
  }
  function apply() {
    document.querySelectorAll("svg.i33 g.t33:not(.sh34), svg.i33s g.t33:not(.sh34)").forEach(t => {
      const svg = t.ownerSVGElement; if (!svg || svg.querySelector("g.sh34")) return;
      const m = /url\(#g33g-([^)]+)\)/.exec(t.getAttribute("stroke") || ""); if (!m) return;
      const id = grad(m[1]); if (!id) return;
      const c = t.cloneNode(true); c.setAttribute("class", "t33 sh34"); c.setAttribute("stroke", `url(#${id})`); c.setAttribute("fill", "none"); c.setAttribute("aria-hidden", "true");
      t.after(c);
    });
  }
  apply(); setInterval(apply, 800);
  setInterval(() => {
    if (document.hidden) return;
    if (!A.length) return; const a = A[n++ % A.length]; if (a.isConnected) { try { a.beginElement(); } catch (e) {} }
  }, 450);
})();
