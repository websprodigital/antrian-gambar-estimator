/**
 * ==============================================================================
 * GOOGLE APPS SCRIPT: SINKRONISASI ONLINE MULTI-PERANGKAT WEB ESTIMATOR,
 * AKUN PROFIL PER USERNAME, HISTORY DATA ONLINE, SPREADSHEET & GOOGLE DRIVE
 * ==============================================================================
 * 
 * Target Google Spreadsheet (GAMBAR ANTRIAN ESTIMATOR):
 * https://docs.google.com/spreadsheets/d/1FUGqHYVIjETScXaRa9KrhZxEwk0ovI1XQ9dOZOJXmjU/edit?usp=sharing
 * 
 * Sheet Tabs yang dikelola otomatis:
 * 1. 2027           : Data antrian & progres proyek aktif (Sales, Estimator, Admin Kontrak)
 * 2. Users_Profiles : Profil karyawan per username, Foto Profil (Thumbnail & Drive URL),
 *                     PasswordHash (untuk login di HP & komputer mana saja), Login & Perangkat terakhir
 * 3. History_Data   : Riwayat aktivitas login, perubahan profil, pembuatan/perubahan/penghapusan data,
 *                     dan snapshot arsip history data lama agar tetap tersimpan online permanen
 * 
 * Target Folder Google Drive Keseluruhan & per Sales:
 * 0. Keseluruhan (Root):
 *    https://drive.google.com/drive/folders/14biI4IRfAa3YvQxUo-OcjgEZeAX8dZkg?usp=sharing (ID: 14biI4IRfAa3YvQxUo-OcjgEZeAX8dZkg)
 * 1. Samuel:
 *    https://drive.google.com/drive/folders/1VQEPE40CN1RyBqrSB6h9Ymg_36KvXAj2?usp=sharing (ID: 1VQEPE40CN1RyBqrSB6h9Ymg_36KvXAj2)
 * 2. Priyo Utomo:
 *    https://drive.google.com/drive/folders/1CcL3UGR0Zd2K3nTXZVSbzIAtlHBvGMyh?usp=sharing (ID: 1CcL3UGR0Zd2K3nTXZVSbzIAtlHBvGMyh)
 * 3. Rini Eldiarty:
 *    https://drive.google.com/drive/folders/1ZtZ2lz2Q07IZ75xAfCf8xdGVBTwru1S2?usp=sharing (ID: 1ZtZ2lz2Q07IZ75xAfCf8xdGVBTwru1S2)
 * 
 * CARA PEMASANGAN & DEPLOY GOOGLE APPS SCRIPT:
 * 1. Buka spreadsheet target di browser:
 *    https://docs.google.com/spreadsheets/d/1FUGqHYVIjETScXaRa9KrhZxEwk0ovI1XQ9dOZOJXmjU/edit?usp=sharing
 * 2. Klik menu "Ekstensi" (Extensions) > pilih "Apps Script".
 * 3. Hapus seluruh isi kode bawaan, lalu tempelkan (Paste) seluruh kode ini.
 * 4. Klik ikon "Simpan" (Ctrl + S).
 * 5. Klik tombol biru "Terapkan" (Deploy) > pilih "Penerapan baru" (New deployment).
 *    (Jika sudah pernah deploy sebelumnya: Deploy > Kelola penerapan / Manage deployments > Edit > Versi baru / New version).
 * 6. Pilih jenis "Aplikasi web" (Web app):
 *    - Jalankan sebagai (Execute as): Saya (Me)
 *    - Siapa yang memiliki akses (Who has access): Siapa saja (Anyone) -> WAJIB AGAR HP & KOMPUTER BISA LOGIN & SINKRON ONLINE!
 * 7. Klik "Terapkan" (Deploy), berikan izin akses Google, lalu salin URL Aplikasi Web (/exec).
 * 8. Tempel URL (/exec) tersebut ke konstanta GOOGLE_SCRIPT_WEB_APP_URL di file index.html
 *    atau lewat tombol "Atur URL Server Online" di halaman Login / menu Pengaturan.
 * ==============================================================================
 */

// Konfigurasi Utama Target Spreadsheet dan Folder Google Drive
var CONFIG = {
  SPREADSHEET_ID: "1FUGqHYVIjETScXaRa9KrhZxEwk0ovI1XQ9dOZOJXmjU",
  SHEET_NAME: "2027",
  USERS_SHEET_NAME: "Users_Profiles",
  HISTORY_SHEET_NAME: "History_Data",
  NOTIFICATIONS_SHEET_NAME: "Notifications_Feed",
  PROFILE_PHOTO_FOLDER_NAME: "_Foto_Profil_Karyawan",
  TIMEZONE: "GMT+7",
  ROOT_FOLDER_ID: "14biI4IRfAa3YvQxUo-OcjgEZeAX8dZkg",
  SALES_FOLDERS: {
    "samuel": "1VQEPE40CN1RyBqrSB6h9Ymg_36KvXAj2",
    "priyo": "1CcL3UGR0Zd2K3nTXZVSbzIAtlHBvGMyh",
    "rini": "1ZtZ2lz2Q07IZ75xAfCf8xdGVBTwru1S2"
  }
};

// Header Baris 1 Kolom Spreadsheet Data Proyek (2027)
var HEADERS = [
  "Timestamp (Waktu & Tanggal)",
  "No Antrian",
  "Tanggal Upload",
  "Nama Sales",
  "Nama Customer / Klien",
  "Nama Proyek",
  "Skop Pengerjaan Material",
  "Project Material",
  "Target Selesai",
  "Keterangan Sumber Gambar",
  "Folder Drive Customer",
  "Dokumen / Gambar (Drive)",
  "Dokumen Tambahan 1",
  "Dokumen Tambahan 2",
  "Dokumen Tambahan 3",
  "Dokumen Tambahan 4",
  "Dokumen Tambahan 5",
  "Dokumen Tambahan 6",
  "Dokumen Tambahan 7",
  "Dokumen Tambahan 8",
  "Status Pengerjaan Desain",
  "Pilih Estimator",
  "Tgl Estimasi Pengerjaan",
  "Tgl Selesai Pengerjaan",
  "Revisi Desain 0",
  "Revisi Desain 1",
  "Revisi Desain 2",
  "Revisi Desain 3",
  "Revisi Desain 4",
  "Revisi Desain 5",
  "Revisi Desain 6",
  "Revisi Desain 7",
  "Revisi Desain 8",
  "Catatan Desain Estimator",
  "Nomor Penawaran (SPH)",
  "Status Admin Kontrak",
  "Catatan SPH",
  "Nomor Penawaran",
  "Revisi Penawaran 0",
  "Revisi Penawaran 1",
  "Revisi Penawaran 2",
  "Revisi Penawaran 3",
  "Revisi Penawaran 4",
  "Revisi Penawaran 5",
  "Revisi Penawaran 6",
  "Revisi Penawaran 7",
  "Revisi Penawaran 8",
  "Penawaran Final/Selesai",
  "Catatan Dari Sales",
  "History Catatan Sales",
  "History Catatan Estimator",
  "History Chat Terhubung"
];

// Header Sheet Akun & Profil Karyawan Per Username (Users_Profiles)
var USERS_HEADERS = [
  "UserKey",
  "Username",
  "Role",
  "PasswordHash",
  "ID Karyawan",
  "Email",
  "Nomor Whatsapp",
  "Divisi/Jabatan",
  "Foto Drive URL",
  "Foto Thumbnail",
  "Nama File Foto",
  "Ukuran File Foto",
  "Login Terakhir",
  "Perangkat Terakhir",
  "Diperbarui Pada"
];

// Header Sheet Riwayat Aktivitas & Arsip History Data Online (History_Data)
var HISTORY_HEADERS = [
  "Timestamp",
  "Username",
  "UserKey",
  "Perangkat",
  "Jenis Aktivitas",
  "Kode Antrian",
  "Customer / Proyek",
  "Status",
  "Detail / Snapshot Data"
];

// Header Sheet Notifikasi Real-time Lintas Perangkat (Notifications_Feed)
var NOTIFICATIONS_HEADERS = [
  "EventId",
  "CreatedAtMs",
  "Timestamp",
  "EventType",
  "Title",
  "Message",
  "Actor",
  "QueueCode",
  "CustomerName",
  "ProjectName",
  "Status"
];

/**
 * Hitung SHA-256 Hex String (UTF-8) konsisten dengan klien web
 */
function computeSha256Hex(rawStr) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(rawStr || ""), Utilities.Charset.UTF_8);
  var hex = "";
  for (var i = 0; i < digest.length; i++) {
    var b = digest[i];
    if (b < 0) b += 256;
    var h = b.toString(16);
    if (h.length === 1) hex += "0";
    hex += h;
  }
  return hex;
}

/**
 * Hash password akun per username (konsisten antara browser & Apps Script)
 */
function computeAccountPasswordHash(userKey, plainPassword) {
  var normKey = (userKey || "").toString().trim().toLowerCase();
  return computeSha256Hex("AGRA_ESTIMATOR_2026:" + normKey + ":" + (plainPassword || ""));
}

/**
 * Format tanggal ke DD/MM/YYYY (contoh: 21/11/2026)
 */
function formatGasDateDMY(val) {
  if (!val && val !== 0) return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, CONFIG.TIMEZONE, "dd/MM/yyyy");
  }
  var s = val.toString().trim();
  if (!s || s === "-") return s;
  var dmyMatch = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmyMatch) {
    return ("0" + dmyMatch[1]).slice(-2) + "/" + ("0" + dmyMatch[2]).slice(-2) + "/" + dmyMatch[3];
  }
  var ymdMatch = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (ymdMatch) {
    return ("0" + ymdMatch[3]).slice(-2) + "/" + ("0" + ymdMatch[2]).slice(-2) + "/" + ymdMatch[1];
  }
  var parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, CONFIG.TIMEZONE, "dd/MM/yyyy");
  }
  return s;
}

/**
 * Format tanggal & waktu ke DD/MM/YYYY HH:mm (contoh: 21/11/2026 03:05)
 */
function formatGasDateTimeDMY(val) {
  if (!val && val !== 0) return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm");
  }
  var s = val.toString().trim();
  if (!s || s === "-") return s;
  var dmyTimeMatch = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})[T\s]+(\d{1,2}):(\d{1,2})/);
  if (dmyTimeMatch) {
    return ("0" + dmyTimeMatch[1]).slice(-2) + "/" + ("0" + dmyTimeMatch[2]).slice(-2) + "/" + dmyTimeMatch[3] +
      " " + ("0" + dmyTimeMatch[4]).slice(-2) + ":" + ("0" + dmyTimeMatch[5]).slice(-2);
  }
  var ymdTimeMatch = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})[T\s]+(\d{1,2}):(\d{1,2})/);
  if (ymdTimeMatch) {
    return ("0" + ymdTimeMatch[3]).slice(-2) + "/" + ("0" + ymdTimeMatch[2]).slice(-2) + "/" + ymdTimeMatch[1] +
      " " + ("0" + ymdTimeMatch[4]).slice(-2) + ":" + ("0" + ymdTimeMatch[5]).slice(-2);
  }
  var dmyOnly = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmyOnly) {
    return ("0" + dmyOnly[1]).slice(-2) + "/" + ("0" + dmyOnly[2]).slice(-2) + "/" + dmyOnly[3] + " 00:00";
  }
  var ymdOnly = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (ymdOnly) {
    return ("0" + ymdOnly[3]).slice(-2) + "/" + ("0" + ymdOnly[2]).slice(-2) + "/" + ymdOnly[1] + " 00:00";
  }
  var parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm");
  }
  return s;
}

/**
 * Kunci format kolom tanggal/timestamp menjadi teks biasa (@) sebelum menulis nilai agar Google Sheets tidak mengubahnya ke objek Date
 */
function applyPlainTextDateFormat(sheet, rowIndex) {
  try {
    var dateCols = [1, 3, 9, 23, 24];
    for (var i = 0; i < dateCols.length; i++) {
      sheet.getRange(rowIndex, dateCols[i]).setNumberFormat("@");
    }
  } catch (e) {}
}

/**
 * Pastikan Sheet Users_Profiles tersedia
 */
function getOrCreateUsersSheet(ss) {
  var sheet = ss.getSheetByName(CONFIG.USERS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.USERS_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(USERS_HEADERS);
    var hdr = sheet.getRange(1, 1, 1, USERS_HEADERS.length);
    hdr.setBackground("#20409a").setFontColor("#ffffff").setFontWeight("bold").setFontSize(10).setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 140);
    sheet.setColumnWidth(2, 160);
    sheet.setColumnWidth(5, 130);
    sheet.setColumnWidth(6, 200);
    sheet.setColumnWidth(7, 150);
    sheet.setColumnWidth(8, 170);
    sheet.setColumnWidth(9, 220);
    sheet.setColumnWidth(13, 150);
    sheet.setColumnWidth(14, 160);
  }
  return sheet;
}

/**
 * Pastikan Sheet History_Data tersedia
 */
function getOrCreateHistorySheet(ss) {
  var sheet = ss.getSheetByName(CONFIG.HISTORY_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.HISTORY_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HISTORY_HEADERS);
    var hdr = sheet.getRange(1, 1, 1, HISTORY_HEADERS.length);
    hdr.setBackground("#20409a").setFontColor("#ffffff").setFontWeight("bold").setFontSize(10).setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 160);
    sheet.setColumnWidth(2, 150);
    sheet.setColumnWidth(3, 120);
    sheet.setColumnWidth(4, 150);
    sheet.setColumnWidth(5, 160);
    sheet.setColumnWidth(6, 120);
    sheet.setColumnWidth(7, 230);
    sheet.setColumnWidth(8, 130);
    sheet.setColumnWidth(9, 420);
  }
  return sheet;
}

/**
 * Catat aktivitas & snapshot history data ke sheet History_Data
 */
function appendOnlineHistory(ss, username, userKey, device, actionType, queueCode, titleText, statusText, detailText) {
  try {
    var hSheet = getOrCreateHistorySheet(ss);
    var nextRow = hSheet.getLastRow() + 1;
    var ts = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm:ss");
    try {
      hSheet.getRange(nextRow, 1).setNumberFormat("@");
      hSheet.getRange(nextRow, 6).setNumberFormat("@");
    } catch (fmtErr) {}
    var safeDetail = (detailText || "-").toString();
    if (safeDetail.length > 45000) {
      safeDetail = safeDetail.substring(0, 45000) + "...(truncated)";
    }
    hSheet.getRange(nextRow, 1, 1, HISTORY_HEADERS.length).setValues([[
      ts,
      (username || "-").toString(),
      (userKey || "").toString().trim().toLowerCase() || "-",
      (device || "-").toString(),
      (actionType || "AKTIVITAS").toString(),
      (queueCode || "-").toString(),
      (titleText || "-").toString(),
      (statusText || "-").toString(),
      safeDetail
    ]]);
  } catch (err) {
    Logger.log("Gagal catat History_Data: " + err);
  }
}

function isInitialQueueStatusGas(statusStr) {
  var s = (statusStr || "").toString().trim().toLowerCase();
  return (s === "" || s === "-" || s === "belum edit" || s === "masih antrian gambar" || s === "antrian gambar");
}

