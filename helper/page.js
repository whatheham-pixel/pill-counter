// On the seller's own order list: reads account, order number, quantity and status of the orders with a counting tray. Nothing else, and it changes nothing.
{
const WORD = '數藥盤', say = o => chrome.runtime.sendMessage(o).catch(() => null), nap = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms) => { for (const end = Date.now() + ms; ;) { const r = f(); if (r) return r; if (Date.now() > end) return null; await nap(400) } };
const cards = () => [...document.querySelectorAll('a.order-card')], text = (e, s) => e.querySelector(s)?.textContent.trim() || '', here = () => location.pathname.startsWith('/portal/sale/order');
const trays = c => [...c.querySelectorAll('.item')].filter(i => text(i, '.item-name').includes(WORD));
const row = c => { const t = trays(c); return t.length ? { sn: /\d{6}[0-9A-Z]{4,16}/.exec(text(c, '.order-sn'))?.[0], account: text(c, '.buyer-username'), qty: t.reduce((n, i) => n + (+/\d+/.exec(text(i, '.item-amount'))?.[0] || 1), 0), status: text(c, '.order-status .status') } : null };
const fine = r => r && r.sn && r.account && r.status;
const first = () => text(document, 'a.order-card .order-sn'), only = () => { const c = cards(); return c.length > 0 && c.every(x => trays(x).length) };

async function walk(full) {
  const got = new Map(), take = () => { for (const c of cards()) { const r = row(c); if (fine(r)) got.set(r.sn, r) } }, out = state => ({ state, rows: [...got.values()] });
  if (!here() || /login|signin/.test(location.pathname)) return out(/login|signin/.test(location.href) ? 'login' : 'check');
  if (!await until(() => cards().length || /login|signin/.test(location.pathname), 25e3)) return out(document.hidden ? 'asleep' : 'check');
  if (!here()) return out('login'); take();
  // search for the product
  const box = document.querySelector('.search-input-group'), pick = box?.querySelector('.eds-selector'); if (!pick) return out('changed');
  pick.click(); const named = f => [...document.querySelectorAll('.eds-option')].find(e => f(e.textContent.trim())), opt = await until(() => named(t => t === '商品') || named(t => t.startsWith('商品')), 8e3); if (!opt) return out('changed'); opt.click();
  const field = await until(() => [...document.querySelectorAll('.search-input-group input')].find(i => i.placeholder.includes('商品')), 8e3), go = document.querySelector('button.search-btn'); if (!field || !go) return out('changed');
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, WORD); for (const k of ['input', 'change']) field.dispatchEvent(new Event(k, { bubbles: true })); await nap(600); go.click(); await nap(1500);
  if (!await until(only, 25e3)) return out(document.hidden ? 'asleep' : 'changed');
  const day = new Date(Date.now() - 60 * 864e5), old = `${day.getFullYear() % 100}${String(day.getMonth() + 1).padStart(2, '0')}${String(day.getDate()).padStart(2, '0')}`; // within 60 days an order may still change
  for (let n = 0; n < 80; n++) {
    const c = cards(), r = c.map(row); if (r.filter(fine).length < c.length / 2) return out('changed'); take();
    const next = document.querySelector('button.eds-pager__button-next'); if (!next || next.disabled || /disabled/.test(next.className)) return out('ok');
    if (!full && r.at(-1)?.sn?.slice(0, 6) < old) return out('ok');
    const was = first(); await nap(1200 + Math.random() * 1200); next.click(); if (!await until(() => first() && first() !== was && only(), 25e3)) return out(document.hidden ? 'asleep' : 'changed');
  }
  return out('ok');
}

(async () => {
  const job = await say({ do: 'mine' });
  if (job?.mine) { const r = await walk(job.full).catch(() => ({ state: 'changed', rows: [] })); return say({ do: 'done', ...r }) }
  // the owner looks through his orders himself: read along
  let was = ''; for (; ;) { await nap(3000); if (!chrome.runtime?.id) return; if (document.hidden || !here()) continue; const r = cards().map(row).filter(fine), now = JSON.stringify(r); if (r.length && now !== was) { was = now; await say({ do: 'seen', rows: r }) } }
})();
}
