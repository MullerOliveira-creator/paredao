/* Paredão Player — rodada 20
   1. Letra em tela cheia: o fundo escolhido ocupa a janela inteira e a luz do tempo corre pela borda da janela.
      Troca de verso sem "piscar". Sem a cápsula do tempo (o tempo aparece ao passar o mouse na luz ou no play).
   2. Botões discretos: só o traço; cada um acende sozinho ao passar o mouse ou tocar.
   3. Setas do cubo viram uma luz pálida correndo na direção do giro (clicar continua girando).
   4. Cubo: uma face por gesto, como um dado. Gesto forte anda duas faces; arrasto na diagonal tomba na quina.
      Rodinha/trackpad: um giro por gesto. Tocar numa bolinha do topo leva direto àquela face. */
(function () {
  const B = document.body;
  B.classList.add("calm2");
  const holo = () => B.classList.contains("holo");

  /* ---------- 1. fundo na janela inteira; luz do tempo na borda da janela ---------- */
  window.PD_RING = () => holo() ? { left: 3, top: 3, right: innerWidth - 3, bottom: innerHeight - 3 } : null;
  // celular em pé: os botões de tocar descem para perto da barra de baixo, e a letra ganha o meio da tela
  setInterval(() => {
    const tr = document.querySelector("#stage .tr"); if (!tr) return;
    const on = holo() && innerHeight > innerWidth;
    if (!on) { if (tr._dy) { tr.style.translate = ""; tr._dy = 0; } return; }
    // 29/12: mede pelo lugar em que a linha está AGORA (no meio da animação), senão a conta erra, a linha pula e chega a sair da tela
    const r = tr.getBoundingClientRect(), curY = parseFloat(String(getComputedStyle(tr).translate || "0 0").split(" ")[1] || 0) || 0, base = r.top - curY;
    let lim = innerHeight - 150;
    document.querySelectorAll("#stage button").forEach(b => { if (tr.contains(b)) return; const q = b.getBoundingClientRect(); if (q.height && q.top > innerHeight * .85) lim = Math.min(lim, q.top - r.height - 22); });
    const dy = Math.max(0, lim - base);
    if (Math.abs(dy - (tr._dy || 0)) > 1) { tr._dy = dy; tr.style.transition = "translate .5s cubic-bezier(.2,1,.3,1)"; tr.style.translate = `0 ${dy}px`; }
  }, 150);

  /* ---------- 2. botões: acendem no toque (no celular e no Echo não existe "passar o mouse") ---------- */
  addEventListener("pointerdown", e => {
    const b = e.target.closest && e.target.closest("#stage .cb button,#stage .tr button,#stage .ctl button,.gbtn"); if (!b) return;
    b.classList.add("lit"); clearTimeout(b._lt); b._lt = setTimeout(() => b.classList.remove("lit"), 1200);
  }, true);

  /* ---------- 3. setas: luz correndo ---------- */
  setInterval(() => {
    document.querySelectorAll(".vis .sd").forEach(s => { if (s.querySelector(".ch20")) return; const c = document.createElement("i"); c.className = "ch20"; c.innerHTML = "<b></b><b></b><b></b>"; s.appendChild(c); });
  }, 1000);

  /* ---------- 4. cubo como um dado ---------- */
  const cu = document.getElementById("cu"), vw = document.getElementById("vw");
  if (!cu || !vw || typeof setM !== "function") return;
  const FM = { 0: () => new DOMMatrix(), 1: () => new DOMMatrix().rotate(0, -90, 0), 2: () => new DOMMatrix().rotate(0, -180, 0), 3: () => new DOMMatrix().rotate(0, -270, 0), 4: () => new DOMMatrix().rotate(-90, 0, 0), 5: () => new DOMMatrix().rotate(90, 0, 0) };
  const NAME = { 1: "Letra", 0: "Capa", 2: "Próximas", 3: "Raio-X da letra", 4: "Termômetro", 5: "Sobre você e o artista" };
  const DOTS = [1, 2, 3, 0, 5, 4]; // as 4 do meio na ordem do giro para o lado, depois a de cima e a de baixo
  let busyUntil = 0;
  const now = () => performance.now();
  // anima do jeito atual até a matriz nova, opcionalmente parando um instante numa pose do meio (a quina)
  function go(target, mid, ms, dir) {
    const o0 = cu.style.transform || M.toString();
    setM(target);
    const end = cu.style.transform;
    cu.getAnimations().forEach(a => { if (!(window.CSSAnimation && a instanceof CSSAnimation)) a.cancel(); });
    const kf = mid ? [{ transform: o0 }, { transform: mid, offset: .42, easing: "cubic-bezier(.3,0,.6,1)" }, { transform: mid, offset: .56 }, { transform: end }] : dir ? [{ transform: o0 }, { transform: dir, offset: .4 }, { transform: end }] : [{ transform: o0 }, { transform: end }];
    cu.animate(kf, { duration: ms || 820, easing: mid ? "linear" : "cubic-bezier(.34,1.18,.5,1)" });
    busyUntil = now() + (ms || 820) * .8;
  }
  // gesto: guarda a direção e a força do último arrasto no cubo
  let G = null, last = null;
  vw.addEventListener("pointerdown", e => { if (e.button) return; G = { x: e.clientX, y: e.clientY, t: now(), pk: 0, lx: e.clientX, ly: e.clientY, lt: now() }; }, true);
  addEventListener("pointermove", e => { if (!G) return; const t = now(), dt = Math.max(1, t - G.lt), v = Math.hypot(e.clientX - G.lx, e.clientY - G.ly) / dt * 1000; G.pk = Math.max(G.pk * .85, v); G.lx = e.clientX; G.ly = e.clientY; G.lt = t; }, true);
  addEventListener("pointerup", e => { if (!G) return; const dx = e.clientX - G.x, dy = e.clientY - G.y, d = Math.hypot(dx, dy), sz = cu.offsetWidth || 300;
    const ang = Math.abs(Math.atan2(Math.abs(dy), Math.abs(dx)) * 180 / Math.PI - 45);
    last = { t: now(), dx, dy, diag: d > sz * .3 && ang < 9, strong: G.pk > Math.max(1700, sz * 3.5) && d > sz * .3, pk: Math.round(G.pk), sz }; G = null; }, true);
  // rodinha e trackpad: um giro por gesto (o embalo do trackpad não vira vários giros)
  let wl = 0, wTurned = false;
  vw.addEventListener("wheel", e => { const t = now(); if (t - wl > 260) wTurned = false; wl = t; if (wTurned) { e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true, passive: false });
  // check das faces de cima/baixo (igual ao r9: a matriz certa depende da orientação do cubo)
  const chk = f => { const n = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, -1, 0], [0, 1, 0]][f]; return FM[f]().transformPoint(new DOMPoint(n[0], n[1], n[2], 0)).z > .5; };
  [4, 5].forEach(f => { if (!chk(f)) { const a = FM[f]; FM[f] = () => a().inverse(); } });
  // mapa do dado: as 4 do meio em roda (0 Capa, 1 Letra, 2 Próximas, 3 O que a letra quer dizer),
  // em cima e embaixo as outras duas. Subir e descer sempre volta para a face de onde você veio.
  const RING = [0, 1, 2, 3];
  let R = 1, via = 0; // face da roda de referência e o gesto que levou para cima/baixo
  const isRing = f => RING.includes(f);
  function step(f, x, y) {
    if (isRing(f)) {
      R = f;
      if (y) return (f + (y < 0 ? 1 : 3)) % 4;
      via = Math.sign(x); return x > 0 ? 5 : 4;
    }
    if (y) { R = (R + (y < 0 ? 1 : 3)) % 4; return R; }
    if (Math.sign(x) === -via) return R;          // gesto contrário: volta para onde estava
    R = (R + 2) % 4; return R;                      // mesmo gesto: passa por cima e cai do outro lado
  }
  const cur = () => { let f = -1; try { f = front(); } catch (e) {} return f < 0 ? 1 : f; };
  const _turn = turn;
  turn = function (x, y) {
    if (typeof view !== "undefined" && view === "p" || (typeof flipping !== "undefined" && flipping)) return _turn(x, y);
    if (now() - wl < 60) wTurned = true;
    if (now() < busyUntil) return;
    const g = last && now() - last.t < 400 ? last : null; last = null;
    const f0 = cur(); if (isRing(f0)) R = f0;
    const hint = (a, b, k) => new DOMMatrix().rotate(a * k, b * k, 0).multiply(M).toString();
    if (g && g.diag) {
      // diagonal: o dado tomba na quina e cai na face do canto (um passo para o lado + um para cima/baixo)
      const ax = Math.sign(-g.dy) * 90, ay = Math.sign(g.dx) * 90;
      const f2 = step(step(f0, 0, ay), ax, 0);
      return go(FM[f2](), hint(ax, ay, .5), 1250);
    }
    let f1 = step(f0, x, y);
    if (g && g.strong) { const f2 = step(f1, x, y); return go(FM[f2](), new DOMMatrix(FM[f1]()).toString(), 1150); }
    go(FM[f1](), null, 820, hint(x, y, .45));
  };
  window.goFace = function (f) { if (!FM[f]) return; if (isRing(f)) R = f; go(FM[f](), null, 900); };
  // bolinhas: cada uma leva direto à face (redesenha na hora se outra rodada escrever por cima)
  function dots() {
    const d = document.getElementById("fdots"); if (!d) return;
    let f = -1; try { f = front(); } catch (e) {}
    if (d._f === f && d.querySelector("[data-f20]")) return; d._f = f;
    d.innerHTML = DOTS.map(k => `<i data-f20="${k}" class="${k === f ? "on" : ""}" title="${NAME[k]}" role="button" aria-label="Ir para ${NAME[k]}"></i>`).join("") + `<b>${NAME[f] || ""}</b>`;
  }
  setInterval(dots, 120);
  const fd = document.getElementById("fdots"); if (fd) new MutationObserver(() => { if (!fd.querySelector("[data-f20]")) dots(); }).observe(fd, { childList: true });
  document.addEventListener("pointerdown", e => { const i = e.target.closest && e.target.closest("[data-f20]"); if (!i) return; e.stopImmediatePropagation(); e.preventDefault(); goFace(+i.dataset.f20); }, true);
})();
