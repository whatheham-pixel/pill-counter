{
const $ = id => document.getElementById(id);
const stage = $('stage'), pic = $('pic'), vid = $('vid'), over = $('over');
const pc = pic.getContext('2d'), oc = over.getContext('2d');
const grab = document.createElement('canvas'), gc = grab.getContext('2d', { willReadFrequently: true });
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('pill.' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('pill.' + k, JSON.stringify(v)); return true } catch { return false } } };

// ---------- state ----------
let mode = 'demo';          // demo | camera | video | hold
let engine = null, busy = false, stream = null, demo = null, heldFrom = 'demo';
let side = LIVE;             // long side fed to the model; follows pill size and phone speed
let hist = [], times = [], ms = 0, wasStable = false, loopId = 0;
let held = { img: null, zoom: 1, dets: [], odd: [], undo: [], live: 0 };
let batches = store.get('batches', []);
$('goal').value = store.get('goal', ''); $('sens').value = store.get('sens', 50);
// slider 0..100 -> score threshold; 50 is the value tuned on test photos
const thr = () => { const s = +$('sens').value / 100; return Math.exp(Math.log(TH) + (0.5 - s) * 2 * 1.1) };

// ---------- geometry: the model sees exactly what the stage shows ----------
const box = () => [stage.clientWidth, stage.clientHeight];
function cover(sw, sh) { const [w, h] = box(), k = Math.max(w / sw, h / sh); return [(sw - w / k) / 2, (sh - h / k) / 2, w / k, h / k] }
function whole(sw, sh) { const [w, h] = box(), k = Math.min(w / sw, h / sh); return [(1 - sw * k / w) / 2, (1 - sh * k / h) / 2, sw * k / w, sh * k / h] } // where an uncropped clip sits, 0..1
function shotOf(g, W, H) { // the camera fills the stage; a recorded clip is shown whole, so nothing is cut off
  if (mode !== 'video') return g.drawImage(vid, ...cover(vid.videoWidth, vid.videoHeight), 0, 0, W, H);
  const [x, y, w, h] = whole(vid.videoWidth, vid.videoHeight); g.fillStyle = '#0f37ab'; g.fillRect(0, 0, W, H); g.drawImage(vid, x * W, y * H, w * W, h * H);
}
const zoom = () => { if (mode !== 'video' || !vid.videoWidth) return 1; const [w, h] = box(), [, , a, b] = whole(vid.videoWidth, vid.videoHeight); return Math.max(w, h) / Math.max(a * w, b * h) };
function inputSize(long) { const [w, h] = box(), k = long / Math.max(w, h), r = v => Math.max(96, Math.round(v * k / 32) * 32); return [r(w), r(h)] }
function fit() { const d = Math.min(3, devicePixelRatio || 1), [w, h] = box(); for (const c of [over]) { c.width = w * d; c.height = h * d } if (mode === 'hold') drawHold(); else if (mode === 'demo') drawDemo(performance.now()) }

// ---------- sources ----------
function drawDemo(t) {
  if (!demo) return; const d = Math.min(2, devicePixelRatio || 1), [w, h] = box();
  if (pic.width !== Math.round(w * d) || pic.height !== Math.round(h * d)) { pic.width = Math.round(w * d); pic.height = Math.round(h * d) }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, a = still ? 0 : t / 5200;
  const [, , cw, ch] = cover(demo.width, demo.height), z = .93, sw = cw * z, sh = ch * z;
  const x = (demo.width - sw) * (.5 + .5 * Math.sin(a) * Math.min(1, 26 / Math.max(1, (demo.width - sw) / 2))), y = (demo.height - sh) * (.5 + .5 * Math.cos(a * .8) * Math.min(1, 26 / Math.max(1, (demo.height - sh) / 2)));
  pc.drawImage(demo, x, y, sw, sh, 0, 0, pic.width, pic.height);
}
function take(long) { // current frame -> RGBA at model size
  const [w, h] = inputSize(long); if (grab.width !== w || grab.height !== h) { grab.width = w; grab.height = h }
  gc.imageSmoothingQuality = 'medium';
  if (mode === 'demo') gc.drawImage(pic, 0, 0, w, h);
  else if (mode === 'hold') gc.drawImage(held.img, 0, 0, w, h);
  else shotOf(gc, w, h);
  return gc.getImageData(0, 0, w, h);
}

