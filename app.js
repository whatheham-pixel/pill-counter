{
const $ = id => document.getElementById(id);
const app = $('app'), stage = $('stage'), film = $('film'), pic = $('pic'), vid = $('vid'), over = $('over');
const pc = pic.getContext('2d'), oc = over.getContext('2d');
const grab = document.createElement('canvas'), gc = grab.getContext('2d', { willReadFrequently: true });
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('pill.' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('pill.' + k, JSON.stringify(v)); return true } catch { return false } } };

// ---------- state ----------
let mode = 'demo';          // demo | camera | hold
let way = store.get('way', 'live') === 'photo' ? 'photo' : 'live'; // two ways to count: take a picture and count that, or count while the camera looks
const aiming = () => mode === 'camera' && way === 'photo'; // nothing is counted until the picture is taken
let engine = null, busy = false, stream = null, demo = null;
let hist = [], times = [], ms = 0, wasStable = false, loopId = 0, era = 0, shape = ''; // era goes up when results still on their way no longer fit the picture
let held = { img: null, dets: [], odd: [], live: 0, right: null, auto: null };
let batches = store.get('batches', []);
let goal = +store.get('goal', '') || 0, resting = false; // resting: the records page covers the camera

// ---------- geometry ----------
// Everything is measured in stage widths: x runs 0..1, y runs 0..tall(). Pills, tracks and the zoom window share this unit.
const box = () => [film.clientWidth, film.clientHeight], tall = () => film.clientHeight / Math.max(1, film.clientWidth);
function cover(sw, sh) { const [w, h] = box(), k = Math.max(w / sw, h / sh); return [(sw - w / k) / 2, (sh - h / k) / 2, w / k, h / k] }
function source(g, px = 1e9) { // draw what the stage shows, in stage units; px: pixels per stage width that are needed
  if (mode === 'demo' || mode === 'camera' && px <= pic.width) g.drawImage(pic, 0, 0, 1, tall()); // the camera frame is already on the stage: drawing the big one twice makes phones stutter
  else if (mode === 'hold') g.drawImage(held.img, 0, 0, 1, held.img.height / held.img.width);
  else g.drawImage(vid, ...cover(vid.videoWidth, vid.videoHeight), 0, 0, 1, tall());
}
function lay() { // a frozen picture keeps its own shape, whatever happens to the space around it
  const W = stage.clientWidth, H = stage.clientHeight, q = mode === 'hold' && held.img ? held.img.height / held.img.width : 0, w = q ? Math.min(W, H / q) : 0;
  film.style.cssText = q ? `left:${(W - w) / 2}px;top:${(H - w * q) / 2}px;width:${w}px;height:${w * q}px;right:auto;bottom:auto` : '';
}
function fit() { lay(); if (mode === 'hold') { setZoom(zoom.k, zoom.x, zoom.y); drawHold() } else if (mode === 'demo') drawDemo(performance.now()) }

// ---------- sources ----------
function drawDemo(t) {
  if (!demo) return; const d = Math.min(2, devicePixelRatio || 1), [w, h] = box();
  if (pic.width !== Math.round(w * d) || pic.height !== Math.round(h * d)) { pic.width = Math.round(w * d); pic.height = Math.round(h * d) }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, a = still ? 0 : t / 5200;
  const [, , cw, ch] = cover(demo.width, demo.height), z = .93, sw = cw * z, sh = ch * z;
  const x = (demo.width - sw) * (.5 + .5 * Math.sin(a) * Math.min(1, 26 / Math.max(1, (demo.width - sw) / 2))), y = (demo.height - sh) * (.5 + .5 * Math.cos(a * .8) * Math.min(1, 26 / Math.max(1, (demo.height - sh) / 2)));
  pc.drawImage(demo, x, y, sw, sh, 0, 0, pic.width, pic.height);
}
function drawLive() { // iPhones can show a camera picture that has just turned at the wrong size, so the frame is drawn here, exactly as it is counted
  if (vid.readyState < 2 || !vid.videoWidth) return; const d = Math.min(2, devicePixelRatio || 1), [w, h] = box(), now = vid.videoWidth + 'x' + vid.videoHeight + ' ' + w + 'x' + h;
  if (now !== shape) { shape = now; era++; tracks = []; view = null; best = null; hist = [] } // turned: rings of the old picture mean nothing on the new one
  if (pic.width !== Math.round(w * d) || pic.height !== Math.round(h * d)) { pic.width = Math.round(w * d); pic.height = Math.round(h * d) }
  pc.setTransform(pic.width, 0, 0, pic.width, 0, 0); source(pc); pc.setTransform(1, 0, 0, 1, 0, 0); drawn.push(performance.now()); while (drawn.length > 40) drawn.shift();
}
function cut(v, px, c, g) { // window v {x,y,w,h} at px pixels per stage width, drawn on canvas c; sides are multiples of 32 so nothing is stretched
  const W = Math.max(96, Math.ceil(v.w * px / 32 - .01) * 32), H = Math.max(96, Math.ceil(v.h * px / 32 - .01) * 32), x = v.x + v.w / 2 - W / px / 2, y = v.y + v.h / 2 - H / px / 2;
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#5a6272'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'medium'; g.setTransform(px, 0, 0, px, -x * px, -y * px); source(g, px);
  return { W, H, x, y, w: W / px, h: H / px, px };
}
// Reading pixels back makes the page wait for the whole camera frame, and the live picture stutters. The quick way hands the drawn
// window to the worker, which reads it there. It is compared with the slow way once for every source and dropped if a phone gets it wrong.
const off = self.OffscreenCanvas ? new OffscreenCanvas(96, 96) : null; let fc = null, quick = false, checked = ''; try { fc = off?.getContext('2d', { alpha: false }) ?? null } catch {}
async function compare(key) {
  checked = key; quick = false; if (!fc || !engine.see) return;
  try {
    const v = stageRect(), g = cut(v, 128, grab, gc), a = gc.getImageData(0, 0, g.W, g.H).data; cut(v, 128, off, fc); const b = await engine.see(off.transferToImageBitmap(), g.W, g.H);
    let lo = 255, hi = 0, d = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3) { d += Math.abs(a[i] - b[i]); if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i] }
    if (hi - lo < 40) checked = ''; else quick = d / (a.length * .75) < 9; // a blank picture proves nothing: ask again on the next frame
  } catch { quick = false }
}
async function look(v, px, low, flip) { // run the model on a window; pills come back in stage units
  let g, r; if (quick && mode !== 'hold') try { g = cut(v, px, off, fc); r = await engine.runPic(off.transferToImageBitmap(), g.W, g.H, low, flip) } catch { quick = false; r = null }
  if (!r) { g = cut(v, px, grab, gc); r = await engine.run(gc.getImageData(0, 0, g.W, g.H).data, g.W, g.H, low, flip) }
  const n = g.W * g.H;
  if (!flip) { rate = rate ? rate * .8 + n / r.ms * .2 : n / r.ms; ms = ms ? ms * .8 + r.ms * .2 : r.ms }
  return { ...g, dets: r.dets.map(p => { const q = [...p]; q[0] = g.x + p[0] / px; q[1] = g.y + p[1] / px; q[2] /= px; q[3] /= px; return q }) };
}
const stageRect = () => ({ x: 0, y: 0, w: 1, h: tall() });
const sureness = d => d.reduce((a, p) => a + p[5] ** 6 * (p[2] * p[3]) ** .6, 0); // sure and sizeable wins, so printed letters do not pass for tiny pills
function windowOn(d) { // tight window around the pills, with room for hand shake
  const m = median(d.map(p => p[2])) * 3.2, a = i => Math.min(...d.map(p => p[i])) - m, b = i => Math.max(...d.map(p => p[i])) + m, x = Math.max(0, a(0)), y = Math.max(0, a(1));
  return { x, y, w: Math.min(1, b(0)) - x, h: Math.min(tall(), b(1)) - y };
}
const pxFor = (v, d, room) => Math.min(BMID / median(d.map(p => p[3])), Math.sqrt(room / (v.w * v.h))); // pixels per stage width that show pills at the size the model knows best

