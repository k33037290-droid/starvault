const GIFTS_CATALOG = [
  { slug: "toybear", name: "Плюшевый мишка", stars: 15, collectible: false, c1: "#d97706", c2: "#78350f", shape: "bear" },
  { slug: "eternalrose", name: "Вечная роза", stars: 25, collectible: false, c1: "#f43f5e", c2: "#881337", shape: "rose" },
  { slug: "homemadecake", name: "Домашний торт", stars: 50, collectible: false, c1: "#f59e0b", c2: "#b45309", shape: "cake" },
  { slug: "lushbouquet", name: "Пышный букет", stars: 50, collectible: false, c1: "#ec4899", c2: "#9d174d", shape: "bouquet" },
  { slug: "astralshard", name: "Астральный осколок", stars: 549, collectible: true, c1: "#38bdf8", c2: "#4f46e5", shape: "gem" },
  { slug: "trophy", name: "Кубок чемпиона", stars: 100, collectible: false, c1: "#fbbf24", c2: "#b45309", shape: "trophy" },
  { slug: "diamondring", name: "Кольцо с бриллиантом", stars: 100, collectible: false, c1: "#67e8f9", c2: "#0284c7", shape: "ring" },
  { slug: "preciouspeach", name: "Драгоценный персик", stars: 620, collectible: true, c1: "#fb923c", c2: "#e11d48", shape: "peach" },
  { slug: "vintagecigar", name: "Винтажная сигара", stars: 580, collectible: true, c1: "#b45309", c2: "#451a03", shape: "cigar" },
  { slug: "santahat", name: "Колпак Санты", stars: 310, collectible: true, c1: "#ef4444", c2: "#991b1b", shape: "hat" },
  { slug: "spicedwine", name: "Пряный глинтвейн", stars: 290, collectible: true, c1: "#be123c", c2: "#4c0519", shape: "wine" },
  { slug: "sparkler", name: "Бенгальский огонь", stars: 240, collectible: true, c1: "#fde047", c2: "#ca8a04", shape: "spark" },
  { slug: "candycane", name: "Карамельная трость", stars: 210, collectible: true, c1: "#f43f5e", c2: "#be123c", shape: "cane" },
  { slug: "xmasstocking", name: "Рождественский носок", stars: 260, collectible: true, c1: "#dc2626", c2: "#15803d", shape: "sock" },
  { slug: "gingercookie", name: "Имбирный пряник", stars: 230, collectible: true, c1: "#d97706", c2: "#78350f", shape: "cookie" },
  { slug: "jinglebells", name: "Колокольчики", stars: 340, collectible: true, c1: "#facc15", c2: "#a16207", shape: "bell" },
  { slug: "cookieheart", name: "Печенье-сердце", stars: 275, collectible: true, c1: "#fb7185", c2: "#be123c", shape: "heart" },
  { slug: "winterwreath", name: "Зимний венок", stars: 320, collectible: true, c1: "#22c55e", c2: "#14532d", shape: "wreath" },
  { slug: "snowglobe", name: "Снежный шар", stars: 490, collectible: true, c1: "#38bdf8", c2: "#1d4ed8", shape: "globe" },
  { slug: "snowmittens", name: "Зимние варежки", stars: 380, collectible: true, c1: "#60a5fa", c2: "#1e40af", shape: "mitten" },
  { slug: "sleighbell", name: "Бубенчик саней", stars: 410, collectible: true, c1: "#fcd34d", c2: "#b45309", shape: "bell" }
];

function getStarSvg(size = 12) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><defs><linearGradient id="stG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#eab308"/></linearGradient></defs><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z" fill="url(#stG)"/></svg>`;
}

