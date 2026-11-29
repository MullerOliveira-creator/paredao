/* Paredão Player — rodada 28: tema "Orgulho" (Paredão unicórnio)
   Uma combinação pronta a mais nas Configurações: troca o cavalo pelo unicórnio arco-íris em todas as telas,
   a fumaça que sai do nariz fica arco-íris e o neon vai para o rosa. Qualquer outra cor desliga. */
(function () {
  const de = document.documentElement, LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  const SRC = "marca-orgulho.webp", ORIG = "marca.webp";
  function swap(on) {
    document.querySelectorAll("img").forEach(i => {
      const s = i.getAttribute("src") || "";
      if (on && s.endsWith(ORIG)) { i.dataset.o28 = s; i.setAttribute("src", s.replace(ORIG, SRC)); }
      else if (!on && i.dataset.o28) { i.setAttribute("src", i.dataset.o28); delete i.dataset.o28; }
    });
  }
  function set(on) { de.classList.toggle("pride", on); LS("pd_pride", on ? "1" : null); swap(on);
    if (on) { de.classList.remove("rain"); LS("pd_rain", null); const b = document.querySelector("#cfgpal [data-pr31]"); if (b) b.classList.remove("on"); } }
  if (LS("pd_pride") === "1") { de.classList.add("pride"); swap(true); }
  // imagens criadas depois (cartão do programa, etc.) também trocam
  new MutationObserver(() => { if (de.classList.contains("pride")) swap(true); }).observe(document.body, { childList: true, subtree: true });
  // botão na lista de combinações prontas
  setInterval(() => {
    const row = document.querySelector("#cfgpal .c16p"); if (!row || row.querySelector("[data-pr28]")) return;
    const b = document.createElement("button"); b.type = "button"; b.dataset.pr28 = "1"; b.title = "Orgulho: Paredão unicórnio arco-íris";
    b.innerHTML = "<i></i>Orgulho"; b.classList.toggle("on", de.classList.contains("pride")); row.appendChild(b);
    if (de.classList.contains("pride")) row.querySelectorAll("[data-vz].on").forEach(x => x.classList.remove("on"));
  }, 700);
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("[data-pr28]")) { e.stopImmediatePropagation(); e.preventDefault(); if (window.THEME) THEME.set({ bgx: "#0a0614", ne: "#ff4fd8", nb: 0 }); set(true); const r = document.querySelector("#cfgpal .c16p"); if (r) { r.querySelectorAll(".on").forEach(x => x.classList.remove("on")); e.target.closest("[data-pr28]").classList.add("on"); } return; }
    if (e.target.closest && e.target.closest("#cfgpal [data-pr], #cfgpal [data-vz]")) set(false);
  }, true);
  document.addEventListener("input", e => { if (e.target.closest && e.target.closest("#cfgpal .cball, #cwh")) set(false); }, true);
})();

/* Arco-íris: o cavalo de sempre com a crina, os olhos e o letreiro em arco-íris (sem virar unicórnio) */
(function () {
  const de = document.documentElement, LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  const set = on => { de.classList.toggle("rain", on); LS("pd_rain", on ? "1" : null); const b = document.querySelector("#cfgpal [data-pr31]"); if (b) b.classList.toggle("on", on); };
  if (LS("pd_rain") === "1") de.classList.add("rain");
  setInterval(() => {
    const row = document.querySelector("#cfgpal .c16p"); if (!row || row.querySelector("[data-pr31]")) return;
    const b = document.createElement("button"); b.type = "button"; b.dataset.pr31 = "1"; b.title = "Arco-íris: o cavalo com a crina em arco-íris";
    b.innerHTML = "<i></i>Arco-íris"; b.classList.toggle("on", de.classList.contains("rain")); row.appendChild(b);
  }, 700);
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("[data-pr31]")) { e.stopImmediatePropagation(); e.preventDefault();
      de.classList.remove("pride"); try { localStorage.removeItem("pd_pride"); } catch (er) {}
      if (window.THEME) THEME.set({ bgx: "#08061a", ne: "#b06cff", nb: 0 });
      const r = document.querySelector("#cfgpal .c16p"); if (r) r.querySelectorAll(".on").forEach(x => x.classList.remove("on"));
      set(true); return; }
    if (e.target.closest && e.target.closest("#cfgpal [data-pr], #cfgpal [data-vz], #cfgpal [data-pr28]")) set(false);
  }, true);
  document.addEventListener("input", e => { if (e.target.closest && e.target.closest("#cfgpal .cball, #cwh")) set(false); }, true);
})();
