// Once a day, and whenever the owner asks for it, looks through the order list in a tab of its own and sends the buyers of a counting tray to the management page.
const API = 'https://nbfnyyweudfxgmewjilc.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_EwR3mcH6kX0_9gR5UZmbiw_0J_RWBlQ', LIST = 'https://seller.shopee.tw/portal/sale/order', HOME = 'https://whatheham-pixel.github.io/pill-counter/admin/';
const local = chrome.storage.local, brief = chrome.storage.session, HOUR = 36e5, old = (t, h) => !t || Date.now() - new Date(t) > h * HOUR;
const call = async (fn, o) => { const { key } = await local.get('key'); const r = await fetch(API + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_key: key, ...o }), signal: AbortSignal.timeout(20e3) }), j = await r.json().catch(() => null); if (!r.ok) throw new Error(j?.message || 'net'); return j };
const note = async o => { await local.set(o); const { key, link, state } = await local.get(['key', 'link', 'state']), bad = key && (link === 'key' || state && state !== 'ok'); chrome.action.setBadgeBackgroundColor({ color: '#b3182f' }); chrome.action.setBadgeText({ text: bad ? '!' : '' }) };
const current = async () => (await brief.get('scan')).scan;

// way 0: a tab in the background · 1: a small window that does not take the focus · 2: a window in front, when the page does not draw itself otherwise
let opening = Promise.resolve();
const open = scan => opening = (async () => {
  let tab; if (scan.way === 0) tab = await chrome.tabs.create({ url: LIST, active: false }).catch(() => null);
  if (!tab) tab = (await chrome.windows.create({ url: LIST, type: 'popup', focused: scan.way === 2, width: 1100, height: 800 })).tabs[0];
  await brief.set({ scan: { ...scan, tab: tab.id } });
})();
async function end(scan, state, rows = []) {
  await brief.remove('scan'); chrome.tabs.remove(scan.tab).catch(() => { });
  try { const r = await call('scan_put', { p_rows: rows, p_state: state, p_done: true, p_full: scan.full }); await note({ state, at: Date.now(), fresh: r.new, ...(state === 'ok' ? { way: scan.way } : {}) }) } catch (e) { await note({ tried: Date.now(), ...(e.message === 'key' ? { link: 'key' } : {}) }) }
}
async function work() {
  const { key, tried } = await local.get(['key', 'tried']); if (!key) return;
  let scan = await current(); if (scan && Date.now() - scan.at > 6 * 6e4) { await end(scan, 'check'); scan = null }
  let s; try { s = await call('scan_ask') } catch (e) { return note({ link: e.message === 'key' ? 'key' : 'net' }) }
  await note({ link: 'ok', last: s.last }); if (scan || tried && !old(tried, 1 / 6)) return;
  if (s.want || old(s.last, 20) && old(s.fail, 3)) { const { way = 0 } = await local.get('way'); await open({ at: Date.now(), full: s.full, way }) }
}
let going; const tick = () => going ??= work().catch(() => { }).finally(() => going = null);

chrome.alarms.get('tick').then(a => a || chrome.alarms.create('tick', { periodInMinutes: 1 }));
chrome.alarms.onAlarm.addListener(tick); chrome.runtime.onStartup.addListener(tick);
chrome.runtime.onInstalled.addListener(d => { chrome.alarms.create('tick', { periodInMinutes: 1 }); if (d.reason === 'install') chrome.tabs.create({ url: HOME }) });
chrome.tabs.onRemoved.addListener(async id => { const s = await current(); if (s?.tab === id) await end(s, 'closed') });

const inside = {
  async mine(m, from) { await opening; const s = await current(); return { mine: !!s && s.tab === from.tab?.id, full: !!s?.full } },
  async done(m, from) { const s = await current(); if (!s || s.tab !== from.tab?.id) return; if (m.state === 'asleep' && s.way < 2) { await brief.remove('scan'); chrome.tabs.remove(s.tab).catch(() => { }); return open({ ...s, way: s.way + 1 }) } await end(s, m.state === 'asleep' ? 'check' : m.state, m.rows) },
  async seen(m) { const { key } = await local.get('key'), { sent = {} } = await brief.get('sent'), fresh = m.rows.filter(r => sent[r.sn] !== r.status + r.qty); if (!key || !fresh.length) return; await call('scan_put', { p_rows: fresh }); for (const r of fresh) sent[r.sn] = r.status + r.qty; await brief.set({ sent }) },
  async look() { const o = await local.get(['key', 'link', 'state', 'at', 'last', 'fresh']); return { ...o, key: !!o.key, busy: !!await current() } },
  async scan() { const s = await current(); if (!s) { const { way = 0 } = await local.get('way'); await open({ at: Date.now(), full: false, way }) } },
};
const outside = { // only the management page can reach these (see externally_connectable)
  async hello() { const o = await local.get(['key', 'link']); return { ok: true, paired: !!o.key && o.link !== 'key' } },
  async pair(m) { if (!/^[0-9a-f]{48}$/.test(m.key)) return { ok: false }; await local.set({ key: m.key }); await local.remove(['tried', 'state', 'last', 'fresh']); await brief.remove('sent'); await note({ link: 'ok' }); tick(); return { ok: true } },
  async now() { await local.remove('tried'); tick(); return { ok: true } },
};
const hear = set => (m, from, reply) => { const f = Object.hasOwn(set, m?.do) && set[m.do]; if (!f) return; f(m, from).then(r => reply(r ?? null), () => reply(null)); return true };
chrome.runtime.onMessage.addListener(hear(inside)); chrome.runtime.onMessageExternal.addListener(hear(outside));