// ---------- one product at a time: every pill in view must agree on size and colour ----------
const heavy = l => { let h = 0; for (const v of l) h += v[1] / 2; for (const v of l.sort((a, b) => a[0] - b[0])) if ((h -= v[1]) <= 0) return v[0]; return l[l.length - 1][0] }; // weighted median
function sizes(l) { // l: sure pills -> how much bigger or smaller a pill looks at a place, against the middle of the group (area, as a factor)
  const n = l.length; if (n < 8) return () => 1; const b = l.map(p => Math.log(p[2] * p[3])), mx = l.reduce((s, p) => s + p[0], 0) / n, my = l.reduce((s, p) => s + p[1], 0) / n, sd = Math.sqrt(l.reduce((s, p) => s + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / (2 * n)) || 1;
  let c = [median(b), 0, 0], w = l.map(() => 1); const at = p => c[0] + c[1] * (p[0] - mx) / sd + c[2] * (p[1] - my) / sd;
  for (let k = 0; k < 5; k++) {
    const M = [[0, 0, 0, 0], [0, .15 * n, 0, 0], [0, 0, .15 * n, 0]]; l.forEach((p, i) => { const v = [1, (p[0] - mx) / sd, (p[1] - my) / sd]; for (let a = 0; a < 3; a++) { for (let e = 0; e < 3; e++) M[a][e] += w[i] * v[a] * v[e]; M[a][3] += w[i] * v[a] * b[i] } });
    for (let i = 0; i < 3; i++) { const q = M[i][i] || 1e-9; for (let j = i; j < 4; j++) M[i][j] /= q; for (let e = 0; e < 3; e++) if (e !== i) { const f = M[e][i]; for (let j = i; j < 4; j++) M[e][j] -= f * M[i][j] } }
    c = M.map(v => v[3]); w = l.map((p, i) => 1 / (1 + ((b[i] - at(p)) / .2) ** 2) ** 2);
  }
  const flat = median(b), good = f => l.filter((p, i) => Math.abs(b[i] - f(p)) < .2).length / n; if (good(at) < Math.max(.75, good(() => flat) + .02)) return () => 1; // no clear slope: things lying about, not one product seen at an angle
  return p => Math.exp(Math.min(.7, Math.max(-.7, at(p) - c[0])));
}
function agree(c) { // c: candidates down to thr*LOW -> { keep, odd }
  const t = TH, T = Math.max(SURE, t), all = c.filter(p => p[5] >= T), area = p => p[2] * p[3];
  if (all.length < 3) return { keep: c.filter(p => p[5] >= t), odd: [] };
  // what is being counted is what the model is surest of, not what there is most of: a sheet of bubble wrap has hundreds of half-believed blobs
  let m = heavy(all.map(p => [area(p), p[5] ** 6])); const near0 = all.filter(p => area(p) / m > FIT[0] && area(p) / m < FIT[1]), sure = near0.length < 3 ? all : near0, mid = l => [0, 1, 2].map(k => median(l.map(v => v[k])));
  // two-tone capsules: learn the colour of each half; a half-hidden one lies anywhere on the line between the two
  const halves = sure.map(p => [p.slice(12, 15), p.slice(15, 18)]), gap = ([a, b]) => a.map((v, k) => v - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ref = halves.map(gap).sort((a, b) => dot(b, b) - dot(a, a))[halves.length >> 2];
  const turned = halves.map(h => dot(gap(h), ref) < 0 ? [h[1], h[0]] : h), c1 = mid(turned.map(h => h[0])), c2 = mid(turned.map(h => h[1])), axis = gap([c1, c2]), long = dot(axis, axis);
  const near1 = v => { const t = long > 900 ? Math.min(1, Math.max(0, dot(gap([v, c2]), axis) / long)) : .5; return Math.hypot(...v.map((x, k) => x - c2[k] - t * axis[k])) }, off = p => near1(p.slice(6, 9));
  // shade darkens a pill but keeps its tone: compare colours after evening out brightness, so print and other objects stand out and shaded pills do not
  const tone = v => { let m = 1e9; for (const t of long > 900 ? [0, .25, .5, .75, 1] : [.5]) { const c = c2.map((x, k) => x + t * axis[k]), s = Math.min(1.5, Math.max(.5, dot(v, c) / (dot(c, c) + 1))); m = Math.min(m, Math.hypot(...v.map((x, k) => x / s - c[k]))) } return m };
  const far1 = sizes(sure); m = heavy(sure.map(p => [area(p) / far1(p), p[5] ** 6]));
  const spread = median(sure.map(off)), tol = Math.max(45, 4 * spread), keep = [], odd = [];
  // background: only what surrounds a pill and does not look like one (in a tight block the surroundings are other pills)
  const rings = sure.map(p => p.slice(9, 12)).filter(v => near1(v) > tol), back = rings.length >= 3 ? mid(rings) : null, far = p => back ? Math.hypot(p[6] - back[0], p[7] - back[1], p[8] - back[2]) : 1e9;
  // glare adds white to a pill and to the table around it alike, so a washed-out pill can be told from print
  const around = back ?? mid(sure.map(p => p.slice(9, 12))), half = c2.map((x, k) => x + axis[k] / 2), lit = p => {
    const V = [p.slice(12, 15), p.slice(15, 18)]; for (const A of long > 900 ? [[c1, c2], [c2, c1]] : [[half, half]]) for (let g = .1; g < .81; g += .1) {
      const w = A.map(v => v.map(x => x * (1 - g))), d = V.map(v => v.map(x => x - 255 * g)), s = Math.min(1.3, Math.max(.8, (dot(d[0], w[0]) + dot(d[1], w[1])) / (dot(w[0], w[0]) + dot(w[1], w[1]) + 1))), miss = (v, c) => Math.hypot(...v.map((x, k) => x - s * c[k]));
      if (Math.hypot(miss(d[0], w[0]), miss(d[1], w[1])) < 42 && miss(p.slice(9, 12).map(x => x - 255 * g), around.map(x => x * (1 - g))) < 45) return true;
    } return false };
  // one product has one shape: a round print is no capsule. A round tablet may stand on its edge, and two capsules read as one fat one are parted below
  const la = p => Math.log(p[2] / p[3]), usual = heavy(sure.map(p => [la(p), p[5] ** 6])), len = median(sure.map(p => p[2])), wid = median(sure.map(p => p[3]));
  const bent = p => Math.abs(la(p) - usual) > .45 && !(usual < .26 && Math.abs(Math.log(p[2] / len)) < .2) && !(p[3] > wid * 1.4 && p[2] > len * .85);
  for (const p of c) {
    const q = area(p) / m / far1(p), fit = q > FIT[0] && q < FIT[1], near = q > NEAR[0] && q < NEAR[1], d = off(p), same = d < tol && d < far(p);
    if (bent(p) || tone(p.slice(6, 9)) > Math.max(50, 5 * spread) * (p[5] > .85 ? 1.7 : 1) && !(p[5] >= T && lit(p))) { if (p[5] >= T && q > .3) odd.push(p); continue }
    if (fit && p[5] >= T || (near || fit && same) && p[5] >= t || near && same && p[5] >= t * LOW) keep.push(p); else if (!fit && q > .3 && p[5] >= T) odd.push(p); // far smaller marks are print, not pills
  }
  // pills lie flat, so two centres are never closer than about 1.6 half widths: anything much closer is the same pill twice, or one lying on another
  const flat = []; for (const p of part(keep).sort((a, b) => b[5] - a[5])) if (!flat.some(q => Math.max(apart(p, q), apart(q, p)) < SEP)) flat.push(p); else if (p[5] >= T) odd.push(p);
  return { keep: flat, odd };
}

// Two capsules lying side by side, same colours the same way round, can read as one fat capsule.
// One product has one width, so a pill much wider than its neighbours is parted into two.
function part(d) {
  if (d.length < 5) return d;
  const b = d.map(p => Math.log(p[3])), m = median(b), ma = median(d.map(p => p[2])), fit = d.length >= 8; let c = [m, 0, 0];
  const n = d.length, mx = d.reduce((s, p) => s + p[0], 0) / n, my = d.reduce((s, p) => s + p[1], 0) / n, sd = Math.sqrt(d.reduce((s, p) => s + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / (2 * n)) || 1;
  const row = p => [1, (p[0] - mx) / sd, (p[1] - my) / sd], at = p => { const v = row(p); return c[0] + c[1] * v[1] + c[2] * v[2] };
  if (fit) { // a tilted phone makes far pills smaller: fit the width as a plane, ignoring outliers
    let w = d.map(() => 1);
    for (let k = 0; k < 4; k++) {
      const M = [[0, 0, 0, 0], [0, .05 * n, 0, 0], [0, 0, .05 * n, 0]]; d.forEach((p, i) => { const v = row(p); for (let a = 0; a < 3; a++) { for (let e = 0; e < 3; e++) M[a][e] += w[i] * v[a] * v[e]; M[a][3] += w[i] * v[a] * b[i] } });
      for (let i = 0; i < 3; i++) { const q = M[i][i] || 1e-9; for (let j = i; j < 4; j++) M[i][j] /= q; for (let e = 0; e < 3; e++) if (e !== i) { const f = M[e][i]; for (let j = i; j < 4; j++) M[e][j] -= f * M[i][j] } }
      c = M.map(l => l[3]); w = d.map((p, i) => 1 / (1 + ((b[i] - at(p)) / .08) ** 2) ** 2);
    }
  }
  return d.flatMap((p, i) => {
    const k = Math.exp(b[i] - at(p)), a = p[2] / ma; if (k < (fit ? 1.33 : 1.45) || a < .72 || a > 1.45) return [p];
    if (d.filter(q => Math.abs(b[i] - Math.log(q[3])) < .2 && Math.abs(Math.log(q[2] / p[2])) < .25).length > n * .2) return [p]; // many are this wide: thick tablets lie flat or stand on their side, so this is one pill
    const e = p[3] / k; return [-1, 1].map(s => { const q = [...p]; q[0] -= Math.sin(p[4]) * e * s; q[1] += Math.cos(p[4]) * e * s; q[3] = e; q[5] = Math.min(p[5], SURE - .01); return q });
  });
}

// ---------- evidence over several looks: a pill must be seen again and again ----------
const apart = (p, q) => { const dx = p[0] - q[0], dy = p[1] - q[1], c = Math.cos(p[4]), s = Math.sin(p[4]); return Math.hypot((dx * c + dy * s) / p[2], (-dx * s + dy * c) / p[3]) };
function pair(A, B, max) { // greedy nearest match, in units of pill size
  const L = []; A.forEach((a, i) => B.forEach((b, j) => { const r = Math.max(a[2], b[2]) * 1.5; if (Math.abs(a[0] - b[0]) < r && Math.abs(a[1] - b[1]) < r) { const d = Math.max(apart(a, b), apart(b, a)); if (d < max) L.push([d, i, j]) } }));
  L.sort((x, y) => x[0] - y[0]); const u = new Set, v = new Set, out = []; for (const [, i, j] of L) if (!u.has(i) && !v.has(j)) { u.add(i); v.add(j); out.push([i, j]) } return out;
}
let tracks = []; // stage-relative pills with a running score, colours as last seen
function follow(n, v) { // pills found in window v -> all tracked pills with steadied scores
  const first = pair(tracks, n, 1.1);
  if (first.length > 2) { const dx = median(first.map(([i, j]) => n[j][0] - tracks[i][0])), dy = median(first.map(([i, j]) => n[j][1] - tracks[i][1])); if (Math.hypot(dx, dy) > .004) moved = performance.now(); for (const t of tracks) { t[0] += dx; t[1] += dy } } else moved = performance.now(); // hand shake moves everything together
  const m = first.length > 2 ? pair(tracks, n, .8) : first, used = new Set, A = .3, next = [], got = new Map(m.map(([i, j]) => (used.add(j), [i, j])));
  tracks.forEach((t, i) => {
    if (got.has(i)) { const q = n[got.get(i)]; next.push([q[0], q[1], t[2] * .6 + q[2] * .4, t[3] * .6 + q[3] * .4, q[4], t[5] * (1 - A) + q[5] * A, ...q.slice(6)]) }
    else { const seen = t[0] > v.x + t[3] && t[1] > v.y + t[3] && t[0] < v.x + v.w - t[3] && t[1] < v.y + v.h - t[3], s = t[5] * (seen ? 1 - A : .97); if (s > .12) next.push([...t.slice(0, 5), s, ...t.slice(6)]) }
  });
  n.forEach((q, j) => { if (!used.has(j)) next.push([...q.slice(0, 5), q[5] * (tracks.length ? A : 1), ...q.slice(6)]) });
  return tracks = next;
}

// ---------- live loop: always the newest frame, never a queue ----------
let view = null, rate = 0, turn = 0, best = null, lost = 0, moved = 0, began = 0, drawn = [], told = 0; // view: the zoomed window; null while searching for the right zoom
const room = () => rate ? Math.min(700e3, Math.max(90e3, rate * GOAL)) : 200e3; // pixels this phone can read in GOAL milliseconds
async function tick(t) {
  if (mode === 'hold' || resting || aiming()) return; if (mode === 'demo') drawDemo(t);
  if (!engine || busy || document.hidden || (mode !== 'demo' && vid.readyState < 2)) return;
  if (wasStable && mode === 'camera' && t - moved > 1200 && t - began < 90) return; // nothing moves: rest between looks, so the phone stays cool
  busy = true; began = t; const low = TH * LOW, key = loopId + mode + shape;
  try {
    if (checked !== key) await compare(key); const at = era; if (mode === 'hold' || aiming()) return;
    const all = stageRect(), most = Math.sqrt(room() / all.h); turn++;
    if (!view) { // try a few zoom levels on the whole picture, keep the one the model is surest about
      const step = turn % 3, r = await look(all, Math.min(Math.sqrt(900e3 / all.h), [430, 720, 1060][step]), low); if (at !== era) return;
      const { keep } = agree(r.dets), s = sureness(keep); if (!best || s > best.s * 1.1) best = { s, keep }; show(best.keep, []);
      if (step === 2) { if (best.keep.length) { tracks = best.keep; view = windowOn(best.keep); lost = 0 } best = null }
    } else if (turn % 12 === 0) { // now and then glance at the whole picture for pills outside the window
      const seen = agree(tracks).keep, px = seen.length ? Math.min(most, BMID / median(seen.map(p => p[3]))) : most, r = await look(all, px, low); if (at !== era) return;
      const { keep } = agree(r.dets), sure = keep.filter(p => p[5] > SURE); if (sure.length) { const w = windowOn([...seen, ...sure]), x = Math.min(view.x, w.x), y = Math.min(view.y, w.y); view = { x, y, w: Math.max(view.x + view.w, w.x + w.w) - x, h: Math.max(view.y + view.h, w.y + w.h) - y } }
    } else {
      const known = agree(tracks).keep, r = await look(view, known.length ? pxFor(view, known, room()) : most, low); if (at !== era) return;
      const { keep, odd } = agree(follow(r.dets, r)); show(keep, odd);
      if (keep.length) { lost = 0; const w = windowOn(keep), out = w.x < view.x - .01 || w.y < view.y - .01 || w.x + w.w > view.x + view.w + .01 || w.y + w.h > view.y + view.h + .01; if (out || w.w * w.h < view.w * view.h * .7) view = w } else if (++lost > 4) { view = null; tracks = [] }
      if (turn % 90 === 0 && keep.length && median(keep.map(p => p[5])) < .5) view = null; // unsure for a while: look for a better zoom
    }
    const now = performance.now(), per = l => Math.round((l.length - 1) * 1000 / (l.at(-1) - l[0])); times.push(now); while (times.length > 20) times.shift();
    if (times.length > 3 && now - told > 500) { told = now; $('perf').textContent = tr('每張 {0} 毫秒・每秒數 {1} 次', Math.max(1, Math.round(ms)), per(times)) + (mode === 'camera' && drawn.length > 9 ? tr('・畫面 {0} 格', per(drawn)) : '') }
  } catch (e) { say(tr('辨識中斷了：{0}', e.message)) } finally { busy = false }
}
function loop() {
  const id = ++loopId;
  const step = t => { if (id !== loopId) return; if (mode === 'camera' && !resting) drawLive(); tick(t); next() };
  const next = () => { if (mode === 'camera' && vid.requestVideoFrameCallback && !vid.paused) { let done = false; const go = t => { if (!done) { done = true; step(t) } }; vid.requestVideoFrameCallback(go); setTimeout(() => go(performance.now()), 120) } else requestAnimationFrame(step) };
  next();
}
const median = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] };
const calm = () => ({ n: 0, d: 0, at: [], till: 0 }); let sway = calm(); // the count going up and down again and again: something shiny is mirroring the pills
function show(d, odd) {
  hist.push(d.length); if (hist.length > 14) hist.shift();
  const m = median(hist.slice(-9)), same = hist.slice(-12).filter(x => x === m).length, stable = hist.length >= 10 && same >= 10;
  count(m, stable ? 'ok' : 'wait'); if (stable && !wasStable && mode !== 'demo') navigator.vibrate?.(30); wasStable = stable;
  const now = performance.now(); if (m !== sway.n) { const d = Math.sign(m - sway.n); if (d === -sway.d) sway.at.push(now); sway.d = d; sway.n = m; sway.at = sway.at.filter(t => now - t < 8000); if (m && sway.at.length > 4) sway.till = now + 2500 }
  const near = d.filter(p => Math.min(p[0], p[1], 1 - p[0], tall() - p[1]) < p[3] * 1.1).length;
  warn(near && mode !== 'demo' ? tr('有藥丸太靠近邊緣，請讓全部都在畫面裡') : mode !== 'demo' && now < sway.till ? tr('數字一直跳？鐵盤或反光桌面會照出倒影，請換不反光的平面') : ''); paint(d, false, odd);
}
const lead = t => { $('lead').textContent = t; $('lead').hidden = !t; $('num').hidden = !!t; $('ke').hidden = !!t || mode !== 'hold' }; // words where the count will be
function count(n, s) {
  const aim = aiming(); lead(aim ? tr('鋪平，全部入鏡') : '');
  const num = $('num'); if (num.textContent !== '' + n) num.textContent = n;
  const g = mode === 'demo' ? 0 : goal, look = s === 'wait' ? 'wait' : g && n === g ? 'even' : 'ok'; if (num.dataset.s !== look) num.dataset.s = look;
  const a = mode === 'demo' ? tr('這是示範，按「數藥」開始') : aim ? tr('不要用鐵盤，會反光') : g ? n === g ? tr('剛好') : n < g ? tr('還差 {0} 顆', g - n) : tr('多了 {0} 顆', n - g) : s === 'hold' ? held.right != null ? tr('已回報，謝謝') : tr('兩指放大，看看有沒有漏掉') : !n ? tr('不要用鐵盤，會反光') : s === 'ok' ? tr('數量穩定') : tr('確認中，請拿穩');
  if ($('st').textContent !== a) $('st').textContent = a;
  if (s === 'hold') { const k = tr('顆', n); if ($('ke').textContent !== k) $('ke').textContent = k }
  const b = !g ? tr('設目標') : aim || s === 'hold' || n === g ? tr('目標 {0}', g) : tr('改目標'), t = $('goalt'); if (t.textContent !== b) t.textContent = b; $('goalb').hidden = mode === 'demo' || !g && s === 'hold'; dial(n, g);
}
const marks = new Map; let dialed = '', last = 0;
function dial(n, g) { // the scale beside the count
  const d = $('dial'), num = $('num'), key = [n, g, mode, way, d.clientWidth, num.offsetWidth].join(); if (key === dialed) return; dialed = key; if (mode === 'hold' || aiming()) return;
  const edge = Math.min(d.clientWidth, 380) / 2, half = num.offsetWidth / 2, far = g && g !== n ? Math.sign(g - n) : 0, f = $('flag'), want = new Map, wide = v => String(v).length * 20;
  f.hidden = !far; let room = edge; if (far) { f.firstElementChild.textContent = g; f.setAttribute('aria-label', tr('目標 {0} 顆，改目標', g)); const w = f.offsetWidth / 2; f.style.setProperty('--x', far * (edge - w + 4) + 'px'); room = edge - 2 * w - 4 }
  for (const side of [-1, 1]) for (let k = 1, x = half + 11; k < 4; k++) { // outwards, for as long as there is room
    const v = n + side * k, size = [1, .78, .62][k - 1], w = wide(v) * size; if (v < 0 || far && v === g || x + w > (side === far ? room : edge)) break;
    want.set(v, [side * (x + w / 2), size, [1, .85, .7][k - 1]]); x += w + 9;
  }
  const slot = by => by ? Math.sign(by) * Math.min(edge, half + 40 * Math.abs(by)) + 'px' : '0px';
  for (const [v, e] of marks) if (!want.has(v)) { marks.delete(v); e.classList.add('off'); e.style.setProperty('--x', slot(v - n)); setTimeout(() => e.remove(), 300) }
  for (const [v, [x, size, o]] of want) {
    let e = marks.get(v); if (!e) { e = document.createElement('span'); e.className = 'k'; e.ariaHidden = 'true'; e.textContent = v; e.style.setProperty('--x', slot(v - last)); d.append(e); marks.set(v, e); e.offsetWidth }
    e.style.setProperty('--x', x + 'px'); e.style.setProperty('--s', size); e.style.setProperty('--o', o);
  }
  last = n; $('rule').style.setProperty('--c', n);
}
function warn(t) { const w = $('warn'); w.hidden = !t; if (t && w.textContent !== t) w.textContent = t }
let quiet = 0; function say(t, ms) { clearTimeout(quiet); $('msg').hidden = !t; $('msg').textContent = t || ''; if (t && ms) quiet = setTimeout(() => say(''), ms) }

// ---------- drawing ----------
function paint(d, numbers, odd = []) {
  const s = Math.min(numbers ? 3 : 2, devicePixelRatio || 1), [bw, bh] = box(); if (over.width !== Math.round(bw * s) || over.height !== Math.round(bh * s)) { over.width = Math.round(bw * s); over.height = Math.round(bh * s) } // live rings: fewer pixels to fill
  const W = over.width, H = over.height, dp = W / Math.max(1, bw), kx = W * zoom.k, ky = kx, ox = zoom.x * dp, oy = zoom.y * dp; oc.clearRect(0, 0, W, H);
  oc.textAlign = 'center'; oc.textBaseline = 'middle';
  oc.setLineDash([6 * dp, 5 * dp]); for (const p of odd) { oc.beginPath(); oc.ellipse(p[0] * kx + ox, p[1] * ky + oy, p[2] * kx, p[3] * ky, p[4], 0, 7); oc.lineWidth = 4.5 * dp; oc.strokeStyle = '#fff'; oc.stroke(); oc.lineWidth = 2.4 * dp; oc.strokeStyle = '#d9480f'; oc.stroke() } oc.setLineDash([]);
  d.forEach((p, i) => {
    const x = p[0] * kx + ox, y = p[1] * ky + oy, a = p[2] * kx * 1.06, b = p[3] * ky * 1.06, unsure = p[5] < SURE, tint = unsure && numbers ? '#d9480f' : '#1d6fe0', small = numbers && b < 10 * dp;
    if (!small || unsure) { oc.beginPath(); oc.ellipse(x, y, a, b, p[4], 0, 7); oc.lineWidth = 4.2 * dp; oc.strokeStyle = '#fff'; oc.stroke(); oc.lineWidth = 2.2 * dp; oc.strokeStyle = tint; oc.stroke() }
    if (!numbers) return;
    const ten = (i + 1) % 10 === 0, tiny = b < 6.4 * dp && !ten; // crowded with very small pills: a dot on each, a number on every tenth
    const f = Math.max(8.8 * dp, Math.min(15 * dp, b * .95)), r = tiny ? Math.min(3 * dp, b * .5) : f * (i > 98 ? 1.05 : .84);
    oc.beginPath(); oc.arc(x, y, r + (small ? 1.1 * dp : 0), 0, 7); oc.fillStyle = small ? '#fff' : tint; oc.fill(); oc.beginPath(); oc.arc(x, y, r, 0, 7); oc.fillStyle = ten ? '#10233f' : tint; oc.fill(); if (tiny) return;
    oc.fillStyle = '#fff'; oc.font = `700 ${f}px Overpass, sans-serif`; oc.fillText(i + 1, x, y + f * .1);
  });
}
function order(d) { // reading order in rows, so numbers are easy to follow
  if (!d.length) return d; const rh = median(d.map(p => p[3])) * 2.4, s = [...d].sort((a, b) => a[1] - b[1]), rows = []; let r = [];
  for (const p of s) { if (r.length && p[1] - r[0][1] > rh) { rows.push(r); r = [] } r.push(p) } rows.push(r);
  return rows.flatMap((q, i) => q.sort((a, b) => i % 2 ? b[0] - a[0] : a[0] - b[0]));
}

// ---------- zooming the frozen picture: two fingers, drag, trackpad or the button ----------
const zoom = { k: 1, x: 0, y: 0 }; let glide = 0; // picture point p shows at p * k + (x, y), in CSS pixels
function setZoom(k, x, y) {
  const [w, h] = box(); k = Math.min(8, Math.max(1, k)); if (k < 1.02) k = 1;
  zoom.k = k; zoom.x = Math.min(0, Math.max(w - w * k, x)); zoom.y = Math.min(0, Math.max(h - h * k, y));
  pic.style.transform = k === 1 ? '' : `translate(${zoom.x}px,${zoom.y}px) scale(${k})`; over.style.touchAction = k === 1 ? '' : 'none';
  $('zoomt').textContent = k === 1 ? tr('放大') : tr('還原'); $('zoom').hidden = mode !== 'hold'; if (mode === 'hold') paint(held.dets, true, held.odd);
}
const zoomAt = (k, cx, cy, px = cx, py = cy) => { k = Math.min(8, Math.max(1, k)); setZoom(k, px - (cx - zoom.x) / zoom.k * k, py - (cy - zoom.y) / zoom.k * k) }; // the point under (cx, cy) moves to (px, py)
$('zoom').onclick = () => {
  const a = { ...zoom }, [w, h] = box(), d = held.dets, m = i => d.length ? median(d.map(p => p[i])) * w : [w, h][i] / 2, k = a.k > 1 ? 1 : 2.5, b = k === 1 ? { x: 0, y: 0 } : { x: w / 2 - m(0) * k, y: h / 2 - m(1) * k };
  const t0 = performance.now(), long = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 220; cancelAnimationFrame(glide);
  const go = t => { const q = Math.min(1, Math.max(0, (t - t0) / long)), e = 1 - (1 - q) ** 3; setZoom(a.k + (k - a.k) * e, a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e); if (q < 1 && mode === 'hold') glide = requestAnimationFrame(go) }; go(t0 + (long === 1 ? 1 : 0));
};
{
  let last = null; const spot = e => { const r = over.getBoundingClientRect(), t = [...e.touches].slice(0, 2).map(q => [q.clientX - r.left, q.clientY - r.top]); return t.length > 1 ? { n: 2, x: (t[0][0] + t[1][0]) / 2, y: (t[0][1] + t[1][1]) / 2, d: Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]) || 1 } : t.length ? { n: 1, x: t[0][0], y: t[0][1], d: 1 } : null };
  over.addEventListener('touchstart', e => { if (mode !== 'hold') return; if (e.touches.length > 1) e.preventDefault(); cancelAnimationFrame(glide); last = spot(e) }, { passive: false });
  over.addEventListener('touchmove', e => {
    if (mode !== 'hold' || !last) return; const s = spot(e); if (s.n === 1 && zoom.k === 1) return;
    if (e.cancelable) e.preventDefault(); if (s.n !== last.n) { last = s; return }
    zoomAt(zoom.k * s.d / last.d, last.x, last.y, s.x, s.y); last = s;
  }, { passive: false });
  over.addEventListener('touchend', e => { last = spot(e) }); over.addEventListener('touchcancel', () => { last = null });
  over.addEventListener('wheel', e => { if (mode !== 'hold' || !(e.ctrlKey || zoom.k > 1)) return; e.preventDefault(); const r = over.getBoundingClientRect(); zoomAt(zoom.k * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .002)), e.clientX - r.left, e.clientY - r.top) }, { passive: false });
  let from = null; over.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; from = mode === 'hold' && zoom.k > 1 ? [e.clientX, e.clientY] : null });
  addEventListener('pointermove', e => { if (!from || e.pointerType !== 'mouse') return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; setZoom(zoom.k, zoom.x + dx, zoom.y + dy); from = [e.clientX, e.clientY] });
  addEventListener('pointerup', () => { from = null });
}

