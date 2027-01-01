// The door of the web page: the Shopee account that bought a counting tray opens it, on as many devices as trays. The phone app is packed without this file.
if (!globalThis.ReactNativeWebView) {
const LOCK = true; // true: everybody has to sign in. false: only ?lock shows the door
const BUY = '';     // where the tray is sold
const API = 'https://nbfnyyweudfxgmewjilc.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_EwR3mcH6kX0_9gR5UZmbiw_0J_RWBlQ';
const GAP = /zh|ja/.test(LANG) ? '' : ' ', DAY = 864e5, $ = id => document.getElementById(id), app = $('app'), UA = navigator.userAgent;
Object.assign(WORDS, {
  '登入': ['Sign in', 'ログイン', '로그인'],
  '哪裡買': ['Buy', '購入', '구매'],
  '登出': ['Sign out', 'ログアウト', '로그아웃'],
  '數藥盤買家專屬': ['For tray owners only', 'トレイ購入者様専用', '트레이 구매 고객 전용'],
  '請輸入貴賓碼': ['Enter your member code', '会員コードを入力してください', '멤버 코드를 입력해 주세요'],
  '貴賓卡': ['Member card', '会員カード', '멤버십 카드'],
  '貴賓': ['Member', '会員', '멤버'],
  '歡迎，貴賓': ['Welcome', 'ようこそ', '환영합니다'],
  '謝謝您購買數藥盤，專屬工具已經為您開通。': ['Thank you for buying the tray. Your own counting tool is ready.', 'トレイをご購入いただき、ありがとうございます。専用ツールをご利用いただけます。', '트레이를 구매해 주셔서 감사합니다. 전용 도구를 바로 이용하실 수 있습니다.'],
  '可同時使用 {0} 台': ['{0} {0|device|devices}', '同時に{0}台まで', '동시에 {0}대'],
  '不限次數': ['Unlimited', '回数無制限', '횟수 무제한'],
  '開始數藥': ['Start counting', '数えはじめる', '세기 시작'],
  '貴賓碼': ['Member code', '会員コード', '멤버 코드'],
  '買幾個盤，就能同時用幾台。換手機時直接在新手機登入，前兩次馬上換，之後每 24 小時可以換一次。': ['You can use as many devices as trays you bought. To change phones, just sign in on the new one: the first two changes are immediate, after that one every 24 hours.', '購入したトレイの数だけ、同時に端末を使えます。機種変更は、新しい端末でログインするだけです。2回まではすぐに、その後は24時間に1回変更できます。', '산 트레이 수만큼 기기를 함께 쓸 수 있어요. 휴대폰을 바꿀 때는 새 기기에서 로그인하세요. 처음 두 번은 바로, 그다음부터는 24시간에 한 번 바꿀 수 있어요.'],
  '確認中…': ['Checking…', '確認中…', '확인 중…'],
  '換到這台': ['Use this device', 'この端末で使う', '이 기기에서 쓰기'],
  '換到這台使用？': ['Switch to this device?', 'この端末に切り替えますか？', '이 기기로 바꿀까요?'],
  '您可以用 {2} 台，目前都在使用中。換過來之後，「{0}」會登出（上次使用 {1}）。': ['You may use {2} {2|device|devices} and all are taken. Switching signs out “{0}” (last used {1}).', 'ご利用いただけるのは{2}台で、すべて使用中です。切り替えると「{0}」がログアウトします（最後の使用：{1}）。', '{2}대까지 쓸 수 있고 모두 사용 중이에요. 바꾸면 “{0}”이(가) 로그아웃됩니다(마지막 사용 {1}).'],
  '這次免等，之後還能再免等換一次。': ['This change is immediate, and so is one more.', '今回はすぐに切り替えられます。すぐに切り替えられるのは、あと1回です。', '이번에는 바로 바꿀 수 있고, 한 번 더 바로 바꿀 수 있어요.'],
  '這是最後一次免等。換了之後，24 小時內不能再換。': ['This is the last immediate change. After it, you cannot change again for 24 hours.', 'すぐに切り替えられるのは今回が最後です。切り替えたあと24時間は変更できません。', '바로 바꿀 수 있는 마지막 기회예요. 바꾼 뒤 24시간 동안은 다시 바꿀 수 없어요.'],
  '換了之後，24 小時內不能再換。': ['After this you cannot change again for 24 hours.', '切り替えたあと24時間は変更できません。', '바꾼 뒤 24시간 동안은 다시 바꿀 수 없어요.'],
  '剛換過裝置，{0} 之後才能再換。現在請先用原本的裝置。': ['The device was changed recently. You can change again after {0}. Until then use the other device.', '最近端末を変更したため、次に変更できるのは{0}以降です。それまでは元の端末をお使いください。', '최근에 기기를 바꿔서 {0} 이후에 다시 바꿀 수 있어요. 그때까지는 원래 기기에서 쓰세요.'],
  '請輸入貴賓碼。': ['Enter your member code.', '会員コードを入力してください。', '멤버 코드를 입력하세요.'],
  '沒有找到您的貴賓資格，請看一下我們傳給您的訊息。剛下單的話，明天就會開通。': ['We could not find your membership. Please check the message we sent you. If you have just ordered, it opens tomorrow.', '会員登録が見つかりません。お送りしたメッセージをご確認ください。注文したばかりの場合は、明日からご利用いただけます。', '멤버십을 찾을 수 없어요. 보내 드린 메시지를 확인해 주세요. 방금 주문했다면 내일 열립니다.'],
  '這組貴賓碼目前不能用，請聯絡賣家。': ['This member code cannot be used at the moment. Please contact the seller.', 'この会員コードは現在使えません。販売者にお問い合わせください。', '이 멤버 코드는 지금 쓸 수 없어요. 판매자에게 문의하세요.'],
  '試太多次了，一小時後再試。': ['Too many tries. Please try again in an hour.', '試行回数が多すぎます。1時間後にもう一度お試しください。', '시도가 너무 많아요. 한 시간 뒤에 다시 시도하세요.'],
  '連不上網路，請確認後再試一次。': ['No connection. Please check it and try again.', '接続できません。通信を確認して、もう一度お試しください。', '연결할 수 없어요. 네트워크를 확인하고 다시 시도하세요.'],
  '這台已經登出': ['This device was signed out', 'この端末はログアウトしました', '이 기기는 로그아웃됐어요'],
  '您的貴賓卡 {1} 在「{0}」登入了。': ['Your card was used to sign in on “{0}” ({1}).', 'お客様の会員カードで「{0}」がログインしました（{1}）。', '고객님의 카드로 “{0}”에서 로그인했어요({1}).'],
  '這裡是 App 裡的小視窗。請先用瀏覽器打開再登入，不然會多算一台裝置。': ['This is a window inside another app. Open the page in your browser first, or it counts as one more device.', 'アプリ内の画面です。先にブラウザで開いてください。このままだと別の端末として数えられます。', '다른 앱 안의 창이에요. 먼저 브라우저에서 여세요. 그러지 않으면 기기 한 대로 더 계산됩니다.'],
  '用瀏覽器打開': ['Open in browser', 'ブラウザで開く', '브라우저에서 열기'],
  '登入時會記下裝置種類和時間，只用來限制台數。': ['Signing in records the kind of device and the time, only to keep to the number of devices.', 'ログイン時に端末の種類と時刻を記録します。台数を守るためだけに使います。', '로그인하면 기기 종류와 시각을 기록하며, 기기 수를 지키는 데만 씁니다.'],
  '詳細說明': ['Details', '詳しく', '자세히'],
  '放到手機桌面': ['Add to home screen', 'ホーム画面に追加', '홈 화면에 추가'],
  '數藥仔貴賓': ['Pill Counter', '錠剤カウンター', '알약 세기'],
  '把貴賓卡放到桌面': ['Keep it on your home screen', 'ホーム画面に置いておきましょう', '홈 화면에 두세요'],
  '以後點一下就能數，也不會隔幾天就自己登出。': ['One tap and you are counting, and you will not be signed out after a few days.', 'ワンタップで数えられ、数日後に自動でログアウトすることもありません。', '한 번만 누르면 바로 셀 수 있고, 며칠 뒤 저절로 로그아웃되지도 않아요.'],
  '以後點一下就能數，不用再找網址。': ['One tap and you are counting, no need to look for the address.', 'ワンタップで数えられ、URLを探す必要はありません。', '한 번만 누르면 바로 셀 수 있고, 주소를 찾을 필요가 없어요.'],
  '按右下角的「⋯」，再按「分享」': ['Tap “⋯” at the bottom right, then “Share”', '右下の「⋯」をタップし、「共有」を選ぶ', '오른쪽 아래 “⋯”를 누르고 “공유”를 누르세요'],
  '下面看得到這個分享圖示的話，直接按它': ['If you can see this share icon below, tap it', '下にこの共有アイコンが見えるときは、それをタップ', '아래에 이 공유 아이콘이 보이면 바로 누르세요'],
  '按畫面下方的「分享」': ['Tap “Share” at the bottom', '画面下の「共有」をタップ', '화면 아래의 “공유”를 누르세요'],
  '按網址列旁邊的「分享」': ['Tap “Share” next to the address', 'アドレスバーの横の「共有」をタップ', '주소창 옆의 “공유”를 누르세요'],
  '按右上角的「分享」': ['Tap “Share” at the top right', '右上の「共有」をタップ', '오른쪽 위의 “공유”를 누르세요'],
  '往下滑，按「加入主畫面」': ['Scroll down and tap “Add to Home Screen”', '下にスクロールして「ホーム画面に追加」をタップ', '아래로 내려 “홈 화면에 추가”를 누르세요'],
  '按右上角的「加入」': ['Tap “Add” at the top right', '右上の「追加」をタップ', '오른쪽 위의 “추가”를 누르세요'],
  '按右上角的「⋮」': ['Tap “⋮” at the top right', '右上の「⋮」をタップ', '오른쪽 위의 “⋮”를 누르세요'],
  '打開瀏覽器的選單': ['Open the browser menu', 'ブラウザのメニューを開く', '브라우저 메뉴를 여세요'],
  '按「安裝並建立捷徑」': ['Tap “Install and create shortcut”', '「インストールとショートカットの作成」をタップ', '“설치 및 바로가기 만들기”를 누르세요'],
  '有的手機寫「加到主畫面」': ['Some phones say “Add to Home screen”', '「ホーム画面に追加」と表示される場合もあります', '“홈 화면에 추가”로 나오는 휴대폰도 있어요'],
  '按「安裝」或「新增」': ['Tap “Install” or “Add”', '「インストール」または「追加」をタップ', '“설치” 또는 “추가”를 누르세요'],
  '現在的紀錄會留在瀏覽器裡，桌面版會從新的開始記。': ['Your records so far stay in the browser; the home screen version starts afresh.', 'これまでの記録はブラウザに残ります。ホーム画面版は新しく記録を始めます。', '지금까지의 기록은 브라우저에 남고, 홈 화면 버전은 새로 시작해요.'],
  '好了': ['Done', '完了', '완료'],
  '放到桌面': ['Add now', '追加する', '추가하기'],
  '放好了，以後從桌面打開就可以。': ['Added. From now on open it from your home screen.', '追加しました。これからはホーム画面から開けます。', '추가했어요. 이제 홈 화면에서 여세요.'],
});
const mem = {}, keep = { get(k) { try { return JSON.parse(localStorage.getItem('pill.' + k)) ?? mem[k] } catch { return mem[k] } }, set(k, v) { mem[k] = v; try { v === undefined ? localStorage.removeItem('pill.' + k) : localStorage.setItem('pill.' + k, JSON.stringify(v)) } catch { } } };
let dev = keep.get('dev'); if (!/^[0-9a-f]{32}$/.test(dev)) { dev = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); keep.set('dev', dev) }
const plain = s => String(s || '').normalize('NFKC').toLowerCase().replace(/\s/g, '').replace(/^@+/, '').slice(0, 60);
const when = t => new Date(t).toLocaleString(LANG === 'zh' ? 'zh-TW' : LANG, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
const inside = /\bLine\//i.test(UA) ? 'line' : /FBAN|FBAV|Instagram/.test(UA) ? 'other' : '';
const name = (/iPhone/.test(UA) ? 'iPhone' : /iPad/.test(UA) ? 'iPad' : /Android/.test(UA) ? 'Android' : /Windows/.test(UA) ? 'Windows' : /Mac/.test(UA) ? 'Mac' : 'Linux') + ' ' + (inside === 'line' ? 'LINE' : inside ? 'Facebook' : /Edg/.test(UA) ? 'Edge' : /SamsungBrowser/.test(UA) ? 'Samsung' : /Firefox|FxiOS/.test(UA) ? 'Firefox' : /Chrome|CriOS/.test(UA) ? 'Chrome' : 'Safari');
// On the home screen of an iPhone the page starts with empty storage. The address that was put there carries who it is (see `place`), so it stays the same device.
const IOS = /iPhone|iPod|iPad/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1, DROID = /Android/.test(UA), HOME = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
if (HOME && !keep.get('user') && !keep.get('left')) { const m = /#me=([0-9a-f]{32})\.([^&;]+)/.exec(location.hash) || /(?:^|; )pill=([0-9a-f]{32})\.([^;]+)/.exec(document.cookie); if (m) { let n = ''; try { n = plain(decodeURIComponent(m[2])) } catch { } if (n) { dev = m[1]; keep.set('dev', dev); keep.set('user', { name: n, ok: 0 }) } } }
const ask = async (fn, o) => { const r = await fetch(API + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_device: dev, ...o }), signal: AbortSignal.timeout?.(12000) }); if (!r.ok) throw new Error(r.status); return r.json() };

