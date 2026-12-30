/* Paredão Player — rodada 32: regras do Spotify que valem em 07/01/2027
   1. Logo do Spotify (ícone oficial, 22 px ou mais) junto da capa e dos dados da música, com link de volta para a música no Spotify.
      Só aparece com a sua conta conectada (as músicas de exemplo não são do Spotify).
   2. Desconectar fácil de achar, que apaga do aparelho tudo o que veio do Spotify (em duas etapas, sem janela de confirmação).
   3. Link para a página de privacidade (privacidade.html).
   4. Letra em tela cheia mais leve com "Capa embaçada" e "O cubo do player" (ver r32.css). */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  // ícone do Spotify (desenho do símbolo oficial, monocromático: branco no escuro, preto no claro)
  const PATH = "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z";
  const ICON = `<svg class="spi32" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="${PATH}"/></svg>`;
  window.PD_SP_PATH = PATH;

  // a música atual é do Spotify? (conectado e com o código da faixa)
  const cur = () => {
    try {
      if (!window.SPOT || !SPOT.on || S.i == null) return null;
      const m = SPOT.SP && SPOT.SP[S.i]; if (!m || !m.uri) return null;
      const [, type, id] = m.uri.split(":"); if (!id || !/^(track|episode)$/.test(type)) return null;
      return { k: S.i, url: `https://open.spotify.com/${type}/${id}`, t: T[S.i] || ["", "", ""], img: m.img || "" };
    } catch (e) { return null; }
  };
  const stop = e => e.stopPropagation(); // o link não vira arrasto do cubo
  const link = (cls, inner) => {
    const a = document.createElement("a"); a.className = "sp32 " + cls; a.target = "_blank"; a.rel = "noopener";
    a.title = "Ouvir no Spotify"; a.setAttribute("aria-label", "Ouvir no Spotify"); a.innerHTML = inner;
    ["pointerdown", "mousedown", "touchstart", "click"].forEach(ev => a.addEventListener(ev, stop, { passive: true }));
    return a;
  };

  /* ---------- 1. onde o logo aparece ---------- */
  // a) cabeçalho de cada face do cubo (capinha + nome): ícone com link
  $$("#cu .tg").forEach(tg => tg.parentNode.appendChild(link("sp32i", ICON)));  // na aresta direita da face
  // b) face da capa: ícone + "OUVIR NO SPOTIFY" debaixo do álbum
  const front = $("#cu > .f .cvr") && $("#cu > .f .cvr").parentNode;
  if (front) front.appendChild(link("sp32f", ICON + "<span>OUVIR NO SPOTIFY</span>"));
  // c) letra grande (a face da letra não mostra capa nem nome): selinho no canto com capa, nome e logo
  const np = link("sp32n", `<i class="cv32"></i><span class="tx32"><b></b><small></small></span>${ICON}`); np.id = "np32";
  document.body.appendChild(np);
  // em tela cheia de verdade só o palco aparece: o selinho vai junto
  const home = () => { const fe = document.fullscreenElement || document.webkitFullscreenElement; const to = fe && fe !== document.documentElement ? fe : document.body; if (np.parentNode !== to) to.appendChild(np); };
  ["fullscreenchange", "webkitfullscreenchange"].forEach(ev => document.addEventListener(ev, home));
  // d) mini player do palco (canto da tela): ícone fora da capa
  const stg = $("#stg"); let sb = null;
  if (stg) { sb = document.createElement("span"); sb.className = "sp32b"; sb.innerHTML = ICON; sb.setAttribute("aria-hidden", "true"); stg.appendChild(sb); }
  // e) "Tocando agora" da tela inicial (é um botão: o ícone vai sem link; o link fica no player)
  const pillIcon = () => $$(".np27").forEach(b => { if (!b.querySelector(".sp32p")) { const s = document.createElement("span"); s.className = "sp32p"; s.innerHTML = ICON; s.setAttribute("aria-hidden", "true"); const go = b.querySelector(".go"); b.insertBefore(s, go || null); } });
  // f) resultados da busca: cabeçalho "Resultados do Spotify"
  const res = $("#res");
  const resHead = () => {
    if (!res) return;
    const on = !!(window.SPOT && SPOT.on) && !!res.querySelector("[data-k]");
    let h = res.querySelector(":scope > .sp32h");
    if (on && !h) { h = document.createElement("div"); h.className = "sp32h"; h.innerHTML = `<span>Resultados do Spotify</span>${ICON}`; res.insertBefore(h, res.firstChild); }
    else if (on && h !== res.firstElementChild) res.insertBefore(h, res.firstChild);
    else if (!on && h) h.remove();
  };
  if (res) new MutationObserver(resHead).observe(res, { childList: true });

  let lastK = null;
  const hasLogin = () => { try { return !!localStorage.getItem("pd_tok"); } catch (e) { return false; } };
  function tick() {
    const c = cur(), de = document.body;
    if (window.ACC32) ACC32();
    de.classList.toggle("sp32on", !!c);
    pillIcon();
    if (!c) return;
    const key = c.k + "|" + c.url;
    if (key !== lastK) {
      lastK = key;
      $$("a.sp32").forEach(a => { a.href = c.url; });
      np.querySelector(".cv32").style.backgroundImage = c.img ? `url("${c.img}")` : "";
      np.querySelector("b").textContent = c.t[0]; np.querySelector("small").textContent = c.t[1];
    }
  }
  // logo das faces do cubo: centro na altura do meio da capinha e na linha da margem direita da caixa de conteúdo da face
  const rel = (el, f) => { let x = 0, y = 0, e = el; while (e && e !== f) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return e === f ? { x, y } : null; };
  function align() {
    $$("#cu > .f > a.sp32i").forEach(a => {
      const f = a.parentNode, tc = f.querySelector(".tg .tc"); if (!tc || !a.offsetWidth) return;
      const box = [...f.children].filter(c => !c.matches(".tg,a,i,svg,h4") && c.offsetWidth && c.offsetHeight).sort((p, q) => q.offsetWidth * q.offsetHeight - p.offsetWidth * p.offsetHeight)[0];
      const t = rel(tc, f), b = box && rel(box, f); if (!t || !b) return;
      const cy = t.y + tc.offsetHeight / 2, cx = b.x + box.offsetWidth;
      // 29/12: o logo nunca encosta na aresta da face (a aresta agora é a luz do tempo): fica pelo menos 12 px para dentro
      const G = 12, maxL = f.clientWidth - a.offsetWidth - G, maxT = f.clientHeight - a.offsetHeight - G;
      const L = Math.round(Math.max(G, Math.min(maxL, cx - a.offsetWidth / 2))) + "px", T = Math.round(Math.max(G, Math.min(maxT, cy - a.offsetHeight / 2))) + "px";
      if (a.style.left !== L || a.style.top !== T) { a.style.left = L; a.style.top = T; a.style.right = "auto"; }
    });
  }
  setInterval(() => { tick(); try { align(); } catch (e) {} }, 500); tick();

  // janelinha de vídeo (picture-in-picture): ícone desenhado no canto, fora da capa
  (function pipLogo() {
    const VP = window.VPIP; if (!VP || !VP.DRAW || !VP.x || VP.DRAW._sp32) return;
    VP.DRAW._sp32 = 1;
    const p2 = (() => { try { return new Path2D(PATH); } catch (e) { return null; } })(); if (!p2) return;
    Object.keys(VP.DRAW).forEach(k => {
      const f = VP.DRAW[k]; if (typeof f !== "function") return;
      VP.DRAW[k] = function () {
        const r = f.apply(this, arguments);
        try {
          if (cur()) {
            const x = VP.x, sc = VP.SC || 1, W = x.canvas.width / sc, s = 22, m = 28;
            x.save(); x.translate(W - s - m, m);
            x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 4; x.scale(s / 24, s / 24); x.fillStyle = "#fff"; x.fill(p2); x.restore();
          }
        } catch (e) {}
        return r;
      };
    });
  })();

  /* ---------- 5. engrenagem nova: traço fino, na cor escolhida no menu (--neon) ---------- */
  const GEAR = '<svg class="g32" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="g32g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--neon,var(--a,#1fd3f2)) 45%,#fff)"/><stop offset=".55" style="stop-color:var(--neon,var(--a,#1fd3f2))"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--neon,var(--a,#1fd3f2)) 70%,#000)"/></linearGradient></defs><g fill="none" stroke="url(#g32g)" stroke-width="4.6" stroke-linejoin="round"><path d="M42.3 17.9L44.5 9.4L55.5 9.4L57.7 17.9A33 33 0 0 1 67.2 21.9L74.9 17.4L82.6 25.1L78.1 32.8A33 33 0 0 1 82.1 42.3L90.6 44.5L90.6 55.5L82.1 57.7A33 33 0 0 1 78.1 67.2L82.6 74.9L74.9 82.6L67.2 78.1A33 33 0 0 1 57.7 82.1L55.5 90.6L44.5 90.6L42.3 82.1A33 33 0 0 1 32.8 78.1L25.1 82.6L17.4 74.9L21.9 67.2A33 33 0 0 1 17.9 57.7L9.4 55.5L9.4 44.5L17.9 42.3A33 33 0 0 1 21.9 32.8L17.4 25.1L25.1 17.4L32.8 21.9A33 33 0 0 1 42.3 17.9Z"/><circle cx="50" cy="50" r="13"/></g></svg>';
  const gearOn = () => { const b = $("#cfgb"); if (!b || b.querySelector("svg.g32")) return; b.innerHTML = GEAR; b.classList.add("g32b"); };
  gearOn(); setTimeout(gearOn, 1200);
  { const b = $("#cfgb"); if (b) new MutationObserver(gearOn).observe(b, { childList: true }); }

  /* ---------- 2 e 3. Desconectar que apaga os dados + privacidade ---------- */
  // o que veio do Spotify ou da sua escuta (as cores, o tema e as chaves do Last.fm/Genius ficam)
  const KEYS = ["pd_tok", "pd_ver", "pd_state", "pd_devs", "pd_hist2", "pd_shist", "pd_req", "pd_ceil", "pd_fav", "pd_disc23"];
  function wipe() {
    try {
      KEYS.forEach(k => localStorage.removeItem(k));
      Object.keys(localStorage).filter(k => /^pd_vol:/.test(k)).forEach(k => localStorage.removeItem(k));
      sessionStorage.setItem("pd_bye32", "1");
    } catch (e) {}
  }
  window.PD_WIPE = wipe;
  // Conta Spotify: uma chave (cápsula) no lugar dos botões Salvar e Desconectar.
  // cinza = sem conta · verde = conectada · 1º toque amarelo (pede confirmação) · 2º toque vermelho (apaga e desconecta)
  const okB = $("#cfgok"), outB = $("#cfgout");
  const h4 = [...document.querySelectorAll("#cfg .cfgp h4")].find(h => /spotify/i.test(h.textContent));
  if (okB && outB && h4) {
    const box = document.createElement("div"); box.className = "acc32";
    box.innerHTML = '<div class="acc32t"><b>Conta Spotify</b><span id="acc32s"></span></div><button type="button" role="switch" id="tg32" class="tg32"><span class="kn32"></span></button>';
    const note = document.createElement("p"); note.className = "cfgs sp32x";
    note.innerHTML = `<span class="o32">Ligue a chave para entrar com a sua conta. O login acontece no próprio site do Spotify.</span><span class="w32"><b>Toque duas vezes na chave para desconectar.</b> No 1º toque ela fica amarela; no 2º, vermelha, e o Paredão apaga deste aparelho o login, a sua contagem de plays, o histórico importado, os aparelhos e os volumes. Cores e preferências ficam. Para tirar o acesso também na conta do Spotify: <a href="https://www.spotify.com/account/apps/" target="_blank" rel="noopener">spotify.com/account/apps</a>. </span><a href="privacidade.html" target="_blank" rel="noopener">Privacidade: o que o Paredão guarda</a>`;
    h4.after(box); box.after(note);
    const tg = box.querySelector("#tg32"), lab = box.querySelector("#acc32s");
    let st = "", at = 0, tmr = 0;
    const TXT = { off: "Desconectada", on: "Conectada", go: "Conectando…", arm: "Toque de novo para desconectar", bye: "Desconectando e apagando…" };
    const set = v => {
      st = v; tg.dataset.s = v; box.dataset.s = v; lab.textContent = TXT[v];
      tg.setAttribute("aria-checked", v === "on" || v === "arm" || v === "go" ? "true" : "false");
      tg.setAttribute("aria-label", v === "arm" ? "Conta Spotify: toque de novo para desconectar e apagar" : "Conta Spotify: " + TXT[v]);
      note.classList.toggle("off", v === "off" || v === "go");
      note.classList.toggle("arm32", v === "arm");
    };
    const conn = () => !!((window.SPOT && SPOT.on) || hasLogin());
    window.ACC32 = () => { if (st === "go" || st === "arm" || st === "bye") return; const v = conn() ? "on" : "off"; if (v !== st) set(v); };
    ACC32();
    tg.addEventListener("click", () => {
      clearTimeout(tmr);
      if (st === "off") { // salva e vai para o login do Spotify
        set("go"); okB.click();
        tmr = setTimeout(() => { if (st === "go") set(conn() ? "on" : "off"); }, 1600); // Client ID inválido: volta e a mensagem aparece embaixo
      } else if (st === "on" || (st === "arm" && Date.now() - at > 6000)) {
        set("arm"); at = Date.now();
        tmr = setTimeout(() => { if (st === "arm") set("on"); }, 6000);
      } else if (st === "arm") {
        set("bye"); wipe();
        setTimeout(() => {
          outB.click(); // o logout original do spotify.js (volta ao modo demonstração)
          setTimeout(() => { try { sessionStorage.removeItem("pd_bye32"); set("off"); say("Desconectado. Seus dados foram apagados deste aparelho."); } catch (e) {} }, 350);
        }, 650);
      }
    });
    // sem botão Salvar: o Client ID e a chave do Last.fm se salvam sozinhos ao sair do campo
    const stx = t => { const n = $("#cfgst"); if (n) n.textContent = t; };
    const lf = $("#cfglf"), ci = $("#cfgid");
    if (lf) lf.addEventListener("change", () => { const v = lf.value.trim(); try { localStorage.setItem("pd_lfm", v); } catch (e) {} if (window.SPOT) SPOT.lfm = v; stx("Chave do Last.fm salva."); });
    if (ci) ci.addEventListener("change", () => { const v = ci.value.trim(); if (/^[0-9a-f]{32}$/i.test(v)) { try { localStorage.setItem("pd_cid", v); } catch (e) {} stx("Client ID salvo."); } else if (v) stx("O Client ID tem 32 caracteres (letras de a a f e números)."); });
  }
  // depois de recarregar: confirma (como tirar o acesso na conta do Spotify fica na nota e na página de privacidade)
  try {
    if (sessionStorage.getItem("pd_bye32")) {
      sessionStorage.removeItem("pd_bye32");
      setTimeout(() => { try { say("Desconectado. Seus dados foram apagados deste aparelho."); } catch (e) {} }, 1200);
    }
  } catch (e) {}
})();
