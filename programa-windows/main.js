// Paredão Player para Windows: abre o site do Paredão numa janela sem fundo, sem moldura e sempre por cima.
// Versão 1.2: tela cheia de verdade, passagem suave entre mini e tela cheia, aumentar/diminuir sem trancos,
// janela sempre dentro da tela e tamanho mínimo (nada amontoado).
// Versão 1.3: o próprio programa arrasta a janela (sem o encaixe automático do Windows, que jogava a janela para
// o topo, para o meio ou para baixo da barra de tarefas); a janela fica sempre inteira na área útil; não maximiza.
// Versão 1.4: a janela só aparece quando o mini player está pronto (nada de fundo nem tamanho errado ao abrir) e
// volta exatamente onde você deixou (posição e tamanho). No centro só na primeira vez ou se aquela tela sumiu.
const { app, BrowserWindow, ipcMain, shell, screen } = require("electron");
const path = require("path"), fs = require("fs");
const SITE = process.env.PAREDAO_URL || "https://horadoshow.com/paredao/";
// portaria do site (Cloudflare Access): a tela de login fica em <time>.cloudflareaccess.com e precisa abrir dentro do programa
const ALLOW = ["horadoshow.com", "www.horadoshow.com", "mulleroliveira-creator.github.io", "accounts.spotify.com", "127.0.0.1", "localhost"];
const ZMIN = .5, ZMAX = 2.5, MINW = 160, MINH = 140, KEEP = 48; // KEEP: quanto da janela precisa ficar à vista
let win = null, z = 1, zShown = 1, full = false, fitWH = [380, 400], miniBounds = null, anim = null, drag = null, shown = false, saved = {};
const stateFile = () => path.join(app.getPath("userData"), "janela.json");
function load() { try { return JSON.parse(fs.readFileSync(stateFile(), "utf8")); } catch (e) { return {}; } }
function save() { try { const b = miniBounds || (win && win.getBounds()); fs.writeFileSync(stateFile(), JSON.stringify({ x: b.x, y: b.y, w: b.width, h: b.height, z })); } catch (e) {} }

if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", () => { if (win) { win.show(); win.focus(); } });

// mantém a janela dentro da área útil da tela em que ela está (sem ir para baixo da barra de tarefas)
function inside(b, whole) {
  const wa = screen.getDisplayMatching(b).workArea;
  const w = Math.min(b.width, wa.width), h = Math.min(b.height, wa.height);
  let x = b.x, y = b.y;
  if (whole) { x = Math.max(wa.x, Math.min(wa.x + wa.width - w, x)); y = Math.max(wa.y, Math.min(wa.y + wa.height - h, y)); }
  else { x = Math.max(wa.x - w + KEEP, Math.min(wa.x + wa.width - KEEP, x)); y = Math.max(wa.y, Math.min(wa.y + wa.height - KEEP, y)); }
  return { x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) };
}
// anima a janela até um retângulo (e o zoom até um valor), em ~16 ms por passo
const ease = t => 1 - Math.pow(1 - t, 3);
function animate(to, zTo, ms, done) {
  if (anim) clearInterval(anim);
  const from = win.getBounds(), z0 = zShown, t0 = Date.now();
  anim = setInterval(() => {
    if (!win || win.isDestroyed()) return clearInterval(anim);
    const p = Math.min(1, (Date.now() - t0) / ms), e = ease(p);
    const b = { x: Math.round(from.x + (to.x - from.x) * e), y: Math.round(from.y + (to.y - from.y) * e), width: Math.round(from.width + (to.width - from.width) * e), height: Math.round(from.height + (to.height - from.height) * e) };
    win.setBounds(b);
    if (zTo != null) { zShown = z0 + (zTo - z0) * e; win.webContents.setZoomFactor(zShown); }
    if (p >= 1) { clearInterval(anim); anim = null; if (done) done(); }
  }, 16);
}

// onde a janela abre: onde você deixou (se aquela tela ainda existe) ou, na primeira vez, no centro
function openRect(W, H) {
  const st = saved, wa = screen.getPrimaryDisplay().workArea;
  if (st.x != null && st.y != null) {
    const cx = st.x + (st.w || W) / 2, cy = st.y + (st.h || H) / 2;
    const onScreen = screen.getAllDisplays().some(d => { const a = d.workArea; return cx >= a.x && cx < a.x + a.width && cy >= a.y && cy < a.y + a.height; });
    if (onScreen) {
      // mesmo tamanho de antes: volta no mesmo lugar; tamanho mudou: mantém o mesmo centro
      const x = st.w === W && st.h === H ? st.x : Math.round(cx - W / 2), y = st.w === W && st.h === H ? st.y : Math.round(cy - H / 2);
      return inside({ x, y, width: W, height: H }, true);
    }
  }
  return inside({ x: Math.round(wa.x + (wa.width - W) / 2), y: Math.round(wa.y + (wa.height - H) / 2), width: W, height: H }, true);
}
function reveal() { if (shown || !win || win.isDestroyed()) return; shown = true; win.showInactive(); win.focus(); }