function parseNotesHistoryJsonGas(rawVal) {
  if (!rawVal) return [];
  if (Array.isArray(rawVal)) return rawVal;
  try {
    var parsed = JSON.parse(rawVal.toString());
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function mergeNotesHistoryGas(existingRaw, incomingRaw) {
  var listA = parseNotesHistoryJsonGas(existingRaw);
  var listB = parseNotesHistoryJsonGas(incomingRaw);
  var seenIds = {};
  var seenNoIdSigs = {};
  var seenAllSigs = {};
  var merged = [];
  var combined = listA.concat(listB);
  for (var i = 0; i < combined.length; i++) {
    var item = combined[i];
    if (!item || typeof item !== "object") continue;
    var txt = (item.text || "").toString().trim();
    if (!txt || txt === "-") continue;
    var msgId = (item.id || "").toString().trim();
    var ts = (item.timestamp || "").toString().trim();
    var author = (item.author || "").toString().trim();
    var role = (item.role || "").toString().trim();
    var roleLabel = (item.roleLabel || "").toString().trim();
    var sourceMenu = (item.sourceMenu || "").toString().trim();
    var createdAtMs = Number(item.createdAtMs || 0);
    var sig = ts + "|" + author + "|" + txt;
    if (msgId) {
      if (seenIds[msgId] || seenNoIdSigs[sig]) continue;
      seenIds[msgId] = true;
    } else {
      if (seenAllSigs[sig]) continue;
      seenNoIdSigs[sig] = true;
    }
    seenAllSigs[sig] = true;
    var obj = {
      timestamp: ts || Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH : mm : ss"),
      author: author || "-",
      text: txt
    };
    if (msgId) obj.id = msgId;
    if (role) obj.role = role;
    if (roleLabel) obj.roleLabel = roleLabel;
    if (sourceMenu) obj.sourceMenu = sourceMenu;
    if (createdAtMs > 0) obj.createdAtMs = createdAtMs;
    if (item.isEditAudit) obj.isEditAudit = true;
    if (item.replyTo && typeof item.replyTo === "object") obj.replyTo = item.replyTo;
    if (item.media && typeof item.media === "object") obj.media = item.media;
    merged.push(obj);
  }
  merged.sort(function(a, b) {
    var ta = Number(a.createdAtMs || 0);
    var tb = Number(b.createdAtMs || 0);
    if (ta === tb) return 0;
    return ta < tb ? -1 : 1;
  });
  return merged.length > 150 ? merged.slice(-150) : merged;
}

function getOrCreateNotificationsSheet(ss) {
  var sheetName = CONFIG.NOTIFICATIONS_SHEET_NAME || "Notifications_Feed";
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(NOTIFICATIONS_HEADERS);
    var hdr = sheet.getRange(1, 1, 1, NOTIFICATIONS_HEADERS.length);
    hdr.setBackground("#20409a").setFontColor("#ffffff").setFontWeight("bold").setFontSize(10).setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function appendRealtimeNotificationGas(ss, eventType, title, message, actor, queueCode, customerName, projectName, statusText, clientEventId) {
  try {
    var nSheet = getOrCreateNotificationsSheet(ss);
    var nowMs = Date.now();
    var ts = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm:ss");
    var evtId = (clientEventId || "").toString().replace(/[^a-zA-Z0-9_-]/g, "");
    if (!evtId) {
      evtId = "NTF-" + nowMs + "-" + Math.floor(Math.random() * 10000);
    }
    var lastRow = nSheet.getLastRow();
    if (lastRow >= 2) {
      var checkCount = Math.min(20, lastRow - 1);
      var existingIds = nSheet.getRange(lastRow - checkCount + 1, 1, checkCount, 1).getValues();
      for (var i = 0; i < existingIds.length; i++) {
        if ((existingIds[i][0] || "").toString().trim() === evtId) {
          return null;
        }
      }
    }
    var rowVals = [
      evtId,
      nowMs,
      ts,
      (eventType || "activity").toString(),
      (title || "Notifikasi Aktivitas Proyek").toString(),
      (message || "-").toString(),
      (actor || "Sistem").toString(),
      (queueCode || "-").toString(),
      (customerName || "-").toString(),
      (projectName || "-").toString(),
      (statusText || "-").toString()
    ];
    nSheet.appendRow(rowVals);
    return {
      id: evtId,
      createdAtMs: nowMs,
      timestamp: ts,
      eventType: rowVals[3],
      title: rowVals[4],
      message: rowVals[5],
      actor: rowVals[6],
      queueCode: rowVals[7],
      customerName: rowVals[8],
      projectName: rowVals[9],
      status: rowVals[10]
    };
  } catch (e) {
    Logger.log("Gagal catat Notifications_Feed: " + e);
    return null;
  }
}

function getRecentNotificationsGas(ss, sinceMs, limitCount) {
  try {
    var nSheet = getOrCreateNotificationsSheet(ss);
    var lastRow = nSheet.getLastRow();
    if (lastRow < 2) return [];
    var fetchCount = Math.min(limitCount || 40, lastRow - 1);
    var startRow = Math.max(2, lastRow - fetchCount + 1);
    var values = nSheet.getRange(startRow, 1, fetchCount, NOTIFICATIONS_HEADERS.length).getValues();
    var minMs = Number(sinceMs || 0);
    var out = [];
    for (var i = values.length - 1; i >= 0; i--) {
      var r = values[i];
      var createdAtMs = Number(r[1] || 0);
      if (minMs > 0 && createdAtMs < minMs) continue;
      out.push({
        id: (r[0] || "").toString(),
        createdAtMs: createdAtMs,
        timestamp: (r[2] || "-").toString(),
        eventType: (r[3] || "activity").toString(),
        title: (r[4] || "Notifikasi").toString(),
        message: (r[5] || "-").toString(),
        actor: (r[6] || "Sistem").toString(),
        queueCode: (r[7] || "-").toString(),
        customerName: (r[8] || "-").toString(),
        projectName: (r[9] || "-").toString(),
        status: (r[10] || "-").toString()
      });
    }
    return out;
  } catch (e) {
    return [];
  }
}

/**
 * Cari nomor baris di Users_Profiles berdasarkan userKey (case-insensitive)
 */
function findUserRowIndex(usersSheet, userKey) {
  var norm = (userKey || "").toString().trim().toLowerCase();
  if (!norm) return -1;
  var lastRow = usersSheet.getLastRow();
  if (lastRow < 2) return -1;
  var keys = usersSheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < keys.length; i++) {
    if (keys[i][0] && keys[i][0].toString().trim().toLowerCase() === norm) {
      return i + 2;
    }
  }
  return -1;
}

/**
 * Baca objek profil karyawan dari Users_Profiles
 */
function readUserProfileObj(usersSheet, rowIndex) {
  if (!rowIndex || rowIndex < 2) return null;
  var row = usersSheet.getRange(rowIndex, 1, 1, USERS_HEADERS.length).getValues()[0];
  return {
    userKey: (row[0] || "").toString().trim().toLowerCase(),
    username: (row[1] || "").toString().trim(),
    role: (row[2] || "").toString().trim(),
    passwordHash: (row[3] || "").toString().trim(),
    employeeId: (row[4] || "").toString().trim(),
    email: (row[5] || "").toString().trim(),
    whatsapp: (row[6] || "").toString().trim(),
    division: (row[7] || "").toString().trim(),
    photoDriveUrl: (row[8] || "").toString().trim(),
    photoThumbDataUrl: (row[9] || "").toString().trim(),
    photoFileName: (row[10] || "").toString().trim(),
    photoFileSize: Number(row[11] || 0) || 0,
    lastLoginAt: (row[12] || "").toString().trim(),
    lastDevice: (row[13] || "").toString().trim(),
    updatedAt: (row[14] || "").toString().trim()
  };
}

/**
 * Verifikasi hash password user terhadap sheet Users_Profiles (default: Agra123)
 */
function verifyUserAuthHash(usersSheet, userKey, providedHash) {
  var normKey = (userKey || "").toString().trim().toLowerCase();
  var cleanProvided = (providedHash || "").toString().trim().toLowerCase();
  if (!normKey || !cleanProvided) return false;

  var rowIdx = findUserRowIndex(usersSheet, normKey);
  var expectedHash = computeAccountPasswordHash(normKey, "Agra123");
  if (rowIdx > 0) {
    var storedHash = (usersSheet.getRange(rowIdx, 4).getValue() || "").toString().trim().toLowerCase();
    if (storedHash) {
      expectedHash = storedHash;
    }
  }
  return cleanProvided === expectedHash;
}

/**
 * Ambil daftar riwayat online terbaru (terbaru di atas) untuk user/role terkait
 */
function getRecentHistoryForUser(historySheet, userKey, role, maxRows) {
  var lastRow = historySheet.getLastRow();
  if (lastRow < 2) return [];
  var totalDataRows = lastRow - 1;
  var fetchCount = Math.min(totalDataRows, 300);
  var startRow = lastRow - fetchCount + 1;
  var values = historySheet.getRange(startRow, 1, fetchCount, HISTORY_HEADERS.length).getValues();
  var normUser = (userKey || "").toString().trim().toLowerCase();
  var normRole = (role || "").toString().trim().toLowerCase();
  var limit = maxRows || 80;
  var results = [];

  for (var i = values.length - 1; i >= 0; i--) {
    var r = values[i];
    var rowUserKey = (r[2] || "").toString().trim().toLowerCase();
    var rowUsername = (r[1] || "").toString().trim().toLowerCase();
    var rowDetail = (r[8] || "").toString().trim();

    if (normRole === "sales" && normUser) {
      var belongsToSales = (rowUserKey === normUser || rowUsername === normUser ||
        rowDetail.toLowerCase().indexOf(normUser) !== -1);
      if (!belongsToSales) continue;
    }

    results.push({
      timestamp: formatGasDateTimeDMY(r[0]) || (r[0] ? r[0].toString() : ""),
      username: r[1] ? r[1].toString() : "-",
      userKey: rowUserKey,
      device: r[3] ? r[3].toString() : "-",
      activity: r[4] ? r[4].toString() : "-",
      queueCode: r[5] ? r[5].toString() : "-",
      subject: r[6] ? r[6].toString() : "-",
      status: r[7] ? r[7].toString() : "-",
      detail: rowDetail
    });

    if (results.length >= limit) break;
  }
  return results;
}

/**
 * Folder Drive untuk foto profil karyawan
 */
function getOrCreateProfilePhotoFolder() {
  var root = getFallbackRootFolder();
  try {
    var existing = root.getFoldersByName(CONFIG.PROFILE_PHOTO_FOLDER_NAME);
    if (existing.hasNext()) return existing.next();
    var created = root.createFolder(CONFIG.PROFILE_PHOTO_FOLDER_NAME);
    try {
      created.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (e) {}
    return created;
  } catch (err) {
    return root;
  }
}

/**
 * Handle GET Request
 * - status                  : Status koneksi & jumlah baris
 * - get_rows / sync         : Ambil seluruh data baris proyek (Sheet1)
 * - login_sync              : Verifikasi login online per username lintas perangkat + tarik profil, Sheet1 & history
 * - get_profile_and_history : Tarik ulang profil online, Sheet1 & history untuk sesi aktif
 */
function normalizeQuoteStatusGas(status) {
  var raw = (status === null || status === undefined) ? "" : status.toString().trim();
  if (!raw || raw === "-") return "Draft SPH";
  var low = raw.toLowerCase();
  if (low.indexOf("deal") !== -1 || low.indexOf("kontrak") !== -1 || /\bpo\b/.test(low)) return "SPH Deal / PO / Kontrak";
  if (low.indexOf("revisi") !== -1) return "Revisi SPH";
  if (low.indexOf("sales") !== -1) return "SPH Terkirim ke Sales";
  if (low.indexOf("customer") !== -1 || low.indexOf("klien") !== -1 || low.indexOf("terkirim") !== -1) return "SPH Terkirim ke Customer";
  if (low.indexOf("draft") !== -1) return "Draft SPH";
  return raw;
}

function isDraftQuoteStatusGas(status) {
  var n = normalizeQuoteStatusGas(status);
  return (!status || n === "Draft SPH");
}

function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};
  var action = (params.action || "status").toString().trim();

  try {
    if (action === "get_drive_file_base64") {
      var targetFileId = (params.fileId || "").toString().trim();
      if (!targetFileId) {
        return createJsonResponse({ status: "error", message: "Parameter fileId wajib diisi." });
      }
      try {
        var fDrive = DriveApp.getFileById(targetFileId);
        var fBlob = fDrive.getBlob();
        var fBytes = fBlob.getBytes();
        if (fBytes.length > 15 * 1024 * 1024) {
          return createJsonResponse({ status: "error", message: "Ukuran file melebihi batas 15 MB." });
        }
        return createJsonResponse({
          status: "success",
          fileId: targetFileId,
          name: fDrive.getName() || "Dokumen",
          mimeType: fBlob.getContentType() || "application/octet-stream",
          size: fBytes.length,
          base64: Utilities.base64Encode(fBytes)
        });
      } catch (readErr) {
        return createJsonResponse({ status: "error", message: "Gagal membaca berkas Drive: " + readErr.toString() });
      }
    }

    var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    var sheet = getOrCreateSheet(ss);
    try { setupHeadersIfEmpty(sheet); } catch (hdrErr) {}

    // 1. Login Online & Sinkronisasi Profil + Data + History per Username
    if (action === "login_sync" || action === "verify_login") {
      var lockLogin = LockService.getScriptLock();
      lockLogin.tryLock(15000);
      try {
        var uKey = (params.userKey || "").toString().trim().toLowerCase();
        var uName = (params.username || uKey || "User").toString().trim();
        var uRole = (params.role || "").toString().trim();
        var authHash = (params.authHash || "").toString().trim().toLowerCase();
        var deviceName = (params.device || "Browser").toString().trim();

        var usersSheet = getOrCreateUsersSheet(ss);
        var isValid = verifyUserAuthHash(usersSheet, uKey, authHash);
        if (!isValid) {
          appendOnlineHistory(ss, uName, uKey, deviceName, "LOGIN_GAGAL", "-", "Akun: " + uName, "Ditolak", "Percobaan login password tidak sesuai dari " + deviceName);
          return createJsonResponse({
            status: "success",
            authenticated: false,
            message: "Login Gagal! Pastikan Username dan Password sesuai."
          });
        }

        // Update waktu login & perangkat terakhir pada Users_Profiles
        var nowFormatted = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm");
        var nowIso = new Date().toISOString();
        var rowIdx = findUserRowIndex(usersSheet, uKey);
        if (rowIdx > 0) {
          usersSheet.getRange(rowIdx, 13).setNumberFormat("@").setValue(nowFormatted);
          usersSheet.getRange(rowIdx, 14).setValue(deviceName);
          usersSheet.getRange(rowIdx, 15).setValue(nowIso);
          if (uRole && !usersSheet.getRange(rowIdx, 3).getValue()) {
            usersSheet.getRange(rowIdx, 3).setValue(uRole);
          }
        } else {
          rowIdx = usersSheet.getLastRow() + 1;
          try {
            usersSheet.getRange(rowIdx, 5).setNumberFormat("@");
            usersSheet.getRange(rowIdx, 7).setNumberFormat("@");
            usersSheet.getRange(rowIdx, 13).setNumberFormat("@");
          } catch (fmtErr) {}
          usersSheet.getRange(rowIdx, 1, 1, USERS_HEADERS.length).setValues([[
            uKey,
            uName,
            uRole,
            computeAccountPasswordHash(uKey, "Agra123"),
            "", "", "", "", "", "", "", 0,
            nowFormatted,
            deviceName,
            nowIso
          ]]);
        }

        var profileObj = readUserProfileObj(usersSheet, rowIdx);
        if (profileObj) delete profileObj.passwordHash;

        appendOnlineHistory(ss, uName, uKey, deviceName, "LOGIN", "-", "Akun: " + uName, "Berhasil", "Login online berhasil dari perangkat " + deviceName);

        var rows = getAllRowsAsJSON(sheet);
        var historySheet = getOrCreateHistorySheet(ss);
        var historyList = getRecentHistoryForUser(historySheet, uKey, uRole || (profileObj ? profileObj.role : ""), 80);

        return createJsonResponse({
          status: "success",
          authenticated: true,
          profile: profileObj,
          records: rows,
          history: historyList,
          notifications: getRecentNotificationsGas(ss, 0, 30),
          total: rows.length,
          serverTimestamp: nowFormatted,
          spreadsheetUrl: ss.getUrl()
        });
      } finally {
        lockLogin.releaseLock();
      }
    }

    // 1B. Endpoint Ringan Notifikasi Real-time Lintas Perangkat / Tab Lain / Layar Login
    if (action === "get_notifications") {
      var sinceMsParam = Number(params.since || 0);
      var notifList = getRecentNotificationsGas(ss, sinceMsParam, 40);
      return createJsonResponse({
        status: "success",
        notifications: notifList,
        total: notifList.length,
        serverTimeMs: Date.now()
      });
    }

    // 2. Refresh Profil, Data Terbaru & History Online untuk Sesi Berjalan
    if (action === "get_profile_and_history" || action === "get_online_state") {
      var qUserKey = (params.userKey || "").toString().trim().toLowerCase();
      var qAuthHash = (params.authHash || "").toString().trim().toLowerCase();
      var qRole = (params.role || "").toString().trim();
      var uSheet = getOrCreateUsersSheet(ss);

      if (!qUserKey || !verifyUserAuthHash(uSheet, qUserKey, qAuthHash)) {
        return createJsonResponse({
          status: "success",
          authenticated: false,
          passwordChangedRemotely: true,
          records: [],
          history: []
        });
      }

      var rIdx = findUserRowIndex(uSheet, qUserKey);
      var pObj = (rIdx > 0) ? readUserProfileObj(uSheet, rIdx) : null;
      if (pObj) delete pObj.passwordHash;

      var allRows = getAllRowsAsJSON(sheet);
      var hSheet = getOrCreateHistorySheet(ss);
      var hist = getRecentHistoryForUser(hSheet, qUserKey, qRole || (pObj ? pObj.role : ""), 80);

      return createJsonResponse({
        status: "success",
        authenticated: true,
        profile: pObj,
        records: allRows,
        history: hist,
        notifications: getRecentNotificationsGas(ss, 0, 30),
        total: allRows.length,
        serverTimestamp: Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm"),
        spreadsheetUrl: ss.getUrl()
      });
    }

    // 3. Tarik Data Proyek (Kompatibel dengan pemanggilan lama get_rows / sync)
    if (action === "get_rows" || action === "sync") {
      var rowsData = getAllRowsAsJSON(sheet);
      return createJsonResponse({
        status: "success",
        total: rowsData.length,
        records: rowsData,
        notifications: getRecentNotificationsGas(ss, 0, 30),
        serverTimestamp: Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm"),
        spreadsheetUrl: ss.getUrl()
      });
    }

    var usersSheetStatus = getOrCreateUsersSheet(ss);
    var historySheetStatus = getOrCreateHistorySheet(ss);

    return createJsonResponse({
      status: "active",
      message: "Google Apps Script Sinkronisasi Online Multi-Perangkat AKTIF & TERHUBUNG",
      spreadsheetName: ss.getName(),
      sheetName: sheet.getName(),
      totalRows: Math.max(0, sheet.getLastRow() - 1),
      totalUsers: Math.max(0, usersSheetStatus.getLastRow() - 1),
      totalHistory: Math.max(0, historySheetStatus.getLastRow() - 1),
      spreadsheetUrl: ss.getUrl(),
      timestamp: Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm")
    });
  } catch (err) {
    return createJsonResponse({
      status: "error",
      message: err.toString()
    });
  }
}

/**
 * Handle POST Request
 * Mendukung penyimpanan/perubahan profil user per username, balance update Sheet1,
 * upload dokumen & foto ke Google Drive, dan arsip history permanen di History_Data.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(30000);

  try {
    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    var action = (data.action || "save_row").toString().trim();
    var actorUsername = (data.actorUsername || data.username || data.salesName || "Sistem").toString().trim();
    var actorKey = (data.actorUserKey || data.userKey || actorUsername).toString().trim().toLowerCase();
    var deviceInfo = (data.device || "-").toString().trim();

    // 0. Aksi Simpan / Update Profil Karyawan & Password Per Username Online
    if (action === "save_user_profile") {
      return handleSaveUserProfile(data);
    }

    // 1. Aksi Clear All Rows (Arsipkan seluruh data ke History_Data terlebih dahulu lalu kosongkan Sheet1 & bersihkan Folder Proyek di Drive)
    if (action === "clear_all_rows" || action === "reset_zero") {
      var ssClear = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
      var sheetClear = getOrCreateSheet(ssClear);
      var lastRowClear = sheetClear.getLastRow();
      var clearedRecords = [];
      var rawClearRows = [];
      if (lastRowClear >= 2) {
        clearedRecords = getAllRowsAsJSON(sheetClear);
        rawClearRows = sheetClear.getRange(2, 1, lastRowClear - 1, Math.min(sheetClear.getLastColumn(), HEADERS.length)).getValues();
        sheetClear.deleteRows(2, lastRowClear - 1);
      }
      var clearTrashedFolders = 0;
      var clearTrashedFiles = 0;
      if (data.keepDriveFiles !== true && rawClearRows.length > 0) {
        for (var crIdx = 0; crIdx < rawClearRows.length; crIdx++) {
          try {
            var crRes = cleanupDeletedProjectDriveFolderGas(sheetClear, rawClearRows[crIdx], {});
            clearTrashedFolders += (crRes.trashedFolders || 0);
            clearTrashedFiles += (crRes.trashedFiles || 0);
          } catch (crErr) {}
        }
      }
      appendOnlineHistory(
        ssClear,
        actorUsername,
        actorKey,
        deviceInfo,
        "RESET_SEMUA_DATA",
        "-",
        "Reset " + clearedRecords.length + " baris data aktif",
        "Terarsip Online",
        JSON.stringify({ clearedCount: clearedRecords.length, driveTrashedFolders: clearTrashedFolders, driveTrashedFiles: clearTrashedFiles, archive: clearedRecords.slice(0, 50) })
      );
      return createJsonResponse({
        status: "success",
        driveTrashedFolders: clearTrashedFolders,
        driveTrashedFiles: clearTrashedFiles,
        message: "Seluruh baris data aktif di Spreadsheet & folder proyek Google Drive berhasil dibersihkan (history tetap terarsip online)."
      });
    }

    // 2. Aksi Hapus 1 Baris berdasarkan queueCode (Arsipkan snapshot ke History_Data + hapus file/folder proyek terkait di Google Drive)
    if (action === "delete_row" && (data.queueCode || data.noAntrian)) {
      var ssDel = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
      var sheetDel = getOrCreateSheet(ssDel);
      var delCode = normalizeQueueCodeTo2027Gas(data.queueCode || data.noAntrian);
      var delRowIdx = findRowIndexByQueue(sheetDel, delCode);
      var oldRowVals = null;
      var snapSummary = {
        queueCode: delCode,
        salesName: (data.salesName || "").toString(),
        customerName: (data.customerName || "").toString(),
        projectName: (data.projectName || "").toString(),
        status: "Dihapus",
        estimatorName: "",
        quoteNumber: ""
      };
      if (delRowIdx > 0) {
        oldRowVals = sheetDel.getRange(delRowIdx, 1, 1, Math.min(sheetDel.getLastColumn(), HEADERS.length)).getValues()[0];
        snapSummary = {
          queueCode: delCode,
          salesName: oldRowVals[3] || snapSummary.salesName,
          customerName: oldRowVals[4] || snapSummary.customerName,
          projectName: oldRowVals[5] || snapSummary.projectName,
          status: oldRowVals[20] || "",
          estimatorName: oldRowVals[21] || "",
          quoteNumber: oldRowVals[34] || oldRowVals[33] || ""
        };
        sheetDel.deleteRow(delRowIdx);
      }

      // Sinkronkan penghapusan ke Folder Proyek Google Drive (hapus file & folder proyek jika tidak dipakai baris aktif lain)
      var driveDelInfo = cleanupDeletedProjectDriveFolderGas(sheetDel, oldRowVals, data);

      if (delRowIdx > 0 || driveDelInfo.trashedFiles > 0 || driveDelInfo.trashedFolders > 0) {
        appendOnlineHistory(
          ssDel,
          actorUsername,
          actorKey,
          deviceInfo,
          "HAPUS_DATA",
          delCode,
          (snapSummary.customerName || "-") + " / " + (snapSummary.projectName || "-"),
          "Dihapus dari Aktif & Google Drive",
          JSON.stringify({
            summary: snapSummary,
            driveTrashedFiles: driveDelInfo.trashedFiles,
            driveTrashedFolders: driveDelInfo.trashedFolders
          })
        );
        var gasDelActor = (actorUsername && actorUsername !== "Sistem") ? actorUsername : (snapSummary.salesName || "Sales");
        appendRealtimeNotificationGas(
          ssDel,
          "sales_form_edit",
          "Edit Perubahan (Hapus Data) Sales",
          gasDelActor + " (Sales): Telah Melakukan Edit Data Sales — Hapus " + delCode + " - " + (snapSummary.customerName || "-") + " (" + (snapSummary.projectName || "-") + ")",
          gasDelActor,
          delCode,
          snapSummary.customerName || "-",
          snapSummary.projectName || "-",
          snapSummary.status || "Dihapus",
          ""
        );
        return createJsonResponse({
          status: "success",
          driveTrashedFiles: driveDelInfo.trashedFiles,
          driveTrashedFolders: driveDelInfo.trashedFolders,
          message: "Data antrian " + delCode + " berhasil dihapus dari Sheet, Folder Proyek Google Drive & diarsipkan di History_Data."
        });
      }
      return createJsonResponse({
        status: "not_found",
        message: "Kode antrian " + delCode + " tidak ditemukan di Spreadsheet."
      });
    }

    // 3. Aksi Simpan File CSV Langsung ke Drive
    if (action === "save_csv" && data.fileData) {
      return handleSaveCsvToDrive(data);
    }

    // 3B. Aksi Kirim Balasan Chat Terhubung Lintas Divisi
    if (action === "send_project_chat") {
      var ssChat = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
      var sheetChat = getOrCreateSheet(ssChat);
      setupHeadersIfEmpty(sheetChat);
      var chatQ = normalizeQueueCodeTo2027Gas(data.queueCode || data.noAntrian || "", data.salesName || "");
      var chatRowIdx = findRowIndexByQueue(sheetChat, chatQ);
      var msgIn = (data.chatMessage && typeof data.chatMessage === "object") ? data.chatMessage : {};
      var chatMediaIn = (msgIn.media && typeof msgIn.media === "object") ? msgIn.media : null;
      var chatTxt = (msgIn.text || data.text || "").toString().trim();
      if (!chatTxt && chatMediaIn) {
        chatTxt = (chatMediaIn.type === "video") ? "🎥 Video" : "📷 Foto";
      }
      if (!chatTxt) {
        return createJsonResponse({ status: "error", message: "Pesan chat kosong." });
      }
      var chatAuthor = (msgIn.author || actorUsername || "Tim Proyek").toString().trim();
      var chatRole = (msgIn.role || "").toString().trim();
      var chatRoleLabel = (msgIn.roleLabel || "Tim Proyek").toString().trim();
      var normalizedChatMsg = {
        id: (msgIn.id || ("MSG-" + new Date().getTime())).toString().trim(),
        createdAtMs: Number(msgIn.createdAtMs || new Date().getTime()),
        timestamp: (msgIn.timestamp || Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH : mm : ss")).toString().trim(),
        author: chatAuthor,
        role: chatRole,
        roleLabel: chatRoleLabel,
        sourceMenu: (msgIn.sourceMenu || "").toString().trim(),
        text: chatTxt
      };
      if (msgIn.replyTo && typeof msgIn.replyTo === "object") {
        normalizedChatMsg.replyTo = msgIn.replyTo;
      }
      if (chatMediaIn) {
        var cleanMediaGas = {
          mediaId: (chatMediaIn.mediaId || "").toString(),
          type: (chatMediaIn.type || "image").toString(),
          name: (chatMediaIn.name || "chat_media").toString(),
          mimeType: (chatMediaIn.mimeType || "application/octet-stream").toString(),
          size: Number(chatMediaIn.size || 0)
        };
        if (chatMediaIn.url && chatMediaIn.url.toString().length <= 2000) cleanMediaGas.url = chatMediaIn.url.toString();
        if (chatMediaIn.thumbUrl && chatMediaIn.thumbUrl.toString().length <= 12000) cleanMediaGas.thumbUrl = chatMediaIn.thumbUrl.toString();
        var rawGasData = (chatMediaIn.dataUrl || chatMediaIn.base64 || "").toString();
        if (rawGasData && rawGasData.length <= 12000) cleanMediaGas.dataUrl = rawGasData;
        normalizedChatMsg.media = cleanMediaGas;
      }
      var mergedChat = [normalizedChatMsg];
      var cCust = (data.customerName || "-").toString();
      var cProj = (data.projectName || "-").toString();
      var cStat = (data.status || "Masih Antrian Gambar").toString();
      if (chatRowIdx > 0) {
        var curVals = sheetChat.getRange(chatRowIdx, 1, 1, HEADERS.length).getValues()[0];
        mergedChat = mergeNotesHistoryGas(curVals[51], [normalizedChatMsg]);
        sheetChat.getRange(chatRowIdx, 52).setValue(JSON.stringify(mergedChat));
        if (chatRole === "sales") {
          sheetChat.getRange(chatRowIdx, 49).setValue(chatTxt);
          sheetChat.getRange(chatRowIdx, 50).setValue(JSON.stringify(mergeNotesHistoryGas(curVals[49], [normalizedChatMsg])));
        } else if (chatRole === "admin") {
          sheetChat.getRange(chatRowIdx, 34).setValue(chatTxt);
          sheetChat.getRange(chatRowIdx, 51).setValue(JSON.stringify(mergeNotesHistoryGas(curVals[50], [normalizedChatMsg])));
        } else if (chatRole === "contract") {
          sheetChat.getRange(chatRowIdx, 37).setValue(chatTxt);
        }
        cCust = (curVals[4] || cCust).toString();
        cProj = (curVals[5] || cProj).toString();
        cStat = (curVals[20] || cStat).toString();
      }
      appendOnlineHistory(
        ssChat,
        chatAuthor,
        actorKey,
        deviceInfo,
        "CHAT_PROYEK",
        chatQ || "-",
        cCust + " / " + cProj,
        cStat,
        "[" + chatRoleLabel + "] " + chatTxt
      );
      var gasChatNotif = appendRealtimeNotificationGas(
        ssChat,
        "project_chat",
        "Pesan Chat Proyek (" + chatRoleLabel + ")",
        chatAuthor + " (" + chatRoleLabel + ") membalas pada " + (chatQ || "-") + " - " + cProj + ": \"" + chatTxt + "\"",
        chatAuthor,
        chatQ || "-",
        cCust,
        cProj,
        cStat,
        (data.clientEventId || normalizedChatMsg.id).toString()
      );
      return createJsonResponse({
        status: "success",
        queueCode: chatQ,
        unifiedChatHistory: mergedChat,
        notification: gasChatNotif,
        message: "Chat terhubung berhasil disimpan!"
      });
    }

    // 4. Aksi Batch Save (Sinkronisasi Massal)
    if (action === "batch_save" && data.records && Array.isArray(data.records)) {
      return handleBatchSave(data.records, actorUsername, actorKey, deviceInfo);
    }

    // 5. Aksi Utama: Simpan / Perbarui Data Baris, Upload Berkas & Sinkronisasi Penuh Folder Proyek Google Drive
    var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    var sheet = getOrCreateSheet(ss);
    setupHeadersIfEmpty(sheet);

    var rawSalesName = (data.salesName || data.namaSales || "Sales").toString().trim();
    var rawCustomerName = (data.customerName || data.namaCustomer || "Customer").toString().trim();
    var rawProjectName = (data.projectName || data.namaProyek || "").toString().trim();
    var queueCode = normalizeQueueCodeTo2027Gas(data.queueCode || data.noAntrian || "", rawSalesName);
    var isFileAppendGas = (data.appendSlotFile === true || data.appendSlotFile === "true" || data.updatedBy === "sales_file_append" || data.updatedBy === "estimator_file_append" || data.updatedBy === "contract_file_append");
    var isNewInsertReq = (data.isNewInsert === true || data.isNewInsert === "true");
    var isSalesSide = (data.updatedBy === "sales" || data.updatedBy === "sales_new");

    // Cari baris existing LEBIH AWAL agar Folder Proyek Drive existing & data kolom peran lain selalu akurat
    var existingRowIndex = findRowIndexByQueue(sheet, queueCode);
    if (existingRowIndex > 0 && isNewInsertReq && !isFileAppendGas) {
      queueCode = getNextFreeQueueCode(sheet, queueCode);
      existingRowIndex = -1;
    }
    var existingRowData = null;
    if (existingRowIndex > 0) {
      var existCols = Math.min(sheet.getLastColumn(), HEADERS.length);
      var rawExistRow = sheet.getRange(existingRowIndex, 1, 1, existCols).getValues()[0];
      existingRowData = [];
      for (var ec = 0; ec < HEADERS.length; ec++) {
        existingRowData.push(ec < rawExistRow.length ? rawExistRow[ec] : "");
      }
    }

    var salesName = ((data.updatedBy === "estimator" || data.updatedBy === "contract") && existingRowData && existingRowData[3] && existingRowData[3] !== "-")
      ? existingRowData[3].toString().trim()
      : rawSalesName;
    var customerName = ((data.updatedBy === "estimator" || data.updatedBy === "contract") && existingRowData && existingRowData[4] && existingRowData[4] !== "-")
      ? existingRowData[4].toString().trim()
      : rawCustomerName;
    var projectName = ((data.updatedBy === "estimator" || data.updatedBy === "contract") && existingRowData && existingRowData[5] && existingRowData[5] !== "-")
      ? existingRowData[5].toString().trim()
      : rawProjectName;

    // Tentukan Folder Sales Target (Priyo Utomo / Rini Eldiarty / Samuel)
    var salesFolderId = getSalesFolderId(salesName);
    var customerFolder = null;
    var customerFolderUrl = "";
    var driveFolderId = "";

    // Prioritas 1: Gunakan driveFolderId / customerFolderUrl eksplisit dari request atau dari baris Spreadsheet existing
    var reqDriveFolderId = (data.driveFolderId || "").toString().trim();
    if (!reqDriveFolderId && data.customerFolderUrl) {
      reqDriveFolderId = extractDriveIdFromUrlGas(data.customerFolderUrl);
    }
    if (!reqDriveFolderId && existingRowData && existingRowData[10]) {
      reqDriveFolderId = extractDriveIdFromUrlGas(existingRowData[10]);
    }
    if (reqDriveFolderId) {
      try {
        var candFolder = DriveApp.getFolderById(reqDriveFolderId);
        if (candFolder && !candFolder.isTrashed()) {
          customerFolder = candFolder;
          customerFolderUrl = customerFolder.getUrl();
          driveFolderId = customerFolder.getId();
        }
      } catch (openByIdErr) {
        customerFolder = null;
      }
    }

    // Prioritas 2: Jika belum ada folder, cari atau buat otomatis subfolder bernama NAMA PROYEK di dalam folder Google Drive Sales terkait
    var targetProjectFolderName = (projectName && projectName !== "-") ? projectName : (customerName || "Proyek Estimasi");
    var safeTargetFolderName = sanitizeDriveFolderNameGas(targetProjectFolderName);
    if (!customerFolder && targetProjectFolderName) {
      try {
        customerFolder = getOrCreateProjectFolder(salesFolderId, targetProjectFolderName);
        if (customerFolder) {
          customerFolderUrl = customerFolder.getUrl();
          driveFolderId = customerFolder.getId();
        }
      } catch (folderErr) {
        Logger.log("Gagal membuat folder proyek di Drive Sales: " + folderErr);
      }
    } else if (customerFolder && isSalesSide && existingRowIndex > 0 && safeTargetFolderName) {
      // Jika Sales mengubah Nama Proyek pada data existing, sesuaikan juga nama folder proyek di Drive (jika folder tidak dipakai proyek lain)
      try {
        if (customerFolder.getName() !== safeTargetFolderName && !isDriveFolderSharedWithOtherRowsGas(sheet, existingRowIndex, driveFolderId)) {
          customerFolder.setName(safeTargetFolderName);
        }
      } catch (renErr) {}
    }

    // Simpan Berkas Unggahan Sales (Slot 1 s/d 8 — mendukung banyak file dalam 1 slot, tanpa duplikat nama)
    var uploadedFiles = [];
    var uploadedLinks = [];
    var slotNewEntriesMap = {};

    if (customerFolder && data.files && Array.isArray(data.files)) {
      for (var fIdx = 0; fIdx < data.files.length; fIdx++) {
        var fileItem = data.files[fIdx];
        if (fileItem && fileItem.base64 && fileItem.name) {
          try {
            var cleanB64 = fileItem.base64;
            if (cleanB64.indexOf("base64,") !== -1) {
              cleanB64 = cleanB64.split("base64,")[1];
            }
            var fileBytes = Utilities.base64Decode(cleanB64);
            var fileBlob = Utilities.newBlob(fileBytes, fileItem.mimeType || "application/octet-stream", fileItem.name);
            var savedFile = upsertFileInProjectFolderGas(customerFolder, fileBlob);
            var fileUrl = savedFile.getUrl();
            var slotNum = (fileItem.slotIndex !== undefined && fileItem.slotIndex !== null && fileItem.slotIndex !== "") ? Number(fileItem.slotIndex) : (fIdx + 1);
            var entryStr = String(fileItem.name).trim() + "|" + fileUrl;
            if (!slotNewEntriesMap[slotNum]) slotNewEntriesMap[slotNum] = [];
            slotNewEntriesMap[slotNum].push(entryStr);
            uploadedFiles.push({
              name: fileItem.name,
              slot: slotNum,
              id: savedFile.getId(),
              url: fileUrl,
              entry: entryStr
            });
            uploadedLinks.push(fileUrl);
          } catch (fileErr) {
            Logger.log("Gagal menyimpan file " + fileItem.name + ": " + fileErr);
          }
        }
      }
    }

    // Simpan Berkas Revisi Estimator (revGambar0 s/d 8 — mendukung banyak file dalam 1 slot, tanpa duplikat nama)
    var revNewEntriesMap = {};
    var revFilesUploaded = [];
    if (customerFolder && data.revFiles && Array.isArray(data.revFiles)) {
      for (var rfIdx = 0; rfIdx < data.revFiles.length; rfIdx++) {
        var revItem = data.revFiles[rfIdx];
        if (revItem && revItem.base64 && revItem.name) {
          try {
            var revB64 = revItem.base64;
            if (revB64.indexOf("base64,") !== -1) {
              revB64 = revB64.split("base64,")[1];
            }
            var revBytes = Utilities.base64Decode(revB64);
            var revBlob = Utilities.newBlob(revBytes, revItem.mimeType || "application/octet-stream", revItem.name);
            var savedRev = upsertFileInProjectFolderGas(customerFolder, revBlob);
            var revUrl = savedRev.getUrl();
            var revNum = (revItem.revIndex !== undefined && revItem.revIndex !== null && revItem.revIndex !== "")
              ? Number(revItem.revIndex)
              : ((revItem.slotIndex !== undefined && revItem.slotIndex !== null && revItem.slotIndex !== "") ? Number(revItem.slotIndex) : (rfIdx + 1));
            var revEntryStr = String(revItem.name).trim() + "|" + revUrl;
            if (!revNewEntriesMap[revNum]) revNewEntriesMap[revNum] = [];
            revNewEntriesMap[revNum].push(revEntryStr);
            revFilesUploaded.push({
              name: revItem.name,
              slot: revNum,
              fieldKey: "revGambar" + revNum,
              id: savedRev.getId(),
              url: revUrl,
              entry: revEntryStr
            });
          } catch (revFileErr) {
            Logger.log("Gagal menyimpan file revisi " + revItem.name + ": " + revFileErr);
          }
        }
      }
    }

    // Simpan Berkas Penawaran Admin Kontrak (quoteRev0..8 & quoteFinalDoc, mendukung multi-file per slot tanpa duplikat nama)
    var quoteNewEntriesMap = {};
    var quoteFilesUploaded = [];
    if (customerFolder && data.quoteFiles && Array.isArray(data.quoteFiles)) {
      for (var qfIdx = 0; qfIdx < data.quoteFiles.length; qfIdx++) {
        var qItem = data.quoteFiles[qfIdx];
        if (qItem && qItem.base64 && qItem.name && qItem.fieldKey) {
          try {
            var qB64 = qItem.base64;
            if (qB64.indexOf("base64,") !== -1) {
              qB64 = qB64.split("base64,")[1];
            }
            var qBytes = Utilities.base64Decode(qB64);
            var qBlob = Utilities.newBlob(qBytes, qItem.mimeType || "application/octet-stream", qItem.name);
            var savedQuote = upsertFileInProjectFolderGas(customerFolder, qBlob);
            var qUrl = savedQuote.getUrl();
            var qEntryStr = String(qItem.name).trim() + "|" + qUrl;
            if (!quoteNewEntriesMap[qItem.fieldKey]) quoteNewEntriesMap[qItem.fieldKey] = [];
            quoteNewEntriesMap[qItem.fieldKey].push(qEntryStr);
            quoteFilesUploaded.push({
              name: qItem.name,
              fieldKey: qItem.fieldKey,
              id: savedQuote.getId(),
              url: qUrl,
              entry: qEntryStr
            });
          } catch (qFileErr) {
            Logger.log("Gagal menyimpan file penawaran " + qItem.name + ": " + qFileErr);
          }
        }
      }
    }

    // Mode append chunk file (1 file per request): lampirkan langsung ke sel kolom terkait & folder proyek tanpa menimpa kolom lain
    if (isFileAppendGas && existingRowIndex > 0) {
      var curRowVals = existingRowData ? existingRowData.slice() : sheet.getRange(existingRowIndex, 1, 1, HEADERS.length).getValues()[0];
      if (customerFolderUrl && (!curRowVals[10] || curRowVals[10] === "-")) {
        curRowVals[10] = customerFolderUrl;
      }
      for (var asIdx = 1; asIdx <= 8; asIdx++) {
        if (slotNewEntriesMap[asIdx] && slotNewEntriesMap[asIdx].length > 0) {
          curRowVals[11 + asIdx] = mergeSlotDocEntriesGas(curRowVals[11 + asIdx], slotNewEntriesMap[asIdx]);
          if (asIdx === 1 && curRowVals[12]) {
            curRowVals[11] = curRowVals[12];
          }
        }
      }
      for (var arIdx = 0; arIdx <= 8; arIdx++) {
        if (revNewEntriesMap[arIdx] && revNewEntriesMap[arIdx].length > 0) {
          curRowVals[24 + arIdx] = mergeSlotDocEntriesGas(curRowVals[24 + arIdx], revNewEntriesMap[arIdx]);
        }
      }
      for (var aqIdx = 0; aqIdx <= 8; aqIdx++) {
        var aqKey = "quoteRev" + aqIdx;
        if (quoteNewEntriesMap[aqKey] && quoteNewEntriesMap[aqKey].length > 0) {
          curRowVals[38 + aqIdx] = mergeSlotDocEntriesGas(curRowVals[38 + aqIdx], quoteNewEntriesMap[aqKey]);
        }
      }
      if (quoteNewEntriesMap["quoteFinalDoc"] && quoteNewEntriesMap["quoteFinalDoc"].length > 0) {
        curRowVals[47] = mergeSlotDocEntriesGas(curRowVals[47], quoteNewEntriesMap["quoteFinalDoc"]);
      }
      applyPlainTextDateFormat(sheet, existingRowIndex);
      sheet.getRange(existingRowIndex, 1, 1, curRowVals.length).setValues([curRowVals]);
      for (var fi = 0; fi < uploadedFiles.length; fi++) {
        uploadedFiles[fi].slotValue = curRowVals[11 + uploadedFiles[fi].slot] || uploadedFiles[fi].entry;
      }
      for (var rfi = 0; rfi < revFilesUploaded.length; rfi++) {
        revFilesUploaded[rfi].slotValue = curRowVals[24 + revFilesUploaded[rfi].slot] || revFilesUploaded[rfi].entry;
      }
      for (var qfi = 0; qfi < quoteFilesUploaded.length; qfi++) {
        var qfK = quoteFilesUploaded[qfi].fieldKey;
        if (qfK === "quoteFinalDoc") quoteFilesUploaded[qfi].slotValue = curRowVals[47] || quoteFilesUploaded[qfi].entry;
        else {
          var qfN = parseInt(qfK.replace(/\D+/g, ""), 10);
          if (qfN >= 0 && qfN <= 8) quoteFilesUploaded[qfi].slotValue = curRowVals[38 + qfN] || quoteFilesUploaded[qfi].entry;
        }
      }
      return createJsonResponse({
        status: "success",
        operation: "file_appended",
        queueCode: queueCode,
        rowNumber: existingRowIndex,
        customerFolderUrl: curRowVals[10] || customerFolderUrl,
        driveFolderId: driveFolderId,
        filesUploaded: uploadedFiles,
        revFilesUploaded: revFilesUploaded,
        quoteFilesUploaded: quoteFilesUploaded,
        message: "Dokumen tambahan berhasil diunggah ke Folder Proyek Google Drive & Spreadsheet!"
      });
    }

    var slotDocMap = {};
    for (var s = 1; s <= 8; s++) {
      var existingSlotVal = normalizeMultiDocCellValueGas(data["extraImg" + s]);
      slotDocMap[s] = mergeSlotDocEntriesGas(existingSlotVal, slotNewEntriesMap[s] || []);
    }

    var revDocMap = {};
    for (var rIdx = 0; rIdx <= 8; rIdx++) {
      var existingRevVal = normalizeMultiDocCellValueGas(data["revGambar" + rIdx]);
      revDocMap[rIdx] = mergeSlotDocEntriesGas(existingRevVal, revNewEntriesMap[rIdx] || []);
    }

    var quoteDocMap = {};
    for (var qIdx = 0; qIdx <= 8; qIdx++) {
      var qKey = "quoteRev" + qIdx;
      quoteDocMap[qKey] = mergeSlotDocEntriesGas(normalizeMultiDocCellValueGas(data[qKey]), quoteNewEntriesMap[qKey] || []);
    }
    quoteDocMap["quoteFinalDoc"] = mergeSlotDocEntriesGas(normalizeMultiDocCellValueGas(data.quoteFinalDoc), quoteNewEntriesMap["quoteFinalDoc"] || []);

    var docsSummary = "";
    if (slotDocMap[1]) {
      docsSummary = slotDocMap[1];
    } else if (uploadedLinks.length > 0) {
      docsSummary = uploadedLinks[0];
    } else if (data.docsText && normalizeMultiDocCellValueGas(data.docsText)) {
      docsSummary = normalizeMultiDocCellValueGas(data.docsText);
    } else if (customerFolderUrl) {
      docsSummary = customerFolderUrl;
    } else {
      docsSummary = "-";
    }

    var nowTimestamp = formatGasDateTimeDMY(data.timestamp || data.uploadDateTime || new Date());
    var formattedUploadDateTime = formatGasDateTimeDMY(data.uploadDateTime || data.tanggalUpload || new Date()) || "-";
    var formattedTargetSelesai = formatGasDateDMY(data.requestDeadline || data.targetSelesai || "-") || "-";
    var formattedEstimateStart = formatGasDateDMY(data.estimateStartDate || "-") || "-";
    var formattedEstimateEnd = formatGasDateDMY(data.estimateEndDate || "-") || "-";
    var quoteNoVal = (data.quoteNumber || "-").toString().trim() || "-";

    var rowValues = [
      nowTimestamp,
      queueCode || "-",
      formattedUploadDateTime,
      salesName,
      customerName,
      projectName || "-",
      data.scopeOfWork || data.skopPengerjaan || "-",
      data.projectMaterial || data.projectMaterialValue || "-",
      formattedTargetSelesai,
      data.sourceDesc || data.sumberGambar || "-",
      customerFolderUrl || "-",
      docsSummary,
      slotDocMap[1] || "",
      slotDocMap[2] || "",
      slotDocMap[3] || "",
      slotDocMap[4] || "",
      slotDocMap[5] || "",
      slotDocMap[6] || "",
      slotDocMap[7] || "",
      slotDocMap[8] || "",
      data.status || "Masih Antrian Gambar",
      data.estimatorName || "(Belum dipilih)",
      formattedEstimateStart,
      formattedEstimateEnd,
      revDocMap[0] || "",
      revDocMap[1] || "",
      revDocMap[2] || "",
      revDocMap[3] || "",
      revDocMap[4] || "",
      revDocMap[5] || "",
      revDocMap[6] || "",
      revDocMap[7] || "",
      revDocMap[8] || "",
      data.estimatorNotes || "-",
      quoteNoVal,
      normalizeQuoteStatusGas(data.quoteStatus),
      data.quoteNotes || "-",
      quoteNoVal,
      quoteDocMap["quoteRev0"] || "",
      quoteDocMap["quoteRev1"] || "",
      quoteDocMap["quoteRev2"] || "",
      quoteDocMap["quoteRev3"] || "",
      quoteDocMap["quoteRev4"] || "",
      quoteDocMap["quoteRev5"] || "",
      quoteDocMap["quoteRev6"] || "",
      quoteDocMap["quoteRev7"] || "",
      quoteDocMap["quoteRev8"] || "",
      quoteDocMap["quoteFinalDoc"] || "",
      data.salesNotes || data.catatanSales || "",
      JSON.stringify(mergeNotesHistoryGas([], data.salesNotesHistory)),
      JSON.stringify(mergeNotesHistoryGas([], data.estimatorNotesHistory)),
      JSON.stringify(mergeNotesHistoryGas([], data.unifiedChatHistory))
    ];

    // Daftar berkas yang dihapus eksplisit dari web (Kelola Estimasi / Edit Sales / Edit Admin Kontrak)
    var removedDocsList = [];
    if (data.removedDocs && Array.isArray(data.removedDocs)) {
      for (var rdi = 0; rdi < data.removedDocs.length; rdi++) {
        var rItem = data.removedDocs[rdi];
        if (rItem && typeof rItem === "object") {
          removedDocsList.push({
            fieldKey: (rItem.fieldKey || "").toString(),
            name: (rItem.name || "").toString().trim(),
            url: (rItem.url || "").toString().trim(),
            driveId: (rItem.driveId || extractDriveIdFromUrlGas(rItem.url || "")).toString().trim()
          });
        }
      }
    }

    var operationType = "inserted";

    if (existingRowIndex > 0 && existingRowData) {
      if ((!customerFolderUrl || customerFolderUrl === "-") && existingRowData[10] && existingRowData[10] !== "-") {
        customerFolderUrl = existingRowData[10];
        rowValues[10] = customerFolderUrl;
      }

      // 1) Sinkronisasi Slot Gambar Tambahan 1..8 (Sales otoritatif: bisa tambah, hapus sebagian file, atau kosongkan slot)
      var clearedExtraSlotsGas = (isSalesSide && data.clearedExtraSlots && Array.isArray(data.clearedExtraSlots)) ? data.clearedExtraSlots.map(Number) : [];
      for (var sIdx = 1; sIdx <= 8; sIdx++) {
        var colIndex = 11 + sIdx;
        if (isSalesSide) {
          var isSlotCleared = clearedExtraSlotsGas.indexOf(sIdx) !== -1;
          var recExtra = reconcileSlotWithExistingDriveUrlsGas(rowValues[colIndex], existingRowData[colIndex], isSlotCleared);
          rowValues[colIndex] = recExtra.value;
          for (var reI = 0; reI < recExtra.removedEntries.length; reI++) {
            recExtra.removedEntries[reI].fieldKey = "extraImg" + sIdx;
            removedDocsList.push(recExtra.removedEntries[reI]);
          }
        } else if (existingRowData[colIndex] && !(slotNewEntriesMap[sIdx] && slotNewEntriesMap[sIdx].length > 0)) {
          rowValues[colIndex] = existingRowData[colIndex];
        }
      }
      if (rowValues[12]) {
        rowValues[11] = rowValues[12];
      } else if (isSalesSide && clearedExtraSlotsGas.indexOf(1) !== -1) {
        rowValues[11] = customerFolderUrl || "-";
      } else if ((!rowValues[11] || rowValues[11] === "-") && existingRowData[11] && existingRowData[11] !== "-") {
        rowValues[11] = existingRowData[11];
      }

      // Cegah editan dari 1 peran/perangkat menimpa progres terbaru milik peran/perangkat lain
      if (data.updatedBy === "estimator" || data.updatedBy === "contract") {
        for (var sc = 3; sc <= 9; sc++) {
          if (existingRowData[sc] && existingRowData[sc] !== "-") {
            rowValues[sc] = existingRowData[sc];
          }
        }
        if (existingRowData[48]) rowValues[48] = existingRowData[48];
        if (existingRowData[49]) rowValues[49] = existingRowData[49];
      } else {
        rowValues[49] = JSON.stringify(mergeNotesHistoryGas(existingRowData[49], data.salesNotesHistory));
      }
      if (isSalesSide) {
        if (existingRowData[20] && !isInitialQueueStatusGas(existingRowData[20])) {
          rowValues[20] = existingRowData[20];
        }
        if (existingRowData[21] && existingRowData[21] !== "(Belum dipilih)") {
          rowValues[21] = existingRowData[21];
        }
        if (existingRowData[22] && existingRowData[22] !== "-") {
          rowValues[22] = existingRowData[22];
        }
        if (existingRowData[23] && existingRowData[23] !== "-") {
          rowValues[23] = existingRowData[23];
        }
        if (existingRowData[50]) rowValues[50] = existingRowData[50];
      }
      if (data.updatedBy === "contract") {
        if (existingRowData[20] && !isInitialQueueStatusGas(existingRowData[20])) rowValues[20] = existingRowData[20];
        if (existingRowData[21] && existingRowData[21] !== "(Belum dipilih)") rowValues[21] = existingRowData[21];
        if (existingRowData[22] && existingRowData[22] !== "-") rowValues[22] = existingRowData[22];
        if (existingRowData[23] && existingRowData[23] !== "-") rowValues[23] = existingRowData[23];
        if (existingRowData[33] && existingRowData[33] !== "-") rowValues[33] = existingRowData[33];
        if (existingRowData[50]) rowValues[50] = existingRowData[50];
      }
      if (data.updatedBy === "estimator") {
        rowValues[50] = JSON.stringify(mergeNotesHistoryGas(existingRowData[50], data.estimatorNotesHistory));
      }
      rowValues[51] = JSON.stringify(mergeNotesHistoryGas(existingRowData[51], data.unifiedChatHistory));

      // 2) Sinkronisasi Slot Revisi Desain 0..8 (Estimator otoritatif: bisa tambah, hapus sebagian file, atau kosongkan slot)
      var clearedRevSlotsGas = (data.updatedBy === "estimator" && data.clearedRevSlots && Array.isArray(data.clearedRevSlots)) ? data.clearedRevSlots.map(Number) : [];
      for (var r = 0; r <= 8; r++) {
        var rCol = 24 + r;
        if (data.updatedBy === "estimator") {
          var isRevCleared = clearedRevSlotsGas.indexOf(r) !== -1;
          var recRev = reconcileSlotWithExistingDriveUrlsGas(rowValues[rCol], existingRowData[rCol], isRevCleared);
          rowValues[rCol] = recRev.value;
          for (var rrI = 0; rrI < recRev.removedEntries.length; rrI++) {
            recRev.removedEntries[rrI].fieldKey = "revGambar" + r;
            removedDocsList.push(recRev.removedEntries[rrI]);
          }
        } else if (existingRowData[rCol]) {
          rowValues[rCol] = existingRowData[rCol];
        }
      }
      if ((!rowValues[33] || rowValues[33] === "-" || isSalesSide) && existingRowData[33] && existingRowData[33] !== "-") {
        rowValues[33] = existingRowData[33];
      }

      // 3) Sinkronisasi Slot Penawaran Admin Kontrak (quoteRev0..8 & quoteFinalDoc)
      var existingQuoteNo = (existingRowData[34] || existingRowData[37] || "").toString().trim();
      if ((!rowValues[34] || rowValues[34] === "-" || data.updatedBy !== "contract") && existingQuoteNo && existingQuoteNo !== "-") {
        rowValues[34] = existingQuoteNo;
        rowValues[37] = existingQuoteNo;
      }
      if ((!rowValues[35] || (isDraftQuoteStatusGas(rowValues[35]) && data.updatedBy !== "contract") || (data.updatedBy !== "contract" && existingRowData[35])) && existingRowData[35] && !isDraftQuoteStatusGas(existingRowData[35])) {
        rowValues[35] = normalizeQuoteStatusGas(existingRowData[35]);
      }
      if ((!rowValues[36] || rowValues[36] === "-" || data.updatedBy !== "contract") && existingRowData[36] && existingRowData[36] !== "-") {
        rowValues[36] = existingRowData[36];
      }
      var clearedQuoteSlotsGas = (data.updatedBy === "contract" && data.clearedQuoteSlots && Array.isArray(data.clearedQuoteSlots)) ? data.clearedQuoteSlots.map(String) : [];
      for (var qp = 0; qp <= 8; qp++) {
        var qpCol = 38 + qp;
        var qpKey = "quoteRev" + qp;
        if (data.updatedBy === "contract") {
          var isQpCleared = clearedQuoteSlotsGas.indexOf(qpKey) !== -1;
          var recQp = reconcileSlotWithExistingDriveUrlsGas(rowValues[qpCol], existingRowData[qpCol], isQpCleared);
          rowValues[qpCol] = recQp.value;
          for (var rqi = 0; rqi < recQp.removedEntries.length; rqi++) {
            recQp.removedEntries[rqi].fieldKey = qpKey;
            removedDocsList.push(recQp.removedEntries[rqi]);
          }
        } else if (existingRowData[qpCol]) {
          rowValues[qpCol] = existingRowData[qpCol];
        }
      }
      if (data.updatedBy === "contract") {
        var isFinalCleared = clearedQuoteSlotsGas.indexOf("quoteFinalDoc") !== -1;
        var recFinal = reconcileSlotWithExistingDriveUrlsGas(rowValues[47], existingRowData[47], isFinalCleared);
        rowValues[47] = recFinal.value;
        for (var rfiC = 0; rfiC < recFinal.removedEntries.length; rfiC++) {
          recFinal.removedEntries[rfiC].fieldKey = "quoteFinalDoc";
          removedDocsList.push(recFinal.removedEntries[rfiC]);
        }
      } else if (existingRowData[47]) {
        rowValues[47] = existingRowData[47];
      }

      operationType = "updated";
    }

    // SINKRONISASI PENUH FOLDER PROYEK GOOGLE DRIVE DENGAN DATA KOLOM WEB
    // - Hapus (Trash) berkas di Folder Proyek Drive yang sudah dihapus oleh Estimator / Sales / Admin Kontrak
    // - Pastikan isi Folder Proyek Drive sama persis dengan dokumen aktif di seluruh kolom web proyek ini
    // - Auto-tarik berkas aktif dari server web (hosting) jika belum ada di Folder Proyek Drive
    var driveSyncSummary = { trashedCount: 0, trashedNames: [], pulledCount: 0 };
    if (customerFolder) {
      try {
        var pendingUpNames = (data.pendingUploadNames && Array.isArray(data.pendingUploadNames)) ? data.pendingUploadNames : [];
        var shouldExactMirror = (data.syncDriveFolder === true || data.syncDriveFolder === "true" || removedDocsList.length > 0);
        driveSyncSummary = syncProjectDriveFolderWithWebSlotsGas(
          sheet,
          existingRowIndex,
          customerFolder,
          rowValues,
          removedDocsList,
          pendingUpNames,
          {
            exactMirror: shouldExactMirror,
            autoPullMissing: (data.syncDriveFolder === true || data.syncDriveFolder === "true")
          }
        );
      } catch (drvSyncErr) {
        Logger.log("Gagal sinkronisasi mirror folder Drive proyek: " + drvSyncErr);
      }
    }

    if (existingRowIndex > 0) {
      applyPlainTextDateFormat(sheet, existingRowIndex);
      sheet.getRange(existingRowIndex, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      existingRowIndex = sheet.getLastRow() + 1;
      applyPlainTextDateFormat(sheet, existingRowIndex);
      sheet.getRange(existingRowIndex, 1, 1, rowValues.length).setValues([rowValues]);
    }

    for (var fi2 = 0; fi2 < uploadedFiles.length; fi2++) {
      uploadedFiles[fi2].slotValue = rowValues[11 + uploadedFiles[fi2].slot] || uploadedFiles[fi2].entry;
    }
    for (var rfi2 = 0; rfi2 < revFilesUploaded.length; rfi2++) {
      revFilesUploaded[rfi2].slotValue = rowValues[24 + revFilesUploaded[rfi2].slot] || revFilesUploaded[rfi2].entry;
    }
    for (var qfi2 = 0; qfi2 < quoteFilesUploaded.length; qfi2++) {
      var qfK2 = quoteFilesUploaded[qfi2].fieldKey;
      if (qfK2 === "quoteFinalDoc") quoteFilesUploaded[qfi2].slotValue = rowValues[47] || quoteFilesUploaded[qfi2].entry;
      else {
        var qfN2 = parseInt(qfK2.replace(/\D+/g, ""), 10);
        if (qfN2 >= 0 && qfN2 <= 8) quoteFilesUploaded[qfi2].slotValue = rowValues[38 + qfN2] || quoteFilesUploaded[qfi2].entry;
      }
    }

    formatDataRow(sheet, existingRowIndex);

    // Catat snapshot transaksi online di History_Data
    appendOnlineHistory(
      ss,
      actorUsername,
      actorKey,
      deviceInfo,
      operationType === "updated" ? "UPDATE_DATA" : "SIMPAN_DATA_BARU",
      queueCode || "-",
      customerName + " / " + (projectName || "-"),
      rowValues[20] || "Masih Antrian Gambar",
      "Sales: " + rowValues[3] + " | Estimator: " + (rowValues[21] || "-") + " | SPH: " + (rowValues[34] || "-") + " (" + (rowValues[35] || "Draft") + ")"
        + (driveSyncSummary.trashedCount > 0 ? (" | Drive Dihapus: " + driveSyncSummary.trashedCount + " file") : "")
        + (driveSyncSummary.pulledCount > 0 ? (" | Drive Disimpan: " + driveSyncSummary.pulledCount + " file") : "")
    );

    var createdGasNotif = null;
    var gasNotifyType = (data.notifyEventType || "").toString().trim();
    var gasClientEventId = (data.clientEventId || "").toString().trim();
    if (gasNotifyType === "sales_form_new" || data.updatedBy === "sales_new" || (operationType === "inserted" && data.updatedBy !== "estimator" && data.updatedBy !== "contract")) {
      createdGasNotif = appendRealtimeNotificationGas(
        ss,
        "sales_form_new",
        "Form Gambar Proyek Baru Diinput Sales",
        rowValues[3] + " mengisi Form Gambar Proyek: " + queueCode + " - " + rowValues[4] + " (" + rowValues[5] + ")",
        rowValues[3] || actorUsername,
        queueCode || "-",
        rowValues[4] || "-",
        rowValues[5] || "-",
        rowValues[20] || "Masih Antrian Gambar",
        gasClientEventId
      );
    } else if (gasNotifyType === "sales_form_edit" || (data.updatedBy === "sales" && operationType === "updated")) {
      var gasSalesActor = (actorUsername && actorUsername !== "Sistem") ? actorUsername : (rowValues[3] || "Sales");
      createdGasNotif = appendRealtimeNotificationGas(
        ss,
        "sales_form_edit",
        "Edit Perubahan Data Gambar Sales",
        gasSalesActor + " (Sales): Telah Melakukan Edit Data Sales — " + queueCode + " - " + rowValues[4] + " (" + rowValues[5] + ")",
        gasSalesActor,
        queueCode || "-",
        rowValues[4] || "-",
        rowValues[5] || "-",
        rowValues[20] || "Masih Antrian Gambar",
        gasClientEventId
      );
    } else if (gasNotifyType === "estimator_edit" || data.updatedBy === "estimator") {
      var gasEstActor = (actorUsername && actorUsername !== "Sistem") ? actorUsername : ((rowValues[21] && rowValues[21] !== "(Belum dipilih)") ? rowValues[21] : "Estimator");
      createdGasNotif = appendRealtimeNotificationGas(
        ss,
        "estimator_edit",
        "Pembaruan Kelola Estimasi Estimator",
        gasEstActor + " (Estimator): Telah Melakukan Edit Data Estimator (" + rowValues[20] + ") — " + queueCode + " - " + rowValues[4] + " (" + rowValues[5] + ")",
        gasEstActor,
        queueCode || "-",
        rowValues[4] || "-",
        rowValues[5] || "-",
        rowValues[20] || "Masih Antrian Gambar",
        gasClientEventId
      );
    } else if (gasNotifyType === "contract_edit" || data.updatedBy === "contract") {
      var gasContractActor = (actorUsername && actorUsername !== "Sistem") ? actorUsername : "Admin Kontrak";
      createdGasNotif = appendRealtimeNotificationGas(
        ss,
        "contract_edit",
        "Pembaruan Penawaran Admin Kontrak",
        gasContractActor + " (Admin Kontrak): Telah Melakukan Edit Data Penawaran (" + rowValues[20] + ") — " + queueCode + " - " + rowValues[4] + " (" + rowValues[5] + ")",
        gasContractActor,
        queueCode || "-",
        rowValues[4] || "-",
        rowValues[5] || "-",
        rowValues[20] || "Masih Antrian Gambar",
        gasClientEventId
      );
    }

    return createJsonResponse({
      status: "success",
      operation: operationType,
      queueCode: queueCode,
      rowNumber: existingRowIndex,
      customerFolderUrl: customerFolderUrl,
      driveFolderId: driveFolderId,
      filesUploaded: uploadedFiles,
      revFilesUploaded: revFilesUploaded,
      quoteFilesUploaded: quoteFilesUploaded,
      driveSync: driveSyncSummary,
      notification: createdGasNotif,
      message: "Data " + queueCode + " berhasil " + (operationType === "updated" ? "diperbarui" : "disimpan") + " & Folder Proyek Google Drive tersinkron!"
    });

  } catch (err) {
    Logger.log("Error doPost: " + err);
    return createJsonResponse({
      status: "error",
      message: err.toString()
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Simpan / Perbarui Profil & Password Karyawan Online per Username
 */
function handleSaveUserProfile(data) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var usersSheet = getOrCreateUsersSheet(ss);

  var uKey = (data.userKey || data.username || "").toString().trim().toLowerCase();
  var uName = (data.username || uKey || "").toString().trim();
  var uRole = (data.role || "").toString().trim();
  var deviceName = (data.device || "-").toString().trim();
  var currentAuthHash = (data.currentAuthHash || data.oldPasswordHash || "").toString().trim().toLowerCase();
  var newPasswordHash = (data.newPasswordHash || "").toString().trim().toLowerCase();

  if (!uKey) {
    return createJsonResponse({ status: "error", message: "UserKey tidak valid." });
  }

  if (!verifyUserAuthHash(usersSheet, uKey, currentAuthHash)) {
    return createJsonResponse({ status: "error", message: "Verifikasi password akun tidak sesuai!" });
  }

  var rowIdx = findUserRowIndex(usersSheet, uKey);
  var existingProfile = (rowIdx > 0) ? readUserProfileObj(usersSheet, rowIdx) : null;

  var finalPassHash = newPasswordHash || (existingProfile && existingProfile.passwordHash) || computeAccountPasswordHash(uKey, "Agra123");
  var employeeId = (data.employeeId !== undefined) ? data.employeeId.toString().trim() : (existingProfile ? existingProfile.employeeId : "");
  var email = (data.email !== undefined) ? data.email.toString().trim() : (existingProfile ? existingProfile.email : "");
  var whatsapp = (data.whatsapp !== undefined) ? data.whatsapp.toString().trim() : (existingProfile ? existingProfile.whatsapp : "");
  var division = (data.division !== undefined) ? data.division.toString().trim() : (existingProfile ? existingProfile.division : "");

  var photoDriveUrl = existingProfile ? existingProfile.photoDriveUrl : "";
  var photoThumb = (data.photoThumbDataUrl && data.photoThumbDataUrl.toString().length <= 45000)
    ? data.photoThumbDataUrl.toString()
    : (existingProfile ? existingProfile.photoThumbDataUrl : "");
  var photoFileName = data.photoFileName ? data.photoFileName.toString() : (existingProfile ? existingProfile.photoFileName : "");
  var photoFileSize = (data.photoFileSize !== undefined && Number(data.photoFileSize) > 0)
    ? Number(data.photoFileSize)
    : (existingProfile ? existingProfile.photoFileSize : 0);

  if (data.photoBase64) {
    try {
      var cleanB64 = data.photoBase64.toString();
      if (cleanB64.indexOf("base64,") !== -1) cleanB64 = cleanB64.split("base64,")[1];
      var photoBytes = Utilities.base64Decode(cleanB64);
      var photoBlob = Utilities.newBlob(photoBytes, data.photoMimeType || "image/jpeg", (uKey + "_" + (photoFileName || "avatar.jpg")));
      var photoFolder = getOrCreateProfilePhotoFolder();
      var savedPhoto = photoFolder.createFile(photoBlob);
      try { savedPhoto.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (shErr) {}
      photoDriveUrl = savedPhoto.getUrl();
    } catch (pErr) {
      Logger.log("Gagal simpan foto profil ke Drive: " + pErr);
    }
  }

  var nowFormatted = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "dd/MM/yyyy HH:mm");
  var nowIso = new Date().toISOString();
  var rowVals = [
    uKey,
    uName || (existingProfile ? existingProfile.username : uKey),
    uRole || (existingProfile ? existingProfile.role : ""),
    finalPassHash,
    employeeId,
    email,
    whatsapp,
    division,
    photoDriveUrl,
    photoThumb,
    photoFileName,
    photoFileSize,
    (existingProfile && existingProfile.lastLoginAt) ? existingProfile.lastLoginAt : nowFormatted,
    deviceName || (existingProfile ? existingProfile.lastDevice : "-"),
    nowIso
  ];

  if (rowIdx <= 0) {
    rowIdx = usersSheet.getLastRow() + 1;
  }
  try {
    usersSheet.getRange(rowIdx, 5).setNumberFormat("@");
    usersSheet.getRange(rowIdx, 7).setNumberFormat("@");
    usersSheet.getRange(rowIdx, 13).setNumberFormat("@");
  } catch (fmtErr) {}
  usersSheet.getRange(rowIdx, 1, 1, USERS_HEADERS.length).setValues([rowVals]);

  appendOnlineHistory(
    ss,
    rowVals[1],
    uKey,
    deviceName,
    newPasswordHash ? "EDIT_PROFIL_&_PASSWORD" : "EDIT_PROFIL",
    "-",
    "Profil Karyawan: " + rowVals[1],
    "Tersimpan Online",
    "ID: " + (employeeId || "-") + " | Divisi: " + (division || "-") + " | Email: " + (email || "-") + " | WA: " + (whatsapp || "-")
  );

  var savedObj = readUserProfileObj(usersSheet, rowIdx);
  if (savedObj) delete savedObj.passwordHash;
  var historySheet = getOrCreateHistorySheet(ss);

  return createJsonResponse({
    status: "success",
    profile: savedObj,
    history: getRecentHistoryForUser(historySheet, uKey, rowVals[2], 80),
    message: "Profil & kredensial akun " + rowVals[1] + " berhasil disinkronkan secara online!"
  });
}

