const { app, BrowserWindow, session } = require('electron');

// Let games play sound without waiting for a click
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Only these permissions are granted to pages. Camera, microphone and location are denied.
const ALLOWED = ['fullscreen', 'pointerLock', 'clipboard-sanitized-write', 'keyboardLock'];

let win;

function shortcut(input) {
  if (input.type !== 'keyDown') return null;
  const k = input.key.toLowerCase();
  const ctrl = input.control || input.meta;
  if (k === 'f11') return 'fullscreen';
  if (k === 'f5') return 'reload';
  if (input.alt && k === 'arrowleft') return 'back';
  if (input.alt && k === 'arrowright') return 'forward';
  if (!ctrl) return null;
  if (k === 't') return 'newtab';
  if (k === 'w') return 'close';
  if (k === 'l') return 'url';
  if (k === 'r') return 'reload';
  if (k === 'd') return 'star';
  if (k === 'tab') return input.shift ? 'prev' : 'next';
  if (k === '+' || k === '=') return 'zoomin';
  if (k === '-') return 'zoomout';
  if (k === '0') return 'zoomreset';
  return null;
}

app.whenReady().then(() => {
  // One persistent session, so game saves, cookies and logins survive restarts
  const ses = session.fromPartition('persist:webby');
  // Look like normal Chrome, because some sites refuse to run in "Electron"
  ses.setUserAgent(app.userAgentFallback.replace(/\s(Electron|webby-desktop)\/\S+/g, ''));
  ses.setPermissionRequestHandler((_wc, permission, callback) => callback(ALLOWED.includes(permission)));

  win = new BrowserWindow({
    width: 1280, height: 800,
    webPreferences: { webviewTag: true, contextIsolation: true }
  });
  win.setMenuBarVisibility(false);
  // Keep the browser controls in sync with window-level fullscreen (F11/button).
  win.on('enter-full-screen', () => {
    win.webContents.executeJavaScript("document.body.classList.add('fs')").catch(() => {});
  });
  win.on('leave-full-screen', () => {
    win.webContents.executeJavaScript("document.body.classList.remove('fs')").catch(() => {});
  });
  win.loadFile('index.html');
});

app.on('web-contents-created', (_e, c) => {
  // Keyboard shortcuts work whether the page or the toolbar has focus
  c.on('before-input-event', (event, input) => {
    const s = shortcut(input);
    if (!s || !win) return;
    event.preventDefault();
    if (s === 'fullscreen') win.setFullScreen(!win.isFullScreen());
    else win.webContents.executeJavaScript('cmd(' + JSON.stringify(s) + ')');
  });

  if (c.getType() === 'webview') {
    // Popups open as new Webby tabs
    c.setWindowOpenHandler(({ url }) => {
      c.hostWebContents.executeJavaScript('openTab(' + JSON.stringify(url) + ')');
      return { action: 'deny' };
    });
    // A game that asks for fullscreen makes the whole window fullscreen
    c.on('enter-html-full-screen', () => win && win.setFullScreen(true));
    c.on('leave-html-full-screen', () => win && win.setFullScreen(false));
  }
});

app.on('window-all-closed', () => app.quit());