// ---------- hold: freeze, recount at higher detail ----------
// The close look can lose a pill that the wider looks saw plainly: a groove or print beneath it breaks it into pieces. Seen surely twice before, it counts,
// as long as it fits the others and nothing else was counted there.
function again(r, early) {
  const same = (p, q) => Math.max(apart(p, q), apart(q, p)), add = [];
  for (const p of early.flat().filter(p => p[5] >= SURE).sort((a, b) => b[5] - a[5])) if (early.filter(l => l.some(q => q[5] >= SURE && same(p, q) < .7)).length > 1 && ![...r.keep, ...add].some(q => same(p, q) < SEP * 1.1)) add.push(p);
  if (!add.length || add.length > Math.max(1, r.keep.length * .1)) return { keep: r.keep, odd: r.odd ?? [] };
  const q = agree([...r.keep, ...add]), back = add.filter(p => q.keep.some(k => same(p, k) < .3)), keep = [...r.keep, ...back]; return { keep, odd: (r.odd ?? []).filter(o => !back.some(p => same(o, p) < SEP)) };
}
async function careful() { // find the right zoom, then read the pills several times there and merge
  const all = { x: 0, y: 0, w: 1, h: held.img.height / held.img.width }; let top = null; const most = Math.sqrt(MAXPX / all.h), early = [];
  for (const px of [430, 720, 1060, 1500].filter((v, i, a) => !i || a[i - 1] < most)) { const { keep } = agree((await look(all, Math.min(px, most), CAND)).dets), s = sureness(keep); early.push(keep); if (!top || s > top.s * 1.1) top = { s, keep } }
  if (!top.keep.length) return { keep: [], odd: [] };
  let r = top; for (const [n, zoom] of [[1, 1], [ZOOMS.length, 0]]) { const v = windowOn(r.keep), px = pxFor(v, r.keep, MAXPX), L = []; for (const z of n === 1 ? [zoom] : ZOOMS) for (const flip of n === 1 ? [false] : [false, true]) L.push((await look(v, Math.min(px * z, Math.sqrt(MAXPX / (v.w * v.h))), CAND, flip)).dets); const q = agree(merge(L)); if (q.keep.length) { r = q; if (n === 1) early.push(q.keep) } }
  return again(r, early);
}
function merge(L) { // the same pill in several looks: scores average, a look that missed it counts as zero
  const G = []; for (const d of L) { const used = new Set; for (const q of [...d].sort((a, b) => b[5] - a[5])) { let j = -1, m = .7; G.forEach((g, i) => { if (!used.has(i) && Math.abs(g[0][0] - q[0]) < g[0][2] + q[2]) { const e = Math.max(apart(q, g[0]), apart(g[0], q)); if (e < m) { m = e; j = i } } }); if (j < 0) { G.push([q, q[5], q[5]]); used.add(G.length - 1) } else { const g = G[j]; used.add(j); g[1] += q[5]; if (q[5] > g[2]) { g[0] = q; g[2] = q[5] } } } }
  const out = []; for (const p of G.map(([q, s]) => { const p = [...q]; p[5] = s / L.length; return p }).sort((a, b) => b[5] - a[5])) if (!out.some(q => Math.max(apart(p, q), apart(q, p)) < .6)) out.push(p); return out;
}
const total = () => held.right ?? held.dets.length;
async function hold(img) {
  if (!engine) return; const from = mode; held = { img, dets: [], odd: [], live: from === 'hold' || !hist.length ? null : median(hist.slice(-9)), right: null, auto: null, how: way === 'photo' ? 'photo' : from }; for (const b of ['fix', 'addb', 'save']) $(b).disabled = true; $('help').hidden = true;
  mode = 'hold'; loopId++; era++; vid.pause();
  pic.width = img.width; pic.height = img.height; pc.drawImage(img, 0, 0); vid.hidden = true; lay(); oc.clearRect(0, 0, over.width, over.height); $('num').dataset.s = 'wait'; $('st').textContent = way === 'photo' ? '' : tr('再仔細數一次…');
  tools(); warn(''); say(''); panel(); if (way === 'photo') { lead(tr('正在數…')); $('goalb').hidden = true } else if (!held.live) $('num').textContent = '0'; if (from !== 'hold') setZoom(1, 0, 0);
  const me = held; while (busy) await new Promise(r => setTimeout(r, 8)); if (held !== me || mode !== 'hold') return; // taken again before this one was counted
  busy = true; try { const r = await careful(); if (held !== me) return; held.dets = order(r.keep); held.odd = r.odd; held.auto = { dets: held.dets, odd: held.odd }; for (const b of ['fix', 'addb', 'save']) $(b).disabled = false } catch (e) { say(tr('辨識中斷了：{0}', e.message)) } finally { busy = false } if (mode !== 'hold') return;
  const n = held.dets.length; if (held.odd.length) warn(tr('有 {0} 個沒算進去（虛線：大小、顏色不同或疑似重疊），實際有的話請按「數錯了」', held.odd.length)); else if (held.live != null && held.live !== n) warn(tr('即時看到 {0} 顆，定格算出 {1} 顆，請仔細核對', held.live, n));
  else if (way === 'photo' && held.dets.some(p => Math.min(p[0], p[1], 1 - p[0], img.height / img.width - p[1]) < p[3] * 1.1)) warn(tr('靠邊的藥丸可能沒拍完整，建議重拍'));
  stage.dataset.state = 'held'; drawHold();
}
function drawHold() { if (stage.dataset.state !== 'held') return; paint(held.dets, true, held.odd); count(total(), 'hold'); sums(); $('help').hidden = held.right != null || !!held.odd.length } // the yellow note says the same about what was left out
function snap() { // copy what the stage shows now
  const [w, h] = box(), c = document.createElement('canvas'); let k;
  if (mode === 'demo') { k = Math.min(1, 1280 / Math.max(pic.width, pic.height)); c.width = pic.width * k; c.height = pic.height * k; c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height); return c }
  const s = cover(vid.videoWidth, vid.videoHeight), W = s[2]; k = Math.min(2000 / Math.max(W, W * h / w), 1); c.width = W * k; c.height = c.width * h / w; const g = c.getContext('2d'); g.fillStyle = '#0f37ab'; g.fillRect(0, 0, c.width, c.height); g.setTransform(c.width, 0, 0, c.width, 0, 0); source(g); return c;
}