/**
 * Ekstraksi Link URL Murni (kompatibel baris tunggal maupun multi-file "NamaFile.ext|https://...")
 */
function extractCleanUrl(val) {
  if (!val) return "";
  var str = val.toString().trim();
  if (str.indexOf("http://") === 0 || str.indexOf("https://") === 0) return str;
  if (str.indexOf("http") !== -1) {
    var match = str.match(/https?:\/\/[^\s\|\)\;]+/);
    if (match) return match[0];
  }
  return "";
}

function normalizeMultiDocCellValueGas(val) {
  if (!val) return "";
  var parts = val.toString().split(/\r?\n/);
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    var t = parts[i].trim();
    if (!t || t === "-") continue;
    out.push(t);
  }
  return out.join("\n");
}

function extractDriveIdFromUrlGas(rawUrl) {
  if (!rawUrl) return "";
  var s = rawUrl.toString().trim();
  if (s.indexOf("drive.google.com") === -1 && s.indexOf("docs.google.com") === -1) return "";
  var m = s.match(/\/folders\/([a-zA-Z0-9_\-]+)/);
  if (m && m[1]) return m[1];
  m = s.match(/\/file\/d\/([a-zA-Z0-9_\-]+)/);
  if (m && m[1]) return m[1];
  m = s.match(/\/d\/([a-zA-Z0-9_\-]+)/);
  if (m && m[1]) return m[1];
  m = s.match(/[?&]id=([a-zA-Z0-9_\-]+)/);
  if (m && m[1]) return m[1];
  return "";
}

