// 數藥仔「勘誤」收件口：把 App 傳來的照片存進「數藥仔勘誤」資料夾。
// 只能存，不能讀、不能列出、不能刪。權限只到這支程式自己建立的檔案。
const FOLDER = '數藥仔勘誤', PER_DAY = 300, MAX_BYTES = 8 * 1024 * 1024;

function doGet() { return reply({ ok: true, name: FOLDER }); }

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    const right = whole(q.right), app = whole(q.app), id = String(q.id || '');
    if (right === null || app === null || !/^[a-z0-9]{8,16}$/.test(id)) return reply({ ok: false, why: 'bad' });
    if (typeof q.img !== 'string' || q.img.length > MAX_BYTES * 4 / 3 + 8) return reply({ ok: false, why: 'big' });
    const bytes = Utilities.base64Decode(q.img), n = bytes.length;
    const jpg = n > 1000 && (bytes[0] & 255) === 0xFF && (bytes[1] & 255) === 0xD8 && (bytes[n - 2] & 255) === 0xFF && (bytes[n - 1] & 255) === 0xD9;
    if (!jpg) return reply({ ok: false, why: 'bad' });

    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const p = PropertiesService.getScriptProperties(), now = new Date();
      const day = Utilities.formatDate(now, 'Asia/Taipei', 'yyyyMMdd');
      const seen = JSON.parse(p.getProperty('today') || '{}');
      if (seen.day !== day) { seen.day = day; seen.n = 0; seen.ids = []; }
      if (seen.ids.indexOf(id) >= 0) return reply({ ok: true, again: true });
      if (seen.n >= PER_DAY) return reply({ ok: false, why: 'full' });
      const name = Utilities.formatDate(now, 'Asia/Taipei', 'yyyyMMdd-HHmmss') + '_正確' + right + '_算成' + app + '_' + id + '.jpg';
      Drive.Files.create({ name: name, parents: [folder(p)] }, Utilities.newBlob(bytes, 'image/jpeg', name), { fields: 'id' });
      seen.n++; seen.ids = seen.ids.concat(id).slice(-300); p.setProperty('today', JSON.stringify(seen));
    } finally { lock.releaseLock(); }
    return reply({ ok: true });
  } catch (err) { console.error(err); return reply({ ok: false, why: 'error' }); }
}

function folder(p) {
  const id = p.getProperty('folder');
  if (id) try { if (!Drive.Files.get(id, { fields: 'trashed' }).trashed) return id; } catch (err) { }
  const f = Drive.Files.create({ name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }, null, { fields: 'id' });
  p.setProperty('folder', f.id); return f.id;
}
function whole(v) { return typeof v === 'number' && v >= 0 && v <= 999 && Math.floor(v) === v ? v : null; }
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