// ---------- camera ----------
// 4:3 is the whole sensor; 16:9 would cut off a quarter of the width of a phone held upright.
const ULTRA = /ultra[ -]?wide|超廣角|超广角|超広角|초광각/i;
let wide = null; // how this phone reaches its ultra-wide lens: { id } of a camera, or { zoom }; null when it has none
const camera = id => navigator.mediaDevices.getUserMedia({ audio: false, video: { ...(id ? { deviceId: { exact: id } } : { facingMode: { ideal: 'environment' } }), width: { ideal: 1920 }, height: { ideal: 1440 }, frameRate: { ideal: 30 } } });
const track = () => stream?.getVideoTracks()[0], able = () => track()?.getCapabilities?.() ?? {}, quit = () => { const t = track(); if (t) t.onended = null; stream?.getTracks().forEach(t => t.stop()); stream = null };
async function findWide() { // lens names can be read only after the camera has been allowed
  const d = (await navigator.mediaDevices.enumerateDevices?.().catch(() => []) ?? []).find(d => d.kind === 'videoinput' && ULTRA.test(d.label) && !/front|前/i.test(d.label)), z = able().zoom;
  return d ? { id: d.deviceId } : z && z.min < .95 ? { zoom: z.min } : null;
}
function tools() { $('torch').hidden = mode !== 'camera' || !able().torch; $('lens').hidden = mode !== 'camera' || !wide; $('lens').setAttribute('aria-pressed', !!wide && store.get('wide', false)) }
async function openCam() {
  if ('lock' in app.dataset) return;
  say('');
  const no = self === top ? tr(APP ? '相機沒有開啟。請到手機的「設定」找到數藥仔，允許使用相機，再回來按「數藥」。' : '相機沒有開啟。請在瀏覽器裡允許這個網站使用相機，再按一次。') : tr('這裡沒辦法直接開鏡頭。請用手機的 Safari 或 Chrome 打開這一頁並允許相機。');
  if (!navigator.mediaDevices?.getUserMedia) return say(no);
  try {
    const want = store.get('wide', false), id = want && store.get('wideId', ''); quit();
    if (id) stream = await camera(id).catch(() => null); stream ??= await camera(); wide = await findWide();
    if (want && wide?.id && track().getSettings?.().deviceId !== wide.id) { quit(); stream = await camera(wide.id).catch(() => { wide = null; return camera() }) }
    if (wide?.id) store.set('wideId', wide.id);
    vid.removeAttribute('src'); vid.srcObject = stream; vid.loop = false; await vid.play(); store.set('cam', true); live('camera'); if (!store.get('tray', false)) card('mTip');
    const set = o => track()?.applyConstraints({ advanced: [o] }).catch(() => { }); if (able().focusMode?.includes('continuous')) await set({ focusMode: 'continuous' }); if (wide?.zoom) await set({ zoom: want ? wide.zoom : 1 });
    $('torch').setAttribute('aria-pressed', 'false'); tools(); const t = track(); if (t) t.onended = () => mode === 'camera' && closeCam();
  } catch (e) { quit(); if (mode === 'camera') closeCam(); say(e.name === 'NotFoundError' ? tr('找不到相機。請用有鏡頭的手機打開。') : no) }
}
$('lens').onclick = async () => { const b = $('lens'); b.disabled = true; store.set('wide', !store.get('wide', false)); b.setAttribute('aria-pressed', store.get('wide', false)); await openCam(); b.disabled = false };
function live(m) { mode = m; cancelAnimationFrame(glide); lay(); setZoom(1, 0, 0); hist = []; sway = calm(); times = []; tracks = []; view = null; best = null; wasStable = false; era++; oc.clearRect(0, 0, over.width, over.height); vid.hidden = m === 'demo'; if (m !== 'demo') drawLive(); warn(''); panel(); lay(); count(0, 'wait'); tools(); loop() }
function closeCam() { quit(); vid.pause(); vid.srcObject = null; $('torch').setAttribute('aria-pressed', 'false'); live('demo') }
function panel() {
  card(''); const h = mode === 'hold', run = mode === 'camera'; $('mLive').hidden = h; $('mHold').hidden = !h; $('cam').hidden = run; $('hold').hidden = !run; $('again').hidden = !h; $('ke').hidden = !h; $('tag').hidden = mode !== 'demo';
  $('againt').textContent = !stream ? tr('返回') : way === 'photo' ? tr('重拍') : tr('繼續數'); $('log').hidden = h; $('holdt').textContent = way === 'photo' ? tr('拍照') : tr('定格'); $('wayp').setAttribute('aria-pressed', way === 'photo'); $('wayl').setAttribute('aria-pressed', way === 'live'); app.dataset.way = way; app.dataset.mode = aiming() ? 'aim' : mode; stage.dataset.state = h ? 'counting' : run ? 'live' : 'demo'; sums(); dispatchEvent(new Event('mode'));
}
function card(id) { // one question at a time; the keyboard may shrink the window, the picture stays as it is
  for (const c of ['mGoal', 'mFix', 'mTip']) $(c).hidden = c !== id; $('veil').hidden = !id; app.style.height = id && id !== 'mTip' ? app.offsetHeight + 'px' : ''; if (!id) scrollTo(0, 0);
}
$('cam').onclick = openCam;
$('hold').onclick = () => vid.readyState >= 2 && hold(snap());
function choose(w) { const same = w === way; way = w; store.set('way', w); say(''); if (mode === 'demo') { panel(); if (engine) openCam() } else if (!same) live('camera') }
$('wayp').onclick = () => choose('photo'); $('wayl').onclick = () => choose('live');
function resume() { say(''); if (stream && !stream.active) { stream = null; openCam() } else if (stream) { vid.play(); live('camera') } else live('demo') }
$('again').onclick = resume;
$('torch').onclick = async () => { const on = $('torch').getAttribute('aria-pressed') !== 'true'; try { await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: on }] }); $('torch').setAttribute('aria-pressed', on) } catch { $('torch').hidden = true } };