function normalizeDocFileNameGas(rawName) {
  return (rawName || "").toString().replace(/\s+/g, " ").trim().toLowerCase();
}

function sanitizeDriveFolderNameGas(rawName) {
  var s = (rawName || "").toString().replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();
  return (!s || s === "-") ? "Proyek Estimasi" : s;
}

function parseSlotDocEntriesGas(rawVal) {
  var out = [];
  if (!rawVal) return out;
  var parts = rawVal.toString().split(/\r?\n/);
  for (var i = 0; i < parts.length; i++) {
    var line = parts[i].trim();
    if (!line || line === "-") continue;
    var name = "";
    var url = "";
    var pipeIdx = line.indexOf("|http");
    if (pipeIdx > 0) {
      name = line.substring(0, pipeIdx).trim();
      url = line.substring(pipeIdx + 1).trim();
    } else if (/^https?:\/\//i.test(line)) {
      url = line;
    } else {
      var uMatch = line.match(/https?:\/\/[^\s\|\)\;]+/);
      if (uMatch) {
        url = uMatch[0];
        name = line.replace(url, "").replace(/[|\-\s]+$/, "").trim();
      } else {
        name = line;
      }
    }
    var dId = extractDriveIdFromUrlGas(url);
    out.push({
      raw: line,
      name: name,
      nameNorm: normalizeDocFileNameGas(name),
      url: url,
      driveId: dId
    });
  }
  return out;
}

