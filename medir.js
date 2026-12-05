/* Paredão Player — modo de medição (auditoria, parte 2)
   Liga com ?medir=1 no endereço ou em Configurações → Medição. Não muda nada do player: só observa.
   Mede por 30 segundos na tela em que você estiver:
   - quadros por segundo (média e o pior momento)
   - travadinhas (quadros que demoraram mais de 50 ms)
   - memória usada (só no Chrome e no Edge)
   - consultas ao Spotify por minuto
   No fim mostra um cartão para você tirar print.
   A caixa é móvel: arraste pelo topo, ou toque em – para virar uma bolinha 📊. */
(function () {
  /* liga e desliga: ?medir=1 no endereço, ou Configurações → Medição (serve no ícone da tela de início,
     que abre sempre o endereço sem o ?medir=1). A escolha fica guardada neste aparelho. */
  const LSK = "pd_medir";
  const lsGet = () => { try { return localStorage.getItem(LSK) === "1"; } catch (e) { return false; } };
  const lsSet = v => { try { v ? localStorage.setItem(LSK, "1") : localStorage.removeItem(LSK); } catch (e) {} };
  if (/[?&]medir=1\b/.test(location.search)) lsSet(true);
  if (/[?&]medir=0\b/.test(location.search)) lsSet(false);
  const ativo = lsGet() || /[?&]medir=1\b/.test(location.search);
  (function addCfg(n) {
    const p = document.querySelector("#cfg .cfgp"), stEl = document.getElementById("cfgst");
    if (!p || !stEl) { if (n < 100) setTimeout(() => addCfg(n + 1), 100); return; }
    if (document.getElementById("cfgmd")) return;
    stEl.insertAdjacentHTML("beforebegin", `<h4>Medição</h4><p class="cfgs">Mostra a bolinha 📊 para medir o desempenho deste aparelho. Está <b>${ativo ? "ligada" : "desligada"}</b>.<button type="button" id="cfgmd">${ativo ? "Desligar" : "Ligar"}</button></p>`);
    document.getElementById("cfgmd").onclick = () => { lsSet(!ativo); location.reload(); };
  })(0);
  if (!ativo) return;
  const DUR = 30000;
  const ua = navigator.userAgent;
  const aparelho = /ParedaoDesk\//.test(ua) ? "Programa do Windows"
    : /Silk|Echo/i.test(ua) ? "Echo Show"
    : /Tizen|SMART-TV|SmartTV|Web0S|WebOS|HbbTV|BRAVIA|AFT[A-Z]|CrKey/i.test(ua) ? "TV"
    : /iPhone|iPad/.test(ua) ? "iPhone / iPad"
    : /Android/.test(ua) ? "Celular Android" : "Computador";
  const telas = { home: "Tela inicial", wait: "Tela de espera (cubo)", pl: "Player" };
  const tela = () => {
    const s = document.body && document.body.dataset.s;
    let t = telas[s] || "Outra tela";
    if (s === "pl" && document.body.classList.contains("holo")) t = "Player com a letra em tela cheia";
    if (window.PIP && PIP.win && !PIP.win.closed) t += " + janelinha aberta";
    return t;
  };

  const css = `#pdm{position:fixed;z-index:2147483647;left:8px;top:45%;font:600 14px/1.35 system-ui,sans-serif;color:#eef;background:rgba(6,10,16,.94);border:1.5px solid #3ee6e0;border-radius:14px;padding:10px 12px;width:250px;box-shadow:0 8px 30px rgba(0,0,0,.5);touch-action:none;user-select:none;-webkit-user-select:none}
#pdm b{color:#3ee6e0}#pdm .r{display:flex;justify-content:space-between;gap:16px}#pdm .go{all:unset;cursor:pointer;margin-top:10px;display:block;text-align:center;background:#3ee6e0;color:#06201f;border-radius:99px;padding:8px 12px;font-weight:800}
#pdm .hd{display:flex;align-items:center;gap:8px;cursor:grab;margin:-2px 0 4px}#pdm .hd .gr{opacity:.6;font-size:16px;letter-spacing:-2px}#pdm .hd b{flex:1}
#pdm .mn{all:unset;cursor:pointer;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.1);font-size:18px;line-height:1}
#pdm .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.12);margin-top:8px;overflow:hidden}#pdm .bar i{display:block;height:100%;width:0;background:#3ee6e0}
#pdm .v{font-size:13px;opacity:.8;margin-top:6px}
#pdm.done{width:330px;font-size:16px}
#pdm.mini{width:auto;white-space:nowrap;min-width:46px;height:46px;padding:0 12px;border-radius:99px;display:flex;align-items:center;justify-content:center;gap:6px;cursor:grab;font-size:15px}
#pdm .ok{color:#5be38f}#pdm .mid{color:#ffd166}#pdm .bad{color:#ff6fd8}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement("div"); box.id = "pdm";
  const put = () => document.body ? document.body.appendChild(box) : setTimeout(put, 50); put();

  /* caixa móvel: arrasta pelo topo (ou pela bolinha), minimiza no "–", lembra onde ficou */
  let mini = true, onMini = null, drag = null, moved = false;
  const fit = () => {
    const r = box.getBoundingClientRect();
    const x = Math.min(Math.max(4, r.left), innerWidth - r.width - 4), y = Math.min(Math.max(4, r.top), innerHeight - r.height - 4);
    box.style.left = x + "px"; box.style.top = y + "px";
  };
  try { const p = JSON.parse(localStorage.getItem("pd_medir_pos") || "null"); if (p) { box.style.left = p.x + "px"; box.style.top = p.y + "px"; } } catch (e) {}
  const save = () => { try { const r = box.getBoundingClientRect(); localStorage.setItem("pd_medir_pos", JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (e) {} };
  box.addEventListener("pointerdown", e => {
    if (e.target.closest("button") ) return;
    if (!mini && !e.target.closest(".hd")) return;
    const r = box.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY }; moved = false;
    box.setPointerCapture(e.pointerId); e.preventDefault();
  });
  box.addEventListener("pointermove", e => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) moved = true;
    if (!moved) return;
    box.style.left = (e.clientX - drag.dx) + "px"; box.style.top = (e.clientY - drag.dy) + "px"; fit();
  });
  box.addEventListener("pointerup", () => {
    if (!drag) return; drag = null;
    if (moved) save(); else if (mini) expand();
  });
  addEventListener("resize", fit);
  const head = t => `<div class="hd"><span class="gr">⋮⋮</span><b>${t}</b><button class="mn" title="Minimizar" aria-label="Minimizar">–</button></div>`;
  const hook = () => { const m = box.querySelector(".mn"); if (m) m.onclick = collapse; requestAnimationFrame(fit); };
  let view = null, miniTxt = () => "📊";
  function collapse() { mini = true; box.className = "mini"; box.innerHTML = miniTxt(); box.title = "Toque para abrir a medição · arraste para mudar de lugar"; requestAnimationFrame(fit); }
  function expand() { mini = false; box.title = ""; view(); }

  const idle = () => {
    miniTxt = () => "📊";
    view = () => {
      box.className = "";
      box.innerHTML = head("Modo de medição") + `<div class="v">Vá para a tela que quer medir e toque em começar. Leva 30 segundos. Arraste pelo topo para tirar do caminho, ou toque em – para virar uma bolinha.</div><button class="go" id="pdmgo">Começar a medir</button><div class="v" style="text-align:center;margin-top:8px"><a href="#" id="pdmoff" style="color:#9ff0ff">Desligar a medição neste aparelho</a></div>`;
      box.querySelector("#pdmgo").onclick = run;
      box.querySelector("#pdmoff").onclick = e => { e.preventDefault(); lsSet(false); box.remove(); }; hook();
    };
    if (mini) collapse(); else view();
  };

  function run() {
    const nomeTela = tela();
    let frames = 0, slow = 0, last = performance.now(), worst = 999, secFrames = 0, secStart = last;
    const t0 = last; let spot0 = 0;
    try { spot0 = performance.getEntriesByType("resource").filter(e => /api\.spotify\.com/.test(e.name)).length; } catch (e) {}
    let curF = "–", pct = 0;
    miniTxt = () => `📊 <span id="pdmm">${Math.round(pct * 30 / 100)}s · ${curF}</span>`;
    view = () => {
      box.className = "";
      box.innerHTML = head("Medindo…") + `<div class="v" style="margin-top:0">${nomeTela}</div><div class="r"><span>Quadros por segundo</span><span id="pdmf">${curF}</span></div><div class="bar"><i id="pdmb" style="width:${pct}%"></i></div>`;
      hook();
    };
    if (mini) collapse(); else view();
    const upd = () => { const f = box.querySelector("#pdmf"), b = box.querySelector("#pdmb"), m = box.querySelector("#pdmm"); if (f) f.textContent = curF; if (b) b.style.width = pct + "%"; if (m) m.textContent = Math.round(pct * 30 / 100) + "s · " + curF; };
    (function loop(now) {
      frames++; secFrames++;
      if (now - last > 50) slow++;
      last = now;
      if (now - secStart >= 1000) { const f = secFrames * 1000 / (now - secStart); worst = Math.min(worst, f); curF = Math.round(f) + " fps"; secFrames = 0; secStart = now; }
      pct = Math.min(100, (now - t0) / DUR * 100); upd();
      if (now - t0 < DUR) requestAnimationFrame(loop); else finish(now);
    })(t0);
    function finish(now) {
      const secs = (now - t0) / 1000, fps = frames / secs;
      let spot = 0;
      try { spot = performance.getEntriesByType("resource").filter(e => /api\.spotify\.com/.test(e.name)).length - spot0; } catch (e) {}
      const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + " MB" : "não informa neste aparelho";
      let lvl = fps >= 50 ? 2 : fps >= 30 ? 1 : 0;
      if (slow > secs / 2 && lvl > 0) lvl--; // muitas travadinhas derrubam um nível
      const cls = ["bad", "mid", "ok"][lvl];
      const verdict = ["Travando", "Aceitável, com algumas travadas", "Fluido"][lvl];
      miniTxt = () => `📊 <span class="${cls}">${Math.round(fps)} fps</span>`;
      view = () => {
      box.className = "done";
      box.innerHTML = head("Resultado") + `<div class="v" style="margin-top:0">tire um print desta tela</div>
<div class="v">${aparelho} · ${nomeTela} · ${new Date().toLocaleString("pt-BR")}</div>
<div class="r" style="margin-top:12px"><span>Quadros por segundo (média)</span><span class="${cls}">${Math.round(fps)}</span></div>
<div class="r"><span>Quadros no pior segundo</span><span>${worst === 999 ? "–" : Math.round(worst)}</span></div>
<div class="r"><span>Travadinhas (quadro &gt; 50 ms)</span><span>${slow}</span></div>
<div class="r"><span>Memória usada</span><span>${mem}</span></div>
<div class="r"><span>Consultas ao Spotify por minuto</span><span>${Math.round(spot / secs * 60)}</span></div>
<div class="v ${cls}" style="font-size:16px;opacity:1">${verdict}</div>
<button class="go" id="pdmagain">Medir outra tela</button>`;
      box.querySelector("#pdmagain").onclick = () => { mini = false; idle(); }; hook();
      };
      mini = false; view();
    }
  }
  idle();
})();
