/* Paredão Player — rodada 23: menos dependência dos limites do Spotify
   1. Busca: além dos 10 resultados do Spotify, o catálogo da Apple (grátis, sem login) completa a lista.
      Ao escolher uma música que veio de lá, o Paredão acha ela no Spotify (1 consulta) e toca.
   2. Escolher uma música que já está tocando só abre o player (não recomeça, não troca a fila).
   3. Depois da música escolhida, segue o rádio do próprio Spotify (não as sugestões do Paredão).
   4. "Músicas para você": mistura descobertas da Deezer (artistas parecidos com os seus e as paradas)
      com as suas músicas, e muda a cada visita. */
(function () {
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s*[\(\[].*?[\)\]]/g, "").replace(/\s+-\s+.*$/, "").replace(/[^a-z0-9]+/g, " ").trim();
  const keyOf = (t, a) => norm(t) + "|" + norm(String(a || "").split(/,|&| feat\.? | ft\.? /i)[0]);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const sp = () => window.SPOT && SPOT.on && SPOT.SP;
  // JSONP (o catálogo da Deezer não libera consulta direta do navegador; o da Apple aceita os dois jeitos)
  let jn = 0;
  const jsonp = (url, ms) => new Promise((res, rej) => {
    const cb = "__pd23_" + (++jn), s = document.createElement("script"); let done = 0;
    const end = (v, e) => { if (done) return; done = 1; try { delete window[cb]; } catch (er) { window[cb] = undefined; } s.remove(); e ? rej(e) : res(v); };
    window[cb] = v => end(v);
    s.src = url + (url.includes("?") ? "&" : "?") + (url.includes("deezer") ? "output=jsonp&callback=" : "callback=") + cb;
    s.onerror = () => end(null, new Error("jsonp")); document.head.appendChild(s); setTimeout(() => end(null, new Error("tempo")), ms || 7000);
  });

  /* ---------- músicas "de fora" (ainda sem endereço do Spotify) ---------- */
  function known() { const m = new Map(); try { T.forEach((t, i) => m.set(keyOf(t[0], t[1]), i)); } catch (e) {} return m; }
  function addPend(o) {
    const SP = sp(); if (!SP) return -1;
    const k = keyOf(o.t, o.a), K = known(); if (K.has(k)) return K.get(k);
    T.push([o.t, o.a, (o.al || "Single") + (o.y ? " · " + o.y : "")]); TC.push(TC[0] || "#1fd3f2"); try { GEN.push(""); } catch (e) {}
    SP.push({ uri: "", pend: true, img: o.img || "", artist: String(o.a).split(",")[0], dur: o.d || 0, src: o.src || "" });
    return T.length - 1;
  }
  window.PD_PEND = addPend;
  async function resolve(k) {
    const SP = sp(), m = SP && SP[k]; if (!m || !m.pend) return true;
    const t = T[k][0], a = m.artist;
    try {
      const r = await SPOT.api("GET", "/search", null, { q: `track:${t.replace(/[\(\[].*$/, "").trim()} artist:${a}`, type: "track", limit: 5 });
      let it = r && r.tracks && r.tracks.items || [];
      if (!it.length) { const r2 = await SPOT.api("GET", "/search", null, { q: t + " " + a, type: "track", limit: 5 }); it = r2 && r2.tracks && r2.tracks.items || []; }
      const want = keyOf(t, a), best = it.find(x => keyOf(x.name, x.artists && x.artists[0] && x.artists[0].name) === want) || it[0];
      if (!best) return false;
      const ex = SP.findIndex((x, j) => j !== k && x.uri === best.uri);
      const arts = best.artists || [], alb = best.album || {}, imgs = (alb.images || []).slice().sort((p, q) => (q.width || 0) - (p.width || 0));
      Object.assign(m, { uri: best.uri, id: best.id, pend: false, dur: (best.duration_ms || 0) / 1000, img: (imgs[0] && imgs[0].url) || m.img, artist: (arts[0] && arts[0].name) || m.artist, artistId: arts[0] && arts[0].id });
      T[k] = [best.name, arts.map(x => x.name).join(", ") || T[k][1], (alb.name || "Single") + (alb.release_date ? " · " + alb.release_date.slice(0, 4) : "")];
      if (ex >= 0) m.dup = ex;
      return true;
    } catch (e) { return false; }
  }

  /* ---------- tocar: igual ao celular (rádio do Spotify depois), sem recomeçar a que já toca ---------- */
  const _pk = playK;
  playK = async function (k) {
    if (!sp()) return _pk(k);
    const SP = SPOT.SP;
    if (SP[k] && SP[k].pend) { try { say("Procurando no Spotify…"); } catch (e) {} if (!(await resolve(k))) { try { say("Essa não está no Spotify."); } catch (e) {} return; } }
    if (SP[k] && SP[k].dup != null) k = SP[k].dup;
    const cur = SP[S.i];
    if (cur && SP[k] && cur.uri && cur.uri === SP[k].uri && S.p) { try { started = 1; scr("pl"); setView("n"); show(1); } catch (e) {} return; }
    const auto = window.PQ && PQ.auto; if (window.PQ) PQ.auto = () => [];
    try { _pk(k); } finally { if (window.PQ) PQ.auto = auto; }
  };

  /* ---------- busca: Spotify + catálogo da Apple ---------- */
  const sq = document.getElementById("sq"), res = document.getElementById("res");
  const AC = {}; let showQ = "";
  const _match = match;
  match = function (q) {
    const base = _match(q); if (!sp()) return base;
    const extra = (AC[q.trim().toLowerCase()] || []).filter(i => !base.includes(i));
    return base.concat(extra);
  };
  function render() {
    if (!sq || !res || sq.value.trim().toLowerCase() !== showQ) return;
    const m = match(sq.value).slice(0, 16);
    if (!m.length) return;
    res.innerHTML = m.map(i => `<button type="button" data-k="${i}"><i style="background-image:url(${art(i).u})"></i><span><b>${esc(T[i][0])}</b><small>${esc(T[i][1])} · ${esc(T[i][2])}</small></span></button>`).join("");
  }
  let qt = 0;
  sq && sq.addEventListener("input", () => {
    if (!sp()) return; clearTimeout(qt);
    const q = sq.value.trim(), lq = q.toLowerCase(); if (q.length < 2) return; showQ = lq;
    if (AC[lq]) return;
    qt = setTimeout(async () => {
      try {
        const j = await jsonp("https://itunes.apple.com/search?" + new URLSearchParams({ term: q, entity: "song", limit: 25, country: "BR" }));
        const L = ((j && j.results) || []).map(r => addPend({ t: r.trackName, a: r.artistName, al: r.collectionName, y: (r.releaseDate || "").slice(0, 4), img: String(r.artworkUrl100 || "").replace("100x100bb", "600x600bb"), d: (r.trackTimeMillis || 0) / 1000, src: "apple" })).filter(i => i >= 0);
        AC[lq] = L; render();
      } catch (e) {}
    }, 380);
  });
  // a lista de resultados rola quando passa da tela
  const st = document.createElement("style");
  st.textContent = "#res{max-height:min(52vh,560px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;padding-right:2px}";
  document.head.appendChild(st);

  /* ---------- "Músicas para você": descobertas que mudam ---------- */
  const DK = "pd_disc23";
  let POOL = []; try { const c = JSON.parse(localStorage.getItem(DK) || "null"); if (c && Date.now() - c.at < 12 * 36e5) POOL = c.l; } catch (e) {}
  let busy = false;
  async function discover() {
    if (busy || !sp() || POOL.length >= 18) return; busy = true;
    try {
      // artistas que você ouve (dos que o Paredão já conhece da sua conta)
      const cnt = {}; T.forEach(t => { const a = String(t[1]).split(",")[0].trim(); if (a && a !== "Podcast") cnt[a] = (cnt[a] || 0) + 1; });
      const mine = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x]).slice(0, 12).sort(() => Math.random() - .5).slice(0, 3);
      const out = [];
      for (const a of mine) {
        const s = await jsonp("https://api.deezer.com/search/artist?q=" + encodeURIComponent(a) + "&limit=1").catch(() => null);
        const id = s && s.data && s.data[0] && s.data[0].id; if (!id) continue;
        const rel = await jsonp(`https://api.deezer.com/artist/${id}/related?limit=6`).catch(() => null);
        const ras = ((rel && rel.data) || []).sort(() => Math.random() - .5).slice(0, 3);
        for (const ra of ras) {
          const top = await jsonp(`https://api.deezer.com/artist/${ra.id}/top?limit=3`).catch(() => null);
          ((top && top.data) || []).slice(0, 2).forEach(t => out.push({ why: "Parecido com " + a, t: t.title, a: t.artist && t.artist.name, al: t.album && t.album.title, img: t.album && (t.album.cover_xl || t.album.cover_big), d: t.duration, src: "deezer" }));
        }
      }
      const ch = await jsonp("https://api.deezer.com/chart/0/tracks?limit=20").catch(() => null);
      ((ch && ch.data) || []).sort(() => Math.random() - .5).slice(0, 6).forEach(t => out.push({ why: "Em alta agora", t: t.title, a: t.artist && t.artist.name, al: t.album && t.album.title, img: t.album && (t.album.cover_xl || t.album.cover_big), d: t.duration, src: "deezer" }));
      const seen = new Set(POOL.map(o => keyOf(o.t, o.a)));
      out.forEach(o => { const k = keyOf(o.t, o.a); if (o.t && o.a && !seen.has(k)) { seen.add(k); POOL.push(o); } });
      try { localStorage.setItem(DK, JSON.stringify({ at: Date.now(), l: POOL.slice(0, 40) })); } catch (e) {}
    } catch (e) {} finally { busy = false; }
  }
  setTimeout(discover, 4000); setInterval(discover, 10 * 60e3);
  const _ow = openWait;
  openWait = function (q) {
    _ow(q);
    if (!sp() || (q && q.trim()) || !POOL.length || typeof REC === "undefined") return;
    try {
      const mineAll = REC.slice(); const WHY = {}; const fresh = POOL.slice().sort(() => Math.random() - .5).slice(0, 4).map(o => { const i = addPend(o); if (i >= 0) WHY[i] = o.why || "Descoberta"; return i; }).filter(i => i >= 0);
      const minePick = T.map((t, i) => i).filter(i => !kind(i) && !(SPOT.SP[i] && SPOT.SP[i].pend)).sort(() => Math.random() - .5).slice(0, 6 - fresh.length);
      const pick = [];
      for (let j = 0; pick.length < 6 && j < 12; j++) { const a = j % 2 ? fresh[j >> 1] : minePick[j >> 1]; if (a != null && !pick.includes(a)) pick.push(a); }
      (mineAll || []).forEach(i => { if (pick.length < 6 && !pick.includes(i)) pick.push(i); });
      REC = pick.slice(0, 6);
      const rcu = document.getElementById("rcu");
      rcu.innerHTML = REC.map((k, j) => `<div class="rf" data-k="${k}" style="transform:${RF[j]} translateZ(calc(var(--rc)/2));background-image:url(${art(k).u})"><div class="cap"><em>${esc(WHY[k] || "Das suas músicas")}</em><b>${esc(T[k][0])}</b><span>${esc(T[k][1])}</span></div></div>`).join("");
    } catch (e) {}
  };
})();