if (LOCK || new URLSearchParams(location.search).has('lock')) {
  document.head.insertAdjacentHTML('beforeend', `<style>
.app[data-lock] :is(#mLive,#mHold,#log,#line,#sum,#mTip){display:none!important}.app:not([data-lock]) :is(#gPad,#gSay){display:none}
#gSay{flex-direction:column;gap:5px;padding:2px 8px 6px;line-height:1.4}.seal{display:inline-block;background:linear-gradient(100deg,#e9c878,#fbeec0 45%,#d9b25a);color:#14264a;border-radius:7px;padding:2px 10px;font-size:15px;font-weight:700;line-height:1.5}
/* the member's card: engraved with capsules, like a banknote */
.foil{position:relative;overflow:hidden;color:#f3dea4;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='48'%3E%3Cg fill='none' stroke='%23e6c67a' stroke-opacity='.15'%3E%3Cg id='a' transform='rotate(-28 18 12)'%3E%3Crect x='3' y='6' width='30' height='12' rx='6'/%3E%3Crect x='5.500' y='8.500' width='25' height='7' rx='3.500'/%3E%3Cpath d='M18 6v12'/%3E%3C/g%3E%3Cg transform='translate(36 24) rotate(-28 18 12)'%3E%3Crect x='3' y='6' width='30' height='12' rx='6'/%3E%3Crect x='5.500' y='8.500' width='25' height='7' rx='3.500'/%3E%3Cpath d='M18 6v12'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"),linear-gradient(125deg,#173468,#0b1c3c 62%)}
#gWel .foil{display:flex;flex-direction:column;justify-content:space-between;aspect-ratio:1.586;border-radius:18px;padding:16px 20px 15px;box-shadow:inset 0 0 0 1.5px #d9b25a,inset 0 0 0 5px #0b1c3c,inset 0 0 0 5.800px #d9b25a80,0 10px 24px #0a162959}
#gWel .foil p{color:#f3dea4;margin:0;display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:15px;font-weight:600;line-height:1.35}#gWel .foil p span{white-space:nowrap}#gWel .foil p:first-child{font-size:clamp(16px,5vw,20px);font-weight:700;color:#fbe9b8}
#gWho{font:700 clamp(24px,7.6vw,34px)/1.15 var(--fig);color:#fff3cf;overflow-wrap:anywhere;padding-top:.15em}#gWho.long{font-size:21px}
#gWel .foil::after{content:"";position:absolute;inset:-40% -60%;background:linear-gradient(105deg,transparent 44%,#fff6d84d 50%,transparent 56%);transform:translateX(-60%);animation:sheen 1.300s .250s ease-in-out forwards}@keyframes sheen{to{transform:translateX(60%)}}#gWel{animation:deal .450s cubic-bezier(.2,.9,.3,1.100)}@keyframes deal{from{opacity:0;transform:translateY(36px) rotate(-3deg)}}
#gWel h2{font-size:22px;line-height:1.3;margin:18px 2px 2px}#gWel .rule2{margin:0 2px}#gStart,#gDone{display:block;width:100%;margin-top:16px;min-height:56px;border:0;border-radius:16px;font-size:19px;font-weight:700;color:#14264a;background:linear-gradient(100deg,#e3bd66,#fbeec0 48%,#d9b25a)}
@media (max-height:520px) and (min-width:600px){#gWel:not([hidden]){display:grid;grid-template:1fr auto auto auto 1fr/minmax(0,1.150fr) minmax(0,1fr);column-gap:20px;width:min(100% - 28px,690px)}#gWel .foil{grid-row:1/-1}#gWel h2{grid-area:2/2;margin-top:0}#gWel .rule2{grid-area:3/2}#gStart{grid-area:4/2}#gPut{grid-area:5/2;align-self:start}#gWho{font-size:24px}}
.gput{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:50px;border:0;background:none;color:var(--num);font-weight:600;font-size:17px;margin-top:6px}#gAdd{justify-content:flex-start;margin:-6px 0 10px;padding:0 12px}
#gHome .top{display:flex;align-items:center;gap:18px;margin:10px 0 8px}#gHome .top div{flex:none;width:92px;text-align:center;font-size:13px;line-height:1.3}#gHome .top img{display:block;width:72px;height:72px;border-radius:17px;margin:0 auto 6px;box-shadow:0 6px 16px #0a162952}#gHome h1{font-size:25px;line-height:1.3;margin:0 0 4px}#gHome .top p{margin:0;color:var(--mute);font-size:16px;line-height:1.45}
#gHow{list-style:none;margin:14px 0 0;padding:0}#gHow li{display:flex;align-items:center;gap:16px;min-height:84px;border-top:1px solid var(--line);font-size:18px;font-weight:600;line-height:1.4}#gHow i{flex:none;display:grid;place-items:center;width:60px;height:60px;border-radius:16px;background:var(--card);box-shadow:0 0 0 1px var(--edge);color:var(--num)}#gHow small{display:flex;align-items:center;gap:6px;font-size:15px;font-weight:400;color:var(--mute);margin-top:3px}#gHow small svg{color:var(--num)}#gOld{color:var(--mute);font-size:15px;margin:14px 0}#gDone{max-width:420px;margin:0 auto}#gHome .foot{padding-left:20px;padding-right:20px;justify-items:stretch;margin-top:auto}
#gMine{display:flex;align-items:center;gap:10px;border-radius:14px;padding:4px 6px 4px 12px;margin:0 0 14px;box-shadow:inset 0 0 0 1.5px #d9b25a}#gMine b{flex:1;font:700 18px/1.25 var(--fig);padding:3px 0 0;overflow-wrap:anywhere}#gMine small{font-size:14px;white-space:nowrap}#gMine button{border:0;background:none;color:#f3dea4;font-weight:600;min-height:46px;padding:0 10px;white-space:nowrap}
.app[data-vip] .stage{box-shadow:0 0 0 2.500px #d9b25a,0 8px 18px #10233f1f}
#mGate .seal{margin-bottom:8px}#gPad a.it{text-decoration:none;color:var(--ink);text-align:center}:root:lang(ja) #gPad .tri span{font-size:19px;top:26px}
#mGate input{font:600 21px/1.2 var(--sans);height:60px;padding:0 14px}#mGate .rule2{margin-top:6px}#mGate .note{margin:12px 0 0;background:var(--flag);color:#10233f;border-radius:12px;padding:8px 14px}#mGate .note a{display:block;color:inherit;font-weight:700;padding:8px 0 4px}#mGate .two{margin-top:14px}#mGate #gLog{margin-top:10px;font-size:13px}#gLog a{color:var(--num);padding:8px 2px;white-space:nowrap}
</style>`);
  document.querySelector('.read').insertAdjacentHTML('beforeend', `<div class="say" id="gSay"></div>`);
  $('mLive').insertAdjacentHTML('beforebegin', `<div class="pad" id="gPad"><span id="gl"></span><button class="tri" id="gOpen" type="button"><svg viewBox="0 0 128 112" aria-hidden="true"><path d="M14 14H114L64 98Z"/></svg><span></span></button><span id="gr"></span></div>`);
  $('veil').insertAdjacentHTML('afterend', `<div class="veil" id="gVeil" hidden></div><section class="ask" id="gWel" role="dialog" aria-labelledby="gHi" hidden><div class="foil"><p><span id="gBrand"></span><span id="gKind"></span></p><div id="gWho"></div><p><span id="gSeats"></span><span id="gFree"></span></p></div><h2 id="gHi"></h2><p class="rule2" id="gThx"></p><button class="go" type="button" id="gStart"></button><button type="button" id="gPut" class="gput" hidden></button></section><form class="ask" id="mGate" hidden novalidate><span class="seal" id="gSeal"></span><label for="gCode" id="gHead"></label><p class="rule2" id="gText"></p><p class="note" id="gNote" hidden></p><input id="gCode" type="text" name="tray" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="62" enterkeyhint="go" aria-describedby="gText"><p class="oops" id="gOops" role="alert" hidden></p><div class="two"><button type="button" id="gNo"></button><button class="go" type="submit" id="gGo"></button></div><p id="gLog"></p></form>`);
  const link = (at, href, text, icon) => { $(at).outerHTML = `<a class="it" id="${at}" href="${href}" target="_blank" rel="noopener"><svg class="ic" width="26" height="26" viewBox="0 0 22 22" aria-hidden="true"><path d="${icon}"/></svg>${text}</a>` };
  if (BUY) link('gl', BUY, tr('哪裡買'), 'M4 7h14l-1.2 11H5.2zM8 7a3 3 0 0 1 6 0'); 
  for (const [id, w] of [['gBrand', '數藥仔'], ['gKind', '貴賓卡'], ['gFree', '不限次數'], ['gHi', '歡迎，貴賓'], ['gThx', '謝謝您購買數藥盤，專屬工具已經為您開通。'], ['gStart', '開始數藥'], ['gSeal', '數藥盤買家專屬']]) $(id).textContent = tr(w);
  $('gOpen').lastChild.textContent = tr('登入'); $('gCode').placeholder = tr('貴賓碼'); $('gNo').textContent = tr('取消'); $('gLog').textContent = tr('登入時會記下裝置種類和時間，只用來限制台數。') + ' '; $('gLog').append(Object.assign(document.createElement('a'), { href: 'privacy-web.html', target: '_blank', textContent: tr('詳細說明') })); $('gSay').innerHTML = '<span class="seal"></span><span></span>'; $('gSay').firstChild.textContent = tr('數藥盤買家專屬'); $('gSay').lastChild.textContent = tr('請輸入貴賓碼');
  if (inside) { $('gNote').hidden = false; $('gNote').textContent = tr('這裡是 App 裡的小視窗。請先用瀏覽器打開再登入，不然會多算一台裝置。'); if (inside === 'line') { const a = document.createElement('a'), u = new URL(location.href); u.searchParams.set('openExternalBrowser', '1'); a.href = u; a.textContent = tr('用瀏覽器打開'); $('gNote').append(a) } }

  let mine = keep.get('user'), take = false, last = 0; // mine: { name, seats, ok }, ok: when the account was last confirmed
  if (!mine?.name) mine = null;
  const oops = s => { $('gOops').hidden = !s; $('gOops').textContent = s || '' };
  const face = (head, text, go, typed = true) => { $('gHead').textContent = head; $('gText').textContent = text; $('gGo').textContent = go; $('gGo').disabled = false; $('gCode').hidden = !typed; oops('') };
  const plainFace = () => { take = false; face(tr('請輸入貴賓碼'), tr('買幾個盤，就能同時用幾台。換手機時直接在新手機登入，前兩次馬上換，之後每 24 小時可以換一次。'), tr('登入')) };
  const show = o => { $('mGate').hidden = $('gVeil').hidden = !o; app.style.height = o ? app.offsetHeight + 'px' : ''; if (!o) { $('gCode').blur(); scrollTo(0, 0) } };
  const shut = () => { app.dataset.lock = ''; delete app.dataset.vip; if (counter.mode !== 'demo') counter.close() };
  const enter = () => {
    $('gWel').hidden = $('gVeil').hidden = true; delete app.dataset.lock;
    if ($('cam').disabled) keep.set('cam', true); else counter.open(); // still loading: the page opens the camera itself when it is ready
  };
  const open = (who, seats, greet) => {
    mine = { name: who, seats, ok: Date.now() }; last = Date.now(); keep.set('user', mine); keep.set('left'); show(false); tell(); if (!greet) return enter();
    $('gWho').textContent = who; $('gWho').className = who.length > 18 ? 'long' : ''; $('gSeats').textContent = tr('可同時使用 {0} 台', seats || 1); offerIt(); $('gWel').hidden = $('gVeil').hidden = false; $('gStart').focus({ preventScroll: true });
  };
  $('gStart').onclick = enter;

  // ---------- onto the home screen ----------
  const pic = { more: '<circle cx="5" cy="11" r="1.600" fill="currentColor"/><circle cx="11" cy="11" r="1.600" fill="currentColor"/><circle cx="17" cy="11" r="1.600" fill="currentColor"/>', dots: '<circle cx="11" cy="5" r="1.600" fill="currentColor"/><circle cx="11" cy="11" r="1.600" fill="currentColor"/><circle cx="11" cy="17" r="1.600" fill="currentColor"/>', menu: '<path d="M4 6h14M4 11h14M4 16h14"/>', share: '<path d="M11 13V2.500M7.500 5.500 11 2l3.500 3.500M7 9H4.500v10.500h13V9H15"/>', plus: '<rect x="3" y="3" width="16" height="16" rx="4"/><path d="M11 7.500v7M7.500 11h7"/>', phone: '<rect x="5.500" y="2" width="11" height="18" rx="2.500"/><path d="M11 6.500v6.500M8 10.200l3 3 3-3"/>', tick: '<path d="m4.500 11.500 4.500 4.500 9-10"/>' };
  const art = (k, w = 30) => `<svg class="ic" width="${w}" height="${w}" viewBox="0 0 22 22" aria-hidden="true">${pic[k]}</svg>`, SAFARI = IOS && /Version\/(\d+)/.exec(UA)?.[1], can = () => !HOME && !inside && (IOS || DROID || !!offer);
  let offer = null, done; // offer: Android lets the page ask by itself
  if (!IOS) document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="app.webmanifest">'); // on an iPhone a manifest would replace the address that says who it is
  $('logp').insertAdjacentHTML('afterend', `<section class="page" id="gHome" role="dialog" aria-labelledby="gPh" hidden><div class="in"><div class="top"><div><img src="icon-vip-180.png" alt=""><span></span></div><span><h1 id="gPh"></h1><p id="gWhy"></p></span></div><ol id="gHow"></ol><p id="gOld" hidden></p><div class="foot"><button class="go" type="button" id="gDone"></button></div></div></section>`);
  const way = () => offer ? [] : IOS ? [/iPad|Macintosh/.test(UA) ? ['share', '按右上角的「分享」'] : !SAFARI ? ['share', '按網址列旁邊的「分享」'] : SAFARI >= 26 ? ['more', '按右下角的「⋯」，再按「分享」', '下面看得到這個分享圖示的話，直接按它', 'share'] : ['share', '按畫面下方的「分享」'], ['plus', '往下滑，按「加入主畫面」'], ['tick', '按右上角的「加入」']]
    : [/Chrome/.test(UA) && !/SamsungBrowser|EdgA|OPR/.test(UA) ? ['dots', '按右上角的「⋮」'] : ['menu', '打開瀏覽器的選單'], ['phone', '按「安裝並建立捷徑」', '有的手機寫「加到主畫面」'], ['tick', '按「安裝」或「新增」']];
  const steps = () => {
    $('gHome').querySelector('.top div span').textContent = tr('數藥仔貴賓'); $('gPh').textContent = tr('把貴賓卡放到桌面'); $('gWhy').textContent = tr(IOS ? '以後點一下就能數，也不會隔幾天就自己登出。' : '以後點一下就能數，不用再找網址。'); $('gDone').textContent = tr(offer ? '放到桌面' : '好了');
    $('gHow').innerHTML = way().map(([k, , , small]) => `<li><i>${art(k)}</i><span><span></span><small hidden>${small ? art(small, 20) : ''}<span></span></small></span></li>`).join(''); way().forEach(([, a, b], i) => { const l = $('gHow').children[i].lastChild; l.firstChild.textContent = tr(a); if (b) { l.lastChild.hidden = false; l.lastChild.lastChild.textContent = tr(b) } });
    $('gOld').hidden = !IOS || !$('list').children.length; $('gOld').textContent = tr('現在的紀錄會留在瀏覽器裡，桌面版會從新的開始記。');
  };
  const spot = on => { // what the iPhone puts on the home screen is the address shown right now
    if (!IOS || !mine) return; const me = dev + '.' + encodeURIComponent(mine.name), dir = location.pathname.replace(/[^/]*$/, '');
    history.replaceState(null, '', location.pathname + location.search + (on ? '#me=' + me : '')); document.cookie = `pill=${on ? me : ''}; path=${dir}; max-age=${on ? 86400 : 0}; samesite=strict${location.protocol === 'https:' ? '; secure' : ''}`;
  };
  const place = after => { done = after; steps(); spot(true); $('gHome').hidden = false; $('gHome').scrollTo(0, 0); $('gDone').focus({ preventScroll: true }) };
  const placed = () => { if ($('gHome').hidden) return; spot(false); $('gHome').hidden = true; const f = done; done = null; f?.() };
  $('gDone').onclick = async () => { if (!offer) return placed(); const o = offer; offer = null; try { await o.prompt(); const c = await o.userChoice; if (c?.outcome !== 'accepted') { offer = o; return placed() } } catch { } $('gWhy').textContent = tr('放好了，以後從桌面打開就可以。'); $('gDone').textContent = tr('好了') };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; offerIt(); if (!$('gHome').hidden) steps() });
  const offerIt = () => { for (const b of ['gPut', 'gAdd']) if ($(b)) $(b).hidden = !can() || !mine }, label = b => { b.innerHTML = art('phone', 22) + '<span></span>'; b.lastChild.textContent = tr('放到手機桌面') };
  label($('gPut')); $('gPut').onclick = () => { $('gWel').hidden = true; place(enter) };
  const tell = () => { // on the records page: whose page this is
    let p = $('gMine'); if (!p) { p = document.createElement('div'); p.id = 'gMine'; p.className = 'foil'; p.innerHTML = '<span class="seal"></span><b></b><button type="button"></button>'; p.firstChild.textContent = tr('貴賓'); p.lastChild.textContent = tr('登出'); p.lastChild.onclick = () => { mine = null; keep.set('user'); keep.set('left', true); $('unlog').click(); shut(); tell(); plainFace(); $('gCode').value = '' }; $('list').before(p); const b = document.createElement('button'); b.type = 'button'; b.id = 'gAdd'; b.className = 'gput'; label(b); b.onclick = () => place(); p.after(b) }
    p.hidden = !mine; p.children[1].textContent = mine ? mine.name : ''; if (mine) app.dataset.vip = ''; else delete app.dataset.vip; offerIt();
  };
  // what the server said when it did not let us in
  const stop = (r, who) => {
    if (r.state === 'busy') { take = true; face(tr('換到這台使用？'), tr('您可以用 {2} 台，目前都在使用中。換過來之後，「{0}」會登出（上次使用 {1}）。', r.name, when(r.at), r.seats) + GAP + tr(r.free > 1 ? '這次免等，之後還能再免等換一次。' : r.free ? '這是最後一次免等。換了之後，24 小時內不能再換。' : '換了之後，24 小時內不能再換。'), tr('換到這台'), false); return $('gGo').focus() }
    if (take) plainFace(); $('gCode').value = who; oops(r.state === 'wait' ? tr('剛換過裝置，{0} 之後才能再換。現在請先用原本的裝置。', when(r.until)) : r.state === 'none' ? tr('沒有找到您的貴賓資格，請看一下我們傳給您的訊息。剛下單的話，明天就會開通。') : tr(r.state === 'slow' ? '試太多次了，一小時後再試。' : '這組貴賓碼目前不能用，請聯絡賣家。'));
  };
  $('gOpen').onclick = () => { plainFace(); show(true); if (!$('gCode').value) $('gCode').focus() };
  $('gNo').onclick = () => take ? plainFace() : show(false); $('gVeil').onclick = () => $('gWel').hidden ? $('gNo').click() : enter();
  $('gCode').oninput = () => oops('');
  $('mGate').onsubmit = async e => {
    e.preventDefault(); const who = plain($('gCode').value), b = $('gGo'), was = b.textContent; if (!who) { oops(tr('請輸入貴賓碼。')); return $('gCode').focus() }
    b.disabled = true; b.textContent = tr('確認中…'); oops('');
    try { const r = await ask('user_login', { p_account: who, p_name: name, p_take: take }); b.disabled = false; b.textContent = was; r.state === 'ok' ? open(who, r.seats, true) : stop(r, who) } catch { b.disabled = false; b.textContent = was; oops(tr('連不上網路，請確認後再試一次。')) }
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('gHome').hidden) { e.stopImmediatePropagation(); placed() } else if (e.key === 'Escape' && !$('gVeil').hidden) { e.stopImmediatePropagation(); $('gVeil').click() } }, true);
  // may this device still go on?
  const look = async () => {
    last = Date.now(); let r; try { r = await ask('user_check', { p_account: mine.name }) } catch { return 'later' }
    if (r.state === 'ok') { mine.ok = Date.now(); mine.seats = r.seats; keep.set('user', mine); return 'ok' }
    const who = mine.name; mine = null; keep.set('user'); shut(); tell(); plainFace(); $('gCode').value = who; show(true);
    if (r.state === 'out') { $('gHead').textContent = tr('這台已經登出'); if (r.name) $('gText').textContent = tr('您的貴賓卡 {1} 在「{0}」登入了。', r.name, when(r.at)) + GAP + $('gText').textContent } else stop(r, who);
    return 'no';
  };
  plainFace();
  if (!mine) shut();
  else if (Date.now() - mine.ok < 3 * DAY && mine.ok <= Date.now() + DAY) { tell(); look() } // without a network it keeps working for three days
  else { shut(); const who = mine.name; $('gCode').value = who; show(true); $('gGo').disabled = true; $('gGo').textContent = tr('確認中…'); look().then(r => { if (r === 'ok') open(who, mine.seats); else if (r === 'later') { plainFace(); oops(tr('連不上網路，請確認後再試一次。')) } }) }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && mine && !('lock' in app.dataset) && counter.mode !== 'hold' && Date.now() - last > 18e5) look() });
}
}
