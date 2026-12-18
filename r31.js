/* Paredão Player — rodada 31 (#05 + #53)
   Selo na tela inicial dizendo de onde vem a música:
   · Demonstração · músicas de exemplo  (sem conta)
   · Spotify · seu nome                 (só a sua música, nunca exemplo)
   · Spotify · não respondeu agora      (conectado, mas o Spotify falhou: nada de exemplo, tenta de novo em 30 s) */
(function () {
  const home = document.getElementById("home"), mk = home && home.querySelector(".mkw"), exp = document.getElementById("exp");
  if (!home || !mk || !exp || !window.SPOT) return;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const sel = document.createElement("div"); sel.id = "sp31"; sel.setAttribute("role", "status");
  mk.parentNode.insertBefore(sel, mk.nextSibling);
  const box = document.createElement("div"); box.id = "sx31";
  const after = exp.nextSibling && exp.nextSibling.classList && exp.nextSibling.classList.contains("np27") ? exp.nextSibling : exp;
  after.parentNode.insertBefore(box, after.nextSibling);
  let last = "";
  function draw() {
    const st = SPOT.st || "demo";
    let cls = st, txt;
    if (st === "ok") txt = "Spotify · " + ((SPOT.me && SPOT.me.display_name) || "conectado");
    else if (st === "wait") txt = "Spotify · conectando…";
    else if (st === "fail") txt = "Spotify · não respondeu agora";
    else txt = "Demonstração · músicas de exemplo";
    let html = "";
    if (st === "demo") html = `<button type="button" class="go31" data-a="in">Entrar no Spotify para tocar de verdade</button>`;
    else if (st === "fail") {
      const s = Math.max(0, Math.ceil(((SPOT.retryAt || 0) - Date.now()) / 1000));
      html = `<div class="pn31"><b>😕 Não consegui carregar as suas músicas agora.</b><span>Assim que o Spotify responder, elas aparecem aqui. Nada de música de exemplo misturada.</span>${SPOT.why ? `<small>Detalhe: ${esc(SPOT.why)}</small>` : ""}</div>` +
        `<button type="button" class="go31" data-a="re">Tentar de novo</button><p class="cd31">${s ? "Nova tentativa automática em " + s + " s" : "Tentando…"}</p>`;
    }
    const key = cls + "|" + txt + "|" + html;
    if (key === last) return; last = key;
    sel.className = "s31 " + cls; sel.innerHTML = `<i></i><span>${esc(txt)}</span>`;
    box.innerHTML = html; box.hidden = !html;
    document.body.dataset.sp = st;
  }
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    if (b.dataset.a === "in") { try { SPOT.login(); } catch (er) {} }
    else if (b.dataset.a === "re") { try { SPOT.retry(); } catch (er) {} }
  });
  addEventListener("pd:sp", draw);
  setInterval(draw, 1000);
  draw();

  /* resultados da busca na demonstração ganham a etiqueta "exemplo" */
  const res = document.getElementById("res");
  if (res) new MutationObserver(() => {
    if ((SPOT.st || "demo") !== "demo") return;
    res.querySelectorAll("button[data-k]:not(.ex31)").forEach(b => { b.classList.add("ex31"); b.insertAdjacentHTML("beforeend", '<em class="tg31">exemplo</em>'); });
  }).observe(res, { childList: true });
})();
