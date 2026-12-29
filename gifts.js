const GIFTS = [
  { s: 'toybear', n: 'Плюшевый мишка', p: 15, c: 0, bg: '#f59e0b' },
  { s: 'eternalrose', n: 'Вечная роза', p: 25, c: 0, bg: '#f43f5e' },
  { s: 'homemadecake', n: 'Домашний торт', p: 50, c: 0, bg: '#fb923c' },
  { s: 'lushbouquet', n: 'Пышный букет', p: 50, c: 0, bg: '#ec4899' },
  { s: 'astralshard', n: 'Астральный осколок', p: 549, c: 1, bg: '#38bdf8' },
  { s: 'trophy', n: 'Кубок чемпиона', p: 100, c: 0, bg: '#eab308' },
  { s: 'diamondring', n: 'Кольцо с бриллиантом', p: 100, c: 0, bg: '#22d3ee' },
  { s: 'preciouspeach', n: 'Драгоценный персик', p: 620, c: 1, bg: '#fb7185' },
  { s: 'vintagecigar', n: 'Винтажная сигара', p: 580, c: 1, bg: '#d97706' },
  { s: 'santahat', n: 'Колпак Санты', p: 310, c: 1, bg: '#ef4444' },
  { s: 'spicedwine', n: 'Пряный глинтвейн', p: 290, c: 1, bg: '#be123c' },
  { s: 'sparkler', n: 'Бенгальский огонь', p: 240, c: 1, bg: '#facc15' },
  { s: 'candycane', n: 'Леденец-трость', p: 190, c: 1, bg: '#f43f5e' },
  { s: 'xmasstocking', n: 'Новогодний носок', p: 210, c: 1, bg: '#10b981' },
  { s: 'gingercookie', n: 'Пряничный человечек', p: 230, c: 1, bg: '#d97706' },
  { s: 'jinglebells', n: 'Колокольчики', p: 270, c: 1, bg: '#fbbf24' },
  { s: 'cookieheart', n: 'Сердце-печенье', p: 260, c: 1, bg: '#fb7185' },
  { s: 'winterwreath', n: 'Зимний венок', p: 340, c: 1, bg: '#22c55e' },
  { s: 'snowglobe', n: 'Снежный шар', p: 420, c: 1, bg: '#38bdf8' },
  { s: 'snowmittens', n: 'Зимние варежки', p: 280, c: 1, bg: '#60a5fa' },
  { s: 'sleighbell', n: 'Бубенчик саней', p: 390, c: 1, bg: '#f59e0b' }
];

function mountGift(el, slug, size = 68) {
  const g = GIFTS.find(x => x.s === slug) || GIFTS[0];
  const url = `https://fragment.com{slug}-1.medium.jpg`;
  el.innerHTML = `
    <div class="g3d-wrap" style="--glow:${g.bg};width:${size}px;height:${size}px">
      <img class="g3d-img" src="${url}" alt="${g.n}" loading="lazy"
        onerror="this.onerror=null;this.src='https://fragment.com{slug}-2.medium.jpg'">
      <span class="g3d-shine"></span>
    </div>`;
}