// ---------- one product at a time: every pill in view must agree on size and colour ----------
const far = (p, i, c) => Math.hypot(p[i] - c[0], p[i + 1] - c[1], p[i + 2] - c[2]);
function agree(c) { // c: candidates down to thr*LOW -> { keep, odd }
  const t = thr(), T = Math.max(SURE, t), sure = c.filter(p => p[5] >= T), area = p => p[2] * p[3];
  if (sure.length < 3) return { keep: c.filter(p => p[5] >= t), odd: [] };
  const m = median(sure.map(area)), mid = i => [0, 1, 2].map(k => median(sure.map(p => p[i + k]))), pill = mid(6), back = mid(9);
  const spread = median(sure.map(p => far(p, 6, pill))), contrast = Math.hypot(...pill.map((v, k) => v - back[k])), keep = [], odd = [];
  for (const p of c) {
    const q = area(p) / m, fit = q > FIT[0] && q < FIT[1], near = q > NEAR[0] && q < NEAR[1], d = far(p, 6, pill), same = d < Math.max(16, 3 * spread) && (contrast < 20 || d < far(p, 6, back));
    if (fit && p[5] >= T || fit && same && p[5] >= t || near && same && p[5] >= t * LOW) keep.push(p); else if (!fit && p[5] >= T) odd.push(p);
  }
  return { keep, odd };
}

// ---------- evidence over several looks: a pill must be seen again and again ----------
const apart = (p, q) => { const dx = p[0] - q[0], dy = p[1] - q[1], c = Math.cos(p[4]), s = Math.sin(p[4]); return Math.hypot((dx * c + dy * s) / p[2], (-dx * s + dy * c) / p[3]) };
function pair(A, B, max) { // greedy nearest match, in units of pill size
  const L = []; A.forEach((a, i) => B.forEach((b, j) => { const r = Math.max(a[2], b[2]) * 1.5; if (Math.abs(a[0] - b[0]) < r && Math.abs(a[1] - b[1]) < r) { const d = Math.max(apart(a, b), apart(b, a)); if (d < max) L.push([d, i, j]) } }));
  L.sort((x, y) => x[0] - y[0]); const u = new Set, v = new Set, out = []; for (const [, i, j] of L) if (!u.has(i) && !v.has(j)) { u.add(i); v.add(j); out.push([i, j]) } return out;
}
let tracks = []; // stage-relative pills with a running score, colours as last seen
function follow(c, w, h) { // candidates of this frame -> candidates with steadied scores, same units
  const S = Math.max(w, h), n = c.map(p => [p[0] / S, p[1] / S, p[2] / S, p[3] / S, p[4], p[5], ...p.slice(6)]), first = pair(tracks, n, 1.1);
  if (first.length > 2) { const dx = median(first.map(([i, j]) => n[j][0] - tracks[i][0])), dy = median(first.map(([i, j]) => n[j][1] - tracks[i][1])); for (const t of tracks) { t[0] += dx; t[1] += dy } } // hand shake moves everything together
  const m = first.length > 2 ? pair(tracks, n, .8) : first, used = new Set, A = .3, next = [];
  const got = new Map(m.map(([i, j]) => (used.add(j), [i, j])));
  tracks.forEach((t, i) => { if (got.has(i)) { const q = n[got.get(i)]; next.push([q[0], q[1], t[2] * .6 + q[2] * .4, t[3] * .6 + q[3] * .4, q[4], t[5] * (1 - A) + q[5] * A, ...q.slice(6)]) } else if (t[5] * (1 - A) > .12) next.push([...t.slice(0, 5), t[5] * (1 - A), ...t.slice(6)]) });
  n.forEach((q, j) => { if (!used.has(j)) next.push([...q.slice(0, 5), q[5] * (tracks.length ? A : 1), ...q.slice(6)]) });
  tracks = next; return tracks.map(t => [t[0] * S, t[1] * S, t[2] * S, t[3] * S, ...t.slice(4)]);
}

