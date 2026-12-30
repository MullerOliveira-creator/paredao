/* Paredão Player — rodada 33 (28/12): devolutivas do teste dos ajustes do Spotify
   1. Ícones novos em traço fino, todos do mesmo tamanho e sem círculo (só o play mantém o anel da barra do tempo).
   2. Selinho da letra alinhado com a engrenagem.
   3. Conectado ao Spotify: a capa grande nunca fica com a arte de exemplo quando a capa do Spotify já chegou.
   4. Logo do Spotify nos painéis do Explorar que mostram coisas da sua conta (Playlists, Fila, Podcasts).
   5. "Hora do Show!" com a letra do logo PAREDÃO (fonte livre parecida: Saira Semi Condensed Black, inclinada).
   (barras de rolagem e fundo das caixas da tela inicial ficam no r33.css) */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* ---------- 1. ícones (desenho em 100 x 100; dentro dos botões de 24 x 24 vai com escala) ---------- */
  const P = {
    prev: '<path d="M27 26v48"/><path d="M77 26 39 50l38 24z"/>',
    next: '<path d="M73 26v48"/><path d="M23 26l38 24-38 24z"/>',
    play: '<path d="M34 22v56l46-28z"/>',
    pause: '<path d="M37 24v52M63 24v52"/>',
    dev: '<rect x="30" y="14" width="40" height="72" rx="9"/><circle cx="50" cy="58" r="13"/><circle cx="50" cy="31" r="3"/>',
    vol: '<path d="M16 40h14l18-15v50L30 60H16z"/><path d="M62 38a16 16 0 0 1 0 24M71 29a28 28 0 0 1 0 42"/>',
    mute: '<path d="M16 40h14l18-15v50L30 60H16z"/><path d="M63 40l20 20M83 40 63 60"/>',
    fs: '<path d="M14 36V14h22M64 14h22v22M86 64v22H64M36 86H14V64"/>',
    pip: '<rect x="12" y="20" width="76" height="60" rx="9"/><rect x="50" y="50" width="30" height="22" rx="4"/>',
    home: '<path d="M16 48 50 20l34 28"/><path d="M27 41v39h46V41"/><path d="M44 80V61h12v19"/>',
    heart: '<path d="M50 80S16 60 16 38a16 16 0 0 1 34-7 16 16 0 0 1 34 7c0 22-34 42-34 42z"/>',
    mic: '<rect x="38" y="12" width="24" height="46" rx="12"/><path d="M26 47a24 24 0 0 0 48 0M50 71v15M37 86h26"/>',
    note: '<path d="M14 46v10M24 40v22M34 32v38M44 40v22"/><path d="M64 70V24l18 6"/><circle cx="57" cy="70" r="8"/>',
    list: '<path d="M18 30h64M18 50h64M18 70h40"/>',
    pls: '<path d="M14 28h50M14 46h50M14 64h28"/><circle cx="66" cy="72" r="9"/><path d="M75 72V38l12 4"/>',
    plus: '<path d="M14 28h46M14 46h46M14 64h28M72 52v30M57 67h30"/>',
    user: '<circle cx="50" cy="35" r="15"/><path d="M20 84c4-16 15-25 30-25s26 9 30 25"/>',
    radio: '<circle cx="50" cy="50" r="7"/><path d="M35 35a21 21 0 0 0 0 30M65 35a21 21 0 0 1 0 30M23 23a38 38 0 0 0 0 54M77 23a38 38 0 0 1 0 54"/>',
    lupa: '<circle cx="42" cy="46" r="22"/><path d="M58 62l20 20"/>',
    xpl: '<circle cx="32" cy="72" r="10"/><path d="M42 72V20c10 3 18 9 18 22"/>',
    dice: '<path d="M50 12 84 31v38L50 88 16 69V31z"/><path d="M16 31l34 19 34-19M50 50v38"/>'
  };
  // estrelinhas que piscam (lupa e Explorar), iguais às da proposta aprovada
  const SPK = (a, b) => `<g class="spk33" fill="currentColor" stroke="none"><path class="s1" d="M${a[0]} ${a[1] - 10}l2.6 7.4L${a[0] + 10} ${a[1]}l-7.4 2.6L${a[0]} ${a[1] + 10}l-2.6-7.4L${a[0] - 10} ${a[1]}l7.4-2.6z"/><path class="s2" d="M${b[0]} ${b[1] - 6}l1.5 4.5L${b[0] + 6} ${b[1]}l-4.5 1.5L${b[0]} ${b[1] + 6}l-1.5-4.5L${b[0] - 6} ${b[1]}l4.5-1.5z"/></g>`;
  const EXTRA = { lupa: SPK([76, 20], [88, 40]), xpl: SPK([76, 22], [86, 50]),
    dice: '' }; // 29/12: "Sugestões" é o cubo da proposta de ícones (antes estava um par de dados)
  // traço com o mesmo degradê da engrenagem (claro em cima, a cor do menu no meio, mais escuro embaixo): é o "risco branco" dela
  const G = (k, fill) => `<g class="t33" fill="${fill ? "currentColor" : "none"}"${fill ? ' fill-opacity=".85"' : ""} stroke="url(#g33g-${k})" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">${P[k]}</g>${EXTRA[k] || ""}`;
  { const d = document.createElement("div"); d.id = "g33defs"; d.setAttribute("aria-hidden", "true"); d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    d.innerHTML = '<svg width="0" height="0"><defs><linearGradient id="g33g" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="92"><stop offset="0" style="stop-color:color-mix(in srgb,var(--neon,var(--a,#1fd3f2)) 45%,#fff)"/><stop offset=".55" style="stop-color:var(--neon,var(--a,#1fd3f2))"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--neon,var(--a,#1fd3f2)) 70%,#000)"/></linearGradient></defs></svg>';
    (document.body || document.documentElement).appendChild(d); }
  { const d = document.getElementById("g33defs"), sv = d && d.querySelector("svg"), defs = sv && sv.querySelector("defs");
    const stops = '<stop offset="0" style="stop-color:color-mix(in srgb,var(--neon,var(--a,#1fd3f2)) 45%,#fff)"/><stop offset=".55" style="stop-color:var(--neon,var(--a,#1fd3f2))"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--neon,var(--a,#1fd3f2)) 70%,#000)"/>';
    if (sv && defs) { sv.setAttribute("viewBox", "0 0 100 100"); sv.setAttribute("width", "100"); sv.setAttribute("height", "100");
      const ns = "http://www.w3.org/2000/svg";
      Object.keys(P).forEach(k => { const g = document.createElementNS(ns, "g"); g.innerHTML = P[k]; sv.appendChild(g); let b = { y: 8, height: 84 };
        try { const r = g.getBBox(); if (r.height > 1) b = r; } catch (e) {}
        sv.removeChild(g); let y1 = b.y - 2, y2 = b.y + b.height + 2; if (y2 - y1 < 24) { const c = (y1 + y2) / 2; y1 = c - 12; y2 = c + 12; }
        defs.insertAdjacentHTML("beforeend", `<linearGradient id="g33g-${k}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1.toFixed(1)}" x2="0" y2="${y2.toFixed(1)}">${stops}</linearGradient>`); }); } }
  const SVG = (k, fill) => `<svg class="i33" viewBox="0 0 100 100" aria-hidden="true">${G(k, fill)}</svg>`;
  window.PD_I33 = SVG;

  // a) ícones que o app desenha pelo nome (IC, em 24 x 24): troca o desenho e redesenha os que já estão na tela
  const ic24 = (k, fill) => `<g transform="scale(.24)">${G(k, fill)}</g>`;
  try {
    if (typeof IC === "object" && IC) {
      ["prev", "next", "play", "pause", "dev", "vol", "mute", "fs", "pip", "home", "heart", "mic", "note", "plus", "user", "radio", "xpl", "dice"].forEach(k => { IC[k] = ic24(k); });
      IC.heartf = ic24("heart", true);
      $$("svg[data-i]").forEach(s => { if (IC[s.dataset.i]) { s.innerHTML = IC[s.dataset.i]; s.classList.add("i33s"); } });
    }
  } catch (e) {}
  // b) botões com desenho próprio: troca e segura (outro código pode redesenhar)
  const own = [
    ["#homeb", "home"], ["#waitb", "note"], ["[data-a=sr21]", "lupa"], ["#sf .lens", "lupa"], [".lupa26", "lupa"],
    ["#plbtn", "pls"], ["#qbtn", "list"], ["#qpan > h5", "list"], ["#plpan > h5", "pls"], ["#exp", "xpl"], ["#shuf", "dice"]
  ];
  function paint() {
    own.forEach(([sel, k]) => $$(sel).forEach(b => {
      const s = b.querySelector(":scope > svg");
      if (!s || s.classList.contains("i33")) return;
      const n = document.createElement("span"); n.innerHTML = SVG(k); s.replaceWith(n.firstChild);
      b.classList.add("b33");
    }));
    $$("svg[data-i]:not(.i33s)").forEach(s => { if (IC && IC[s.dataset.i]) s.classList.add("i33s"); });
  }
  paint(); setTimeout(paint, 1200); setTimeout(paint, 3500);
  new MutationObserver(() => paint()).observe(document.body, { childList: true, subtree: true });

  /* ---------- 2. selinho da letra alinhado com a engrenagem ---------- */
  function badge() {
    const np = $("#np32"), g = $("#cfgb");
    if (!np || !g || !np.offsetHeight) return;
    const r = g.getBoundingClientRect(); if (!r.width) return;
    const top = Math.round(r.top + r.height / 2 - np.offsetHeight / 2), right = Math.round(innerWidth - r.left + 10);
    // 29/12: com a luz do tempo na borda da tela, o selinho (e a linha de cima toda, que segue a engrenagem) desce até ficar
    // pelo menos 9 px longe da luz. Fora disso, volta para o lugar de sempre.
    const de = document.documentElement, cur = parseFloat(de.style.getPropertyValue("--g33y")) || 0;
    let rg = null; try { rg = window.PD_RING && PD_RING(); } catch (e) {}
    const want = rg && !rg.face && rg.left < 12 ? rg.top + 9 : null;
    let nv = 0; if (want != null) nv = Math.max(0, cur + (want - top));
    if (Math.abs(nv - cur) > .5) { if (nv) de.style.setProperty("--g33y", nv.toFixed(0) + "px"); else de.style.removeProperty("--g33y"); }
    if (np.style.top !== top + "px") np.style.top = top + "px";
    if (np.style.right !== right + "px") np.style.right = right + "px";
  }

  /* ---------- 3. capa grande: conectado, usa a capa do Spotify assim que ela chega ---------- */
  function cover() {
    try {
      if (!window.SPOT || !SPOT.on || S.i == null) return;
      const m = SPOT.SP && SPOT.SP[S.i]; if (!m || !m.img) return;
      const u = `url("${m.img}")`;
      $$("#cu .cvr, #cu .tg .tc").forEach(e => { if (!e.style.backgroundImage || e.style.backgroundImage.indexOf(m.img) < 0) e.style.backgroundImage = u; });
    } catch (e) {}
  }

  /* ---------- 4. logo do Spotify nos painéis do Explorar com coisas da sua conta ---------- */
  function panels() {
    const on = !!(window.SPOT && SPOT.on), path = window.PD_SP_PATH;
    if (!path) return;
    $$("#wait .lp > h5, #podpan > h5, .pod26 > h5").forEach(h => {
      let i = h.querySelector(":scope > .sp33");
      if (on && !i) { i = document.createElement("span"); i.className = "sp33"; i.setAttribute("aria-label", "Conteúdo do Spotify"); i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`; h.appendChild(i); }
      else if (!on && i) i.remove();
    });
  }

  /* ---------- 5. "Hora do Show!" na fonte do Paredão ---------- */
  /* 29/12: "Hora do Show!" é o próprio desenho da referência do MMs (letra, inclinação, contorno preto, borda prateada e brilho),
     recortado sem fundo em hora-do-show.png. Só a cor muda: o ciano da referência vira a cor do tema (--neon), mantendo luz e sombra. */
  const HS = { img: null, ok: false, neon: "", url: "" };
  const hsImg = () => { if (HS.img) return; HS.img = new Image(); HS.img.onload = () => { HS.ok = true; hsFont(); }; HS.img.src = "hora-do-show.png"; };
  const rgbOf = c => { const d = document.createElement("i"); d.style.color = c; document.body.append(d); const m = getComputedStyle(d).color.match(/[\d.]+/g) || [31, 211, 242]; d.remove(); return m.slice(0, 3).map(Number); };
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; if (M === m) return [0, 0, l]; const d = M - m, s = l > .5 ? d / (2 - M - m) : d / (M + m); let h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
  function rgb(h, s, l) { const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t = (t % 360 + 360) % 360 / 360; return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p); }; return [f(h + 120), f(h), f(h - 120)]; }
  function hsURL() {
    const neon = getComputedStyle(document.documentElement).getPropertyValue("--neon").trim() || "#1fd3f2";
    if (neon === HS.neon && HS.url) return HS.url;
    const [nh, ns] = hsl(...rgbOf(neon)), I = HS.img, cv = document.createElement("canvas"); cv.width = I.naturalWidth; cv.height = I.naturalHeight;
    const x = cv.getContext("2d"); x.drawImage(I, 0, 0);
    if (Math.abs(nh - 192) > 4 || ns < .5) {
      const D = x.getImageData(0, 0, cv.width, cv.height), d = D.data, k = Math.min(1.25, ns / .76);
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const [h, s, l] = hsl(d[i], d[i + 1], d[i + 2]); if (s < .2 || h < 150 || h > 235) continue; const c = rgb(nh, Math.min(1, s * k), l); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
      x.putImageData(D, 0, 0);
    }
    HS.neon = neon; HS.url = cv.toDataURL("image/png"); return HS.url;
  }
  function hsFont() {
    hsImg(); if (!HS.ok) return;
    const url = hsURL();
    $$("svg.hs").forEach(svg => {
      const g = svg.querySelector('g[fill="url(#hsv)"]'); if (!g) return;
      let im = svg.querySelector("image.hs33i");
      if (!im) {
        let bb; try { bb = g.getBBox(); } catch (e) { return; } if (!bb || !bb.width) return;
        const w = bb.width * 1.1, h = w * HS.img.naturalHeight / HS.img.naturalWidth;
        im = document.createElementNS("http://www.w3.org/2000/svg", "image"); im.setAttribute("class", "hs33i");
        im.setAttribute("x", (bb.x + bb.width / 2 - w / 2).toFixed(1)); im.setAttribute("y", (bb.y + bb.height / 2 - h / 2).toFixed(1));
        im.setAttribute("width", w.toFixed(1)); im.setAttribute("height", h.toFixed(1)); im.setAttribute("aria-hidden", "true");
        g.after(im); g.classList.add("hs33off"); svg.querySelectorAll(".hs33g").forEach(e => e.remove());
      }
      if (im.getAttribute("href") !== url) im.setAttribute("href", url);
    });
  }

    /* celular deitado (tela baixa): o painel de aparelhos usa 3 colunas e fica dentro da tela */
  const lowh = () => document.documentElement.classList.toggle("lowh", innerHeight < 520 && innerWidth >= 700);
  addEventListener("resize", lowh); lowh();
  /* 28/12: cubo do player girando como um dado de verdade. Antes, depois de cada giro o cubo inteiro dava uma volta a mais
     no próprio eixo para a face ficar de pé (a "cambalhota"). Agora o cubo só faz o giro que você pediu, e quem se
     endireita é só o conteúdo da face da frente, devagar, depois que o giro termina. */
  try {
    if (typeof setM === "function" && typeof front === "function" && typeof UP !== "undefined" && window.cu) {
      const faces = [...document.querySelectorAll("#cu > .f")], base = faces.map(f => f.style.transform);
      faces.forEach(f => f.classList.add("f33"));
      setM = function (m) {
        const o0 = cu.style.transform; M = rnd(m); const f = front();
        if (f >= 0 && faces[f]) { const u = UP[f], mu = M.transformPoint(new DOMPoint(u[0], u[1], u[2], 0)); let b = 0;
          for (const a of [0, 90, 180, 270]) { if (new DOMMatrix().rotate(0, 0, a).transformPoint(mu).y < -.5) { b = a; break; } }
          const want = base[f] + (b ? ` rotateZ(${b}deg)` : ""); if (faces[f].style.transform !== want) faces[f].style.transform = want; }
        const nw = M.toString(); if (o0 && o0 !== nw) cu.animate([{ transform: o0 }, { transform: nw }], { duration: 900, easing: "cubic-bezier(.45,.05,.35,1)" });
        cu.style.transform = nw;
        clearTimeout(bt); // sem volta automática para a letra (como já era desde a rodada 9)
      };
      // o gesto gira o cubo a partir de onde ele está (como um dado na mão), e não para uma pose fixa de cada face:
      // a pose fixa fazia o cubo "dar a volta" por outro caminho quando você vinha de uma face do lado
      const _t20 = turn; let busy33 = 0;
      turn = function (x, y) {
        if ((typeof view !== "undefined" && view === "p") || (typeof flipping !== "undefined" && flipping)) return _t20(x, y);
        const t = performance.now(); if (t < busy33) return; busy33 = t + 650;
        cu.getAnimations().forEach(a => { if (!(window.CSSAnimation && a instanceof CSSAnimation)) a.finish(); });
        setM(new DOMMatrix().rotate(x, y, 0).multiply(M));
      };
      window.PD_CUBE = { front, faces, base };
    }
  } catch (e) {}
  /* 29/12: alinhamento com a engrenagem em todas as telas. A casinha (e o botão de voltar) fica na mesma altura da engrenagem,
     e o cubo de sugestões do Explorar fica bem embaixo dela, no mesmo eixo. Mede na tela e corrige o que sobrar. */
  function alignGear() {
    const g = document.querySelector("#cfgb svg"); if (!g) return; const G = g.getBoundingClientRect(); if (!G.width) return;
    const gx = G.x + G.width / 2, gy = G.y + G.height / 2;
    const fix = (sel, axis) => document.querySelectorAll(sel).forEach(b => {
      const sv = b.querySelector("svg"); if (!sv) return; const R = sv.getBoundingClientRect(); if (!R.width) return;
      const cur = (b.style.translate || "0px 0px").split(" ").map(parseFloat); let tx = cur[0] || 0, ty = cur[1] || 0;
      if (axis === "y") { const c0 = R.y + R.height / 2 - ty; ty = Math.abs(c0 - gy) < R.height ? gy - c0 : 0; } // só quem está na mesma linha da engrenagem
      else tx += gx - (R.x + R.width / 2);
      if (Math.abs(tx - (cur[0] || 0)) > .3 || Math.abs(ty - (cur[1] || 0)) > .3) b.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
    });
    fix("#homeb,#waitb,#wback", "y");
    // 29/12 tarde: o dado (Novas sugestões) fica do tamanho da engrenagem e ao lado dela, na mesma linha, sem os botões encostarem
    const sh = document.querySelector("#shuf"), sv = sh && sh.querySelector("svg");
    if (sv) { const R = sv.getBoundingClientRect(); if (R.width) {
      const cur = (sh.style.translate || "0px 0px").split(" ").map(parseFloat), tx0 = cur[0] || 0, ty0 = cur[1] || 0;
      // a área de toque dos dois botões não pode encostar: o botão do dado termina 10 px antes do botão da engrenagem
      const cb = document.querySelector("#cfgb").getBoundingClientRect(), sb = sh.getBoundingClientRect();
      const half = (sb.right - (R.x + R.width / 2)); // do centro do desenho até a borda direita do botão
      const tx = tx0 + (cb.left - 10 - half) - (R.x + R.width / 2), ty = ty0 + gy - (R.y + R.height / 2);
      if (Math.abs(tx - tx0) > .3 || Math.abs(ty - ty0) > .3) sh.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`; } }
  }
  /* 29/12: encaixe por tela. O que é fixo fica no código (a moldura: cantoneiras e a luz da borda);
     o que muda (tamanho e orientação da tela) é medido aqui, e os botões se afastam da moldura juntos:
     1) nenhum botão encosta numa cantoneira: Início, Tela de espera e a barra de baixo vão para dentro pelo mesmo tanto,
        a engrenagem também, e o que se alinha com ela (selinho, embaralhar, voltar) acompanha;
     2) o anel do play fica a pelo menos 12 px da luz da borda: se não couber, a barra de baixo inteira sobe;
     3) o "Tocar em..." abre colado no ícone que o chamou, acima de todos os botões. */
  const px = (el, k, v) => el.style.setProperty(k, v, "important");
  const GAP = 12, de = document.documentElement;
  let cL = 0, cR = 0, up = 0, ringT = 0;
  const zoomOf = e => (e.getBoundingClientRect().width / (e.offsetWidth || 1)) || 1;
  function ringGap() {
    const cv = document.getElementById("rg"), ring = window.PD_RING && PD_RING(); if (!cv || !cv.width || !ring) return null;
    if (ring.left > 12 || ring.bottom < innerHeight - 12) return null; // nas faces do cubo a luz contorna a face, não a tela
    try { const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; for (let y = cv.height - 1; y >= 0; y--) for (let i = 0; i < cv.width; i++) if (d[(y * cv.width + i) * 4 + 3] > 40) { const R = cv.getBoundingClientRect(); return ring.bottom - (R.y + (y + 1) * R.height / cv.height); } } catch (e) {}
    return null;
  }
  function layout33() {
    const B = document.body, W = innerWidth, H = innerHeight;
    // a moldura é fixa: quando as cantoneiras estão escondidas (faces do cubo, inicial), vale a mesma medida delas (18 px da borda, 28 px de lado),
    // para os botões ficarem sempre no mesmo lugar e não pularem ao trocar de tela
    const DEF = { tl: [18, 18], tr: [W - 46, 18], bl: [18, H - 46], br: [W - 46, H - 46] };
    const hc = k => { const e = document.querySelector("#holo .hc." + k), r = e && e.getBoundingClientRect();
      if (r && r.width > 4 && getComputedStyle(e).display !== "none") return r;
      const [x, y] = DEF[k]; return { left: x, top: y, right: x + 28, bottom: y + 28, width: 28, height: 28 }; };
    const tl = hc("tl"), tr = hc("tr"), bl = hc("bl"), br = hc("br");
    // 1) cantos de cima: o quanto Início e engrenagem precisam andar para dentro (mesmo tanto para os dois lados)
    const home = document.getElementById("homeb"), gear = document.getElementById("cfgb");
    const hr = home && home.offsetWidth ? home.getBoundingClientRect() : null, gr = gear && gear.offsetWidth ? gear.getBoundingClientRect() : null;
    let nL = 0, nR = 0;
    if (tl && hr && hr.top < tl.bottom + GAP) nL = Math.max(0, tl.right + GAP - (hr.left - cL));
    if (tr && gr && gr.top < tr.bottom + GAP) nR = Math.max(0, (gr.right + cR) - (tr.left - GAP));
    const n = Math.round(Math.max(nL, nR)); // os dois lados andam igual, para a moldura ficar simétrica
    if (n !== cL) { cL = cR = n; de.style.setProperty("--c33", n + "px"); }
    // Tela de espera: fica ao lado do Início quando cabe antes do selinho; se não couber (celular em pé), desce para baixo do Início
    const wb = document.getElementById("waitb"), np = document.getElementById("np32");
    if (wb && hr && wb.offsetWidth) {
      const nr = np && np.offsetWidth ? np.getBoundingClientRect() : null, ww = wb.getBoundingClientRect().width;
      const fits = !nr || nr.top > hr.bottom || hr.right + 22 + ww + 10 <= nr.left;
      wb.classList.toggle("wb33down", !fits);
      // com a Tela de espera embaixo do Início, o "Hora do Show!" do topo encolhe o necessário para não ficar por cima dela (os dois lados iguais)
      const hs = document.getElementById("plhs");
      if (hs) {
        const want = !fits && B.dataset.s === "pl" && H > W, w0 = Math.min(W * .6, 270);
        const max = Math.floor(W - 2 * (wb.getBoundingClientRect().right + 8));
        const v = want && max < w0 ? Math.max(150, max) + "px" : "";
        // por classe + variável (outra parte do código mexe na largura direto no elemento; a regra com !important ganha sem briga)
        if (v) de.style.setProperty("--hs33w", v);
        hs.classList.toggle("hs33n", !!v);
      }
    }
    // a barra de baixo: começa e termina a 12 px da cantoneira
    const cb = document.querySelector("#stage .cb");
    if (cb && cb.offsetWidth && (bl || br)) {
      const z = zoomOf(cb), c = cb.getBoundingClientRect();
      const padL = bl ? Math.max(0, bl.right + GAP - c.left) : 0, padR = br ? Math.max(0, c.right - (br.left - GAP)) : 0;
      const pad = (Math.max(padL, padR, 50) / z).toFixed(1) + "px";
      if (cb.style.paddingLeft !== pad) { px(cb, "padding-left", pad); px(cb, "padding-right", pad); }
    }
    // 2) anel do play x luz da borda (medido de 2 em 2 s; só no player)
    // só quando o play está na mesma linha da barra de baixo (telas largas); no celular em pé ele fica no meio da tela
    const sameRow = B.classList.contains("trlow");
    if (!sameRow && up) { up = 0; de.style.setProperty("--up33", "0px"); }
    if (sameRow && B.dataset.s === "pl" && Date.now() - ringT > 2000) {
      ringT = Date.now(); const g = ringGap();
      if (g != null && (g < GAP || (up > 0 && g > GAP + 6))) { up = Math.max(0, Math.min(40, Math.round(up + GAP + 2 - g))); de.style.setProperty("--up33", up + "px"); }
    }
    // 2a) Explorar: o dado fica na coluna da engrenagem; se ali encosta no título ("Músicas para você" e o "Olá"), desce para logo abaixo dele
    const sh = document.getElementById("shuf");
    if (sh && sh.style.marginTop) sh.style.removeProperty("margin-top");
    if (false && sh && B.dataset.s === "wait" && sh.offsetWidth) {
      const mt = parseFloat(sh.style.marginTop) || 0, r = sh.getBoundingClientRect(), base = { left: r.left, right: r.right, top: r.top - mt, bottom: r.bottom - mt };
      let low = 0;
      const ws = document.getElementById("ws"), head = ws && ws.parentElement;
      [ws, head && head.querySelector(".wav,.whi,img,svg:not(.hs)") , ...(head ? [...head.children].filter(k => k !== sh && k.id !== "wback" && !k.classList.contains("hs") && !k.classList.contains("wlogo") && k.getBoundingClientRect().top < base.bottom + 60 && k.getBoundingClientRect().height < 140) : [])].forEach(k => {
        if (!k) return; const q = k.getBoundingClientRect(); if (!q.width) return;
        if (q.left < base.right + 8 && q.right > base.left - 8 && q.top < base.bottom + 8 && q.bottom > base.top - 8) low = Math.max(low, q.bottom + 10 - base.top);
      });
      const v = low > 0 ? low.toFixed(0) + "px" : "";
      if (sh.style.marginTop !== v) { if (v) px(sh, "margin-top", v); else sh.style.removeProperty("margin-top"); }
    }
    // 2b) setas do cubo (face de cima / de baixo): ficam na borda da janela do cubo; se ali encostam nas bolinhas, no "Hora do Show!"
    //     ou nos botões de baixo, entram para dentro da borda da face da frente, sempre no meio dela
    const fr = document.querySelector("#cu > .f.efon"), F = fr && fr.getBoundingClientRect();
    const blocks = [];
    const add = (r, mx = 0, my = 0) => { if (r && r.width > 2) blocks.push({ x: r.left - mx, y: r.top - my, r: r.right + mx, b: r.bottom + my }); };
    const fd = document.getElementById("fdots"); add(fd && fd.getBoundingClientRect(), 4, 12);
    const ph = document.getElementById("plhs"); if (ph && getComputedStyle(ph).display !== "none" && getComputedStyle(ph).visibility !== "hidden") add(ph.getBoundingClientRect(), 2, 2);
    document.querySelectorAll("#stage .tr button,#stage .cb button,#stage .cb input").forEach(e => add(e.getBoundingClientRect(), 2, 2));
    const ppb = document.querySelector("#stage [data-a=pp]"); if (ppb) { const q = ppb.getBoundingClientRect(); if (q.width) add({ left: q.left + q.width / 2 - 46, top: q.top + q.height / 2 - 46, right: q.left + q.width / 2 + 46, bottom: q.top + q.height / 2 + 46, width: 92 }); }
    const hit = r => blocks.some(k => r.left < k.r && r.right > k.x && r.top < k.b && r.bottom > k.y);
    [["u", 1], ["dw", -1]].forEach(([c, dir]) => {
      const e = document.querySelector(".sd." + c); if (!e) return;
      const cur = (e.style.translate || "0px 0px").split(" ").map(parseFloat), r0 = e.getBoundingClientRect();
      if (!r0.width || !F || !F.width) return;
      const base = { left: r0.left - (cur[0] || 0), right: r0.right - (cur[0] || 0), top: r0.top - (cur[1] || 0), bottom: r0.bottom - (cur[1] || 0) };
      // botões da própria face (ex.: "Ouvir no Spotify" embaixo da capa) também contam quando a seta entra na face
      const own = [...fr.querySelectorAll("button,a[href],input,[role=button]")].map(k => k.getBoundingClientRect()).filter(q => q.width > 2);
      const hitAll = r => hit(r) || own.some(k => r.left < k.right + 4 && r.right > k.left - 4 && r.top < k.bottom + 4 && r.bottom > k.top - 4);
      const hh = r0.height, at = y => ({ left: base.left, right: base.right, top: y, bottom: y + hh });
      // 1º: onde ela já fica; 2º: na borda de dentro da face; 3º: escondida (o dedo e as bolinhas continuam trocando de face)
      let ty = 0, hide = false;
      // também conta quando o toque no meio da seta cai em outra coisa (ex.: a camada dos controles de baixo por cima dela)
      const blocked = r => { const t = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return t && !e.contains(t) && !t.contains(e); };
      const t0 = (cur[1] || 0); e.style.translate = "0px 0px"; const busy = hit(base) || blocked(base); e.style.translate = `0px ${t0}px`;
      if (busy) { const y = dir > 0 ? F.top + 6 : F.bottom - 6 - hh; if (!hitAll(at(y))) ty = y - base.top; else hide = true; }
      // 29/12: a aresta da face é a luz do tempo; a seta não pode ficar em cima dela (faixa de 8 px para cada lado):
      // se encosta, entra 12 px na face; se ali tiver outra coisa, fica escondida
      if (!hide) { const yy = base.top + ty, onEdge = dir > 0 ? (yy < F.top + 8 && yy + hh > F.top - 8) : (yy < F.bottom + 8 && yy + hh > F.bottom - 8);
        if (onEdge) { const y2 = dir > 0 ? F.top + 12 : F.bottom - 12 - hh; if (!hitAll(at(y2))) ty = y2 - base.top; else hide = true; } }
      const v = `0px ${ty.toFixed(1)}px`; if ((e.style.translate || "0px 0px") !== v && Math.abs(ty - (cur[1] || 0)) > .5) e.style.translate = v;
      e.classList.toggle("sd33off", hide);
    });
    // 3) "Tocar em..."
    const dm = document.getElementById("dm"), icon = document.querySelector("#stage [data-a=d]");
    if (B.dataset.s !== "pl" || !dm || !dm.classList.contains("on") || !icon) { if (dm) delete dm.dataset.l33; return; }
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== "hidden" ? r : null; };
    let top = H;
    document.querySelectorAll("#stage .cb button,#stage .cb input,#stage .tr button,#plhs").forEach(e => { if (dm.contains(e)) return; const r = vis(e); if (r && r.top > H * .45) top = Math.min(top, r.top); });
    const pp = document.querySelector("#stage [data-a=pp]"), rp = pp && vis(pp); if (rp) top = Math.min(top, rp.top + rp.height / 2 - 44); // anel do tempo em volta do play
    const ir = icon.getBoundingClientRect(), portrait = H > W;
    const w = Math.min(portrait ? W - 20 : 480, W - 20), bottom = top - 8, h = Math.max(140, bottom - 64);
    const left = Math.max(10, Math.min(W - w - 10, ir.left + ir.width / 2 - 44));
    // o painel mora dentro da barra, que tem zoom na Echo e no notebook: posiciona, mede onde ele ficou de verdade e corrige
    const f = zoomOf(dm), num = k => parseFloat(dm.style.getPropertyValue(k)) || 0;
    px(dm, "position", "fixed"); px(dm, "box-sizing", "border-box"); px(dm, "right", "auto"); px(dm, "top", "auto"); px(dm, "max-width", "none");
    px(dm, "overflow-y", "auto"); px(dm, "z-index", "400"); px(dm, "grid-template-columns", `repeat(${w > 430 ? 3 : 2},minmax(0,1fr))`);
    px(dm, "max-height", (h / f).toFixed(1) + "px");
    if (dm.dataset.l33 !== "1") { px(dm, "left", (left / f).toFixed(1) + "px"); px(dm, "bottom", ((H - bottom) / f).toFixed(1) + "px"); px(dm, "width", (w / f).toFixed(1) + "px"); dm.dataset.l33 = "1"; }
    for (let it = 0; it < 3; it++) {
      const r = dm.getBoundingClientRect(), dl = left - r.left, db = r.bottom - bottom, dw = w - r.width;
      if (Math.abs(dl) < 1 && Math.abs(db) < 1 && Math.abs(dw) < 1) break;
      px(dm, "left", (num("left") + dl / f).toFixed(1) + "px"); px(dm, "bottom", (num("bottom") + db / f).toFixed(1) + "px"); px(dm, "width", (num("width") + dw / f).toFixed(1) + "px");
    }
  }
  new MutationObserver(() => requestAnimationFrame(layout33)).observe(document.getElementById("dm") || document.body, { attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", () => requestAnimationFrame(layout33));
  setInterval(() => { badge(); cover(); panels(); hsFont(); alignGear(); layout33(); }, 500);
  addEventListener("resize", badge); addEventListener("resize", alignGear);
  document.fonts && document.fonts.ready.then(hsFont); setTimeout(hsFont, 1500); setTimeout(hsFont, 4000);
})();

