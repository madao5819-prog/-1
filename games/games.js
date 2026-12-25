// ゲーム一覧。ここに1行（1かたまり）足すと、トップ画面にゲームが増えます。
//   id    : 英数字の名前（URLの #id になる。あとから変えない）
//   name  : 表示する名前
//   desc  : ひとこと説明
//   url   : ゲームの場所（このフォルダから見た相対パス、またはhttpsのURL）
//   icon  : アイコン画像（正方形）
//   color : カードの色
//   added : 追加した日（14日間「NEW」が付く）
//   extra : サブのボタン（なくてもよい）
window.GAMES = [
  {
    id: 'beer',
    name: 'ビールよけ',
    desc: '飛んでくるビールをよけまくれ！',
    url: '../',
    icon: '../icon-192.png',
    color: '#f2a516',
    added: '2026-12-25',
    extra: [{ label: '3D版で遊ぶ', id: 'beer3d', url: '../3d/' }],
  },
  {
    id: 'enseki',
    name: 'えんせきよけ',
    desc: '縁石をよけて待ち合わせ場所へ。毎日コースが変わる！',
    url: '../enseki/',
    icon: 'icons/enseki.png',
    color: '#6fd3f2',
    added: '2026-12-25',
  },
];