function create() {
  const st = saved = load(); z = zShown = Math.max(ZMIN, Math.min(ZMAX, st.z || 1));
  const wa = screen.getPrimaryDisplay().workArea;
  const start = inside({ width: 420, height: 440, x: st.x != null ? st.x : wa.x + wa.width - 460, y: st.y != null ? st.y : wa.y + wa.height - 480 }, true);
  win = new BrowserWindow({
    ...start, show: false,
    transparent: true, frame: false, backgroundColor: "#00000000", hasShadow: false, resizable: false, alwaysOnTop: true,
    maximizable: false, fullscreenable: false,
    minWidth: MINW, minHeight: MINH,
    title: "Paredão Player", icon: path.join(__dirname, "icon.png"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.setAlwaysOnTop(true, "floating");
  win.webContents.setUserAgent(win.webContents.getUserAgent() + " ParedaoDesk/1.5");
  // links de fora (Genius, Last.fm, etc.) abrem no navegador; login do Spotify fica aqui dentro
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
  const guard = (e, url) => { try { const h = new URL(url).hostname; if (!ALLOW.includes(h) && !/\.cloudflareaccess\.com$/.test(h)) { e.preventDefault(); shell.openExternal(url); } } catch (er) { e.preventDefault(); } };
  win.webContents.on("will-navigate", guard);
  win.webContents.on("did-finish-load", () => {
    zShown = full ? 1 : z; win.webContents.setZoomFactor(zShown);
    // se o site não mandar o tamanho do mini player em 3 s, mostra assim mesmo, no lugar certo
    setTimeout(() => { if (!shown) { win.setBounds(openRect(start.width, start.height)); reveal(); } }, 3000);
  });
  // soltou a janela fora da tela: ela volta para dentro, deslizando
  win.on("maximize", () => { if (!full) win.unmaximize(); });
  win.on("moved", () => {
    if (full || anim || drag) return;
    const b = win.getBounds(), ok = inside(b, true);
    if (ok.x !== b.x || ok.y !== b.y) animate(ok, null, 180, () => { miniBounds = win.getBounds(); save(); });
    else { miniBounds = b; save(); }
  });
  screen.on("display-removed", () => { if (win && !full) win.setBounds(inside(win.getBounds(), true)); });
  win.loadURL(SITE);
}
function miniRect(zz) {
  const [w, h] = fitWH, b = anim && miniBounds ? miniBounds : win.getBounds();
  const W = Math.max(MINW, Math.round(w * zz)), H = Math.max(MINH, Math.round(h * zz));
  // cresce/encolhe mantendo o centro no lugar, sem sair da tela
  return inside({ x: Math.round(b.x + (b.width - W) / 2), y: Math.round(b.y + (b.height - H) / 2), width: W, height: H }, true);
}
ipcMain.on("pd", (e, cmd, v) => {
  if (!win || e.sender !== win.webContents) return;
  if (cmd === "close") { save(); app.quit(); }
  else if (cmd === "zoom") {
    if (full) return;
    z = Math.max(ZMIN, Math.min(ZMAX, +(z + (+v || 0)).toFixed(2)));
    const r = miniRect(z); miniBounds = r; animate(r, z, 160, save);
  }
  else if (cmd === "fit") {
    if (full || !v) return;
    const w = Math.max(MINW, Math.min(1400, +v.w || 0)), h = Math.max(MINH, Math.min(1200, +v.h || 0));
    if (!shown) {
      // primeira medida do mini player: abre direto no tamanho e no lugar certos, sem animação
      fitWH = [w, h]; const r = openRect(Math.max(MINW, Math.round(w * z)), Math.max(MINH, Math.round(h * z)));
      win.setBounds(r); miniBounds = r; save(); setTimeout(reveal, 180); return; // dá tempo de a página se desenhar no tamanho novo
    }
    if (w === fitWH[0] && h === fitWH[1]) return;
    fitWH = [w, h]; const r = miniRect(z); miniBounds = r; animate(r, null, 140);
  }
  else if (cmd === "dragStart") {
    // arrastar: segue o mouse e nunca deixa a janela sair da área útil (nem para baixo da barra de tarefas)
    if (full) return; if (anim) { clearInterval(anim); anim = null; }
    const c = screen.getCursorScreenPoint(), b = win.getBounds(), off = [c.x - b.x, c.y - b.y], wh = [b.width, b.height];
    if (drag) clearInterval(drag);
    drag = setInterval(() => {
      if (!win || win.isDestroyed()) return clearInterval(drag);
      const p = screen.getCursorScreenPoint(), r = inside({ x: p.x - off[0], y: p.y - off[1], width: wh[0], height: wh[1] }, true);
      win.setBounds(r);
    }, 12);
  }
  else if (cmd === "dragEnd") { if (drag) { clearInterval(drag); drag = null; miniBounds = win.getBounds(); save(); } }
  else if (cmd === "mouse") { if (full) win.setIgnoreMouseEvents(false); else win.setIgnoreMouseEvents(!!v, { forward: true }); }
  else if (cmd === "full") {
    const want = !!v; if (want === full) return; full = want;
    if (full) {
      // o mini player "se joga para a frente" e vira a tela inteira (área útil, sem cobrir a barra de tarefas)
      miniBounds = win.getBounds(); win.setIgnoreMouseEvents(false); win.setAlwaysOnTop(false);
      win.setResizable(true); win.setMinimumSize(900, 600);
      const wa = screen.getDisplayMatching(miniBounds).workArea;
      animate({ x: wa.x, y: wa.y, width: wa.width, height: wa.height }, 1, 260);
    } else {
      win.setMinimumSize(MINW, MINH); win.setResizable(false);
      win.setAlwaysOnTop(true, "floating");
      const r = miniBounds ? inside(miniBounds, true) : miniRect(z);
      animate(r, z, 240, () => { miniBounds = win.getBounds(); save(); });
    }
  }
});
app.whenReady().then(create);
app.on("window-all-closed", () => app.quit());