/* 29/12 tarde (pedidos do MMs): a luz do tempo
   1) na letra, corre na borda de verdade da tela, por fora das cantoneiras, com a curva do canto do aparelho
      (iPhone com a página na tela inteira usa o raio do canto da tela dele; janela comum, raio pequeno);
   2) nas faces do cubo, a luz é a própria aresta do cubo: corre em cima da borda da face, sem a segunda linha 7 px para fora. */
(function () {
  const EDGE = 3;
  // raio do canto da tela dos iPhones, pela largura curta da tela em pontos (aproximado)
  const IOS_R = { 375: 39, 390: 47, 393: 55, 402: 62, 414: 41, 428: 53, 430: 55, 440: 62 };
  const isIOS = () => /iPhone|iPod/.test(navigator.userAgent);
  function screenR() {
    if (window.PD_SCREEN_R != null) return window.PD_SCREEN_R; // o robô simula o aparelho por aqui
    const W = innerWidth, H = innerHeight, s = Math.min(screen.width, screen.height), l = Math.max(screen.width, screen.height);
    const full = Math.abs(Math.min(W, H) - s) < 2 && Math.abs(Math.max(W, H) - l) < 2; // a página ocupa a tela inteira
    if (isIOS() && full && IOS_R[s]) return IOS_R[s];
    if (document.documentElement.classList.contains("desk")) return 10; // janela do programa do Windows
    return 14;
  }
  const prev = window.PD_RING;
  window.PD_RING = () => {
    const r = prev && prev(); if (!r) return r;
    if (r.face) {
      let f = -1; try { f = front(); } catch (e) {}
      const el = document.querySelectorAll("#cu > .f")[f]; if (!el) return r;
      const b = el.getBoundingClientRect(), c = getComputedStyle(el), bw = parseFloat(c.borderTopWidth) || 0, rad = parseFloat(c.borderTopLeftRadius) || 0;
      const sx = b.width / (el.offsetWidth || b.width) || 1, h = bw * sx / 2;
      return { left: b.left + h, top: b.top + h, right: b.right - h, bottom: b.bottom - h, face: 1, r: Math.max(2, rad * sx - h) };
    }
    if (document.body.classList.contains("holo")) {
      const R = screenR();
      return { left: EDGE, top: EDGE, right: innerWidth - EDGE, bottom: innerHeight - EDGE, r: Math.max(4, R - EDGE) };
    }
    return r;
  };
})();
