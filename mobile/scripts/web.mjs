// Packs the web page one folder up (page, engine, model, demo picture, font) into a single string, so the app works without a network.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const at = p => new URL(p, import.meta.url), read = p => readFileSync(at('../../' + p), 'utf8'), b64 = p => readFileSync(at(p)).toString('base64');
let html = read('index.html'), app = read('app.js');
const swap = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${String(a).slice(0, 60)}`); return s.replace(a, () => b) };

// inside an app there is no browser to talk about
for (const [a, b] of [
  ["'相機沒有開啟。請在瀏覽器裡允許這個網站使用相機，再按一次；或按「拍照」，拍好就會數。'", "'相機沒有開啟。請到手機的「設定」找到數藥仔，允許使用相機，再回來按一次。也可以按「選照片」。'"],
  ['這個瀏覽器太舊，跑不動辨識模型。請更新系統或改用新版的 Chrome、Safari。', '這支手機的系統太舊，跑不動辨識模型。請更新系統（Android 請另外更新「Android System WebView」）。'],
  ['這個瀏覽器不讓網頁存資料，紀錄沒有存下來。', '手機空間不足，紀錄沒有存下來。'],
  [/'demo\.jpg\?v=\d+'/, `'data:image/jpeg;base64,${b64('../../demo.jpg')}'`],
]) app = a instanceof RegExp ? (a.test(app) ? app.replace(a, () => b) : (() => { throw new Error('no demo picture') })()) : swap(app, a, b);
for (const [a, b] of [
  ['日期、顆數和照片會留在這個瀏覽器裡。', '日期、顆數和照片會留在這支手機裡。'],
  ['這是原型，數量請務必再由人核對一次', '數量請務必再由人核對一次'],
  ['</style>\n</head>', `@font-face{font-family:Rubik;font-weight:500 600;src:url(data:font/woff2;base64,${b64('../assets/rubik.woff2')}) format('woff2')}\n:root{--bot:0px}.in{padding-bottom:calc(40px + var(--bot))}*{-webkit-tap-highlight-color:transparent}.top,.b,.tag,.cap,.how,.care,label,button{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n</style>\n</head>`],
]) html = swap(html, a, b);
html = html.replace(' target="_blank" rel="noopener"', '').replace(/<link [^>]*>\n/g, '').replace(/<meta name="(robots|apple-mobile-web-app-title|description)"[^>]*>\n/g, '');

const bridge = `{
  // what the phone shell and the page tell each other
  const $ = id => document.getElementById(id), tell = m => window.ReactNativeWebView.postMessage(m), shown = id => !$(id).hidden, cam = () => shown('stop') && !!$('vid').srcObject;
  Object.defineProperty(navigator, 'vibrate', { value: () => { tell('tick'); return true } });
  let away = false, was = false, allowed = !/Android/.test(navigator.userAgent);
  $('fp').addEventListener('click', e => { if (!allowed) { e.preventDefault(); tell('camera') } }); // Android ignores 拍照 until the app itself may use the camera
  window.shell = {
    back() { if (shown('mFix')) $('nofix').click(); else if (shown('mHold')) $('again').click(); else if (shown('stop')) $('stop').click(); else tell('leave') },
    away() { if (cam()) { away = true; $('stop').click() } },
    camera(ok) { allowed = ok; if (ok && navigator.userActivation?.isActive !== false) $('fp').click(); else if (ok) { $('msg').hidden = false; $('msg').textContent = '可以拍照了，請再按一次「拍照」。' } else { $('msg').hidden = false; $('msg').textContent = '要拍照，請到手機的「設定」允許數藥仔使用相機。也可以按「選照片」。' } },
    here() { if (away) { away = false; $('cam').click() } },
  };
  new MutationObserver(() => { const on = cam(); if (on !== was) { was = on; tell(on ? 'awake' : 'rest') } }).observe($('stop'), { attributes: true, attributeFilter: ['hidden'] });
  $('vid').addEventListener('playing', () => { if ($('vid').srcObject) try { localStorage.setItem('camera', 'yes') } catch { } });
  // once the camera has been used, later starts go straight to it
  const ready = new MutationObserver(() => { if (!$('cam').disabled) { ready.disconnect(); let ok = false; try { ok = localStorage.getItem('camera') === 'yes' } catch { } if (ok && shown('cam')) $('cam').click(); tell('ready') } });
  ready.observe($('cam'), { attributes: true, attributeFilter: ['disabled'] });
}`;
const code = [bridge, read('engine.js'), read('model.js'), app].map(s => `<script>\n${s.replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
html = html.replace(/<script src="engine\.js[^]*<\/script>\n(?=<\/body>)/, () => code + '\n');
if (/<script src|<link|src="https?:|demo\.jpg/.test(html)) throw new Error('something still loads from outside');
mkdirSync(at('../web'), { recursive: true });
writeFileSync(at('../web/page.ts'), '// made by scripts/web.mjs\nexport default ' + JSON.stringify(html) + ';\n');
console.log('page packed:', Math.round(html.length / 1024), 'KB');
