const GIFTS = [
  { slug: 'toybear', name: 'Плюшевый мишка', price: 15, col: false, bg: '#f59e0b' },
  { slug: 'eternalrose', name: 'Вечная роза', price: 25, col: false, bg: '#f43f5e' },
  { slug: 'homemadecake', name: 'Домашний торт', price: 50, col: false, bg: '#fb923c' },
  { slug: 'lushbouquet', name: 'Пышный букет', price: 50, col: false, bg: '#ec4899' },
  { slug: 'astralshard', name: 'Астральный осколок', price: 549, col: true, bg: '#38bdf8' },
  { slug: 'trophy', name: 'Кубок чемпиона', price: 100, col: false, bg: '#eab308' },
  { slug: 'diamondring', name: 'Кольцо с бриллиантом', price: 100, col: false, bg: '#22d3ee' },
  { slug: 'preciouspeach', name: 'Драгоценный персик', price: 620, col: true, bg: '#fb7185' },
  { slug: 'vintagecigar', name: 'Винтажная сигара', price: 580, col: true, bg: '#d97706' },
  { slug: 'santahat', name: 'Колпак Санты', price: 310, col: true, bg: '#ef4444' },
  { slug: 'spicedwine', name: 'Пряный глинтвейн', price: 290, col: true, bg: '#be123c' },
  { slug: 'sparkler', name: 'Бенгальский огонь', price: 240, col: true, bg: '#facc15' },
  { slug: 'candycane', name: 'Леденец-трость', price: 190, col: true, bg: '#f43f5e' },
  { slug: 'xmasstocking', name: 'Новогодний носок', price: 210, col: true, bg: '#10b981' },
  { slug: 'gingercookie', name: 'Пряничный человечек', price: 230, col: true, bg: '#d97706' },
  { slug: 'jinglebells', name: 'Колокольчики', price: 270, col: true, bg: '#fbbf24' },
  { slug: 'cookieheart', name: 'Сердце-печенье', price: 260, col: true, bg: '#fb7185' },
  { slug: 'winterwreath', name: 'Зимний венок', price: 340, col: true, bg: '#22c55e' },
  { slug: 'snowglobe', name: 'Снежный шар', price: 420, col: true, bg: '#38bdf8' },
  { slug: 'snowmittens', name: 'Зимние варежки', price: 280, col: true, bg: '#60a5fa' },
  { slug: 'sleighbell', name: 'Бубенчик саней', price: 390, col: true, bg: '#f59e0b' }
];

function mountGiftAnim(el, slug, size = 64) {
  if (!el) return;
  const g = GIFTS.find(x => x.slug === slug) || GIFTS[0];
  const base = ['https://', 'nft.', 'fragment.', 'com/gift/'].join('');
  const u1 = base + g.slug + '-1.medium.jpg';
  const u2 = base + g.slug + '-10.medium.jpg';
  el.innerHTML =
    '<div class="g3d-wrap" style="--glow:' + g.bg + ';width:' + size + 'px;height:' + size + 'px">' +
      '<img class="g3d-img" src="' + u1 + '" alt="' + g.name + '" ' +
      'onerror="this.onerror=null;this.src=\'' + u2 + '\'">' +
      '<span class="g3d-shine"></span>' +
    '</div>';
}

const renderGiftVisual = mountGiftAnim;
const mountGift = mountGiftAnim;
const initGiftLottie = mountGiftAnim;
