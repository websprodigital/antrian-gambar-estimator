/**
 * Modul Background Notification & System Tray untuk Aplikasi Windows Desktop (Electron .exe)
 * - Auto-start saat Windows menyala (openAtLogin: true) dalam mode tersembunyi di System Tray
 * - Saat tombol X (Close) diklik, jendela disembunyikan ke System Tray (bukan keluar total)
 * - Main process polling get_notifications setiap 10 detik dan menampilkan Windows Toast Notification
 *   di layar utama Windows meskipun aplikasi tidak dibuka.
 *
 * Cara pasang di main.js Electron:
 *   const { setupWindowsBackgroundNotifications } = require('./electron-tray-notif-patch');
 *   setupWindowsBackgroundNotifications({ app, BrowserWindow, Tray, Menu, Notification, ipcMain, iconPath, getMainWindow: () => mainWindow });
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbz04rjocmX1JWktaN-AztkJWFF3Id3kf2l59NrLHCdHOZVYQSVnmSEVI6a0pwAemu-e2A/exec';

function fetchJsonFollowRedirects(urlStr, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    const client = urlStr.startsWith('https') ? https : http;
    const req = client.get(urlStr, { timeout: 12000 }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && maxRedirects > 0) {
        res.resume();
        return resolve(fetchJsonFollowRedirects(res.headers.location, maxRedirects - 1));
      }
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('Timeout')); });
  });
}

function setupWindowsBackgroundNotifications({ app, Tray, Menu, Notification, ipcMain, iconPath, getMainWindow }) {
  iconPath = iconPath || path.join(__dirname, 'icon.png');
  const cfgPath = path.join(app.getPath('userData'), 'estimator-bg-notif-config.json');
  let isQuitting = false;

  let state = {
    apiUrl: DEFAULT_API_URL,
    baselineMs: Date.now() - 120000,
    soundMuted: false,
    seenIds: []
  };

  try {
    if (fs.existsSync(cfgPath)) {
      const saved = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      state = Object.assign(state, saved || {});
    }
  } catch (e) {}

  function persistState() {
    try {
      state.seenIds = Array.from(new Set(state.seenIds || [])).slice(-350);
      fs.writeFileSync(cfgPath, JSON.stringify(state, null, 2), 'utf8');
    } catch (e) {}
  }

  // 1. Aktifkan Auto-Start saat Windows menyala agar notifikasi langsung aktif tanpa buka aplikasi
  try {
    app.setLoginItemSettings({
      openAtLogin: true,
      path: process.execPath,
      args: ['--background-tray']
    });
  } catch (e) {}

  // 2. Pastikan AppUserModelId terset agar Windows Toast tampil dengan ikon & nama aplikasi
  try {
    if (process.platform === 'win32') {
      app.setAppUserModelId('com.websprodigital.antrianestimator');
    }
  } catch (e) {}

  // 3. System Tray agar aplikasi tetap memantau notifikasi saat jendela ditutup
  let tray = null;
  function initTray() {
    if (tray) return tray;
    tray = new Tray(iconPath);
    tray.setToolTip('Antrian Gambar Estimator — Notifikasi Real-Time Aktif');
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Buka Antrian Gambar Estimator',
        click: () => {
          const win = getMainWindow();
          if (win) { win.show(); win.focus(); }
        }
      },
      { type: 'separator' },
      {
        label: 'Keluar Sepenuhnya',
        click: () => {
          isQuitting = true;
          app.quit();
        }
      }
    ]);
    tray.setContextMenu(contextMenu);
    tray.on('click', () => {
      const win = getMainWindow();
      if (win) {
        if (win.isVisible()) win.focus();
        else { win.show(); win.focus(); }
      }
    });
    return tray;
  }

  // 4. Intercept tombol close (X) agar minimize ke System Tray
  function attachWindowMinimizeToTray(win) {
    if (!win) return;
    win.on('close', (event) => {
      if (!isQuitting) {
        event.preventDefault();
        win.hide();
      }
    });
  }

  // 5. Terima syncConfig dari Renderer (index.html / native-bridge.js)
  ipcMain.on('estimator:sync-config', (_event, payload) => {
    if (!payload || typeof payload !== 'object') return;
    if (payload.apiUrl && String(payload.apiUrl).startsWith('http')) {
      state.apiUrl = String(payload.apiUrl).trim();
    }
    if (payload.baselineMs) state.baselineMs = Number(payload.baselineMs);
    if (typeof payload.soundMuted === 'boolean') state.soundMuted = payload.soundMuted;
    if (Array.isArray(payload.seenIds)) {
      const merged = new Set([...(state.seenIds || []), ...payload.seenIds.map(String)]);
      state.seenIds = Array.from(merged).slice(-350);
    }
    persistState();
  });

  // 6. Tampilkan Windows Desktop Notification di layar utama
  function showWindowsToast(nt) {
    if (!Notification.isSupported()) return;
    const toast = new Notification({
      title: String(nt.title || 'Notifikasi Antrian Gambar Estimator'),
      body: String(nt.message || 'Ada pembaruan aktivitas baru.'),
      icon: iconPath,
      silent: Boolean(state.soundMuted)
    });
    toast.on('click', () => {
      const win = getMainWindow();
      if (win) {
        if (win.isMinimized()) win.restore();
        win.show();
        win.focus();
        win.webContents.send('estimator:notif-click', nt);
      }
    });
    toast.show();
  }

  // 7. Background Polling di Main Process setiap 10 detik (tetap jalan meski window hidden/ditutup)
  let polling = false;
  async function pollBackground() {
    if (polling) return;
    const win = getMainWindow();
    // Jika jendela sedang terlihat dan fokus, biarkan renderer yang menangani toast in-app
    if (win && win.isVisible() && win.isFocused()) return;

    polling = true;
    try {
      const apiUrl = (state.apiUrl && state.apiUrl.startsWith('http')) ? state.apiUrl : DEFAULT_API_URL;
      const sep = apiUrl.includes('?') ? '&' : '?';
      const data = await fetchJsonFollowRedirects(apiUrl + sep + 'action=get_notifications&t=' + Date.now());
      if (!data || data.status !== 'success' || !Array.isArray(data.notifications)) return;

      const seenSet = new Set((state.seenIds || []).map(String));
      const ordered = data.notifications.slice().sort((a, b) => Number(a.createdAtMs || 0) - Number(b.createdAtMs || 0));
      let maxMs = Number(state.baselineMs || 0);
      let changed = false;

      for (const nt of ordered) {
        if (!nt || !nt.id) continue;
        const nid = String(nt.id);
        if (seenSet.has(nid)) continue;
        const createdMs = Number(nt.createdAtMs || 0);
        if (createdMs > maxMs) maxMs = createdMs;
        if (createdMs < state.baselineMs) continue;

        seenSet.add(nid);
        changed = true;
        showWindowsToast(nt);
      }

      if (changed) {
        state.baselineMs = maxMs;
        state.seenIds = Array.from(seenSet).slice(-350);
        persistState();
      }
    } catch (e) {
    } finally {
      polling = false;
    }
  }

  initTray();
  setInterval(pollBackground, 10000);
  setTimeout(pollBackground, 3000);

  return {
    attachWindowMinimizeToTray,
    setQuitting: (val) => { isQuitting = Boolean(val); }
  };
}

module.exports = { setupWindowsBackgroundNotifications };
