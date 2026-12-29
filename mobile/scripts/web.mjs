// Packs the web page one folder up (page, engine, model, demo picture, typeface) into a single string, so the app works without a network.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const at = p => new URL(p, import.meta.url), read = p => readFileSync(at('../../' + p), 'utf8'), b64 = p => readFileSync(at(p)).toString('base64');
let html = read('index.html'), app = read('app.js');
const swap = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${String(a).slice(0, 60)}`); return s.replace(a, () => b) };

// inside an app there is no browser to talk about
for (const [a, b] of [
  ["'相機沒有開啟。請在瀏覽器裡允許這個網站使用相機，再按一次；也可以按「選照片」。'", "'相機沒有開啟。請到手機的「設定」找到數藥仔，允許使用相機，再回來按「數藥」。也可以按「選照片」。'"],
  ['這個瀏覽器太舊，跑不動辨識模型。請更新系統或改用新版的 Chrome、Safari。', '這支手機的系統太舊，跑不動辨識模型。請更新系統（Android 請另外更新「Android System WebView」）。'],
  ['這個瀏覽器不讓網頁存資料，紀錄沒有存下來。', '手機空間不足，紀錄沒有存下來。'],
  [/'demo\.jpg\?v=\d+'/, `'data:image/jpeg;base64,${b64('../../demo.jpg')}'`],
]) app = a instanceof RegExp ? (a.test(app) ? app.replace(a, () => b) : (() => { throw new Error('no demo picture') })()) : swap(app, a, b);
for (const [a, b] of [
  ['顆數、時間和小圖會留在這個瀏覽器裡。', '顆數、時間和小圖會留在這支手機裡。'],
  ['url(overpass.woff2)', `url(data:font/woff2;base64,${b64('../../overpass.woff2')})`],
  ['這是原型，數量請務必再由人核對一次', '數量請務必再由人核對一次'],
  ['</style>\n</head>', ':root{--bot:0px}*{-webkit-tap-highlight-color:transparent}.app,.how,.care,label,button{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n</style>\n</head>'],
]) html = swap(html, a, b);
html = html.replace(' target="_blank" rel="noopener"', '').replace(/<link [^>]*>\n/g, '').replace(/<meta name="(robots|theme-color|apple-mobile-web-app-title|description)"[^>]*>\n/g, '');

const bridge = `{
  // what the phone shell and the page tell each other
  const tell = m => window.ReactNativeWebView.postMessage(m); let away = false, was = false;
  Object.defineProperty(navigator, 'vibrate', { value: () => { tell('tick'); return true } });
  window.shell = {
    back() { if (!counter.back()) tell('leave') },
    away() { if (counter.mode === 'camera') { away = true; counter.close() } },
    here() { if (away) { away = false; counter.open() } },
  };
  addEventListener('mode', () => { const on = counter.mode === 'camera'; if (on !== was) { was = on; tell(on ? 'awake' : 'rest') } });
  addEventListener('engine', () => tell('ready'));
}`;
const code = [bridge, read('engine.js'), read('model.js'), app].map(s => `<script>\n${s.replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
html = html.replace(/<script src="engine\.js[^]*<\/script>\n(?=<\/body>)/, () => code + '\n');
if (/<script src|<link|src="https?:|demo\.jpg/.test(html)) throw new Error('something still loads from outside');
mkdirSync(at('../web'), { recursive: true });
writeFileSync(at('../web/page.ts'), '// made by scripts/web.mjs\nexport default ' + JSON.stringify(html) + ';\n');
console.log('page packed:', Math.round(html.length / 1024), 'KB');
