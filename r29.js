/* Paredão Player — rodada 29: reflexos de prisma
   No player e na tela de espera: luz que passa pelo vidro do cubo e se abre em arco-íris (uma faixa que corre pela face,
   a borda da face com dispersão de cor) e manchas de luz de prisma dançando devagar no fundo. No tema Orgulho fica mais forte. */
(function () {
  setInterval(() => {
    document.querySelectorAll("#cu > .f").forEach(f => { if (f.querySelector(":scope > .pz29")) return;
      const a = document.createElement("i"); a.className = "pz29"; const b = document.createElement("i"); b.className = "pe29"; f.append(a, b); });
    if (!document.getElementById("pc29")) { const c = document.createElement("div"); c.id = "pc29"; c.innerHTML = "<i></i><i></i><i></i>"; document.body.appendChild(c); }
  }, 800);
})();
