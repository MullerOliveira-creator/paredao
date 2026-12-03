/* Paredão Player — modo de medição (auditoria, parte 2)
   Só liga com ?medir=1 no endereço. Não muda nada do player: só observa.
   Mede por 30 segundos na tela em que você estiver:
   - quadros por segundo (média e o pior momento)
   - travadinhas (quadros que demoraram mais de 50 ms)
   - memória usada (só no Chrome e no Edge)
   - consultas ao Spotify por minuto
   No fim mostra um cartão para você tirar print. */
(function () {
  if (!/[?&]medir=1\b/.test(location.search)) return;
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

  const css = `#pdm{position:fixed;z-index:2147483647;right:12px;top:12px;font:600 14px/1.35 system-ui,sans-serif;color:#eef;background:rgba(6,10,16,.92);border:1.5px solid #3ee6e0;border-radius:14px;padding:12px 14px;min-width:230px;box-shadow:0 8px 30px rgba(0,0,0,.5)}
#pdm b{color:#3ee6e0}#pdm .r{display:flex;justify-content:space-between;gap:16px}#pdm button{all:unset;cursor:pointer;margin-top:10px;display:block;text-align:center;background:#3ee6e0;color:#06201f;border-radius:99px;padding:8px 12px;font-weight:800}
#pdm .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.12);margin-top:8px;overflow:hidden}#pdm .bar i{display:block;height:100%;width:0;background:#3ee6e0}
#pdm.done{left:50%;top:50%;right:auto;translate:-50% -50%;font-size:18px;min-width:360px;padding:22px 26px}#pdm .v{font-size:13px;opacity:.8;margin-top:8px}
#pdm .ok{color:#5be38f}#pdm .mid{color:#ffd166}#pdm .bad{color:#ff6fd8}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement("div"); box.id = "pdm";
  const put = () => document.body ? document.body.appendChild(box) : setTimeout(put, 50); put();

  const idle = () => {
    box.className = "";
    box.innerHTML = `<div><b>Modo de medição</b></div><div class="v">Vá para a tela que quer medir e toque em começar. Leva 30 segundos; não precisa mexer em nada.</div><button id="pdmgo">Começar a medir</button>`;
    box.querySelector("#pdmgo").onclick = run;
  };

  function run() {
    const nomeTela = tela();
    let frames = 0, slow = 0, last = performance.now(), worst = 999, secFrames = 0, secStart = last;
    const t0 = last; let spot0 = 0;
    try { spot0 = performance.getEntriesByType("resource").filter(e => /api\.spotify\.com/.test(e.name)).length; } catch (e) {}
    box.className = "";
    box.innerHTML = `<div><b>Medindo…</b> ${nomeTela}</div><div class="r"><span>Quadros por segundo</span><span id="pdmf">–</span></div><div class="bar"><i id="pdmb"></i></div>`;
    const fEl = box.querySelector("#pdmf"), bEl = box.querySelector("#pdmb");
    (function loop(now) {
      frames++; secFrames++;
      if (now - last > 50) slow++;
      last = now;
      if (now - secStart >= 1000) { const f = secFrames * 1000 / (now - secStart); worst = Math.min(worst, f); fEl.textContent = Math.round(f); secFrames = 0; secStart = now; }
      bEl.style.width = Math.min(100, (now - t0) / DUR * 100) + "%";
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
      box.className = "done";
      box.innerHTML = `<div><b>Resultado</b> · tire um print desta tela</div>
<div class="v">${aparelho} · ${nomeTela} · ${new Date().toLocaleString("pt-BR")}</div>
<div class="r" style="margin-top:12px"><span>Quadros por segundo (média)</span><span class="${cls}">${Math.round(fps)}</span></div>
<div class="r"><span>Quadros no pior segundo</span><span>${worst === 999 ? "–" : Math.round(worst)}</span></div>
<div class="r"><span>Travadinhas (quadro &gt; 50 ms)</span><span>${slow}</span></div>
<div class="r"><span>Memória usada</span><span>${mem}</span></div>
<div class="r"><span>Consultas ao Spotify por minuto</span><span>${Math.round(spot / secs * 60)}</span></div>
<div class="v ${cls}" style="font-size:16px;opacity:1">${verdict}</div>
<button id="pdmagain">Medir outra tela</button>`;
      box.querySelector("#pdmagain").onclick = idle;
    }
  }
  idle();
})();
