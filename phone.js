const screens = {};
const state = { wifi: false, connected: false, location: false, clock: true };
const picker = document.querySelector('#phone-picker');
const phone = document.querySelector('#phone');
const image = document.querySelector('#screen');
const controls = document.querySelector('#controls');
const contactContent = document.querySelector('#contact-content');
let current = 'home';
const trail = [];
// Keep the menu icon tappable when it already occupies the top right.
const screensWithRightMenu = new Set(['map', 'browser', 'browserMenu']);

// Tap regions are percentages of each source image: left, top, width, height.
function screen(id, title, folder, file, actions = []) {
  screens[id] = { title, path: () => '共通画像/' + folder + '/' + (typeof file === 'function' ? file() : file) + '.png', actions };
}

const apps = [
  ['photos', 'フォト'], ['rine', 'RINE'], ['calls', '通話'],
  ['wallet', '電子マネー'], ['map', '位置情報'], ['settings', '設定'],
  ['browser', 'ブラウザ'], ['calendar', 'カレンダー'], ['social', 'つぶやいったー'],
];

screen('home', 'ホーム画面', 'ホーム画面', 'ホーム画面_アイコン配置済み', [
  ...apps.map(([id, label], index) =>
    [label, [15 + index % 3 * 26, 12 + Math.floor(index / 3) * 15.2, 18, 14], id]),
  ['電源メニュー', [96, 14, 4, 11], 'power'],
]);
screen('photos', 'フォト', 'フォト', 'フォト_一覧_共通',
  [['写真を開く', [8, 13, 84, 81], 'photo']]);
screen('photo', '写真', 'フォト', 'フォト_ノイズ');
screen('rine', 'RINE', 'RINE', 'RINE_トーク一覧_共通', [
  ['グループトーク', [8, 12, 84, 7], 'group'],
  ...Array.from({ length: 4 }, (_, i) =>
    ['個別トーク ' + (i + 1), [8, 19.5 + i * 7.7, 84, 7.7], 'direct']),
]);
screen('group', 'グループトーク', 'RINE', 'RINE_グループトーク_ノイズ');
screen('direct', '個別トーク', 'RINE', 'RINE_個別トーク_ノイズ');
const callTabs = [
  ['dial', 'キーパッド'], ['calls', '履歴'], ['contacts', '連絡先'],
];
screen('calls', '通話履歴', '通話', '通話_履歴一覧_共通');
screen('dial', 'キーパッド', '通話', '通話_キーパッド_共通');
// Reuse the call frame and header; overlay only the contacts content.
screen('contacts', '通話：連絡先', '通話', '通話_履歴一覧_共通');
screen('wallet', '電子マネー', '電子マネー', '電子マネー_履歴あり_共通');
screen('map', '位置情報', '位置情報', () => state.location
  ? '位置情報_山奥_共通' : '位置情報_電波なし_共通',
[['位置情報の履歴', [81, 4, 14, 9], 'mapHistory']]);
screen('mapHistory', '位置情報の履歴', '位置情報', '位置情報_履歴_共通');
screen('settings', '設定', '設定', '設定_一覧_共通', [
  ['端末情報', [8, 12, 84, 8], 'device'],
  ['通信', [8, 20, 84, 8], 'network'],
  ['位置情報', [8, 28, 84, 8], 'location'],
  ['日付と時刻', [8, 36, 84, 8], 'clock'],
]);
screen('device', '端末情報', '設定', '設定_端末情報_共通');
screen('network', '通信', '設定', () => state.connected ? '設定_通信_Wi-Fi接続済み'
  : '設定_通信_Wi-Fi' + onOff(state.wifi), [
  ['Wi-Fiを切り替える', [73, 19, 21, 9], () => {
    state.wifi = !state.wifi;
    if (!state.wifi) state.connected = false;
  }],
  ['Wi-Fiネットワークに接続', [8, 30, 84, 9], () => { state.connected = true; }, () => state.wifi && !state.connected],
]);
screen('location', '位置情報設定', '設定', () => '設定_位置情報_' + onOff(state.location), [
  ['位置情報を切り替える', [73, 11, 21, 9], () => { state.location = !state.location; }],
]);
screen('clock', '日付と時刻', '設定', () => '設定_日付と時刻_自動' + onOff(state.clock), [
  ['時刻の自動設定を切り替える', [73, 11, 21, 9], () => { state.clock = !state.clock; }],
]);
screen('browser', 'ブラウザ', 'ブラウザ', 'ブラウザ_オフライン_共通', [
  ['メニュー', [81, 4, 14, 8], 'browserMenu'],
]);
screen('browserMenu', 'ブラウザメニュー', 'ブラウザ', 'ブラウザ_オフライン_メニュー表示');
screen('calendar', 'カレンダー', 'カレンダー', 'カレンダー_月表示_共通');
screen('social', 'つぶやいったー', 'つぶやいったー', 'つぶやいったー_タイムライン_共通', [
  ['メッセージ', [51, 89, 42, 7], 'messages'],
]);
screen('messages', 'メッセージ', 'つぶやいったー', 'つぶやいったー_メッセージ_共通', [
  ['タイムライン', [7, 89, 44, 7], 'social'],
]);
screen('power', '電源メニュー', 'ホーム画面', '電源_長押しメニュー_共通', [
  ['非常通話', [13, 44, 74, 8], 'emergency'],
  ['電源を切る', [13, 52, 74, 8], 'off'],
]);
screen('emergency', '非常通話キーパッド', 'ホーム画面', '非常通話_キーパッド_共通');
screen('off', '電源断', 'ホーム画面', '電源断_黒画面_共通', [
  ['電源を入れる', [0, 0, 100, 100], home],
]);