function renderGiftFallbackSvg(g) {
  const id = "g_" + g.slug + "_" + Math.floor(Math.random() * 10000);
  const shapes = {
    bear: `<circle cx="22" cy="22" r="8" fill="url(#${id})"/><circle cx="42" cy="22" r="8" fill="url(#${id})"/><circle cx="32" cy="34" r="16" fill="url(#${id})"/><ellipse cx="32" cy="39" rx="7" ry="5" fill="#fde68a"/><circle cx="32" cy="37" r="2.5" fill="#451a03"/><circle cx="26" cy="31" r="2" fill="#1e1b18"/><circle cx="38" cy="31" r="2" fill="#1e1b18"/>`,
    rose: `<path d="M32 36v20M32 45l-8-5M32 48l8-5" stroke="#16a34a" stroke-width="3.5" stroke-linecap="round"/><path d="M32 12c9 0 14 7 14 14 0 8-7 13-14 13s-14-5-14-13c0-7 5-14 14-14z" fill="url(#${id})"/><path d="M25 22c4-4 10-4 14 0" stroke="#ffe4e6" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    cake: `<rect x="14" y="32" width="36" height="18" rx="6" fill="url(#${id})"/><path d="M14 35c4 4 8 0 12 3s8 0 12 3 8 0 12-3v-4a4 4 0 0 0-4-4H18a4 4 0 0 0-4 4v1z" fill="#fff1f2"/><rect x="30" y="18" width="4" height="12" rx="2" fill="#38bdf8"/><path d="M32 10c3 3 3 6 0 8-3-2-3-5 0-8z" fill="#fde047"/>`,
    bouquet: `<polygon points="20,34 44,34 32,56" fill="#d97706"/><circle cx="24" cy="26" r="8" fill="url(#${id})"/><circle cx="40" cy="26" r="8" fill="#fb7185"/><circle cx="32" cy="20" r="9" fill="#f43f5e"/><circle cx="32" cy="30" r="8" fill="#fda4af"/>`,
    gem: `<polygon points="32,8 50,24 32,56 14,24" fill="url(#${id})"/><polygon points="32,8 42,24 32,56 22,24" fill="rgba(255,255,255,0.28)"/><line x1="14" y1="24" x2="50" y2="24" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>`,
    trophy: `<path d="M20 14h24v14a12 12 0 0 1-24 0V14z" fill="url(#${id})"/><path d="M20 18h-5a4 4 0 0 0 0 8h5M44 18h5a4 4 0 0 1 0 8h-5" stroke="#fbbf24" stroke-width="3" fill="none"/><rect x="29" y="39" width="6" height="9" fill="#d97706"/><rect x="22" y="48" width="20" height="5" rx="2.5" fill="url(#${id})"/>`,
    ring: `<circle cx="32" cy="38" r="14" stroke="url(#${id})" stroke-width="5" fill="none"/><polygon points="32,10 41,18 32,26 23,18" fill="#a5f3fc"/><polygon points="32,10 37,18 32,26 27,18" fill="#ffffff" opacity="0.6"/>`,
    peach: `<path d="M32 18c-10-4-18 4-18 15 0 11 10 19 18 21 8-2 18-10 18-21 0-11-8-19-18-15z" fill="url(#${id})"/><path d="M32 18c4-5 10-6 13-3-2 4-7 6-13 3z" fill="#22c55e"/>`,
    cigar: `<rect x="14" y="34" width="38" height="10" rx="5" transform="rotate(-28 32 38)" fill="url(#${id})"/><rect x="28" y="34" width="6" height="10" transform="rotate(-28 32 38)" fill="#fbbf24"/><circle cx="48" cy="24" r="4" fill="#f97316"/>`,
    hat: `<path d="M16 42c2-18 14-26 26-26l6 14-8 12H16z" fill="url(#${id})"/><rect x="13" y="40" width="32" height="8" rx="4" fill="#f8fafc"/><circle cx="49" cy="30" r="5" fill="#f8fafc"/>`,
    wine: `<path d="M22 14h20l-2 16a8 8 0 0 1-16 0l-2-16z" fill="url(#${id})"/><rect x="30" y="37" width="4" height="13" fill="#cbd5e1"/><rect x="23" y="50" width="18" height="3.5" rx="1.7" fill="#cbd5e1"/>`,
    spark: `<line x1="20" y1="48" x2="42" y2="22" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/><path d="M42 10v24M30 22h24M34 14l16 16M50 14L34 30" stroke="url(#${id})" stroke-width="2.8" stroke-linecap="round"/>`,
    cane: `<path d="M24 24a8 8 0 0 1 16 0v26" stroke="url(#${id})" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M24 24a8 8 0 0 1 16 0v26" stroke="#ffffff" stroke-width="7" stroke-dasharray="5 6" stroke-linecap="round" fill="none"/>`,
    sock: `<path d="M26 14h14v22c0 8-6 14-14 14h-4a6 6 0 0 1 0-12h4V14z" fill="url(#${id})"/><rect x="24" y="12" width="18" height="6" rx="3" fill="#f8fafc"/>`,
    cookie: `<circle cx="32" cy="18" r="7" fill="url(#${id})"/><rect x="23" y="25" width="18" height="18" rx="6" fill="url(#${id})"/><rect x="16" y="27" width="32" height="6" rx="3" fill="url(#${id})"/><rect x="24" y="41" width="6" height="11" rx="3" fill="url(#${id})"/><rect x="34" y="41" width="6" height="11" rx="3" fill="url(#${id})"/>`,
    bell: `<path d="M32 12a12 12 0 0 1 12 12v12l4 5H16l4-5V24a12 12 0 0 1 12-12z" fill="url(#${id})"/><circle cx="32" cy="45" r="4" fill="#fef08a"/>`,
    heart: `<path d="M32 50S14 38 14 25a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 13-18 25-18 25z" fill="url(#${id})"/>`,
    wreath: `<circle cx="32" cy="33" r="15" stroke="url(#${id})" stroke-width="8" fill="none"/><circle cx="24" cy="21" r="2.5" fill="#ef4444"/><circle cx="40" cy="23" r="2.5" fill="#ef4444"/><circle cx="32" cy="47" r="3" fill="#fbbf24"/>`,
    globe: `<circle cx="32" cy="29" r="16" fill="url(#${id})"/><path d="M20 45h24l3 7H17l3-7z" fill="#78350f"/><circle cx="27" cy="24" r="2" fill="#fff"/><circle cx="37" cy="27" r="1.5" fill="#fff"/><circle cx="31" cy="33" r="2" fill="#fff"/>`,
    mitten: `<rect x="21" y="14" width="20" height="32" rx="10" fill="url(#${id})"/><rect x="37" y="26" width="9" height="12" rx="4.5" transform="rotate(25 37 26)" fill="url(#${id})"/><rect x="20" y="42" width="22" height="6" rx="3" fill="#f8fafc"/>`
  };
  return `<svg width="62" height="62" viewBox="0 0 64 64">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${g.c1}"/>
        <stop offset="100%" stop-color="${g.c2}"/>
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="57" rx="16" ry="3.5" fill="rgba(0,0,0,0.45)"/>
    ${shapes[g.shape] || shapes.gem}
    <ellipse cx="26" cy="20" rx="5" ry="2.5" transform="rotate(-25 26 20)" fill="rgba(255,255,255,0.35)"/>
  </svg>`;
}

function mountGiftVisual(container, g) {
  if (!container) return;
  container.innerHTML = renderGiftFallbackSvg(g);
  if (typeof lottie === "undefined") return;
  const url = `https://nft.fragment.com/gift/${g.slug}-1.lottie.json`;
  fetch(url)
    .then(r => { if (!r.ok) throw new Error("404"); return r.json(); })
    .then(data => {
      container.innerHTML = "";
      lottie.loadAnimation({
        container,
        renderer: "svg",
        loop: true,
        autoplay: true,
        animationData: data
      });
    })
    .catch(() => { /* Оставляем 3D SVG fallback */ });
}