// ---------- totals, records ----------
function sums() { // batches counted one after another; while one is frozen, say what it would add up to
  const k = batches.length, t = batches.reduce((a, b) => a + b, 0), p = $('sumt'), b = document.createElement('b'), h = mode === 'hold' && stage.dataset.state === 'held'; $('sum').hidden = !k; $('savet').textContent = k ? tr('結算') : way === 'photo' ? tr('下一張') : tr('下一份'); store.set('batches', batches); if (!k) return;
  b.textContent = h ? t + total() : t; const [x, y] = (h ? tr('前 {0} 批 {1} 顆，加這批共 # 顆', k, t) : tr('累計 {0} 批，共 # 顆', k)).split('#'); p.replaceChildren(x, b, y);
}
$('addb').onclick = () => { batches.push(total()); resume() };
$('clr').onclick = () => { batches = []; sums() };
$('save').onclick = () => {
  setZoom(1, 0, 0); const c = document.createElement('canvas'), k = 320 / Math.max(held.img.width, held.img.height); c.width = held.img.width * k; c.height = held.img.height * k; const g = c.getContext('2d'); g.drawImage(held.img, 0, 0, c.width, c.height); g.drawImage(over, 0, 0, c.width, c.height);
  const all = [...batches, total()], n = all.reduce((a, b) => a + b, 0), recs = store.get('recs', []); recs.unshift({ t: Date.now(), n, g: goal, b: all.length > 1 ? all : undefined, i: c.toDataURL('image/jpeg', .7) });
  while (recs.length > 60) recs.pop(); let ok = store.set('recs', recs); while (!ok && recs.length > 1) { recs.pop(); ok = store.set('recs', recs) }
  if (ok) batches = []; list(); resume(); say(ok ? tr('{0} 顆，已存到紀錄', n) : tr(APP ? '手機空間不足，紀錄沒有存下來。' : '這個瀏覽器不讓網頁存資料，紀錄沒有存下來。'), ok ? 3000 : 0);
};
function list() {
  const recs = store.get('recs', []), el = (t, x) => { const e = document.createElement(t); if (x != null) e.textContent = x; return e }, day = t => new Date(t).toDateString(), out = []; let ul, last = ''; $('none').hidden = !!recs.length;
  recs.forEach((r, i) => {
    if (day(r.t) !== last) { last = day(r.t); const d = new Date(r.t); out.push(el('h2', last === day(Date.now()) ? tr('今天') : last === day(Date.now() - 864e5) ? tr('昨天') : (LANG === 'zh' ? `${d.getMonth() + 1} 月 ${d.getDate()} 日` : d.toLocaleDateString(LANG, { month: LANG === 'en' ? 'short' : 'long', day: 'numeric' }))), ul = el('ul')); ul.className = 'set' }
    const li = el('li'), im = el('img'), d = el('div'), x = el('button', tr('刪除')), note = r.b ? tr('累計 {0} 批，{1}', r.b.length, r.b.join(LANG === 'zh' || LANG === 'ja' ? '＋' : ' + ')) : r.m || (r.g ? tr('目標 {0}', r.g) : ''); if (/^data:image\/jpeg/.test(r.i)) im.src = r.i; im.alt = '';
    d.append(el('span', new Date(r.t).toLocaleTimeString(LANG === 'en' ? navigator.language : 'zh-TW', { hour: LANG === 'en' ? 'numeric' : '2-digit', minute: '2-digit', hour12: LANG === 'en' ? undefined : false }))); if (note) d.append(el('small', note));
    x.type = 'button'; x.setAttribute('aria-label', tr('刪除 {0} 顆的紀錄', r.n)); x.onclick = () => { const a = store.get('recs', []); a.splice(i, 1); store.set('recs', a); list() }; li.append(el('b', r.n), d, im, x); ul.append(li);
  });
  $('list').replaceChildren(...out);
}
$('log').onclick = () => { resting = true; vid.pause(); list(); $('logp').hidden = false; $('logp').scrollTop = 0 };
$('unlog').onclick = () => { $('logp').hidden = true; resting = false; if (mode === 'camera') resume(); else if (mode === 'demo' && engine) openCam() };

