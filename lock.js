// The door of the web page: the Shopee account that bought a counting tray opens it, on as many devices as trays. The phone app is packed without this file.
if (!globalThis.ReactNativeWebView) {
const LOCK = false; // true: everybody has to sign in. Until then only ?lock shows the door
const BUY = '';     // where the tray is sold
const API = 'https://nbfnyyweudfxgmewjilc.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_EwR3mcH6kX0_9gR5UZmbiw_0J_RWBlQ', STORE = 'https://apps.apple.com/app/id6853514652';
const GAP = /zh|ja/.test(LANG) ? '' : ' ', DAY = 864e5, $ = id => document.getElementById(id), app = $('app'), UA = navigator.userAgent, IOS = /iPhone|iPod/.test(UA);
Object.assign(WORDS, {
  '登入': ['Sign in', 'ログイン', '로그인'],
  '哪裡買': ['Buy', '購入', '구매'],
  'iPhone App': ['iPhone app', 'iPhone版', 'iPhone 앱'],
  '登出': ['Sign out', 'ログアウト', '로그아웃'],
  '用買數藥盤的蝦皮帳號登入': ['Sign in with the Shopee account that bought the tray', 'トレイを購入したShopeeアカウントでログイン', '트레이를 산 Shopee 계정으로 로그인'],
  'iPhone 有免費的 App，不用登入': ['On iPhone the app is free, no sign-in needed', 'iPhoneは無料アプリが使えます（ログイン不要）', 'iPhone은 무료 앱으로, 로그인 없이 쓸 수 있어요'],
  '蝦皮帳號': ['Shopee account', 'Shopeeアカウント', 'Shopee 계정'],
  '打買數藥盤的蝦皮帳號就好，不用密碼。買幾個盤，就能同時用幾台裝置。超過的話，最久沒用的那台會登出；前兩次換裝置免等，之後每 24 小時可以換一次。': ['Just the Shopee account that bought the tray, no password. You can use as many devices as trays you bought. One more signs out the device not used for longest; the first two changes are immediate, after that one change every 24 hours.', 'トレイを購入したShopeeアカウントだけでログインできます（パスワード不要）。購入したトレイの数だけ、同時に端末を使えます。それを超えると、いちばん使っていない端末がログアウトします。変更は2回まではすぐに、その後は24時間に1回できます。', '트레이를 산 Shopee 계정만 입력하세요(비밀번호 없음). 산 트레이 수만큼 기기를 함께 쓸 수 있어요. 더 로그인하면 가장 오래 쓰지 않은 기기가 로그아웃됩니다. 처음 두 번은 바로 바꿀 수 있고, 그다음부터는 24시간에 한 번입니다.'],
  '確認中…': ['Checking…', '確認中…', '확인 중…'],
  '換到這台': ['Use this device', 'この端末で使う', '이 기기에서 쓰기'],
  '換到這台使用？': ['Switch to this device?', 'この端末に切り替えますか？', '이 기기로 바꿀까요?'],
  '這個帳號能用 {2} 台，都有人在用。換過來之後，「{0}」會登出（上次使用 {1}）。': ['This account may use {2} {2|device|devices} and all are taken. Switching signs out “{0}” (last used {1}).', 'このアカウントで使えるのは{2}台で、すべて使用中です。切り替えると「{0}」がログアウトします（最後の使用：{1}）。', '이 계정은 {2}대까지 쓸 수 있고 모두 사용 중이에요. 바꾸면 “{0}”이(가) 로그아웃됩니다(마지막 사용 {1}).'],
  '這次免等，之後還能再免等換一次。': ['This change is immediate, and so is one more.', '今回はすぐに切り替えられます。すぐに切り替えられるのは、あと1回です。', '이번에는 바로 바꿀 수 있고, 한 번 더 바로 바꿀 수 있어요.'],
  '這是最後一次免等。換了之後，24 小時內不能再換。': ['This is the last immediate change. After it, you cannot change again for 24 hours.', 'すぐに切り替えられるのは今回が最後です。切り替えたあと24時間は変更できません。', '바로 바꿀 수 있는 마지막 기회예요. 바꾼 뒤 24시간 동안은 다시 바꿀 수 없어요.'],
  '換了之後，24 小時內不能再換。': ['After this you cannot change again for 24 hours.', '切り替えたあと24時間は変更できません。', '바꾼 뒤 24시간 동안은 다시 바꿀 수 없어요.'],
  '剛換過裝置，{0} 之後才能再換。現在請先用原本的裝置。': ['The device was changed recently. You can change again after {0}. Until then use the other device.', '最近端末を変更したため、次に変更できるのは{0}以降です。それまでは元の端末をお使いください。', '최근에 기기를 바꿔서 {0} 이후에 다시 바꿀 수 있어요. 그때까지는 원래 기기에서 쓰세요.'],
  '請打蝦皮帳號。': ['Enter your Shopee account.', 'Shopeeアカウントを入力してください。', 'Shopee 계정을 입력하세요.'],
  '找不到「{0}」。請打下單用的蝦皮帳號，在蝦皮「我的」頁面看得到。剛下單的話，明天再試。': ['“{0}” was not found. Enter the Shopee account you ordered with; it is shown on your Shopee profile page. If you have just ordered, try again tomorrow.', '「{0}」は見つかりません。注文に使ったShopeeアカウントを入力してください（Shopeeのマイページで確認できます）。注文したばかりの場合は、明日もう一度お試しください。', '“{0}”을(를) 찾을 수 없어요. 주문에 쓴 Shopee 계정을 입력하세요(Shopee 내 페이지에서 볼 수 있어요). 방금 주문했다면 내일 다시 시도하세요.'],
  '這個帳號目前不能用，請到蝦皮聊聊問賣家。': ['This account cannot be used at the moment. Please ask the seller in Shopee chat.', 'このアカウントは現在使えません。Shopeeチャットで販売者にお問い合わせください。', '이 계정은 지금 쓸 수 없어요. Shopee 채팅으로 판매자에게 문의하세요.'],
  '試太多次了，一小時後再試。': ['Too many tries. Please try again in an hour.', '試行回数が多すぎます。1時間後にもう一度お試しください。', '시도가 너무 많아요. 한 시간 뒤에 다시 시도하세요.'],
  '連不上網路，請確認後再試一次。': ['No connection. Please check it and try again.', '接続できません。通信を確認して、もう一度お試しください。', '연결할 수 없어요. 네트워크를 확인하고 다시 시도하세요.'],
  '這台已經登出': ['This device was signed out', 'この端末はログアウトしました', '이 기기는 로그아웃됐어요'],
  '這個帳號 {1} 在「{0}」登入了。': ['This account was used to sign in on “{0}” ({1}).', 'このアカウントで「{0}」がログインしました（{1}）。', '이 계정으로 “{0}”에서 로그인했어요({1}).'],
  '這裡是 App 裡的小視窗。請先用瀏覽器打開再登入，不然會多算一台裝置。': ['This is a window inside another app. Open the page in your browser first, or it counts as one more device.', 'アプリ内の画面です。先にブラウザで開いてください。このままだと別の端末として数えられます。', '다른 앱 안의 창이에요. 먼저 브라우저에서 여세요. 그러지 않으면 기기 한 대로 더 계산됩니다.'],
  '用瀏覽器打開': ['Open in browser', 'ブラウザで開く', '브라우저에서 열기'],
  '登入時會記下裝置種類和時間，只用來限制台數。': ['Signing in records the kind of device and the time, only to keep to the number of devices.', 'ログイン時に端末の種類と時刻を記録します。台数を守るためだけに使います。', '로그인하면 기기 종류와 시각을 기록하며, 기기 수를 지키는 데만 씁니다.'],
  '詳細說明': ['Details', '詳しく', '자세히'],
  '用「{0}」登入中': ['Signed in as “{0}”', '「{0}」でログイン中', '“{0}”(으)로 로그인 중'],
});
const mem = {}, keep = { get(k) { try { return JSON.parse(localStorage.getItem('pill.' + k)) ?? mem[k] } catch { return mem[k] } }, set(k, v) { mem[k] = v; try { v === undefined ? localStorage.removeItem('pill.' + k) : localStorage.setItem('pill.' + k, JSON.stringify(v)) } catch { } } };
let dev = keep.get('dev'); if (!/^[0-9a-f]{32}$/.test(dev)) { dev = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); keep.set('dev', dev) }
const plain = s => String(s || '').normalize('NFKC').toLowerCase().replace(/\s/g, '').replace(/^@+/, '').slice(0, 60);
const when = t => new Date(t).toLocaleString(LANG === 'zh' ? 'zh-TW' : LANG, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
const inside = /\bLine\//i.test(UA) ? 'line' : /FBAN|FBAV|Instagram/.test(UA) ? 'other' : '';
const name = (/iPhone/.test(UA) ? 'iPhone' : /iPad/.test(UA) ? 'iPad' : /Android/.test(UA) ? 'Android' : /Windows/.test(UA) ? 'Windows' : /Mac/.test(UA) ? 'Mac' : 'Linux') + ' ' + (inside === 'line' ? 'LINE' : inside ? 'Facebook' : /Edg/.test(UA) ? 'Edge' : /SamsungBrowser/.test(UA) ? 'Samsung' : /Firefox|FxiOS/.test(UA) ? 'Firefox' : /Chrome|CriOS/.test(UA) ? 'Chrome' : 'Safari');
const ask = async (fn, o) => { const r = await fetch(API + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_device: dev, ...o }), signal: AbortSignal.timeout?.(12000) }); if (!r.ok) throw new Error(r.status); return r.json() };

