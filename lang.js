// The page is written in Traditional Chinese; the other languages are looked up by the Chinese words. {0} is a value, {0|one|many} picks a word by it.
const LANGS = ['en', 'ja', 'ko'], WORDS = {
  '數藥仔': ['Pill Counter', '錠剤カウンター', '알약 세기'],
  // buttons
  '數藥': ['Count', '数える', '세기'], '定格': ['Freeze', '停止', '정지'], '拍照': ['Snap', '撮影', '촬영'], '下一份': ['Next', '次へ', '다음'], '下一張': ['Next', '次へ', '다음'], '結算': ['Finish', '終了', '완료'],
  '拍照數': ['Photo', '写真', '사진'], '即時數': ['Live', 'ライブ', '실시간'], '紀錄': ['History', '履歴', '기록'], '補光': ['Light', 'ライト', '조명'], '廣角': ['Wide', '広角', '광각'], '放大': ['Zoom', '拡大', '확대'], '還原': ['Reset', '戻す', '원래대로'],
  '重拍': ['Retake', '撮り直す', '다시 찍기'], '繼續數': ['Resume', '再開', '계속 세기'], '返回': ['Back', '戻る', '뒤로'], '加入累計': ['Add up', '合計に追加', '합계에 추가'], '數錯了': ['Miscount', '数え間違い', '잘못 셌어요'],
  '設目標': ['Set target', '目標を設定', '목표 설정'], '改目標': ['Change', '変更', '변경'], '目標 {0}': ['Target {0}', '目標 {0}', '목표 {0}'], '目標 {0} 顆，改目標': ['Target {0}, change', '目標 {0}個、変更', '목표 {0}알, 변경'], '清除': ['Clear', 'クリア', '지우기'], '刪除': ['Delete', '削除', '삭제'], '取消': ['Cancel', 'キャンセル', '취소'], '好': ['OK', 'OK', '확인'], '送出': ['Send', '送信', '보내기'],
  // the count
  '顆': ['{0|pill|pills}', '個', '알'], '準備中…': ['Getting ready…', '準備中…', '준비 중…'], '示範畫面': ['Demo', 'デモ', '데모'], '鋪平，全部入鏡': ['Lay flat, all in view', '重ねず、全部を画面に', '겹치지 않게, 모두 화면에'],
  '這是示範，按「數藥」開始': ['This is a demo. Tap Count to start', 'デモです。「数える」で開始', '데모예요. ‘세기’를 누르세요'],
  '剛好': ['Exactly right', 'ぴったり', '딱 맞아요'], '還差 {0} 顆': ['{0} to go', 'あと{0}個', '{0}알 부족'], '多了 {0} 顆': ['{0} too many', '{0}個多い', '{0}알 많음'],
  '數量穩定': ['Steady', '安定しました', '안정됨'], '確認中，請拿穩': ['Checking, hold still', '確認中、動かさないで', '확인 중, 가만히 드세요'], '兩指放大，看看有沒有漏掉': ['Pinch to zoom and check', '2本指で拡大して確認', '두 손가락으로 확대해 확인'], '已回報，謝謝': ['Reported. Thank you', '報告しました。ありがとうございます', '보고했어요. 고맙습니다'],
  '再仔細數一次…': ['Counting again…', 'もう一度数えています…', '한 번 더 세는 중…'], '正在數…': ['Counting…', '数えています…', '세는 중…'],
  '前 {0} 批 {1} 顆，加這批共 # 顆': ['{1} from {0} {0|batch|batches}, plus this: #', '前の{0}回 {1}個、今回を足して # 個', '이전 {0}회 {1}알, 이번까지 # 알'], '累計 {0} 批，共 # 顆': ['{0} {0|batch|batches} so far: #', '{0}回分の合計 # 個', '{0}회 합계 # 알'],
  // notices on the picture
  '有藥丸太靠近邊緣，請讓全部都在畫面裡': ['Pills are at the edge. Fit them all in view.', '端に近い薬があります。全部を画面に入れてください', '가장자리에 있는 알약이 있어요. 모두 화면에 넣어 주세요'],
  '靠邊的藥丸可能沒拍完整，建議重拍': ['Pills at the edge may be cut off. Better retake.', '端の薬が切れているかもしれません。撮り直しをおすすめします', '가장자리 알약이 잘렸을 수 있어요. 다시 찍어 주세요'],
  '數錯的話，麻煩按「數錯了」，能幫我們改進': ['Wrong number? Please tap “Miscount” – it helps us improve', '数が違うときは「数え間違い」を押してください。改善に役立ちます', '개수가 틀리면 “잘못 셌어요”를 눌러 주세요. 개선에 도움이 됩니다'],
  '有 {0} 個沒算進去（虛線：大小、顏色不同或疑似重疊），實際有的話請按「數錯了」': ['{0} not counted (dashed: other size or color, or overlapping). If it should count, tap Miscount.', '{0}個は数えていません（点線：大きさや色が違う、または重なり）。薬なら「数え間違い」を押してください', '{0}개는 세지 않았어요(점선: 크기·색이 다르거나 겹침). 알약이 맞다면 ‘잘못 셌어요’를 누르세요'],
  '即時看到 {0} 顆，定格算出 {1} 顆，請仔細核對': ['Live showed {0}, this count says {1}. Please check.', 'ライブでは{0}個、停止後は{1}個でした。よく確認してください', '실시간은 {0}알, 정지 후에는 {1}알이에요. 잘 확인하세요'],
  '辨識中斷了：{0}': ['Counting stopped: {0}', '認識が止まりました：{0}', '인식이 중단됐어요: {0}'],
  '{0} 顆，已存到紀錄': ['{0} saved to History', '{0}個、履歴に保存しました', '{0}알, 기록에 저장했어요'],
  '這個瀏覽器不讓網頁存資料，紀錄沒有存下來。': ['This browser does not let pages save, so the count was not kept.', 'このブラウザでは保存できないため、履歴に残りませんでした。', '이 브라우저에서는 저장할 수 없어 기록이 남지 않았어요.'], '手機空間不足，紀錄沒有存下來。': ['The phone is out of space, so the count was not kept.', '空き容量が足りず、履歴に残りませんでした。', '저장 공간이 부족해 기록이 남지 않았어요.'],
  // camera and start
  '相機沒有開啟。請在瀏覽器裡允許這個網站使用相機，再按一次。': ['The camera is off. Allow this site to use it in your browser, then tap again.', 'カメラが使えません。ブラウザでこのサイトのカメラを許可して、もう一度押してください。', '카메라가 꺼져 있어요. 브라우저에서 카메라를 허용한 뒤 다시 누르세요.'],
  '相機沒有開啟。請到手機的「設定」找到數藥仔，允許使用相機，再回來按「數藥」。': ['The camera is off. In Settings, find Pill Counter and allow the camera, then come back and tap Count.', 'カメラが使えません。「設定」で錠剤カウンターのカメラを許可してから、「数える」を押してください。', '카메라가 꺼져 있어요. ‘설정’에서 알약 세기의 카메라를 허용한 뒤 ‘세기’를 누르세요.'],
  '這裡沒辦法直接開鏡頭。請用手機的 Safari 或 Chrome 打開這一頁並允許相機。': ['The camera cannot open here. Open this page in Safari or Chrome on your phone and allow the camera.', 'ここではカメラを開けません。スマホの Safari か Chrome でこのページを開き、カメラを許可してください。', '여기서는 카메라를 열 수 없어요. 휴대폰의 Safari나 Chrome에서 열고 카메라를 허용하세요.'],
  '找不到相機。請用有鏡頭的手機打開。': ['No camera found. Open this on a phone with a camera.', 'カメラが見つかりません。カメラ付きのスマホで開いてください。', '카메라를 찾을 수 없어요. 카메라가 있는 휴대폰에서 여세요.'],
  '載入辨識模型…': ['Loading the counting model…', '認識モデルを読み込み中…', '인식 모델을 불러오는 중…'], '模型就緒': ['Model ready', '準備完了', '준비 완료'], '無法啟動': ['Could not start', '起動できません', '시작할 수 없음'], '無法辨識': ['Cannot count', '認識できません', '인식할 수 없음'],
  '這個瀏覽器太舊，跑不動辨識模型。請更新系統或改用新版的 Chrome、Safari。（{0}）': ['This browser is too old to run the counting model. Update your system, or use a current Chrome or Safari. ({0})', 'ブラウザが古いため動作しません。システムを更新するか、新しい Chrome や Safari をお使いください。（{0}）', '브라우저가 오래되어 실행할 수 없어요. 시스템을 업데이트하거나 최신 Chrome, Safari를 사용하세요. ({0})'],
  '這支手機的系統太舊，跑不動辨識模型。請更新系統（Android 請另外更新「Android System WebView」）。（{0}）': ['This phone’s system is too old to run the counting model. Please update it (on Android, also update Android System WebView). ({0})', 'システムが古いため動作しません。更新してください（Android は「Android System WebView」も更新）。（{0}）', '휴대폰 시스템이 오래되어 실행할 수 없어요. 업데이트하세요(Android는 ‘Android System WebView’도). ({0})'],
  '每張 {0} 毫秒・每秒數 {1} 次': ['{0} ms a look, {1} looks a second', '1回 {0} ミリ秒・毎秒 {1} 回', '1회 {0}ms・초당 {1}회'], '・畫面 {0} 格': [', {0} fps', '・画面 {0} fps', '・화면 {0}fps'],
  // questions
  '要數到幾顆？': ['How many do you need?', '何個必要ですか？', '몇 알이 필요하세요?'], '會直接告訴你還差幾顆。': ['You will see how many are still missing.', 'あと何個足りないかを表示します。', '몇 알 부족한지 바로 알려 드려요.'], '不設目標': ['No target', '目標なし', '목표 없음'],
  '正確是幾顆？': ['What is the right number?', '正しくは何個ですか？', '정확히 몇 알인가요?'], 'App 數 {0} 顆，正確是幾顆？': ['The app counted {0}. What is the right number?', 'アプリでは{0}個。正しくは何個ですか？', '앱은 {0}알로 셌어요. 정확히 몇 알인가요?'],
  '會上傳這張原圖來改進辨識，請確認沒拍到病人姓名或藥袋。': ['This photo will be uploaded to improve counting. Make sure no patient name or label is in it.', '認識の改善のため、この写真を送信します。患者名や薬袋が写っていないか確認してください。', '인식 개선을 위해 이 사진을 올립니다. 환자 이름이나 약봉투가 찍히지 않았는지 확인하세요.'],
  '請填 0 到 999 的整數。': ['Enter a whole number from 0 to 999.', '0〜999 の整数を入力してください。', '0~999 사이의 정수를 입력하세요.'], '上傳中…': ['Sending…', '送信中…', '보내는 중…'],
  '沒有傳出去。請確認網路後再按一次「送出」。': ['It was not sent. Check the connection and tap Send again.', '送信できませんでした。通信を確認して、もう一度「送信」を押してください。', '보내지 못했어요. 연결을 확인하고 다시 ‘보내기’를 누르세요.'], '雲端不收這張照片，請換一張再試。': ['This photo was not accepted. Try another one.', 'この写真は受け付けられませんでした。別の写真でお試しください。', '이 사진은 받을 수 없어요. 다른 사진으로 해 보세요.'],
  '已上傳，謝謝。App 數 {0} 顆，正確 {1} 顆。': ['Sent, thank you. The app said {0}, the right number is {1}.', '送信しました。アプリ {0}個、正解 {1}個。', '보냈어요. 고맙습니다. 앱 {0}알, 정답 {1}알.'],
  '已經先存在這支手機，下次開啟數藥仔時會自動補傳。': ['Kept on this phone. It will be sent the next time you open the app.', 'この端末に保存しました。次に開いたとき自動で送信します。', '휴대폰에 저장했어요. 다음에 열 때 자동으로 보냅니다.'], '已經先存在這支手機，等雲端接好就會自動補傳。': ['Kept on this phone. It will be sent later.', 'この端末に保存しました。あとで自動で送信します。', '휴대폰에 저장했어요. 나중에 자동으로 보냅니다.'],
  '這一頁不能上傳照片。要回報請用 {0}/pill-counter 那一版。': ['Photos cannot be sent from this copy. To report, use {0}/pill-counter.', 'このページからは送信できません。報告は {0}/pill-counter からお願いします。', '이 페이지에서는 보낼 수 없어요. {0}/pill-counter 에서 보고해 주세요.'],
  // records and advice
  '今天': ['Today', '今日', '오늘'], '昨天': ['Yesterday', '昨日', '어제'], '累計 {0} 批，{1}': ['{0} batches: {1}', '{0}回分：{1}', '{0}회: {1}'], '刪除 {0} 顆的紀錄': ['Delete the record of {0}', '{0}個の履歴を削除', '{0}알 기록 삭제'],
  '還沒有紀錄。拍照數按「下一張」、即時數按「下一份」，顆數、時間和小圖會留在這個瀏覽器裡。': ['Nothing here yet. After a count, tap Next: the number, time and a small picture stay in this browser.', 'まだ履歴がありません。数えたあと「次へ」を押すと、個数・時刻・小さな写真がこのブラウザに残ります。', '아직 기록이 없어요. 센 뒤 ‘다음’을 누르면 개수, 시간, 작은 사진이 이 브라우저에 남아요.'],
  '還沒有紀錄。拍照數按「下一張」、即時數按「下一份」，顆數、時間和小圖會留在這支手機裡。': ['Nothing here yet. After a count, tap Next: the number, time and a small picture stay on this phone.', 'まだ履歴がありません。数えたあと「次へ」を押すと、個数・時刻・小さな写真がこの端末に残ります。', '아직 기록이 없어요. 센 뒤 ‘다음’을 누르면 개수, 시간, 작은 사진이 이 휴대폰에 남아요.'],
  '不要放在鐵盤上數': ['Do not count on a steel tray', '金属トレイの上で数えないでください', '금속 트레이에 놓고 세지 마세요'], '倒影': ['Reflections', '映り込み', '비친 알약'], '知道了': ['Got it', 'わかりました', '확인'],
  '盤邊像鏡子，倒影也會被算進去：18 顆會數成 23 顆。': ['The sides act like a mirror, and the reflections are counted too: 18 pills come out as 23.', '縁が鏡のようになり、映った薬まで数えてしまいます。18個が23個になります。', '테두리가 거울처럼 비쳐서 비친 알약까지 세요. 18알이 23알이 돼요.'],
  '改放在不反光的平面，底色和藥丸要分得開。': ['Use a flat, matte surface in a color that stands out from the pills.', '光らない平らな台に、薬と違う色を選んで置いてください。', '반짝이지 않는 평평한 곳에, 알약과 다른 색 위에 놓으세요.'],
  '不要用鐵盤，會反光': ['Not on a steel tray', '金属トレイは避けて', '금속 트레이는 피하세요'],
  '數字一直跳？鐵盤或反光桌面會照出倒影，請換不反光的平面': ['Number keeps jumping? Steel trays and shiny tables mirror the pills. Try a matte surface.', '数が安定しませんか？金属トレイや光る机は薬が映ります。光らない台に替えてください', '숫자가 계속 바뀌나요? 금속 트레이나 반짝이는 책상은 알약이 비쳐요. 무광 바닥으로 바꿔 주세요'],
  '這樣放最準': ['For the best count', '正確に数えるコツ', '정확하게 세려면'], '底色和藥丸要分得開': ['Use a background that stands out', '薬と違う色の台に置く', '알약과 다른 색 바닥에 놓기'], '白色藥丸放深色霧面底，避免玻璃和反光桌面。': ['White pills on a dark matte surface. Avoid glass and shiny tables.', '白い薬は暗いつや消しの台に。ガラスや光る机は避けてください。', '흰 알약은 어두운 무광 바닥에. 유리나 반짝이는 책상은 피하세요.'],
  '鋪平，不要疊起來': ['Lay them flat, not stacked', '平らに広げ、重ねない', '평평하게, 겹치지 않게'], '互相碰到沒關係，疊在上面會擋住下面那顆。': ['Touching is fine. A pill on top hides the one below.', '触れ合うのは大丈夫。重なると下の薬が隠れます。', '서로 닿는 건 괜찮아요. 겹치면 아래 알약이 가려져요.'],
  '鏡頭在正上方，全部入鏡': ['Camera straight above, all in view', '真上から、全部を画面に', '바로 위에서, 모두 화면에'], '靠邊的容易漏掉。拿近了拍不下，就按「廣角」（手機有超廣角鏡頭才會出現）。': ['Pills at the edge are easily missed. If they do not fit, tap Wide (shown on phones with an ultra-wide lens).', '端の薬は数え漏れしやすいです。入りきらないときは「広角」へ（超広角レンズのある機種のみ）。', '가장자리는 놓치기 쉬워요. 다 안 들어오면 ‘광각’을 누르세요(초광각 렌즈가 있는 기종만).'],
  '影像在你的裝置上運算，不會上傳；只有按「數錯了」並送出時，才會上傳那一張照片和正確顆數，用來改進辨識。這是原型，數量請務必再由人核對一次，不要直接當作配藥或服藥的依據。': ['Pictures are counted on your device and are not uploaded. Only if you tap Miscount and send it do that one photo and the right number go out, to improve counting. This is a prototype: always have a person check the number, and do not dispense or take medicine by it alone.', '画像は端末の中で処理し、送信しません。「数え間違い」から送信したときだけ、その写真1枚と正しい個数を認識の改善に使います。これは試作版です。個数は必ず人が確認し、これだけを頼りに調剤や服薬をしないでください。', '사진은 기기 안에서만 처리하고 올리지 않아요. ‘잘못 셌어요’로 보낼 때만 그 사진 한 장과 정확한 개수를 인식 개선에 써요. 시험판이므로 개수는 반드시 사람이 다시 확인하고, 이것만 믿고 조제하거나 복용하지 마세요.'],
  '影像在你的裝置上運算，不會上傳；只有按「數錯了」並送出時，才會上傳那一張照片和正確顆數，用來改進辨識。數量請務必再由人核對一次，不要直接當作配藥或服藥的依據。': ['Pictures are counted on your device and are not uploaded. Only if you tap Miscount and send it do that one photo and the right number go out, to improve counting. Always have a person check the number, and do not dispense or take medicine by it alone.', '画像は端末の中で処理し、送信しません。「数え間違い」から送信したときだけ、その写真1枚と正しい個数を認識の改善に使います。個数は必ず人が確認し、これだけを頼りに調剤や服薬をしないでください。', '사진은 기기 안에서만 처리하고 올리지 않아요. ‘잘못 셌어요’로 보낼 때만 그 사진 한 장과 정확한 개수를 인식 개선에 써요. 개수는 반드시 사람이 다시 확인하고, 이것만 믿고 조제하거나 복용하지 마세요.'],
  '隱私說明與聯絡方式': ['Privacy and contact', 'プライバシーとお問い合わせ', '개인정보 및 문의'],
  // for screen readers
  '已圈出的藥丸，數完可放大核對': ['Circled pills. Zoom in to check after counting', '囲まれた薬。数えたあと拡大して確認できます', '표시된 알약. 센 뒤 확대해 확인할 수 있어요'], '顆數': ['Count', '個数', '개수'],
};
const APP = !!globalThis.ReactNativeWebView; // inside the phone app
const LANG = (() => { // the first language of the phone that the page speaks; English for everybody else
  const asked = new URLSearchParams(location.search).get('lang'); for (const l of [asked, ...navigator.languages ?? [navigator.language]]) { const c = (l || '').slice(0, 2).toLowerCase(); if (c === 'zh' || LANGS.includes(c)) return c } return 'en';
})();
function tr(s, ...v) { const i = LANGS.indexOf(LANG), w = i < 0 ? s : WORDS[s]?.[i] ?? s; return w.replace(/\{(\d)(?:\|([^|}]*)\|([^}]*))?\}/g, (_, k, one, many) => many === undefined ? v[k] : v[k] === 1 ? one : many) }
{
  const say = (id, s) => { document.getElementById(id).firstChild.data = s };
  if (APP) { say('none', '還沒有紀錄。拍照數按「下一張」、即時數按「下一份」，顆數、時間和小圖會留在這支手機裡。'); say('care', document.getElementById('care').firstChild.data.replace('這是原型，', '')) }
  if (LANG !== 'zh') {
    document.documentElement.lang = LANG; document.title = tr('數藥仔'); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while (n = w.nextNode()) { const s = n.data.trim(); if (WORDS[s] && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) n.data = n.data.replace(s, () => tr(s)) }
    for (const e of document.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', tr(e.getAttribute('aria-label')));
    for (const a of document.querySelectorAll('a[href$="privacy.html"]')) a.href = a.href.replace('privacy.html', `privacy-${LANG}.html`);
  }
}
