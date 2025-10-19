const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getAssetList: (category) => ipcRenderer.invoke('get-asset-list', category),
  openFolder: (category) => ipcRenderer.send('open-folder', category),
  renameAsset: (args) => ipcRenderer.invoke('rename-asset', args),
  copyAssetFile: (args) => ipcRenderer.invoke('copy-asset-file', args)
});
