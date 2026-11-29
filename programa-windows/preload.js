// ponte mínima entre a página e o programa (só estes comandos, nada mais)
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("paredaoDesk", {
  zoom: d => ipcRenderer.send("pd", "zoom", d),
  close: () => ipcRenderer.send("pd", "close"),
  full: v => ipcRenderer.send("pd", "full", !!v),
  fit: s => ipcRenderer.send("pd", "fit", s),
  mouse: thru => ipcRenderer.send("pd", "mouse", !!thru),
  dragStart: () => ipcRenderer.send("pd", "dragStart"),
  dragEnd: () => ipcRenderer.send("pd", "dragEnd")
});