function mergeSlotDocEntriesGas(existingVal, newEntries) {
  var entries = [];
  var urlIdxMap = {};
  var nameIdxMap = {};

  function addEntry(raw, preferReplaceByName) {
    var parsedList = parseSlotDocEntriesGas(raw);
    for (var p = 0; p < parsedList.length; p++) {
      var ent = parsedList[p];
      if (!ent || !ent.raw) continue;
      if (ent.url && urlIdxMap[ent.url] !== undefined) {
        var uPos = urlIdxMap[ent.url];
        if (ent.name && !entries[uPos].name) {
          entries[uPos] = ent;
          if (ent.nameNorm) nameIdxMap[ent.nameNorm] = uPos;
        }
        continue;
      }
      if (ent.nameNorm && nameIdxMap[ent.nameNorm] !== undefined) {
        var nPos = nameIdxMap[ent.nameNorm];
        var oldEnt = entries[nPos];
        // Jika entri baru membawa link Google Drive (atau mengganti nama polos tanpa link), ganti di tempat agar tidak ganda
        var newIsDrive = Boolean(ent.driveId);
        var oldIsDrive = Boolean(oldEnt && oldEnt.driveId);
        if (preferReplaceByName || (!oldEnt.url && ent.url) || (newIsDrive && !oldIsDrive)) {
          if (oldEnt.url) delete urlIdxMap[oldEnt.url];
          entries[nPos] = ent;
          if (ent.url) urlIdxMap[ent.url] = nPos;
        }
        continue;
      }
      var idx = entries.length;
      entries.push(ent);
      if (ent.url) urlIdxMap[ent.url] = idx;
      if (ent.nameNorm) nameIdxMap[ent.nameNorm] = idx;
    }
  }

  if (existingVal) addEntry(existingVal, false);
  if (newEntries && Array.isArray(newEntries)) {
    for (var j = 0; j < newEntries.length; j++) addEntry(newEntries[j], true);
  }
  var lines = [];
  for (var k = 0; k < entries.length; k++) {
    lines.push(entries[k].raw);
  }
  return lines.join("\n");
}