/* ---------- janelinha do iPhone: os botões dela agora fazem coisa (e animam) ----------
   No iPhone, o play/pausa da janelinha mexe no "vídeo" que desenha o Paredão, não na música.
   Agora: pausar o vídeo = pausar a música (o desenho congela com um efeito); tocar = volta com uma onda de choque.
   Esticar ou encolher a janelinha com dois dedos dá um "pulso" no desenho. */
(function () {
  const VP = window.VPIP; if (!VP || !VP.vd || !VP.DRAW) return;
  const vd = VP.vd; let quiet = 0, fx = null;
  const tapA = a => { const b = document.createElement("button"); b.dataset.a = a; b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); };
  const now = () => performance.now();
  // cada toque no play/pausa da janelinha alterna a música; o "vídeo" volta a rodar na hora para o desenho continuar vivo
  vd.addEventListener("pause", () => {
    if (!VP.on || now() < quiet) return;
    const was = S.p; tapA("pp"); fx = { k: was ? "pause" : "play", t: now() };
    quiet = now() + 600; setTimeout(() => vd.play().catch(() => {}), 60);
  });
  // se o vídeo parar sozinho (o iPhone às vezes pausa ao trocar de app), volta a rodar
  setInterval(() => { if (VP.on && vd.paused && now() > quiet) { quiet = now() + 600; vd.play().catch(() => {}); } }, 1500);
  vd.addEventListener("enterpictureinpicture", e => { const w = e.pictureInPictureWindow; if (w && w.addEventListener) w.addEventListener("resize", () => { fx = { k: "zoom", t: now() }; }); });
  // efeitos por cima de qualquer estilo
  function over(x, W, H) {
    if (!S.p && !fx) { x.save(); x.globalAlpha = .28; x.fillStyle = "#000"; x.fillRect(0, 0, W, H); const s = Math.min(W, H) * .07, br = .55 + .25 * Math.sin(now() / 500); x.globalAlpha = br; x.fillStyle = "#fff"; x.fillRect(W - s * 2.2, s * .8, s * .32, s); x.fillRect(W - s * 1.6, s * .8, s * .32, s); x.restore(); }
    if (!fx) return; const a = (now() - fx.t) / 1000; if (a > 1.1) { fx = null; return; }
    const cx = W / 2, cy = H / 2, ne = getComputedStyle(document.documentElement).getPropertyValue("--neon").trim() || "#1fd3f2";
    x.save();
    if (fx.k === "play" || fx.k === "zoom") {
      const r = (fx.k === "zoom" ? .3 : .1) * W + a * Math.max(W, H) * .9, al = Math.max(0, 1 - a / 1.1);
      x.globalAlpha = al; x.strokeStyle = ne; x.lineWidth = 6 * al + 1; x.shadowColor = ne; x.shadowBlur = 20;
      x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.stroke();
      x.globalAlpha = al * .5; x.beginPath(); x.arc(cx, cy, r * .62, 0, 6.283); x.stroke();
      if (a < .18) { x.globalAlpha = (.18 - a) * 2.2; x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); }
    } else {
      // congelar: fatias deslocadas (glitch) + véu escuro + barras de pausa
      const al = Math.max(0, 1 - a / 1.1);
      for (let i = 0; i < 7; i++) { const y = (i * 37 + (a * 900 | 0) * 13) % H, h = 6 + (i * 11) % 18; try { x.drawImage(VP.cv, 0, y * VP.SC, W * VP.SC, h * VP.SC, (i % 2 ? 1 : -1) * 14 * al, y, W, h); } catch (e) {} }
      x.globalAlpha = .35 * al + .15; x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
      x.globalAlpha = al; x.fillStyle = "#fff"; x.shadowColor = ne; x.shadowBlur = 18; const s = Math.min(W, H) * .16;
      x.fillRect(cx - s * .55, cy - s * .6, s * .38, s * 1.2); x.fillRect(cx + s * .17, cy - s * .6, s * .38, s * 1.2);
    }
    x.restore();
  }
  Object.keys(VP.DRAW).forEach(k => {
    const f = VP.DRAW[k]; if (typeof f !== "function" || f._fx) return;
    const g = function () { const r = f.apply(this, arguments); try { const d = VP.DIMS[k] || VP.DIMS.card || [640, 360]; over(VP.x, d[0], d[1]); } catch (e) {} return r; };
    g._fx = 1; VP.DRAW[k] = g;
  });
})();

/* ---------- busca: o texto de exemplo cabe na tela do celular ---------- */
(function () {
  const sq = document.getElementById("sq"); if (!sq) return;
  const set = () => { sq.placeholder = innerWidth < 560 ? "Música ou artista…" : "Busque sua música, artista..."; };
  set(); addEventListener("resize", set);
})();
