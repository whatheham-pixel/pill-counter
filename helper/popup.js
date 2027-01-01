const $ = id => document.getElementById(id), ask = o => chrome.runtime.sendMessage(o), ago = t => { const m = (Date.now() - new Date(t)) / 6e4; return m < 1 ? '剛剛' : m < 60 ? Math.floor(m) + ' 分鐘前' : m < 1440 ? Math.floor(m / 60) + ' 小時前' : Math.floor(m / 1440) + ' 天前' };
const WHY = { login: '蝦皮登出了。請登入賣家中心，再按「現在掃」。', check: '「我的銷售」沒打開。請自己開一次，看看蝦皮是不是要你確認什麼。', changed: '蝦皮的訂單頁改版了，要更新外掛才能再掃。', closed: '掃到一半，分頁被關掉了。' };
async function draw() {
  const s = await ask({ do: 'look' }); if (!s) return; $('go').hidden = !s.key || s.link === 'key'; $('go').disabled = s.busy;
  [$('a').textContent, $('b').textContent] = !s.key ? ['還沒接上', '打開管理頁，按「接上這台電腦」。'] : s.link === 'key' ? ['換別台電腦掃了', '要改回這台，打開管理頁再接一次。'] : s.busy ? ['掃描中…', '會開一個分頁，掃完自己關掉。'] : s.link === 'net' ? ['連不上網路', '恢復之後會自己再試。'] : s.state && s.state !== 'ok' ? ['這次沒掃成', WHY[s.state] || WHY.check] : [s.last ? ago(s.last) + '掃過' : '還沒掃過', '每天自動掃一次。'];
}
$('go').onclick = async () => { await ask({ do: 'scan' }); draw() }; $('home').onclick = () => chrome.tabs.create({ url: 'https://whatheham-pixel.github.io/pill-counter/admin/' }); draw(); setInterval(draw, 1500);
