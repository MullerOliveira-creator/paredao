/* Paredão Player — rodada 24: "Raio-X da letra" no lugar do Genius (que pedia chave e quase nunca respondia)
   Tudo calculado aqui mesmo, com a letra sincronizada que o Paredão já baixa:
   refrão (verso que mais repete, quantas vezes e quando), palavras mais fortes, mapa da música (onde a letra
   acelera, respira e onde entra o refrão; tocar no mapa pula para aquele trecho) e números rápidos. */
(function () {
  const F = document.querySelectorAll("#cu > .f")[3]; if (!F) return;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const old = F.querySelector(".xf"), h4 = F.querySelector("h4.fh");
  if (old) old.style.display = "none";
  if (h4) h4.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M7 12h2l1.5-3 3 6 1.5-3h2"/></svg>Raio-X da letra';
  const X = document.createElement("div"); X.className = "xf xr24"; F.appendChild(X);
  // tira o campo da chave do Genius das Configurações
  setInterval(() => { const g = document.getElementById("cfggn"); if (g) { const l = g.closest("label") || g.parentNode; if (l && l.style.display !== "none") l.style.display = "none"; } }, 1500);

  const STOP = new Set(("a o e é de do da dos das em no na nos nas um uma uns umas que se me te eu tu ele ela nós vós eles elas meu minha teu tua seu sua pra pro para por com sem mas mais não nao já ja tá ta to tô vai vou só so lá la aqui isso esse essa este esta foi ser ter tem como quando onde porque the a an and or of to in on at is are was were be i you he she it we they me my your his her our their this that with for so but not no yes oh ah uh yeah hey la el los las y de lo un una que en con por mi tu te se es").split(" "));
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
  const mmss = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function lines() {
    const k = S.i; if (k == null || !T[k]) return null;
    try {
      if (window.SPOT && SPOT.on && SPOT.LYR && SPOT.SP && SPOT.SP[k]) {
        const L = SPOT.LYR[SPOT.SP[k].uri];
        if (L && L.sync) return { sync: true, l: L.sync.map(x => ({ t: x.t, s: x.s })) };
        if (L && L.plain) return { sync: false, l: L.plain.map((s, i) => ({ t: null, s })) };
        if (L === null || L === undefined) return { loading: true };
        return null;
      }
    } catch (e) {}
    // demonstração: letra de exemplo com tempos espalhados pela música
    const d = (typeof D !== "undefined" && D) || 200, base = (typeof LY !== "undefined" ? LY : []);
    const l = []; for (let i = 0, t = 8; t < d - 6; i++, t += 6.5) l.push({ t, s: base[i % base.length] });
    return { sync: true, l, demo: true };
  }
  function analyse(L) {
    const ls = L.l.filter(x => x.s && x.s.trim()); if (!ls.length) return null;
    const cnt = {}; ls.forEach(x => { const n = norm(x.s); if (n.length > 3) cnt[n] = (cnt[n] || 0) + 1; });
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    const chorusN = top && top[1] > 1 ? top[0] : null;
    const chorus = chorusN ? ls.find(x => norm(x.s) === chorusN).s : null;
    const chorusT = chorusN ? ls.filter(x => norm(x.s) === chorusN && x.t != null).map(x => x.t) : [];
    const words = ls.map(x => norm(x.s)).join(" ").split(" ").filter(Boolean);
    const wc = {}; words.forEach(w => { if (w.length > 2 && !STOP.has(w)) wc[w] = (wc[w] || 0) + 1; });
    const tw = Object.entries(wc).sort((a, b) => b[1] - a[1]).slice(0, 9);
    const uniq = new Set(words).size;
    const dur = (typeof D !== "undefined" && D) || (ls[ls.length - 1].t || 0) + 10;
    const sung = L.sync ? Math.max(1, (ls[ls.length - 1].t - ls[0].t) + 4) : dur;
    const wpm = Math.round(words.length / (sung / 60));
    const pt = words.filter(w => /^(que|não|nao|você|voce|pra|meu|minha|tá|tô|mais|com|uma)$/.test(w)).length, en = words.filter(w => /^(the|you|and|my|me|your|i'm|love|baby|it)$/.test(w)).length, es = words.filter(w => /^(que|el|los|mi|tu|amor|yo|esta|con|corazón|corazon)$/.test(w)).length;
    const lang = en > pt && en > es ? "Inglês" : es > pt ? "Espanhol" : "Português";
    // mapa: densidade de palavras por segundo em cada verso
    const seg = L.sync ? ls.map((x, i) => { const nx = ls[i + 1] ? ls[i + 1].t : x.t + 4; const len = Math.max(.6, nx - x.t); return { t: x.t, len, d: norm(x.s).split(" ").length / len, ch: chorusN && norm(x.s) === chorusN }; }) : [];
    const M = window.PD_BONE_M ? PD_BONE_M(ls) : null;
    return { M, chorus, chorusN: top ? top[1] : 0, chorusT, tw, verses: ls.length, uniqPct: Math.round(uniq / Math.max(1, words.length) * 100), wpm, lang, seg, dur, sync: L.sync };
  }
  let key = "", A = null;
  function render() {
    let f = -1; try { f = front(); } catch (e) {}
    const k = S.i, L = lines();
    const h = k + "|" + (L ? (L.loading ? "L" : L.l.length + (L.sync ? "s" : "p")) : "N");
    if (h !== key) {
      key = h;
      if (!L) { X.innerHTML = '<div class="xk">Essa música não tem letra disponível.</div>'; A = null; return; }
      if (L.loading) { X.innerHTML = '<div class="xk">Lendo a letra…</div>'; A = null; return; }
      A = analyse(L); if (!A) { X.innerHTML = '<div class="xk">Essa música não tem letra disponível.</div>'; return; }
      const mx = A.tw.length ? A.tw[0][1] : 1;
      X.innerHTML =
        (A.chorus ? `<div class="r24ch"><small>Refrão · ${A.chorusN}×${A.chorusT.length ? " · " + A.chorusT.slice(0, 4).map(mmss).join(", ") : ""}</small><q>${esc(A.chorus)}</q></div>` : `<div class="r24ch"><small>Sem refrão repetido</small><q>Letra que não se repete: cada verso é único.</q></div>`) +
        (A.sync ? `<div class="r24map" title="Toque para pular para o trecho">${A.seg.map(s => `<i class="${s.ch ? "ch" : ""}" data-t="${s.t.toFixed(1)}" style="left:${(s.t / A.dur * 100).toFixed(2)}%;width:${(s.len / A.dur * 100).toFixed(2)}%;--d:${Math.min(1, s.d / 3.2).toFixed(2)}"></i>`).join("")}<b class="r24pos"></b></div><div class="r24lg"><span>0:00</span><span><em class="c"></em>refrão <em></em>letra corrida <em class="l"></em>respiro</span><span>${mmss(A.dur)}</span></div>` : "") +
        `<div class="r24bone" id="r24bone"></div>` +
        `<div class="r24n"><div><b>${A.verses}</b><span>versos</span></div><div><b>${A.wpm}</b><span>palavras/min</span></div><div><b>${A.uniqPct}%</b><span>palavras diferentes</span></div><div><b>${A.lang}</b><span>idioma</span></div></div>` +
        (L.demo ? '<div class="xsrc">Letra de exemplo (modo demonstração)</div>' : '<div class="xsrc">Calculado pelo Paredão a partir da letra sincronizada (LRCLIB)</div>');
    }
    const bn = X.querySelector("#r24bone"); if (bn && A) bn._M = A.M;
    const p = X.querySelector(".r24pos"); if (p && A) p.style.left = Math.min(100, S.t / A.dur * 100).toFixed(2) + "%";
  }
  setInterval(() => { try { render(); } catch (e) {} }, 400);
  X.addEventListener("click", e => {
    const i = e.target.closest(".r24map i"); if (!i) return; e.stopPropagation();
    const t = +i.dataset.t; S.t = t; try { if (window.SPOT && SPOT.on && SPOT.seek) SPOT.seek(t); } catch (er) {}
  });
})();

/* ---------- Densidade Óssea: a letra comparada com composições aclamadas ----------
   O Paredão baixa (uma vez só, e guarda) as letras de músicas consagradas pela composição, mede cada uma
   do mesmo jeito e usa isso como régua. A nota da música atual é a média de onde ela fica em cada medida. */
(function () {
  const REFS = [["Construção", "Chico Buarque"], ["Águas de Março", "Elis Regina"], ["Sampa", "Caetano Veloso"], ["Cálice", "Chico Buarque"], ["Faroeste Caboclo", "Legião Urbana"], ["Diário de um Detento", "Racionais MC's"], ["Como Nossos Pais", "Elis Regina"], ["Pais e Filhos", "Legião Urbana"],
    ["Like a Rolling Stone", "Bob Dylan"], ["Hallelujah", "Leonard Cohen"], ["Imagine", "John Lennon"], ["Bohemian Rhapsody", "Queen"], ["Lose Yourself", "Eminem"], ["Alright", "Kendrick Lamar"], ["Fast Car", "Tracy Chapman"], ["A Day in the Life", "The Beatles"]];
  const LS = "pd_bone1";
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
  // medidas da letra (a mesma régua para a música atual e para as referências)
  window.PD_BONE_M = function metrics(ls) {
    const L = ls.map(x => norm(x.s || x)).filter(Boolean); if (!L.length) return null;
    const words = L.join(" ").split(" ").filter(Boolean), uniq = new Set(words);
    const cnt = {}; L.forEach(l => cnt[l] = (cnt[l] || 0) + 1);
    const repeated = L.filter(l => cnt[l] > 1).length;
    const ends = L.map(l => l.split(" ").pop() || "");
    let rh = 0; ends.forEach((e, i) => { if (i && e.length > 2 && [ends[i - 1], ends[i - 2]].some(p => p && p !== e && p.slice(-2) === e.slice(-2))) rh++; });
    const long = words.filter(w => w.length >= 7).length;
    return {
      voc: uniq.size / Math.max(1, words.length),          // vocabulário: palavras diferentes
      nar: 1 - repeated / L.length,                        // narrativa: o quanto a letra não se repete
      tam: words.length,                                   // tamanho da letra
      rim: rh / Math.max(1, L.length - 1),                 // rima no fim dos versos
      rar: long / Math.max(1, words.length)                // palavras longas / raras
    };
  };
  let REF = null; try { REF = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
  let loading = false;
  async function loadRefs() {
    if (loading || (REF && REF.length >= 8)) return; loading = true;
    const out = REF || [];
    for (const [t, a] of REFS) {
      if (out.some(r => r.t === t)) continue;
      try {
        const r = await fetch("https://lrclib.net/api/search?" + new URLSearchParams({ track_name: t, artist_name: a }));
        const j = r.ok ? await r.json() : [];
        const hit = j.find(x => x.plainLyrics || x.syncedLyrics);
        if (!hit) continue;
        const txt = hit.plainLyrics || hit.syncedLyrics.replace(/\[[^\]]*\]/g, "");
        const m = PD_BONE_M(txt.split("\n").filter(x => x.trim()));
        if (m) out.push({ t, a, m });
      } catch (e) {}
    }
    REF = out; try { localStorage.setItem(LS, JSON.stringify(REF)); } catch (e) {}
    loading = false;
  }
  setTimeout(loadRefs, 6000);
  const pct = (v, arr) => { if (!arr.length) return 50; const below = arr.filter(x => x < v).length, eq = arr.filter(x => x === v).length; return Math.round((below + eq / 2) / arr.length * 100); };
  const NAMES = { voc: "Vocabulário", nar: "Narrativa", tam: "Tamanho", rim: "Rima", rar: "Palavras raras" };
  window.PD_BONE = function (M) {
    if (!M) return null;
    if (!REF || REF.length < 6) { loadRefs(); return { wait: true }; }
    const parts = Object.keys(NAMES).map(k => ({ k, n: NAMES[k], p: pct(M[k], REF.map(r => r.m[k])) }));
    const score = Math.round(parts.reduce((s, x) => s + x.p, 0) / parts.length);
    // a referência mais parecida
    let best = null, bd = 1e9;
    REF.forEach(r => { const d = Object.keys(NAMES).reduce((s, k) => { const sc = k === "tam" ? 400 : 1; return s + Math.pow((M[k] - r.m[k]) / sc, 2); }, 0); if (d < bd) { bd = d; best = r; } });
    const lab = score >= 80 ? "Osso de aço" : score >= 60 ? "Osso firme" : score >= 40 ? "Osso leve" : "Osso de isopor";
    return { score, lab, parts, near: best };
  };
  // Medidor de densidade óssea: a nota musical de osso é o ponteiro. Ela gira em torno da cabeça (o "eixo" do medidor)
  // e o topo da haste aponta para a nota. Quanto mais alta a nota, mais o osso denso aparece por cima do poroso.
  const PIV = [69, 242], TIP = 18.2; // centro da cabeça na imagem (225x320) e inclinação natural da haste, em graus
  const ZON = [[0, 40, "#b7a2ff", "Isopor"], [40, 60, "#7fd8ff", "Leve"], [60, 80, "#3ee8ff", "Firme"], [80, 100, "#f2fbff", "Aço"]];
  const zc = v => (ZON.find(z => v < z[1]) || ZON[3])[2];
  function gaugeSVG() {
    const P = (deg, r) => { const t = (deg - 90) * Math.PI / 180; return [(Math.cos(t) * r).toFixed(1), (Math.sin(t) * r).toFixed(1)]; };
    let ticks = "";
    for (let i = 0; i < 41; i++) { const v = i * 2.5, d = -90 + v * 1.8, long = i % 4 === 0, [x1, y1] = P(d, long ? 88 : 92), [x2, y2] = P(d, 104);
      ticks += `<line class="tk" style="--i:${i};--c:${zc(Math.min(v, 99.9))}" data-v="${v}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }
    const lab = [0, 40, 60, 80, 100].map(v => { const [x, y] = P(-90 + v * 1.8, 114); return `<text x="${x}" y="${(+y + 3).toFixed(1)}">${v}</text>`; }).join("");
    const zn = ZON.map(z => { const m = (z[0] + z[1]) / 2, [x, y] = P(-90 + m * 1.8, 74); return `<text class="zn" style="--c:${z[2]}" x="${x}" y="${(+y + 2).toFixed(1)}">${z[3]}</text>`; }).join("");
    return `<svg viewBox="-122 -122 244 156" aria-hidden="true">${ticks}${lab}</svg>`; // o nome da faixa aparece colorido ao lado da nota (não disputa espaço com o ponteiro)
  }
  function gaugeHTML(score) {
    // imagem: altura 134 unidades (escala 134/320); cabeça no eixo (0,0); caixa = 244 x 156 unidades, eixo em (122,122)
    const k = 134 / 320, L = (122 - PIV[0] * k) / 244 * 100, T = (122 - PIV[1] * k) / 156 * 100, Wd = 225 * k / 244 * 100, Hd = 134 / 156 * 100;
    const ox = PIV[0] / 225 * 100, oy = PIV[1] / 320 * 100;
    return `<div class="r24g" data-s="${score == null ? "" : score}">${gaugeSVG()}` +
      `<div class="nt" style="left:${L.toFixed(2)}%;top:${T.toFixed(2)}%;width:${Wd.toFixed(2)}%;height:${Hd.toFixed(2)}%;transform-origin:${ox.toFixed(1)}% ${oy.toFixed(1)}%;rotate:${(-90 - TIP).toFixed(1)}deg">` +
      `<img class="po" src="osso-nota-poroso.png" alt=""><img class="de" src="osso-nota-denso.png" alt=""></div></div>`;
  }
  function gaugeGo(el, score) {
    const g = el.querySelector(".r24g"); if (!g) return;
    const nt = g.querySelector(".nt"), de = g.querySelector(".de"), num = el.querySelector(".r24sc b .n");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      g.classList.add("go");
      nt.style.rotate = (-90 + score * 1.8 - TIP).toFixed(1) + "deg";
      de.style.opacity = (score / 100).toFixed(2);
      g.querySelectorAll(".tk").forEach(t => t.classList.toggle("on", +t.dataset.v <= score));
      g.style.setProperty("--gl", zc(score));
      if (num) { const t0 = performance.now(), dur = 1400; const st = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); num.textContent = Math.round(score * e); if (p < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
    }));
  }
  let wasFront = false;
  setInterval(() => {
    const el = document.getElementById("r24bone"); if (!el) return;
    let isF = false; try { isF = front() === 3; } catch (e) {}
    if (isF && !wasFront) el._k = ""; // a face acabou de virar para a frente: o ponteiro sai do zero de novo
    wasFront = isF;
    const M = el._M; const key = JSON.stringify(M) + (REF ? REF.length : 0); if (el._k === key) return; el._k = key;
    const B = M ? PD_BONE(M) : null;
    if (!B) { el.innerHTML = ""; return; }
    if (B.wait) { el.innerHTML = `${gaugeHTML(null)}<div class="r24sc"><small>Densidade óssea</small><b>…</b><span>calibrando com composições aclamadas</span></div>`; return; }
    el.innerHTML = `${gaugeHTML(B.score)}<div class="r24sc"><small>Densidade óssea</small><b><span class="n">0</span><em>/100</em></b><span style="color:${zc(B.score)}">${B.lab}</span>` +
      `<div class="r24bars">${B.parts.map(x => `<div><i style="--v:${x.p}"></i><span>${x.n}</span></div>`).join("")}</div>` +
      (B.near ? `<small class="r24near">Mais parecida com: <b>${B.near.t}</b> · ${B.near.a}</small>` : "") + `</div>`;
    gaugeGo(el, B.score);
  }, 500);
})();