// ---------- live loop: always the newest frame, never a queue ----------
async function tick(t) {
  if (mode === 'hold') return;
  if (mode === 'demo') drawDemo(t);
  if (engine && !busy && !document.hidden && (mode === 'demo' || vid.readyState >= 2)) {
    busy = true; const at = mode, t0 = performance.now();
    try {
      const im = take(side * zoom()), r = await engine.run(im.data, im.width, im.height, thr() * LOW), fresh = at === mode ? follow(r.dets, im.width, im.height) : [], { keep, odd } = agree(fresh);
      if (at === mode) { ms = ms ? ms * .85 + r.ms * .15 : r.ms; times.push(performance.now()); while (times.length > 20) times.shift(); show(keep, im.width, im.height, odd); retune(keep) }
    } catch (e) { say('辨識中斷了：' + e.message) }
    busy = false; void t0;
  }
}
function loop() {
  const id = ++loopId;
  const step = t => { if (id !== loopId) return; tick(t); next() };
  const next = () => { if ((mode === 'camera' || mode === 'video') && vid.requestVideoFrameCallback && !vid.paused) { let done = false; const go = t => { if (!done) { done = true; step(t) } }; vid.requestVideoFrameCallback(go); setTimeout(() => go(performance.now()), 120) } else requestAnimationFrame(step) };
  next();
}
function retune(d) { // small pills get more pixels; a slow phone gets fewer
  const cap = ms > 0 ? Math.max(288, Math.min(832, side * Math.sqrt(50 / ms))) : LIVE;
  let want = Math.max(LIVE, side); if (d.length) { const b = median(d.map(p => p[3])); want = Math.max(LIVE, side * Math.min(1.5, BMIN / b)) }
  want = Math.min(cap, want); if (Math.abs(want - side) / side > .09) side = want;
}
const median = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] };
function show(d, w, h, odd) {
  hist.push(d.length); if (hist.length > 14) hist.shift();
  const m = median(hist.slice(-9)), same = hist.slice(-12).filter(x => x === m).length, stable = hist.length >= 10 && same >= 10;
  count(m, stable ? 'ok' : 'wait'); if (stable && !wasStable && mode !== 'demo') navigator.vibrate?.(30); wasStable = stable;
  const [ex, ey, ew, eh] = mode === 'video' ? whole(vid.videoWidth, vid.videoHeight) : [0, 0, 1, 1], near = d.filter(p => Math.min(p[0] - ex * w, p[1] - ey * h, (ex + ew) * w - p[0], (ey + eh) * h - p[1]) < p[3] * 1.1).length;
  warn(near && mode !== 'demo' ? '有藥丸太靠近邊緣，請讓全部都在畫面裡' : '');
  paint(d, w, h, false, odd);
  if (times.length > 3) $('perf').textContent = `每張 ${Math.max(1, Math.round(ms))} 毫秒・每秒 ${Math.round((times.length - 1) * 1000 / (times.at(-1) - times[0]))} 次`;
}
function count(n, s) {
  $('num').textContent = n; $('num').classList.toggle('long', n > 99);
  const g = mode === 'demo' ? 0 : +$('goal').value || 0, sd = $('side'); let a, b, c = '';
  if (g) { a = n === g ? '剛好' : n < g ? `還差 ${g - n} 顆` : `多了 ${n - g} 顆`; b = s === 'wait' ? `目標 ${g}・確認中` : `目標 ${g} 顆`; c = s === 'wait' ? '' : n === g ? 'ok' : 'bad' }
  else if (s === 'hold') { a = '共 ' + n + ' 顆'; b = '定格，可點按修正'; c = 'ok' }
  else { a = s === 'ok' ? '數量穩定' : '確認中'; b = s === 'ok' ? '可以定格核對' : '請稍微拿穩'; c = s }
  if ($('st').textContent !== a) $('st').textContent = a; if ($('st2').textContent !== b) $('st2').textContent = b; sd.className = 's ' + c;
}
function warn(t) { const w = $('warn'); w.hidden = !t; if (t && w.textContent !== t) w.textContent = t }
function say(t) { $('msg').hidden = !t; $('msg').textContent = t || '' }

