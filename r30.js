/* Paredão Player — rodada 30: cavalo 3D
   O cavalo cromado em 3D (tirado do modelo que o Muller gerou) gira devagar na tela inicial do site e no cartão de
   início do programa do Windows, com a fumaça saindo do nariz. A crina, os olhos e a marca da testa seguem a cor do
   tema (arco-íris no tema Orgulho). Também vira um mini player: "Cavalo 3D", em Configurações → Modo palco → Em 3D.
   O motor 3D (pd3d.js) só é baixado quando precisa; sem 3D no aparelho, fica o logo de sempre. */
(function () {
  const de = document.documentElement;
  let ready = null;
  const need = () => ready || (ready = new Promise((ok, no) => {
    if (window.PD3D) return ok(PD3D);
    const s = document.createElement("script"); s.src = "pd3d.js?v=6"; s.onload = () => window.PD3D && PD3D.ok ? ok(PD3D) : no(); s.onerror = no; document.head.appendChild(s);
  }));
  const txt = () => de.classList.contains("pride") ? "marca-orgulho-texto.webp" : "marca-texto.webp";
  // no tema Orgulho entra o unicórnio 3D (o modelo já traz o letreiro PAREDÃO); nos outros, o cavalo
  // o cavalo 3D volta quando chegar o modelo pintado igual ao logo 2D; até lá, no tema normal fica o logo 2D
  // Rodada 31: o logo voltou a ser 2D (com os efeitos de cor de antes). O motor 3D fica guardado em fonte-3d/
  // para uso futuro; para religar, troque LOGO3D para true.
  const LOGO3D = false;
  const model = () => !LOGO3D ? null : de.classList.contains("pride") ? "unicornio3d.glb" : "paredao3d.glb";
  const lite = () => de.classList.contains("lite") && /Silk|AFT|Tizen|Web0S|SmartTV/i.test(navigator.userAgent); // TV e Echo: fica o logo plano
  function logo3d(box, cls) {
    if (!box || box.querySelector(":scope > .h3d") || lite() || !model()) return;
    const w = document.createElement("div"); w.className = "h3d " + (cls || ""); w.dataset.m = model(); w.classList.add("uni"); // os dois modelos 3D já trazem o letreiro
    w.innerHTML = `<div class="h3v"></div><img class="h3t" alt="Paredão" src="${txt()}">`; box.appendChild(w);
    need().then(P => { const h = P.mount(w.querySelector(".h3v"), { url: w.dataset.m, beat: () => (typeof S !== "undefined" && S.p) ? 0.8 : 0.35, playing: () => typeof S !== "undefined" && !!S.p, onload: () => box.classList.add("h3on"), onfail: () => w.remove() }); w._h = h; })
      .catch(() => w.remove());
  }
  // tela inicial do site
  setInterval(() => { logo3d(document.querySelector("#home .mkw"), "hm"); logo3d(document.querySelector("#ds26 .top"), "dk"); }, 700);
  // letras do tema certo
  // trocou o tema: troca o modelo (desmonta e monta de novo)
  new MutationObserver(() => {
    document.querySelectorAll(".h3t").forEach(i => { if (!i.src.endsWith(txt())) i.src = txt(); });
    document.querySelectorAll(".h3d").forEach(w => { if (w.dataset.m !== String(model())) { try { w._h && w._h.destroy(); } catch (e) {} const box = w.parentNode; w.remove(); box && box.classList.remove("h3on"); } });
    if (mp && mp.m !== model()) { try { mp.h && mp.h.destroy(); } catch (e) {} mp = null; }
  }).observe(de, { attributes: true, attributeFilter: ["class"] });

  /* ---------- mini player "Cavalo 3D" ---------- */
  let mp = null;
  const stg = document.getElementById("stg"); if (!stg || !window.STAGE) return;
  const IC = window.PD_IC || {}, svg = a => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[a] || ""}</svg>`;
  const LAB = { pv: "Anterior", pp: "Tocar ou pausar", nx: "Próxima" };
  const B = (a, c) => `<button type="button" class="sab ${c || ""}" data-sa="${a}" aria-label="${LAB[a]}" title="${LAB[a]}">${svg(a)}</button>`;
  STAGE.tpl.cavalo3d = `<div class="c3w"><div class="c3v"></div><div class="c3t"><b data-f="t"></b><small data-f="a"></small></div><div class="c3c">${B("pv")}${B("pp", "big")}${B("nx")}</div></div>`;
  if (!STAGE.list.some(s => s[0] === "cavalo3d")) STAGE.list.push(["cavalo3d", "Logo Paredão"]);
  if (STAGE.v0 === "cavalo3d" && STAGE.cur() !== "cavalo3d") STAGE.set("cavalo3d");

  setInterval(() => {
    const host = stg.dataset.st === "cavalo3d" ? stg.querySelector(".c3v") : null;
    if (mp && (!mp.el.isConnected || mp.el !== host)) { try { mp.h && mp.h.destroy(); } catch (e) {} mp = null; }
    if (stg.dataset.st === "cavalo3d") stg.classList.toggle("pl", typeof S !== "undefined" && !!S.p);
    if (mp && mp.el && mp.el !== host) { try { mp.h && mp.h.destroy(); } catch (e) {} mp = null; }
    if (host && !mp && !model()) { host.classList.add("pd3d-fail"); }
    if (host && !mp && model()) { host.classList.remove("pd3d-fail"); const m = model(); host.querySelectorAll("canvas").forEach(c => c.remove()); mp = { el: host, m }; need().then(P => { if (mp && mp.el === host) mp.h = P.mount(host, { url: m, dist: 0.95, beat: () => (typeof S !== "undefined" && S.p) ? 0.9 : 0.3, playing: () => typeof S !== "undefined" && !!S.p }); }).catch(() => host.classList.add("pd3d-fail")); }
  }, 500);
})();