if (LOCK || new URLSearchParams(location.search).has('lock')) {
  document.head.insertAdjacentHTML('beforeend', `<style>
.app[data-lock] :is(#mLive,#mHold,#log,#line,#sum,#mTip){display:none!important}.app:not([data-lock]) :is(#gPad,#gSay){display:none}
#gSay{padding:0 8px;line-height:1.4}#gPad a.it{text-decoration:none;color:var(--ink);text-align:center}:root:lang(ja) #gPad .tri span{font-size:19px;top:26px}
#mGate input{font:600 21px/1.2 var(--sans);height:60px;padding:0 14px}#mGate .rule2{margin-top:6px}#mGate .note{margin:12px 0 0;background:var(--flag);color:#10233f;border-radius:12px;padding:8px 14px}#mGate .note a{display:block;color:inherit;font-weight:700;padding:8px 0 4px}#mGate .two{margin-top:14px}#mGate #gLog{margin-top:10px;font-size:13px}#gLog a{color:var(--num);padding:8px 2px;white-space:nowrap}
</style>`);
  document.querySelector('.read').insertAdjacentHTML('beforeend', `<div class="say" id="gSay"></div>`);
  $('mLive').insertAdjacentHTML('beforebegin', `<div class="pad" id="gPad"><span id="gl"></span><button class="tri" id="gOpen" type="button"><svg viewBox="0 0 128 112" aria-hidden="true"><path d="M14 14H114L64 98Z"/></svg><span></span></button><span id="gr"></span></div>`);
  $('veil').insertAdjacentHTML('afterend', `<div class="veil" id="gVeil" hidden></div><form class="ask" id="mGate" hidden novalidate><label for="gCode" id="gHead"></label><p class="rule2" id="gText"></p><p class="note" id="gNote" hidden></p><input id="gCode" type="text" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="62" enterkeyhint="go" aria-describedby="gText"><p class="oops" id="gOops" role="alert" hidden></p><div class="two"><button type="button" id="gNo"></button><button class="go" type="submit" id="gGo"></button></div><p id="gLog"></p></form>`);
  const link = (at, href, text, icon) => { $(at).outerHTML = `<a class="it" id="${at}" href="${href}" target="_blank" rel="noopener"><svg class="ic" width="26" height="26" viewBox="0 0 22 22" aria-hidden="true"><path d="${icon}"/></svg>${text}</a>` };
  if (BUY) link('gl', BUY, tr('哪裡買'), 'M4 7h14l-1.2 11H5.2zM8 7a3 3 0 0 1 6 0'); link('gr', STORE, tr('iPhone App'), 'M7 2.5h8v17H7zM10 16.8h2');
  $('gOpen').lastChild.textContent = tr('登入'); $('gCode').placeholder = tr('蝦皮帳號'); $('gNo').textContent = tr('取消'); $('gLog').textContent = tr('登入時會記下裝置種類和時間，只用來限制台數。') + ' '; $('gLog').append(Object.assign(document.createElement('a'), { href: 'privacy-web.html', target: '_blank', textContent: tr('詳細說明') })); $('gSay').textContent = tr(IOS ? 'iPhone 有免費的 App，不用登入' : '用買數藥盤的蝦皮帳號登入');
  if (inside) { $('gNote').hidden = false; $('gNote').textContent = tr('這裡是 App 裡的小視窗。請先用瀏覽器打開再登入，不然會多算一台裝置。'); if (inside === 'line') { const a = document.createElement('a'), u = new URL(location.href); u.searchParams.set('openExternalBrowser', '1'); a.href = u; a.textContent = tr('用瀏覽器打開'); $('gNote').append(a) } }

  let mine = keep.get('user'), take = false, last = 0; // mine: { name, ok }, ok: when the account was last confirmed
  if (!mine?.name) mine = null;
  const oops = s => { $('gOops').hidden = !s; $('gOops').textContent = s || '' };
  const face = (head, text, go, typed = true) => { $('gHead').textContent = head; $('gText').textContent = text; $('gGo').textContent = go; $('gGo').disabled = false; $('gCode').hidden = !typed; oops('') };
  const plainFace = () => { take = false; face(tr('蝦皮帳號'), tr('打買數藥盤的蝦皮帳號就好，不用密碼。買幾個盤，就能同時用幾台裝置。超過的話，最久沒用的那台會登出；前兩次換裝置免等，之後每 24 小時可以換一次。'), tr('登入')) };
  const show = o => { $('mGate').hidden = $('gVeil').hidden = !o; app.style.height = o ? app.offsetHeight + 'px' : ''; if (!o) { $('gCode').blur(); scrollTo(0, 0) } };
  const shut = () => { app.dataset.lock = ''; if (counter.mode !== 'demo') counter.close() };
  const open = who => {
    mine = { name: who, ok: Date.now() }; last = Date.now(); keep.set('user', mine); show(false); delete app.dataset.lock; tell();
    if ($('cam').disabled) keep.set('cam', true); else counter.open(); // still loading: the page opens the camera itself when it is ready
  };
  const tell = () => { // on the records page: who is signed in
    let p = $('gMine'); if (!p) { p = document.createElement('p'); p.id = 'gMine'; p.innerHTML = '<span></span><button type="button"></button>'; p.style.cssText = 'margin:0;font-size:14px;color:var(--mute);display:flex;align-items:center;gap:10px'; p.lastChild.style.cssText = 'border:0;background:none;color:var(--num);font-weight:600;min-height:44px;padding:0 4px'; p.lastChild.textContent = tr('登出'); p.lastChild.onclick = () => { mine = null; keep.set('user'); $('unlog').click(); shut(); tell(); plainFace(); $('gCode').value = '' }; $('perf').before(p) }
    p.hidden = !mine; p.firstChild.textContent = mine ? tr('用「{0}」登入中', mine.name) : '';
  };
  // what the server said when it did not let us in
  const stop = (r, who) => {
    if (r.state === 'busy') { take = true; face(tr('換到這台使用？'), tr('這個帳號能用 {2} 台，都有人在用。換過來之後，「{0}」會登出（上次使用 {1}）。', r.name, when(r.at), r.seats) + GAP + tr(r.free > 1 ? '這次免等，之後還能再免等換一次。' : r.free ? '這是最後一次免等。換了之後，24 小時內不能再換。' : '換了之後，24 小時內不能再換。'), tr('換到這台'), false); return $('gGo').focus() }
    if (take) plainFace(); $('gCode').value = who; oops(r.state === 'wait' ? tr('剛換過裝置，{0} 之後才能再換。現在請先用原本的裝置。', when(r.until)) : r.state === 'none' ? tr('找不到「{0}」。請打下單用的蝦皮帳號，在蝦皮「我的」頁面看得到。剛下單的話，明天再試。', who) : tr(r.state === 'slow' ? '試太多次了，一小時後再試。' : '這個帳號目前不能用，請到蝦皮聊聊問賣家。'));
  };
  $('gOpen').onclick = () => { plainFace(); show(true); if (!$('gCode').value) $('gCode').focus() };
  $('gNo').onclick = $('gVeil').onclick = () => take ? plainFace() : show(false);
  $('gCode').oninput = () => oops('');
  $('mGate').onsubmit = async e => {
    e.preventDefault(); const who = plain($('gCode').value), b = $('gGo'), was = b.textContent; if (!who) { oops(tr('請打蝦皮帳號。')); return $('gCode').focus() }
    b.disabled = true; b.textContent = tr('確認中…'); oops('');
    try { const r = await ask('user_login', { p_account: who, p_name: name, p_take: take }); b.disabled = false; b.textContent = was; r.state === 'ok' ? open(who) : stop(r, who) } catch { b.disabled = false; b.textContent = was; oops(tr('連不上網路，請確認後再試一次。')) }
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('mGate').hidden) { e.stopImmediatePropagation(); $('gNo').click() } }, true);
  // may this device still go on?
  const look = async () => {
    last = Date.now(); let r; try { r = await ask('user_check', { p_account: mine.name }) } catch { return 'later' }
    if (r.state === 'ok') { mine.ok = Date.now(); keep.set('user', mine); return 'ok' }
    const who = mine.name; mine = null; keep.set('user'); shut(); tell(); plainFace(); $('gCode').value = who; show(true);
    if (r.state === 'out') { $('gHead').textContent = tr('這台已經登出'); if (r.name) $('gText').textContent = tr('這個帳號 {1} 在「{0}」登入了。', r.name, when(r.at)) + GAP + $('gText').textContent } else stop(r, who);
    return 'no';
  };
  plainFace();
  if (!mine) shut();
  else if (Date.now() - mine.ok < 3 * DAY && mine.ok <= Date.now() + DAY) { tell(); look() } // without a network it keeps working for three days
  else { shut(); const who = mine.name; $('gCode').value = who; show(true); $('gGo').disabled = true; $('gGo').textContent = tr('確認中…'); look().then(r => { if (r === 'ok') open(who); else if (r === 'later') { plainFace(); oops(tr('連不上網路，請確認後再試一次。')) } }) }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && mine && !('lock' in app.dataset) && counter.mode !== 'hold' && Date.now() - last > 18e5) look() });
}
}