/**
 * Bandingkan nilai slot baru dari web terhadap nilai slot existing di Spreadsheet:
 * - Mempertahankan tautan Google Drive existing untuk berkas yang masih disimpan
 * - Mendeteksi secara tepat berkas yang dihapus (baik 1 berkas dari multi-file maupun slot yang dikosongkan total)
 */
function reconcileSlotWithExistingDriveUrlsGas(incomingVal, existingVal, isCleared) {
  var existingEntries = parseSlotDocEntriesGas(existingVal);
  if (isCleared) {
    return { value: "", removedEntries: existingEntries };
  }
  var incomingEntries = parseSlotDocEntriesGas(incomingVal);
  if (incomingEntries.length === 0) {
    return { value: "", removedEntries: existingEntries };
  }

  var existingByName = {};
  var existingByDriveId = {};
  for (var i = 0; i < existingEntries.length; i++) {
    var ex = existingEntries[i];
    if (ex.nameNorm && ex.driveId) existingByName[ex.nameNorm] = ex;
    if (ex.driveId) existingByDriveId[ex.driveId] = ex;
  }

  var keptNames = {};
  var keptDriveIds = {};
  var keptUrls = {};
  var finalLines = [];

  for (var j = 0; j < incomingEntries.length; j++) {
    var inc = incomingEntries[j];
    if (inc.nameNorm) keptNames[inc.nameNorm] = true;
    if (inc.driveId) keptDriveIds[inc.driveId] = true;
    if (inc.url) keptUrls[inc.url] = true;

    if (!inc.driveId && inc.nameNorm && existingByName[inc.nameNorm]) {
      var matchedDrive = existingByName[inc.nameNorm];
      keptDriveIds[matchedDrive.driveId] = true;
      finalLines.push((inc.name || matchedDrive.name) + "|" + matchedDrive.url);
    } else if (inc.driveId && !inc.name && existingByDriveId[inc.driveId] && existingByDriveId[inc.driveId].name) {
      var namedEx = existingByDriveId[inc.driveId];
      if (namedEx.nameNorm) keptNames[namedEx.nameNorm] = true;
      finalLines.push(namedEx.name + "|" + inc.url);
    } else {
      finalLines.push(inc.raw);
    }
  }

  var removedEntries = [];
  for (var k = 0; k < existingEntries.length; k++) {
    var oldE = existingEntries[k];
    var stillKept = false;
    if (oldE.driveId && keptDriveIds[oldE.driveId]) stillKept = true;
    if (oldE.url && keptUrls[oldE.url]) stillKept = true;
    if (oldE.nameNorm && keptNames[oldE.nameNorm]) stillKept = true;
    if (!stillKept) {
      removedEntries.push(oldE);
    }
  }

  return { value: finalLines.join("\n"), removedEntries: removedEntries };
}

/**
 * Simpan berkas ke Folder Proyek Google Drive tanpa menciptakan file duplikat dengan nama sama
 */
function upsertFileInProjectFolderGas(folder, blob) {
  var targetNorm = normalizeDocFileNameGas(blob.getName());
  if (folder && targetNorm) {
    try {
      var existingFiles = folder.getFiles();
      while (existingFiles.hasNext()) {
        var f = existingFiles.next();
        if (!f.isTrashed() && normalizeDocFileNameGas(f.getName()) === targetNorm) {
          try { f.setTrashed(true); } catch (trErr) {}
        }
      }
    } catch (scanErr) {}
  }
  var created = folder.createFile(blob);
  try {
    created.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr) {}
  return created;
}

/**
 * Daftar seluruh indeks kolom slot dokumen pada Sheet 2027 (0-based)
 */
function getDocSlotColIndicesGas() {
  return [12, 13, 14, 15, 16, 17, 18, 19, 24, 25, 26, 27, 28, 29, 30, 31, 32, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47];
}

function isDriveFolderSharedWithOtherRowsGas(sheet, excludeRowIndex, folderId) {
  if (!sheet || !folderId) return false;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  var folderColVals = sheet.getRange(2, 11, lastRow - 1, 1).getValues();
  for (var i = 0; i < folderColVals.length; i++) {
    var rNum = i + 2;
    if (excludeRowIndex > 0 && rNum === excludeRowIndex) continue;
    var otherId = extractDriveIdFromUrlGas(folderColVals[i][0]);
    if (otherId && otherId === folderId) return true;
  }
  return false;
}

/**
 * Sinkronkan isi Folder Proyek Google Drive agar 100% sesuai dengan seluruh dokumen aktif di kolom web proyek ini:
 * 1) Hapus (Trash) berkas yang dihapus di Kelola Estimasi, Edit Sales, maupun Edit Admin Kontrak
 * 2) Bersihkan berkas lama di Folder Proyek Drive yang sudah tidak ada di kolom web (melindungi berkas baris lain jika folder berbagi)
 * 3) Auto-tarik berkas aktif dari server web (hosting) jika belum tersimpan di Folder Proyek Drive
 */
function syncProjectDriveFolderWithWebSlotsGas(sheet, currentRowIndex, customerFolder, rowValues, removedDocsList, pendingUploadNames, options) {
  var summary = { trashedCount: 0, trashedNames: [], pulledCount: 0 };
  if (!customerFolder) return summary;
  var opts = options || {};
  var folderId = customerFolder.getId();
  var slotCols = getDocSlotColIndicesGas();

  var activeDriveIds = {};
  var activeFileNames = {};
  var pendingNamesMap = {};

  if (pendingUploadNames && Array.isArray(pendingUploadNames)) {
    for (var pi = 0; pi < pendingUploadNames.length; pi++) {
      var pn = normalizeDocFileNameGas(pendingUploadNames[pi]);
      if (pn) {
        pendingNamesMap[pn] = true;
        activeFileNames[pn] = true;
      }
    }
  }

  // Kumpulkan seluruh berkas aktif dari semua kolom proyek ini (Sales + Estimator + Admin Kontrak)
  for (var sc = 0; sc < slotCols.length; sc++) {
    var colI = slotCols[sc];
    var ents = parseSlotDocEntriesGas(rowValues[colI]);
    for (var ei = 0; ei < ents.length; ei++) {
      if (ents[ei].driveId) activeDriveIds[ents[ei].driveId] = true;
      if (ents[ei].nameNorm) activeFileNames[ents[ei].nameNorm] = true;
    }
  }

  // Lindungi juga berkas milik baris proyek lain jika kebetulan memakai Folder Drive yang sama
  if (sheet && sheet.getLastRow() >= 2) {
    try {
      var allRowsCount = sheet.getLastRow() - 1;
      var colCount = Math.min(sheet.getLastColumn(), HEADERS.length);
      var allVals = sheet.getRange(2, 1, allRowsCount, colCount).getValues();
      for (var ar = 0; ar < allVals.length; ar++) {
        var rNum = ar + 2;
        if (currentRowIndex > 0 && rNum === currentRowIndex) continue;
        var otherFolderId = extractDriveIdFromUrlGas(allVals[ar][10]);
        if (otherFolderId && otherFolderId === folderId) {
          for (var osc = 0; osc < slotCols.length; osc++) {
            var oCol = slotCols[osc];
            if (oCol >= allVals[ar].length) continue;
            var oEnts = parseSlotDocEntriesGas(allVals[ar][oCol]);
            for (var oei = 0; oei < oEnts.length; oei++) {
              if (oEnts[oei].driveId) activeDriveIds[oEnts[oei].driveId] = true;
              if (oEnts[oei].nameNorm) activeFileNames[oEnts[oei].nameNorm] = true;
            }
          }
        }
      }
    } catch (sibErr) {}
  }

  var trashedIdSet = {};
  var removedNameSet = {};

  // Tahap 1: Hapus eksplisit berkas yang dihapus user (removedDocsList)
  if (removedDocsList && Array.isArray(removedDocsList)) {
    for (var ri = 0; ri < removedDocsList.length; ri++) {
      var rem = removedDocsList[ri];
      if (!rem) continue;
      var remNameNorm = normalizeDocFileNameGas(rem.name);
      if (remNameNorm && !activeFileNames[remNameNorm]) {
        removedNameSet[remNameNorm] = true;
      }
      var remDriveId = (rem.driveId || extractDriveIdFromUrlGas(rem.url || "")).toString().trim();
      if (remDriveId && !activeDriveIds[remDriveId] && !trashedIdSet[remDriveId]) {
        try {
          var fById = DriveApp.getFileById(remDriveId);
          if (fById && !fById.isTrashed()) {
            var fByIdName = fById.getName();
            fById.setTrashed(true);
            trashedIdSet[remDriveId] = true;
            summary.trashedCount++;
            summary.trashedNames.push(fByIdName);
          }
        } catch (delIdErr) {}
      }
    }
  }

  // Tahap 2: Pindai seluruh file di dalam Folder Proyek Drive -> hapus yang tidak ada lagi di kolom web
  var existingFolderNames = {};
  try {
    var folderFiles = customerFolder.getFiles();
    while (folderFiles.hasNext()) {
      var drvFile = folderFiles.next();
      if (drvFile.isTrashed()) continue;
      var dId = drvFile.getId();
      var dName = drvFile.getName();
      var dNameNorm = normalizeDocFileNameGas(dName);
      var isProtected = Boolean(activeDriveIds[dId] || (dNameNorm && activeFileNames[dNameNorm]));

      if (!isProtected && (opts.exactMirror || (dNameNorm && removedNameSet[dNameNorm]))) {
        try {
          drvFile.setTrashed(true);
          trashedIdSet[dId] = true;
          summary.trashedCount++;
          summary.trashedNames.push(dName);
          continue;
        } catch (trFileErr) {}
      }
      if (dNameNorm) {
        existingFolderNames[dNameNorm] = { id: dId, url: drvFile.getUrl(), name: dName };
      }
    }
  } catch (scanFolderErr) {}

  // Tahap 3: Auto-tarik berkas aktif dari hosting web (api.php?action=file&f=...) jika belum ada di Folder Proyek Drive
  if (opts.autoPullMissing) {
    var pullBudgetCount = 0;
    var pullBudgetBytes = 0;
    var MAX_PULL_FILES = 6;
    var MAX_PULL_BYTES = 25 * 1024 * 1024;
    var pulledUrlByName = {};

    for (var pc = 0; pc < slotCols.length; pc++) {
      var pCol = slotCols[pc];
      var pEnts = parseSlotDocEntriesGas(rowValues[pCol]);
      if (pEnts.length === 0) continue;
      var slotChanged = false;
      var updatedSlotLines = [];

      for (var pei = 0; pei < pEnts.length; pei++) {
        var pEnt = pEnts[pei];
        if (!pEnt.driveId && pEnt.nameNorm && existingFolderNames[pEnt.nameNorm]) {
          // Berkas sudah ada di Folder Proyek Drive -> tautkan URL Drive di Sheet 2027
          updatedSlotLines.push((pEnt.name || existingFolderNames[pEnt.nameNorm].name) + "|" + existingFolderNames[pEnt.nameNorm].url);
          slotChanged = true;
          continue;
        }
        if (!pEnt.driveId && pEnt.nameNorm && pulledUrlByName[pEnt.nameNorm]) {
          updatedSlotLines.push(pEnt.name + "|" + pulledUrlByName[pEnt.nameNorm]);
          slotChanged = true;
          continue;
        }
        if (!pEnt.driveId && pEnt.url && /^https?:\/\//i.test(pEnt.url) && pEnt.nameNorm && !pendingNamesMap[pEnt.nameNorm] && pullBudgetCount < MAX_PULL_FILES && pullBudgetBytes < MAX_PULL_BYTES) {
          try {
            var fetchResp = UrlFetchApp.fetch(pEnt.url, { muteHttpExceptions: true, followRedirects: true });
            if (fetchResp && fetchResp.getResponseCode() === 200) {
              var blob = fetchResp.getBlob();
              var blobLen = blob.getBytes().length;
              if (blobLen > 0 && (pullBudgetBytes + blobLen) <= MAX_PULL_BYTES) {
                blob.setName(pEnt.name || "dokumen");
                var createdFromWeb = upsertFileInProjectFolderGas(customerFolder, blob);
                var createdUrl = createdFromWeb.getUrl();
                pullBudgetCount++;
                pullBudgetBytes += blobLen;
                summary.pulledCount++;
                pulledUrlByName[pEnt.nameNorm] = createdUrl;
                existingFolderNames[pEnt.nameNorm] = { id: createdFromWeb.getId(), url: createdUrl, name: pEnt.name };
                updatedSlotLines.push(pEnt.name + "|" + createdUrl);
                slotChanged = true;
                continue;
              }
            }
          } catch (pullErr) {
            Logger.log("Gagal menarik berkas web ke Drive (" + pEnt.name + "): " + pullErr);
          }
        }
        updatedSlotLines.push(pEnt.raw);
      }

      if (slotChanged) {
        rowValues[pCol] = updatedSlotLines.join("\n");
        if (pCol === 12 && rowValues[12]) {
          rowValues[11] = rowValues[12];
        }
      }
    }
  }

  return summary;
}

