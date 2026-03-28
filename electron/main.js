const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const url = require('url');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    // Frame disabled for the absolute minimalist 'Tapestry' aesthetic
    frame: false,
    transparent: true,
    // Dark mode by default
    backgroundColor: '#0f1115',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      // Provide access to our C++ .node modules!
      enableRemoteModule: true,
    }
  });

  // Load the compiled Angular app
  const startUrl = process.env.ELECTRON_START_URL || url.format({
    pathname: path.join(__dirname, '../dist/apps/tapestry-web/browser/index.html'),
    protocol: 'file:',
    slashes: true
  });

  mainWindow.loadURL(startUrl);

  // Elegant loading transition
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});

// Window controls (since it is frameless)
ipcMain.on('window-controls', (event, action) => {
  if (action === 'close') app.quit();
  if (action === 'minimize') mainWindow.minimize();
  if (action === 'maximize') {
    if (mainWindow.isMaximized()) {
      mainWindow.restore();
    } else {
      mainWindow.maximize();
    }
  }
});
