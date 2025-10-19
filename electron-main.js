const { app, BrowserWindow, protocol, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// --- IPC Handler ---
ipcMain.handle('get-asset-list', (event, category) => {
  const dirPath = path.join(__dirname, 'src', 'assets', category);
  try {
    const files = fs.readdirSync(dirPath);
    return files.map(file => ({
      name: file,
      path: `asset://${category}/${file}`
    }));
  } catch (err) {
    console.error(`Error reading asset directory ${category}:`, err);
    return [];
  }
});

ipcMain.on('open-folder', (event, category) => {
  const dirPath = path.join(__dirname, 'src', 'assets', category);
  shell.openPath(dirPath);
});

ipcMain.handle('rename-asset', async (event, { category, oldName, newName }) => {
  if (!category || !oldName || !newName) {
    return { success: false, error: 'Invalid arguments' };
  }
  if (newName.includes('/') || newName.includes('\\')) {
    return { success: false, error: 'Invalid characters in new name.' };
  }

  const dirPath = path.join(__dirname, 'src', 'assets', category);
  const oldPath = path.join(dirPath, oldName);
  const newPath = path.join(dirPath, newName);

  try {
    await fs.promises.rename(oldPath, newPath);
    return { success: true };
  } catch (error) {
    console.error(`Failed to rename asset: ${error}`);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('copy-asset-file', async (event, { sourcePath, category }) => {
  if (!sourcePath || !category) {
    return { success: false, error: 'Invalid arguments' };
  }

  const fileName = path.basename(sourcePath);
  const destDir = path.join(__dirname, 'src', 'assets', category);
  const destPath = path.join(destDir, fileName);

  try {
    await fs.promises.mkdir(destDir, { recursive: true });
    await fs.promises.copyFile(sourcePath, destPath);
    return { success: true };
  } catch (error) {
    console.error(`Failed to copy file: ${error}`);
    return { success: false, error: error.message };
  }
});
// --------------------

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadURL('http://localhost:5173');
}

app.whenReady().then(() => {
  protocol.registerFileProtocol('asset', (request, callback) => {
    const url = request.url.substr('asset://'.length);
    callback({ path: path.join(__dirname, 'src/assets', url) });
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});