// ---------- drawing ----------
function paint(d, w, h, numbers, odd = []) {
  const W = over.width, H = over.height, kx = W / w, ky = H / h, dp = W / Math.max(1, stage.clientWidth); oc.clearRect(0, 0, W, H);
  oc.textAlign = 'center'; oc.textBaseline = 'middle';
  oc.setLineDash([6 * dp, 5 * dp]); for (const p of odd) { oc.beginPath(); oc.ellipse(p[0] * kx, p[1] * ky, p[2] * kx, p[3] * ky, p[4], 0, 7); oc.lineWidth = 4.5 * dp; oc.strokeStyle = '#0b1f66b0'; oc.stroke(); oc.lineWidth = 2.4 * dp; oc.strokeStyle = '#ffd9d4'; oc.stroke() } oc.setLineDash([]);
  d.forEach((p, i) => {
    const x = p[0] * kx, y = p[1] * ky, a = p[2] * kx * 1.06, b = p[3] * ky * 1.06, unsure = p[5] < SURE;
    oc.beginPath(); oc.ellipse(x, y, a, b, p[4], 0, 7); oc.lineWidth = 4.5 * dp; oc.strokeStyle = '#0b1f66b0'; oc.stroke(); oc.lineWidth = 2.2 * dp; oc.strokeStyle = unsure && numbers ? '#ff4a38' : '#fff'; oc.stroke();
    if (!numbers) { oc.beginPath(); oc.arc(x, y, Math.min(4 * dp, b * .4), 0, 7); oc.fillStyle = '#f0402f'; oc.fill(); return }
    const ten = (i + 1) % 10 === 0; if (b < 8.5 * dp && !ten) { oc.beginPath(); oc.arc(x, y, Math.min(3 * dp, b * .4), 0, 7); oc.fillStyle = '#0b1f66'; oc.fill(); return } // crowded: number every tenth pill only
    const f = Math.max(8.5 * dp, Math.min(15 * dp, b * .95)), r = f * (i > 98 ? 1.05 : .82);
    oc.beginPath(); oc.arc(x, y, r, 0, 7); oc.fillStyle = ten ? '#f0402f' : '#0b1f66d9'; oc.fill();
    oc.fillStyle = '#fff'; oc.font = `600 ${f}px Rubik, sans-serif`; oc.fillText(i + 1, x, y + f * .06);
  });
}
function order(d) { // reading order in rows, so numbers are easy to follow
  if (!d.length) return d; const rh = median(d.map(p => p[3])) * 2.4, s = [...d].sort((a, b) => a[1] - b[1]), rows = []; let r = [];
  for (const p of s) { if (r.length && p[1] - r[0][1] > rh) { rows.push(r); r = [] } r.push(p) } rows.push(r);
  return rows.flatMap((q, i) => q.sort((a, b) => i % 2 ? b[0] - a[0] : a[0] - b[0]));
}
function flat(f) { const [w, h] = box(); return order(f.map(p => [p[0], p[1] * h / w, ...p.slice(2)])).map(p => [p[0], p[1] * w / h, ...p.slice(2)]) } // same, for stage-relative coordinates