function onOff(value) { return value ? 'ON' : 'OFF'; }

function home() {
  trail.length = 0;
  current = 'home';
}
function back() { current = trail.pop() || 'home'; }

function render() {
  const { title, path, actions } = screens[current];
  image.alt = title;
  image.src = path();
  contactContent.hidden = current !== 'contacts';
  controls.replaceChildren();
  for (const [label, box, action, visible] of actions) {
    if (!visible || visible()) addButton(label, box, action);
  }
  const inCall = callTabs.some(([id]) => id === current);
  if (inCall) {
    const nav = document.createElement('nav');
    nav.className = 'call-tabs';
    nav.setAttribute('aria-label', '通話の表示切り替え');
    for (const [id, label] of callTabs) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'call-tab';
      tab.textContent = label;
      tab.setAttribute('aria-pressed', String(id === current));
      tab.addEventListener('click', () => {
        current = id;
        render();
        controls.querySelector('.call-tab[aria-pressed="true"]').focus();
      });
      nav.append(tab);
    }
    controls.append(nav);
  }
  if (current !== 'home' && current !== 'off') {
    const backLeft = screensWithRightMenu.has(current) ? 68 : 81;
    addButton('戻る', [backLeft, 5.3, 11, 5.5], back, '‹');
    addButton('ホームに戻る', [37, 94, 26, 5], home);
  }
}

function addButton(label, [left, top, width, height], action, text) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.title = label;
  for (const [key, value] of Object.entries({ left, top, width, height })) {
    button.style[key] = value + '%';
  }
  if (text) {
    button.textContent = text;
    button.className = 'back';
  }
  button.onclick = () => {
    if (typeof action === 'function') action();
    else if (trail.at(-1) === action) back();
    else {
      trail.push(current);
      current = action;
    }
    render();
  };
  controls.append(button);
}

picker.addEventListener('click', (event) => {
  const choice = event.target.closest('button[data-color]');
  if (!choice) return;

  phone.dataset.color = choice.dataset.color;
  picker.hidden = true;
  phone.hidden = false;
  render();
  phone.focus();
});
