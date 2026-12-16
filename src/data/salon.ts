export const salon = {
  name: 'fuwari リラックス&ビューティーサロン',
  phone: '080-6659-3303',
  zip: '201-0012',
  street: '東京都狛江市中和泉1-2-15',
  room: 'apartmentありがとう 105号室',
  station: '小田急線「狛江駅」北口より徒歩3分',
  web: 'https://beauty.hotpepper.jp/kr/slnH000731410',
  line: 'https://page.line.me/281wvwsc',
  instagram: 'https://www.instagram.com/fuwari_relax_and_beauty_salon',
  award: 'フェイシャル エレクトロポレーション ビフォーアフターコンテスト 全国グランプリ受賞',
}
export const tel = 'tel:' + salon.phone.replaceAll('-', '')
export const map = 'https://www.google.com/maps?q=' + encodeURIComponent(salon.street)
export const hours = [
  ['月','Monday','10:00','18:00'], ['火','Tuesday','10:00','22:30'],
  ['水','Wednesday','12:00','20:00'], ['木','Thursday','10:00','22:30'],
  ['金','Friday','10:00','21:00'], ['土','Saturday','10:00','22:30'],
  ['日','Sunday','16:00','22:30'],
]
export const nav = [
  ['concept','fuwariについて'],['facial','フェイシャル'],['menu','メニュー・料金'],
  ['flow','初めての方へ'],['faq','よくある質問'],['access','アクセス'],
]