// ---------- target ----------
$('flag').onclick = $('line').onclick = () => { if ($('goalb').hidden) return; say(''); // the whole line, because the words in front of the button keep changing length
  card('mGoal'); $('goal').value = goal || ''; $('goal').focus() };
const aim = n => { goal = n; store.set('goal', n || ''); $('goal').blur(); card(''); if (mode === 'hold') drawHold(); else if (aiming()) count(0, 'wait') };
$('mGoal').onsubmit = e => { e.preventDefault(); const n = Math.round(+$('goal').value); aim(n > 0 && n < 1000 ? n : 0) };
$('nogoal').onclick = () => aim(0);
$('veil').onclick = () => { if (!$('mGoal').hidden) aim(goal); else if (!$('mTip').hidden) tipped() };

// ---------- the first time: not on a steel tray, its sides mirror the pills ----------
const tipped = () => { store.set('tray', true); card('') };
$('tipok').onclick = tipped; $('tray2').replaceChildren(...$('tray').cloneNode(true).childNodes);

// ---------- 勘誤: send the untouched picture and the right count to the owner's cloud folder ----------
// Nothing leaves the phone until 「送出」 is pressed. A report that cannot be sent waits in this browser and goes out later.
const INBOX = 'https://script.google.com/macros/s/AKfycbzcJMA2E9t9F85pRdMkjp9b5-4V4DLcRpD0dm2ZD7Kjd4uQmZ7Di86upl6Y2e5HSfrifQ/exec', HOME = 'whatheham-pixel.github.io';
let sending = null;
const db = () => new Promise((ok, no) => { const r = indexedDB.open('pillfix', 1); r.onupgradeneeded = () => r.result.createObjectStore('out', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) });
async function outbox(how, f) { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('out', how), q = f(t.objectStore('out')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error) }) } finally { d.close() } }
async function pack(right) { // one JPEG; the numbers and ring positions ride inside it as a JPEG comment
  const c = held.img, list = d => d.map(p => p.slice(0, 6).map(v => +v.toFixed(4)));
  const note = { v: 6, app: held.auto.dets.length, right, how: held.how, live: held.live, size: [c.width, c.height], dets: list(held.auto.dets), odd: list(held.auto.odd) };
  const j = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .92))).arrayBuffer()), t = new TextEncoder().encode('PILLFIX ' + JSON.stringify(note)).slice(0, 65000);
  const at = j[2] === 255 && j[3] === 224 ? 4 + j[4] * 256 + j[5] : 2, n = t.length + 2, o = new Uint8Array(j.length + n + 2);
  o.set(j.subarray(0, at)); o.set([255, 254, n >> 8, n & 255], at); o.set(t, at + 4); o.set(j.subarray(at), at + n + 2);
  return { id: Array.from(crypto.getRandomValues(new Uint8Array(12)), v => (v % 36).toString(36)).join(''), app: note.app, right, jpg: new Blob([o], { type: 'image/jpeg' }) };
}
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error); r.readAsDataURL(blob) });
async function post(r) { // -> 'sent' | 'later' | 'refused'
  if (!INBOX) return 'later'; const stop = new AbortController, t = setTimeout(() => stop.abort(), 90000);
  try { const a = await (await fetch(INBOX, { method: 'POST', body: JSON.stringify({ id: r.id, app: r.app, right: r.right, img: await b64(r.jpg) }), signal: stop.signal })).json(); return a.ok ? 'sent' : a.why === 'bad' || a.why === 'big' ? 'refused' : 'later' } catch { return 'later' } finally { clearTimeout(t) }
}
function flush() { return sending ??= (async () => { const done = {}; try { for (const r of await outbox('readonly', s => s.getAll())) { const a = done[r.id] = await post(r); if (a === 'later') break; await outbox('readwrite', s => s.delete(r.id)) } } catch { } return done })().finally(() => { sending = null }) }
const oops = t => { $('fixe').hidden = !t; $('fixe').textContent = t || '' };
function closeFix(note) { $('right').blur(); card(''); say(note, 6000) }
$('fix').onclick = () => {
  if (location.hostname !== HOME) return say(tr('這一頁不能上傳照片。要回報請用 {0}/pill-counter 那一版。', HOME));
  say(''); card('mFix'); $('fixn').textContent = tr('App 數 {0} 顆，正確是幾顆？', held.auto.dets.length); $('right').value = held.right ?? ''; $('send').disabled = false; $('send').textContent = tr('送出'); oops(''); $('right').focus();
};
$('nofix').onclick = () => closeFix('');
$('mFix').onsubmit = async e => {
  e.preventDefault(); const t = $('right').value.trim(), n = +t; if (!/^\d{1,3}$/.test(t)) { $('right').focus(); return oops(tr('請填 0 到 999 的整數。')) };
  const at = held; $('send').disabled = true; $('send').textContent = tr('上傳中…'); oops(''); let a = 'later', kept = true;
  try { const r = await pack(n); try { await outbox('readwrite', s => s.put(r)) } catch { kept = false } if (kept) { await sending; a = (await flush())[r.id] ?? 'later' } else a = await post(r) } catch { kept = false }
  if (held !== at || mode !== 'hold') return; $('send').disabled = false; $('send').textContent = tr('送出');
  if (a === 'later' && !kept) return oops(tr('沒有傳出去。請確認網路後再按一次「送出」。')); if (a === 'refused') return oops(tr('雲端不收這張照片，請換一張再試。'));
  held.right = n; drawHold(); closeFix(a === 'sent' ? tr('已上傳，謝謝。App 數 {0} 顆，正確 {1} 顆。', at.auto.dets.length, n) : INBOX ? tr('已經先存在這支手機，下次開啟數藥仔時會自動補傳。') : tr('已經先存在這支手機，等雲端接好就會自動補傳。'));
};
addEventListener('online', flush);