// ---------- hold: freeze, recount at higher detail, correct by tapping ----------
async function careful() { // several looks at the frozen picture, sizes and mirror image, then one merged answer
  const looks = [], unit = (p, w, h) => { const q = [...p]; q[0] /= w; q[1] /= h; q[2] /= w; q[3] /= w; return q };
  const look = async (long, flip) => { const im = take(long * held.zoom), [w, h] = [im.width, im.height], d = (await engine.run(im.data, w, h, CAND, flip)).dets; looks.push(d.map(p => unit(p, w, h))); return [d, w] };
  let [d] = await look(STILL.at(-1), false); const sure = d.filter(p => p[5] > .4), b = sure.length ? median(sure.map(p => p[3])) : BMIN;
  if (b < BMIN) { const L = Math.min(960, STILL.at(-1) * BMIN * 1.15 / b); looks.length = 0; await look(L, false); await look(L, true); await look(L * .86, false) }
  else { await look(STILL.at(-1), true); for (const L of STILL.slice(0, -1)) { await look(L, false); await look(L, true) } }
  const [w, h] = box(), k = h / w; looks.forEach(l => l.forEach(p => p[1] *= k)); // same unit both ways while matching
  const r = agree(merge(looks)); r.keep.forEach(p => p[1] /= k); r.odd.forEach(p => p[1] /= k); return r;
}
function merge(L) { // the same pill in several looks: scores average, a look that missed it counts as zero
  const G = []; for (const d of L) { const used = new Set; for (const q of [...d].sort((a, b) => b[5] - a[5])) { let j = -1, m = .7; G.forEach((g, i) => { if (!used.has(i) && Math.abs(g[0][0] - q[0]) < g[0][2] + q[2]) { const e = Math.max(apart(q, g[0]), apart(g[0], q)); if (e < m) { m = e; j = i } } }); if (j < 0) { G.push([q, q[5], q[5]]); used.add(G.length - 1) } else { const g = G[j]; used.add(j); g[1] += q[5]; if (q[5] > g[2]) { g[0] = q; g[2] = q[5] } } } }
  const out = []; for (const p of G.map(([q, s]) => { const p = [...q]; p[5] = s / L.length; return p }).sort((a, b) => b[5] - a[5])) if (!out.some(q => Math.max(apart(p, q), apart(q, p)) < .6)) out.push(p); return out;
}
async function hold(img, label, zoom = 1) {
  if (!engine) return; const from = mode; held = { img, zoom, dets: [], odd: [], undo: [], live: from === 'hold' || !hist.length ? null : median(hist.slice(-9)) };
  if (from !== 'hold') heldFrom = from; mode = 'hold'; loopId++; vid.pause();
  pic.width = img.width; pic.height = img.height; pc.drawImage(img, 0, 0); vid.hidden = true; pic.hidden = false; oc.clearRect(0, 0, over.width, over.height);
  $('tag').textContent = label; $('tag').classList.remove('live'); $('torch').hidden = true; warn(''); say(''); panel();
  while (busy) await new Promise(r => setTimeout(r, 8));
  busy = true; try { const r = await careful(); held.dets = flat(r.keep); held.odd = r.odd } catch (e) { say('辨識中斷了：' + e.message) } busy = false; if (mode !== 'hold') return;
  const n = held.dets.length; if (held.odd.length) warn(`有 ${held.odd.length} 個大小不同的沒算進去（虛線），點一下可以加入`); else if (held.live != null && held.live !== n) warn(`即時看到 ${held.live} 顆，定格算出 ${n} 顆，請仔細核對`);
  drawHold();
}
function drawHold() { const [w, h] = box(), px = p => [p[0] * w, p[1] * h, p[2] * w, p[3] * w, p[4], p[5]]; paint(held.dets.map(px), w, h, true, held.odd.map(px)); count(held.dets.length, 'hold'); $('undo').disabled = !held.undo.length }
function snap() { // copy what the stage shows now
  const [w, h] = box(), c = document.createElement('canvas'); let k;
  if (mode === 'demo') { k = Math.min(1, 1280 / Math.max(pic.width, pic.height)); c.width = pic.width * k; c.height = pic.height * k; c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height); return c }
  const s = cover(vid.videoWidth, vid.videoHeight), W = mode === 'video' ? Math.max(vid.videoWidth, vid.videoHeight * w / h) : s[2]; k = Math.min(1280 / Math.max(W, W * h / w), 1); c.width = W * k; c.height = c.width * h / w; shotOf(c.getContext('2d'), c.width, c.height); return c;
}
over.addEventListener('click', e => {
  if (mode !== 'hold') return; const r = over.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, [w, h] = box();
  held.undo.push([held.dets, held.odd]); let best = -1, bd = 1;
  const all = [...held.dets, ...held.odd]; all.forEach((p, i) => { const dx = x - p[0] * w, dy = y - p[1] * h, c = Math.cos(p[4]), s = Math.sin(p[4]), a = Math.max(14, p[2] * w), b = Math.max(14, p[3] * w), q = Math.hypot((dx * c + dy * s) / a, (-dx * s + dy * c) / b); if (q < bd) { bd = q; best = i } });
  if (best >= held.dets.length) { held.dets = flat([...held.dets, [...all[best].slice(0, 5), 1]]); held.odd = held.odd.filter(p => p !== all[best]) }
  else if (best >= 0) held.dets = held.dets.filter((_, i) => i !== best);
  else { const m = held.dets.length ? Math.sqrt(median(held.dets.map(p => p[2])) * median(held.dets.map(p => p[3]))) : .035; held.dets = flat([...held.dets, [x / w, y / h, m, m, 0, 1]]) }
  warn(''); drawHold();
});