/**
 * Cari subfolder proyek yang SUDAH ADA di folder Sales tanpa membuat folder baru
 */
function findExistingProjectFolderGas(salesFolderId, projectName) {
  var salesFolder = null;
  if (salesFolderId) {
    try { salesFolder = DriveApp.getFolderById(salesFolderId); } catch (e1) {}
  }
  if (!salesFolder) salesFolder = getFallbackRootFolder();
  var folderName = sanitizeDriveFolderNameGas(projectName);
  try {
    var subFolders = salesFolder.getFoldersByName(folderName);
    while (subFolders.hasNext()) {
      var cand = subFolders.next();
      if (!cand.isTrashed()) return cand;
    }
  } catch (e2) {}
  return null;
}

/**
 * Hapus (Trash) seluruh berkas & folder proyek di Google Drive saat 1 baris proyek dihapus dari web
 */
function cleanupDeletedProjectDriveFolderGas(sheet, oldRowVals, reqData) {
  var result = { trashedFiles: 0, trashedFolders: 0 };
  var data = reqData || {};
  var slotCols = getDocSlotColIndicesGas();

  // Kumpulkan folder & file ID yang masih dipakai oleh baris aktif lainnya di Sheet 2027
  var stillUsedFolderIds = {};
  var stillUsedDriveIds = {};
  if (sheet && sheet.getLastRow() >= 2) {
    try {
      var remCount = sheet.getLastRow() - 1;
      var remCols = Math.min(sheet.getLastColumn(), HEADERS.length);
      var remRows = sheet.getRange(2, 1, remCount, remCols).getValues();
      for (var r = 0; r < remRows.length; r++) {
        var fId = extractDriveIdFromUrlGas(remRows[r][10]);
        if (fId) stillUsedFolderIds[fId] = true;
        for (var sc = 0; sc < slotCols.length; sc++) {
          var ci = slotCols[sc];
          if (ci >= remRows[r].length) continue;
          var ents = parseSlotDocEntriesGas(remRows[r][ci]);
          for (var ei = 0; ei < ents.length; ei++) {
            if (ents[ei].driveId) stillUsedDriveIds[ents[ei].driveId] = true;
          }
        }
      }
    } catch (remErr) {}
  }

  var salesName = ((oldRowVals && oldRowVals[3]) || data.salesName || "").toString().trim();
  var projectName = ((oldRowVals && oldRowVals[5]) || data.projectName || "").toString().trim();
  var customerName = ((oldRowVals && oldRowVals[4]) || data.customerName || "").toString().trim();
  var folderUrl = ((oldRowVals && oldRowVals[10]) || data.customerFolderUrl || "").toString().trim();
  var targetFolderId = (data.driveFolderId || extractDriveIdFromUrlGas(folderUrl) || "").toString().trim();

  var targetFolder = null;
  if (targetFolderId) {
    try {
      var fCand = DriveApp.getFolderById(targetFolderId);
      if (fCand && !fCand.isTrashed()) targetFolder = fCand;
    } catch (fErr) {}
  }
  if (!targetFolder && (projectName || customerName)) {
    var salesFolderId = getSalesFolderId(salesName);
    targetFolder = findExistingProjectFolderGas(salesFolderId, (projectName && projectName !== "-") ? projectName : customerName);
    if (targetFolder) targetFolderId = targetFolder.getId();
  }

  // Kumpulkan semua berkas milik baris yang dihapus
  var deletedDriveIds = {};
  var deletedNames = {};
  if (oldRowVals && Array.isArray(oldRowVals)) {
    for (var dc = 0; dc < slotCols.length; dc++) {
      var dCol = slotCols[dc];
      if (dCol >= oldRowVals.length) continue;
      var dEnts = parseSlotDocEntriesGas(oldRowVals[dCol]);
      for (var di = 0; di < dEnts.length; di++) {
        if (dEnts[di].driveId) deletedDriveIds[dEnts[di].driveId] = true;
        if (dEnts[di].nameNorm) deletedNames[dEnts[di].nameNorm] = true;
      }
    }
  }
  if (data.removedDocs && Array.isArray(data.removedDocs)) {
    for (var rd = 0; rd < data.removedDocs.length; rd++) {
      var rdObj = data.removedDocs[rd];
      if (!rdObj) continue;
      var rdId = (rdObj.driveId || extractDriveIdFromUrlGas(rdObj.url || "")).toString().trim();
      var rdNorm = normalizeDocFileNameGas(rdObj.name);
      if (rdId) deletedDriveIds[rdId] = true;
      if (rdNorm) deletedNames[rdNorm] = true;
    }
  }

  var trashedIds = {};
  if (targetFolder && targetFolderId) {
    var folderShared = Boolean(stillUsedFolderIds[targetFolderId]);
    try {
      var filesIter = targetFolder.getFiles();
      while (filesIter.hasNext()) {
        var fObj = filesIter.next();
        if (fObj.isTrashed()) continue;
        var curId = fObj.getId();
        if (stillUsedDriveIds[curId]) continue;
        var curNorm = normalizeDocFileNameGas(fObj.getName());
        if (!folderShared || deletedDriveIds[curId] || (curNorm && deletedNames[curNorm])) {
          try {
            fObj.setTrashed(true);
            trashedIds[curId] = true;
            result.trashedFiles++;
          } catch (tfErr) {}
        }
      }
      if (!folderShared) {
        // Jangan hapus folder root sales secara tidak sengaja
        var protectedRootIds = {};
        if (CONFIG.ROOT_FOLDER_ID) protectedRootIds[CONFIG.ROOT_FOLDER_ID] = true;
        if (CONFIG.SALES_FOLDERS) {
          for (var sk in CONFIG.SALES_FOLDERS) {
            if (CONFIG.SALES_FOLDERS.hasOwnProperty(sk) && CONFIG.SALES_FOLDERS[sk]) {
              protectedRootIds[CONFIG.SALES_FOLDERS[sk]] = true;
            }
          }
        }
        if (!protectedRootIds[targetFolderId]) {
          targetFolder.setTrashed(true);
          result.trashedFolders++;
        }
      }
    } catch (fCleanErr) {}
  }

  // Hapus juga berkas Drive eksplisit yang tidak berada di targetFolder (jika tidak dipakai baris lain)
  for (var delId in deletedDriveIds) {
    if (!deletedDriveIds.hasOwnProperty(delId)) continue;
    if (trashedIds[delId] || stillUsedDriveIds[delId]) continue;
    try {
      var extraF = DriveApp.getFileById(delId);
      if (extraF && !extraF.isTrashed()) {
        extraF.setTrashed(true);
        trashedIds[delId] = true;
        result.trashedFiles++;
      }
    } catch (exErr) {}
  }

  return result;
}

/**
 * Mendapatkan folder fallback (parent folder spreadsheet atau Root Drive)
 */
function getFallbackRootFolder() {
  if (CONFIG.ROOT_FOLDER_ID) {
    try {
      return DriveApp.getFolderById(CONFIG.ROOT_FOLDER_ID);
    } catch (e) {}
  }
  try {
    var parents = DriveApp.getFileById(CONFIG.SPREADSHEET_ID).getParents();
    if (parents.hasNext()) return parents.next();
  } catch (e2) {}
  return DriveApp.getRootFolder();
}

/**
 * Mendapatkan Folder ID Sales berdasarkan nama sales
 */
function getSalesFolderId(salesName) {
  var s = (salesName || "").toString().toLowerCase().trim();
  if (s.indexOf("rini") !== -1) {
    return CONFIG.SALES_FOLDERS["rini"];
  } else if (s.indexOf("priyo") !== -1) {
    return CONFIG.SALES_FOLDERS["priyo"];
  } else if (s.indexOf("samuel") !== -1) {
    return CONFIG.SALES_FOLDERS["samuel"];
  }
  return getFallbackRootFolder().getId();
}

/**
 * Otomatis mencari atau membuat folder proyek (berdasarkan Nama Proyek) di dalam folder sales terkait.
 * Seluruh dokumen (1 atau banyak file) untuk proyek tersebut tersimpan di dalam folder proyek yang sama.
 */
function getOrCreateProjectFolder(salesFolderId, projectName) {
  var salesFolder = null;
  if (salesFolderId) {
    try {
      salesFolder = DriveApp.getFolderById(salesFolderId);
    } catch (err1) {
      Logger.log("Folder sales (ID: " + salesFolderId + ") tidak dapat dibuka: " + err1);
    }
  }
  if (!salesFolder) {
    salesFolder = getFallbackRootFolder();
  }

  var folderName = sanitizeDriveFolderNameGas(projectName);
  try {
    var subFolders = salesFolder.getFoldersByName(folderName);
    while (subFolders.hasNext()) {
      var cand = subFolders.next();
      if (!cand.isTrashed()) return cand;
    }
    var newFolder = salesFolder.createFolder(folderName);
    try {
      newFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (e) {}
    return newFolder;
  } catch (err3) {
    Logger.log("Gagal membuat subfolder proyek: " + err3);
    return null;
  }
}

function getOrCreateCustomerFolder(salesFolderId, folderLabel) {
  return getOrCreateProjectFolder(salesFolderId, folderLabel);
}

/**
 * Normalisasi kode antrian lama (APS-PU20270001/APS-RN20270001/APS-SM20270001) ke format baru P270001/R270001/S270001
 */
function normalizeQueueCodeTo2027Gas(codeStr, salesName) {
  var s = (codeStr || "").toString().trim();
  if (!s || s === "-") return s;
  var mNew = s.match(/^([PRSLG])27(\d{4,})$/i);
  if (mNew) {
    var nSeq = String(parseInt(mNew[2], 10) || 1);
    while (nSeq.length < 4) nSeq = "0" + nSeq;
    return mNew[1].toUpperCase() + "27" + nSeq;
  }
  function mapTag(tag) {
    var t = (tag || "").toString().toUpperCase();
    if (t === "RN") return "R27";
    if (t === "PU") return "P27";
    if (t === "SM") return "S27";
    return "L27";
  }
  var m2027 = s.match(/^APS-(RN|PU|SM|SL|GN)20\d{2}(\d{1,6})$/i);
  if (m2027) {
    var seq27 = String(parseInt(m2027[2], 10) || 1);
    while (seq27.length < 4) seq27 = "0" + seq27;
    return mapTag(m2027[1]) + seq27;
  }
  var mLeg = s.match(/^APS-(RN|PU|SM|SL|GN)-?(\d{1,6})$/i);
  if (mLeg) {
    var seqL = String(parseInt(mLeg[2], 10) || 1);
    while (seqL.length < 4) seqL = "0" + seqL;
    return mapTag(mLeg[1]) + seqL;
  }
  if (salesName && /^APS-\d{1,6}$/i.test(s)) {
    var sn = (salesName || "").toString().toLowerCase();
    var pfx = sn.indexOf("rini") !== -1 ? "R27" : (sn.indexOf("priyo") !== -1 ? "P27" : (sn.indexOf("samuel") !== -1 ? "S27" : "L27"));
    var numPart = String(parseInt(s.replace(/\D+/g, ""), 10) || 1);
    while (numPart.length < 4) numPart = "0" + numPart;
    return pfx + numPart;
  }
  return s;
}

function extractQueueSeqNumberGas(codeStr) {
  var s = (codeStr || "").toString().trim();
  if (!s || s === "-") return 0;
  var m = s.match(/^[A-Za-z]27(\d+)$/i) || s.match(/^[A-Za-z]+-[A-Za-z]+20\d{2}(\d+)$/i) || s.match(/(\d+)$/);
  if (m) {
    var nVal = parseInt(m[1], 10);
    return isNaN(nVal) ? 0 : nVal;
  }
  return 0;
}

/**
 * Mencari indeks baris berdasarkan kode antrian
 */
function findRowIndexByQueue(sheet, queueCode) {
  if (!queueCode || queueCode === "-") return -1;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;

  var targetNorm = normalizeQueueCodeTo2027Gas(queueCode);
  var queueValues = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  for (var i = 0; i < queueValues.length; i++) {
    if (queueValues[i][0] && normalizeQueueCodeTo2027Gas(queueValues[i][0]) === targetNorm) {
      return i + 2;
    }
  }
  return -1;
}

/**
 * Menghasilkan kode antrian bebas tabrakan jika dua perangkat mengirim data baru bersamaan
 */
function getNextFreeQueueCode(sheet, baseQueueCode) {
  var raw = normalizeQueueCodeTo2027Gas(baseQueueCode);
  var lastRow = sheet.getLastRow();
  var usedCodes = {};
  var maxNum = 0;

  if (lastRow >= 2) {
    var colVals = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
    for (var i = 0; i < colVals.length; i++) {
      var codeStr = colVals[i][0] ? normalizeQueueCodeTo2027Gas(colVals[i][0]) : "";
      if (!codeStr || codeStr === "-") continue;
      usedCodes[codeStr] = true;
      var nVal = extractQueueSeqNumberGas(codeStr);
      if (nVal > maxNum) maxNum = nVal;
    }
  }

  var baseMatch = raw.match(/^([A-Za-z]27)(\d+)$/i) || raw.match(/^([A-Za-z]+-[A-Za-z]+20\d{2})(\d+)$/i) || raw.match(/^(.*?)(\d+)$/);
  if (baseMatch) {
    var prefix = baseMatch[1].toUpperCase();
    var origNum = parseInt(baseMatch[2], 10) || 0;
    var padLen = Math.max(4, baseMatch[2].length);
    var nextNum = Math.max(maxNum + 1, origNum + 1);
    while (true) {
      var numStr = String(nextNum);
      while (numStr.length < padLen) numStr = "0" + numStr;
      var candidate = prefix + numStr;
      if (!usedCodes[candidate]) return candidate;
      nextNum++;
    }
  }

  var fallbackPrefix = raw || "L27";
  var suffix = maxNum + 1;
  while (true) {
    var fbNum = String(suffix);
    while (fbNum.length < 4) fbNum = "0" + fbNum;
    var fbCandidate = fallbackPrefix + fbNum;
    if (!usedCodes[fbCandidate]) return fbCandidate;
    suffix++;
  }
}

/**
 * Dapatkan atau buat Sheet target
 */
function getOrCreateSheet(ss) {
  var sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
  }
  return sheet;
}

/**
 * Inisialisasi header baris pertama jika sheet kosong atau tambahkan kolom baru jika belum lengkap
 */