// ---------- start ----------
new ResizeObserver(fit).observe(stage); list();
document.addEventListener('visibilitychange', () => { if (!document.hidden && mode === 'camera' && !resting) vid.play().catch(() => { }) });
const im = new Image(); im.onload = () => { demo = im; drawDemo(0) }; im.src = 'demo.jpg?v=31';
// for the phone shell: what the page is doing, and what its buttons do
globalThis.counter = { get mode() { return mode }, open: openCam, close: closeCam, back() { if (!$('veil').hidden) { if (!$('mTip').hidden) tipped(); else if ($('mFix').hidden) aim(goal); else closeFix('') } else if (!$('logp').hidden) $('unlog').click(); else if (mode === 'hold') resume(); else return false; return true }, look: hold };
panel();
addEventListener('keydown', e => { if (e.key === 'Escape' && counter.back()) e.preventDefault() });
async function begin() { // straight to the camera when that raises no surprise question
  if (APP) return openCam();
  const p = await navigator.permissions?.query({ name: 'camera' }).catch(() => null); if (mode === 'demo' && !resting && (p?.state === 'granted' || p?.state !== 'denied' && store.get('cam', false))) openCam();
}
flush(); startEngine().then(e => { engine = e; $('cam').disabled = false; $('perf').textContent = tr('模型就緒'); loop(); count(0, 'wait'); dispatchEvent(new Event('engine')); begin() }, e => { $('perf').textContent = tr('無法啟動'); $('st').textContent = tr('無法辨識'); say(tr(APP ? '這支手機的系統太舊，跑不動辨識模型。請更新系統（Android 請另外更新「Android System WebView」）。（{0}）' : '這個瀏覽器太舊，跑不動辨識模型。請更新系統或改用新版的 Chrome、Safari。（{0}）', e.message)) });
}