// ---------- camera, photo, video ----------
async function openCam() {
  say(''); const md = navigator.mediaDevices;
  const no = self === top ? '相機沒有開啟。請在瀏覽器裡允許這個網站使用相機，再按一次；或按「錄影或選影片」，錄好後會邊播邊數。' : '這裡沒辦法直接開鏡頭。請用手機的 Safari 或 Chrome 打開這一頁並允許相機；或按「錄影或選影片」，錄好後會邊播邊數。';
  if (!md?.getUserMedia) return say(no);
  try {
    stream = await md.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
    vid.removeAttribute('src'); vid.srcObject = stream; vid.loop = false; await vid.play(); live('camera', '鏡頭即時計數');
    const tr = stream.getVideoTracks()[0], cap = tr.getCapabilities?.() ?? {}; if (cap.focusMode?.includes('continuous')) tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => { });
    $('torch').hidden = !cap.torch; tr.onended = () => mode === 'camera' && closeCam();
  } catch (e) { stream?.getTracks().forEach(t => t.stop()); stream = null; say(e.name === 'NotFoundError' ? '找不到相機。可以改用照片或影片來數。' : no) }
}
function live(m, label) { mode = m; hist = []; times = []; tracks = []; wasStable = false; pic.hidden = m !== 'demo'; vid.hidden = m === 'demo'; vid.style.objectFit = m === 'video' ? 'contain' : 'cover'; $('tag').textContent = label; $('tag').classList.toggle('live', m === 'camera'); warn(''); count(0, 'wait'); panel(); loop() }
function closeCam() { stream?.getTracks().forEach(t => t.stop()); stream = null; vid.pause(); vid.srcObject = null; $('torch').hidden = true; $('torch').setAttribute('aria-pressed', 'false'); live('demo', '示範畫面') }
function panel() {
  const h = mode === 'hold', run = mode === 'camera' || mode === 'video'; $('mLive').hidden = h; $('mHold').hidden = !h; $('cam').hidden = run; $('hold').hidden = !run; $('stop').hidden = !run; $('stop').textContent = mode === 'video' ? '關閉影片' : '關閉鏡頭'; $('lp').hidden = $('lv').hidden = run;
  const again = stream ? '繼續用鏡頭數' : heldFrom === 'video' ? '繼續播影片' : '重新開始'; $('again').textContent = again;
}
$('cam').onclick = openCam; $('stop').onclick = closeCam;
$('hold').onclick = () => vid.readyState >= 2 && hold(snap(), '定格', zoom());
$('again').onclick = () => { say(''); if (stream) { vid.play(); live('camera', '鏡頭即時計數'); const c = stream.getVideoTracks()[0].getCapabilities?.() ?? {}; $('torch').hidden = !c.torch } else if (heldFrom === 'video' && vid.src) { vid.play(); live('video', '影片即時計數') } else live('demo', '示範畫面') };
$('torch').onclick = async () => { const on = $('torch').getAttribute('aria-pressed') !== 'true'; try { await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: on }] }); $('torch').setAttribute('aria-pressed', on) } catch { $('torch').hidden = true } };
$('fp').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; say('');
  try {
    const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), [w, h] = box(), k = Math.min(1, 1600 / Math.max(b.width, b.height)), iw = b.width * k, ih = b.height * k, s = Math.max(iw / w, ih / h), c = document.createElement('canvas');
    c.width = Math.round(w * s); c.height = Math.round(h * s); const g = c.getContext('2d'); g.fillStyle = '#0f37ab'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, (c.width - iw) / 2, (c.height - ih) / 2, iw, ih); hist = []; hold(c, '照片', Math.max(c.width, c.height) / Math.max(iw, ih));
  } catch { say('這張照片打不開，請換一張 JPG 或 PNG。') }
};
$('fv').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; say(''); if (vid.src) URL.revokeObjectURL(vid.src); vid.srcObject = null; vid.src = URL.createObjectURL(f); vid.loop = true; vid.onerror = () => { if (vid.src && mode === 'video') { say('這段影片打不開，請換一段 MP4。'); closeCam() } }; live('video', '影片即時計數'); try { await vid.play() } catch { say('影片沒有自動播放，請再選一次。') } };