function setupHeadersIfEmpty(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setBackground("#20409a");
    headerRange.setFontColor("#ffffff");
    headerRange.setFontWeight("bold");
    headerRange.setFontSize(10);
    headerRange.setHorizontalAlignment("center");
    headerRange.setVerticalAlignment("middle");
    headerRange.setWrap(true);
    sheet.setRowHeight(1, 40);
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(6);

    sheet.setColumnWidth(1, 160);
    sheet.setColumnWidth(2, 120);
    sheet.setColumnWidth(3, 130);
    sheet.setColumnWidth(4, 150);
    sheet.setColumnWidth(5, 200);
    sheet.setColumnWidth(6, 220);
    sheet.setColumnWidth(7, 240);
    sheet.setColumnWidth(8, 160);
    sheet.setColumnWidth(9, 120);
    sheet.setColumnWidth(10, 150);
    sheet.setColumnWidth(11, 220);
    sheet.setColumnWidth(12, 240);
    sheet.setColumnWidth(21, 160);
    sheet.setColumnWidth(22, 150);
    sheet.setColumnWidth(25, 180);
    sheet.setColumnWidth(35, 180);
    sheet.setColumnWidth(36, 160);
    sheet.setColumnWidth(38, 180);
    sheet.setColumnWidth(39, 180);
    sheet.setColumnWidth(48, 200);
  } else {
    // Migrasi otomatis 1: jika kolom 25 masih "Revisi Desain 1", sisipkan kolom "Revisi Desain 0" sebelum kolom 25
    try {
      if (sheet.getLastColumn() >= 25) {
        var col25Val = (sheet.getRange(1, 25).getValue() || "").toString().trim().toLowerCase();
        if (col25Val === "revisi desain 1") {
          sheet.insertColumnBefore(25);
          var newRev0Hdr = sheet.getRange(1, 25);
          newRev0Hdr.setValue("Revisi Desain 0");
          newRev0Hdr.setBackground("#20409a");
          newRev0Hdr.setFontColor("#ffffff");
          newRev0Hdr.setFontWeight("bold");
          newRev0Hdr.setFontSize(10);
          newRev0Hdr.setHorizontalAlignment("center");
          newRev0Hdr.setVerticalAlignment("middle");
          newRev0Hdr.setWrap(true);
          sheet.setColumnWidth(25, 180);
        }
      }
    } catch (migErr) {}

    // Migrasi otomatis 2: jika kolom 39 masih "Revisi Penawaran 1", sisipkan kolom "Revisi Penawaran 0" sebelum kolom 39
    try {
      if (sheet.getLastColumn() >= 39) {
        var col39Val = (sheet.getRange(1, 39).getValue() || "").toString().trim().toLowerCase();
        if (col39Val === "revisi penawaran 1") {
          sheet.insertColumnBefore(39);
          var newQRev0Hdr = sheet.getRange(1, 39);
          newQRev0Hdr.setValue("Revisi Penawaran 0");
          newQRev0Hdr.setBackground("#20409a");
          newQRev0Hdr.setFontColor("#ffffff");
          newQRev0Hdr.setFontWeight("bold");
          newQRev0Hdr.setFontSize(10);
          newQRev0Hdr.setHorizontalAlignment("center");
          newQRev0Hdr.setVerticalAlignment("middle");
          newQRev0Hdr.setWrap(true);
          sheet.setColumnWidth(39, 180);
        }
      }
    } catch (migErr2) {}

    var curCols = sheet.getLastColumn();
    if (curCols < HEADERS.length) {
      var missingCount = HEADERS.length - curCols;
      var missingHeaders = HEADERS.slice(curCols);
      var newHdrRange = sheet.getRange(1, curCols + 1, 1, missingCount);
      newHdrRange.setValues([missingHeaders]);
      newHdrRange.setBackground("#20409a");
      newHdrRange.setFontColor("#ffffff");
      newHdrRange.setFontWeight("bold");
      newHdrRange.setFontSize(10);
      newHdrRange.setHorizontalAlignment("center");
      newHdrRange.setVerticalAlignment("middle");
      newHdrRange.setWrap(true);
      for (var c = curCols + 1; c <= HEADERS.length; c++) {
        sheet.setColumnWidth(c, 180);
      }
    }
  }
}

/**
 * Format baris data
 */
function formatDataRow(sheet, rowIndex) {
  try {
    var range = sheet.getRange(rowIndex, 1, 1, HEADERS.length);
    range.setFontFamily("Plus Jakarta Sans, Arial, sans-serif");
    range.setFontSize(9);
    range.setVerticalAlignment("middle");

    applyPlainTextDateFormat(sheet, rowIndex);

    if (rowIndex % 2 === 0) {
      range.setBackground("#f8fafc");
    } else {
      range.setBackground("#ffffff");
    }

    sheet.getRange(rowIndex, 2).setFontFamily("JetBrains Mono, monospace").setFontWeight("bold").setFontColor("#1e3a8a");
  } catch (e) {}
}

/**
 * Handle Simpan File CSV Langsung ke Drive
 */
function handleSaveCsvToDrive(data) {
  var targetFolder = null;
  var targetFolderId = (data.folderId || CONFIG.ROOT_FOLDER_ID || "").toString().trim();
  if (targetFolderId) {
    try {
      targetFolder = DriveApp.getFolderById(targetFolderId);
    } catch (fErr) {}
  }
  if (!targetFolder) {
    targetFolder = getFallbackRootFolder();
    targetFolderId = targetFolder.getId();
  }
  var cleanB64 = data.fileData;
  if (cleanB64.indexOf("base64,") !== -1) {
    cleanB64 = cleanB64.split("base64,")[1];
  }
  var csvBytes = Utilities.base64Decode(cleanB64);
  var csvBlob = Utilities.newBlob(csvBytes, data.mimeType || "text/csv", data.fileName || "Antrian_Gambar_Estimator.csv");
  var createdCsv = targetFolder.createFile(csvBlob);
  try {
    createdCsv.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shErr) {}
  
  return createJsonResponse({
    status: "success",
    message: "File CSV berhasil disimpan ke Google Drive!",
    fileId: createdCsv.getId(),
    fileUrl: createdCsv.getUrl(),
    folderId: targetFolderId
  });
}

/**
 * Handle Simpan Massal (Batch Save)
 */
function handleBatchSave(records, actorUsername, actorKey, deviceInfo) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = getOrCreateSheet(ss);
  setupHeadersIfEmpty(sheet);

  var updatedCount = 0;
  var insertedCount = 0;

  for (var r = 0; r < records.length; r++) {
    var item = records[r];
    var qCode = normalizeQueueCodeTo2027Gas(item.queueCode || "", item.salesName || "");
    var existingIdx = findRowIndexByQueue(sheet, qCode);
    var isNewItem = (item.isNewInsert === true || item.isNewInsert === "true");
    if (existingIdx > 0 && isNewItem) {
      qCode = getNextFreeQueueCode(sheet, qCode);
      existingIdx = -1;
    }

    var qNoVal = (item.quoteNumber || "-").toString().trim() || "-";
    var rowVals = [
      formatGasDateTimeDMY(item.uploadDateTime || new Date()),
      qCode,
      formatGasDateTimeDMY(item.uploadDateTime || new Date()) || "-",
      item.salesName || "-",
      item.customerName || "-",
      item.projectName || "-",
      item.scopeOfWork || "-",
      item.projectMaterial || "-",
      formatGasDateDMY(item.requestDeadline || "-") || "-",
      item.sourceDesc || "-",
      item.customerFolderUrl || "-",
      normalizeMultiDocCellValueGas(item.docsText) || normalizeMultiDocCellValueGas(item.extraImg1) || item.customerFolderUrl || "-",
      normalizeMultiDocCellValueGas(item.extraImg1),
      normalizeMultiDocCellValueGas(item.extraImg2),
      normalizeMultiDocCellValueGas(item.extraImg3),
      normalizeMultiDocCellValueGas(item.extraImg4),
      normalizeMultiDocCellValueGas(item.extraImg5),
      normalizeMultiDocCellValueGas(item.extraImg6),
      normalizeMultiDocCellValueGas(item.extraImg7),
      normalizeMultiDocCellValueGas(item.extraImg8),
      item.status || "Masih Antrian Gambar",
      item.estimatorName || "(Belum dipilih)",
      formatGasDateDMY(item.estimateStartDate || "-") || "-",
      formatGasDateDMY(item.estimateEndDate || "-") || "-",
      normalizeMultiDocCellValueGas(item.revGambar0),
      normalizeMultiDocCellValueGas(item.revGambar1),
      normalizeMultiDocCellValueGas(item.revGambar2),
      normalizeMultiDocCellValueGas(item.revGambar3),
      normalizeMultiDocCellValueGas(item.revGambar4),
      normalizeMultiDocCellValueGas(item.revGambar5),
      normalizeMultiDocCellValueGas(item.revGambar6),
      normalizeMultiDocCellValueGas(item.revGambar7),
      normalizeMultiDocCellValueGas(item.revGambar8),
      item.estimatorNotes || "-",
      qNoVal,
      normalizeQuoteStatusGas(item.quoteStatus),
      item.quoteNotes || "-",
      qNoVal,
      normalizeMultiDocCellValueGas(item.quoteRev0),
      normalizeMultiDocCellValueGas(item.quoteRev1),
      normalizeMultiDocCellValueGas(item.quoteRev2),
      normalizeMultiDocCellValueGas(item.quoteRev3),
      normalizeMultiDocCellValueGas(item.quoteRev4),
      normalizeMultiDocCellValueGas(item.quoteRev5),
      normalizeMultiDocCellValueGas(item.quoteRev6),
      normalizeMultiDocCellValueGas(item.quoteRev7),
      normalizeMultiDocCellValueGas(item.quoteRev8),
      normalizeMultiDocCellValueGas(item.quoteFinalDoc),
      item.salesNotes || "",
      JSON.stringify(mergeNotesHistoryGas([], item.salesNotesHistory)),
      JSON.stringify(mergeNotesHistoryGas([], item.estimatorNotesHistory)),
      JSON.stringify(mergeNotesHistoryGas([], item.unifiedChatHistory))
    ];

    if (existingIdx > 0) {
      applyPlainTextDateFormat(sheet, existingIdx);
      sheet.getRange(existingIdx, 1, 1, rowVals.length).setValues([rowVals]);
      formatDataRow(sheet, existingIdx);
      updatedCount++;
    } else {
      var nextRowIdx = sheet.getLastRow() + 1;
      applyPlainTextDateFormat(sheet, nextRowIdx);
      sheet.getRange(nextRowIdx, 1, 1, rowVals.length).setValues([rowVals]);
      formatDataRow(sheet, nextRowIdx);
      insertedCount++;
    }
  }

  appendOnlineHistory(
    ss,
    actorUsername || "Sistem",
    actorKey || "-",
    deviceInfo || "-",
    "SINKRON_MASSAL",
    "-",
    records.length + " baris data proyek",
    "Berhasil",
    "Inserted: " + insertedCount + ", Updated: " + updatedCount
  );

  return createJsonResponse({
    status: "success",
    message: "Berhasil sinkronisasi massal (" + insertedCount + " baru, " + updatedCount + " diperbarui).",
    inserted: insertedCount,
    updated: updatedCount
  });
}

/**
 * Lengkapi nama berkas asli dari Google Drive untuk sel yang hanya berisi tautan Drive polos
 * (menggunakan CacheService agar cepat dan tidak membebani kuota DriveApp)
 */
function enrichSlotDocNamesFromDriveGas(rawVal, lookupState) {
  if (!rawVal) return "";
  var s = rawVal.toString().trim();
  if (!s || s === "-") return "";
  var lines = s.split(/\r?\n/);
  var cache = null;
  try { cache = CacheService.getScriptCache(); } catch (cErr) {}
  var out = [];
  var hasNamed = false;
  for (var i = 0; i < lines.length; i++) {
    var ln = lines[i].trim();
    if (!ln || ln === "-") continue;
    if (ln.indexOf("|http") > 0) {
      hasNamed = true;
      out.push(ln);
      continue;
    }
    var mId = ln.match(/\/file\/d\/([a-zA-Z0-9_\-]+)/) || ln.match(/[?&]id=([a-zA-Z0-9_\-]+)/);
    if (mId && mId[1] && /^https?:\/\//i.test(ln)) {
      var fId = mId[1];
      var resolvedName = "";
      try {
        if (cache) resolvedName = cache.get("drvfn_" + fId) || "";
      } catch (cgErr) {}
      if (!resolvedName && lookupState && lookupState.count < 25) {
        lookupState.count++;
        try {
          var drvFile = DriveApp.getFileById(fId);
          if (drvFile) {
            resolvedName = String(drvFile.getName() || "").replace(/[|\r\n]+/g, " ").trim();
            if (resolvedName && cache) {
              try { cache.put("drvfn_" + fId, resolvedName, 21600); } catch (cpErr) {}
            }
          }
        } catch (dErr) {}
      }
      if (resolvedName) {
        hasNamed = true;
        out.push(resolvedName + "|" + ln);
      } else {
        out.push(ln);
      }
    } else {
      if (!/^https?:\/\//i.test(ln)) hasNamed = true;
      out.push(ln);
    }
  }
  if (hasNamed) {
    out = out.filter(function(item) { return !/^https?:\/\//i.test(item); });
  }
  return out.join("\n");
}

/**
 * Ambil seluruh data baris sheet sebagai JSON
 */
function getAllRowsAsJSON(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  var lastCol = Math.min(sheet.getLastColumn(), HEADERS.length);
  var values = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var records = [];
  var drvLookupState = { count: 0 };

  for (var i = 0; i < values.length; i++) {
    var v = values[i];
    var qNoSheet = (v[34] && v[34].toString() !== "-") ? v[34].toString() : (v[37] ? v[37].toString() : (v[34] ? v[34].toString() : ""));
    var rawQueueVal = v[1] ? v[1].toString().trim() : "";
    var normQueueVal = normalizeQueueCodeTo2027Gas(rawQueueVal, v[3]);
    if (rawQueueVal && normQueueVal && normQueueVal !== rawQueueVal) {
      try { sheet.getRange(i + 2, 2).setValue(normQueueVal); } catch (eQ) {}
    }
    records.push({
      id: "REC-" + (i + 1),
      uploadDateTime: formatGasDateTimeDMY(v[0] || v[2] || ""),
      queueCode: normQueueVal,
      salesName: v[3] ? v[3].toString() : "",
      customerName: v[4] ? v[4].toString() : "",
      projectName: v[5] ? v[5].toString() : "",
      scopeOfWork: v[6] ? v[6].toString() : "",
      projectMaterial: v[7] ? v[7].toString() : "",
      requestDeadline: formatGasDateDMY(v[8]),
      sourceDesc: v[9] ? v[9].toString() : "",
      customerFolderUrl: v[10] ? v[10].toString() : "",
      docsText: v[11] ? v[11].toString() : "",
      extraImg1: enrichSlotDocNamesFromDriveGas(v[12], drvLookupState),
      extraImg2: enrichSlotDocNamesFromDriveGas(v[13], drvLookupState),
      extraImg3: enrichSlotDocNamesFromDriveGas(v[14], drvLookupState),
      extraImg4: enrichSlotDocNamesFromDriveGas(v[15], drvLookupState),
      extraImg5: enrichSlotDocNamesFromDriveGas(v[16], drvLookupState),
      extraImg6: enrichSlotDocNamesFromDriveGas(v[17], drvLookupState),
      extraImg7: enrichSlotDocNamesFromDriveGas(v[18], drvLookupState),
      extraImg8: enrichSlotDocNamesFromDriveGas(v[19], drvLookupState),
      status: v[20] ? v[20].toString() : "Masih Antrian Gambar",
      estimatorName: v[21] ? v[21].toString() : "",
      estimateStartDate: formatGasDateDMY(v[22]),
      estimateEndDate: formatGasDateDMY(v[23]),
      revGambar0: enrichSlotDocNamesFromDriveGas(v[24], drvLookupState),
      revGambar1: enrichSlotDocNamesFromDriveGas(v[25], drvLookupState),
      revGambar2: enrichSlotDocNamesFromDriveGas(v[26], drvLookupState),
      revGambar3: enrichSlotDocNamesFromDriveGas(v[27], drvLookupState),
      revGambar4: enrichSlotDocNamesFromDriveGas(v[28], drvLookupState),
      revGambar5: enrichSlotDocNamesFromDriveGas(v[29], drvLookupState),
      revGambar6: enrichSlotDocNamesFromDriveGas(v[30], drvLookupState),
      revGambar7: enrichSlotDocNamesFromDriveGas(v[31], drvLookupState),
      revGambar8: enrichSlotDocNamesFromDriveGas(v[32], drvLookupState),
      estimatorNotes: v[33] ? v[33].toString() : "",
      quoteNumber: qNoSheet,
      quoteStatus: normalizeQuoteStatusGas(v[35]),
      quoteNotes: v[36] ? v[36].toString() : "",
      quoteRev0: enrichSlotDocNamesFromDriveGas(v[38], drvLookupState),
      quoteRev1: enrichSlotDocNamesFromDriveGas(v[39], drvLookupState),
      quoteRev2: enrichSlotDocNamesFromDriveGas(v[40], drvLookupState),
      quoteRev3: enrichSlotDocNamesFromDriveGas(v[41], drvLookupState),
      quoteRev4: enrichSlotDocNamesFromDriveGas(v[42], drvLookupState),
      quoteRev5: enrichSlotDocNamesFromDriveGas(v[43], drvLookupState),
      quoteRev6: enrichSlotDocNamesFromDriveGas(v[44], drvLookupState),
      quoteRev7: enrichSlotDocNamesFromDriveGas(v[45], drvLookupState),
      quoteRev8: enrichSlotDocNamesFromDriveGas(v[46], drvLookupState),
      quoteFinalDoc: enrichSlotDocNamesFromDriveGas(v[47], drvLookupState),
      salesNotes: v[48] ? v[48].toString() : "",
      salesNotesHistory: parseNotesHistoryJsonGas(v[49]),
      estimatorNotesHistory: parseNotesHistoryJsonGas(v[50]),
      unifiedChatHistory: parseNotesHistoryJsonGas(v[51])
    });
  }
  return records;
}

/**
 * Helper JSON Response
 */
function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