// ---------- totals, records ----------
function sums() { $('sum').hidden = !batches.length; const t = batches.reduce((a, b) => a + b, 0), p = $('sumt'); p.textContent = `累計 ${batches.length} 批：${batches.join(' + ')} = `; const b = document.createElement('b'); b.textContent = t; p.append(b); store.set('batches', batches) }
$('addb').onclick = () => { batches.push(held.dets.length); sums(); $('again').click() };
$('clr').onclick = () => { batches = []; sums() };
$('undo').onclick = () => { if (held.undo.length) { [held.dets, held.odd] = held.undo.pop(); drawHold() } };
$('save').onclick = () => {
  const c = document.createElement('canvas'), k = 320 / Math.max(held.img.width, held.img.height); c.width = held.img.width * k; c.height = held.img.height * k; const g = c.getContext('2d'); g.drawImage(held.img, 0, 0, c.width, c.height); g.drawImage(over, 0, 0, c.width, c.height);
  const recs = store.get('recs', []); recs.unshift({ t: Date.now(), n: held.dets.length, g: +$('goal').value || 0, i: c.toDataURL('image/jpeg', .7) });
  while (recs.length > 60) recs.pop(); let ok = store.set('recs', recs); while (!ok && recs.length > 1) { recs.pop(); ok = store.set('recs', recs) }
  say(ok ? `已儲存 ${held.dets.length} 顆。` : '這個瀏覽器不讓網頁存資料，紀錄沒有存下來。'); list();
};
function list() {
  const recs = store.get('recs', []), ul = $('list'); $('none').hidden = !!recs.length;
  ul.replaceChildren(...recs.map((r, i) => { const li = document.createElement('li'), im = document.createElement('img'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small'), x = document.createElement('button'); if (/^data:image\/jpeg/.test(r.i)) im.src = r.i; im.alt = ''; b.textContent = r.n + ' 顆'; s.textContent = new Date(r.t).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + (r.g ? `・目標 ${r.g}` : ''); x.textContent = '刪除'; x.type = 'button'; x.setAttribute('aria-label', `刪除 ${b.textContent} 的紀錄`); x.onclick = () => { const a = store.get('recs', []); a.splice(i, 1); store.set('recs', a); list() }; d.append(b, s); li.append(im, d, x); return li }));
}
$('goal').oninput = () => { store.set('goal', $('goal').value); if (mode === 'hold') drawHold() };
$('sens').oninput = () => store.set('sens', $('sens').value);
$('sens').onchange = () => { if (mode === 'hold') hold(held.img, $('tag').textContent, held.zoom) };

// ---------- start ----------
new ResizeObserver(fit).observe(stage); sums(); list();
document.addEventListener('visibilitychange', () => { if (!document.hidden && mode === 'camera') vid.play().catch(() => { }) });
const im = new Image(); im.onload = () => { demo = im; drawDemo(0) }; im.src = 'demo.jpg';
startEngine().then(e => { engine = e; $('cam').disabled = false; $('perf').textContent = '模型就緒'; loop() }, e => { $('perf').textContent = '無法啟動'; $('st').textContent = '無法辨識'; say('這個瀏覽器太舊，跑不動辨識模型。請更新系統或改用新版的 Chrome、Safari。（' + e.message + '）') });
}
