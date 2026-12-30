const ADMIN_ID = 8426837997;

const SVG_3D = {
  ad: `<svg viewBox="0 0 64 64" width="54" height="54"><defs><linearGradient id="gAd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><rect x="8" y="20" width="48" height="34" rx="8" fill="url(#gAd)" stroke="#a7f3d0" stroke-width="2"/><path d="M8 20L52 10L55 18L11 28Z" fill="#ecfdf5"/><path d="M16 18L22 25M28 15L34 22M40 12L46 19" stroke="#065f46" stroke-width="3"/><polygon points="27,30 41,37 27,44" fill="#fff"/></svg>`,
  caseBox: `<svg viewBox="0 0 64 64" width="54" height="54"><defs><linearGradient id="gCs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#be123c"/></linearGradient></defs><rect x="10" y="24" width="44" height="30" rx="7" fill="url(#gCs)" stroke="#fecdd3" stroke-width="2"/><rect x="7" y="16" width="50" height="11" rx="5" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.5"/><rect x="28" y="16" width="8" height="38" fill="#fbbf24"/><circle cx="32" cy="14" r="5" fill="#fde047"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="54" height="54"><rect x="10" y="12" width="44" height="42" rx="9" fill="#f8fafc" stroke="#fde68a" stroke-width="2"/><path d="M10 20C10 15.6 13.6 12 18 12H46C50.4 12 54 15.6 54 20V25H10V20Z" fill="#f59e0b"/><rect x="19" y="7" width="5" height="10" rx="2.5" fill="#cbd5e1"/><rect x="40" y="7" width="5" height="10" rx="2.5" fill="#cbd5e1"/><text x="32" y="44" text-anchor="middle" fill="#0f172a" font-size="18" font-weight="900">30</text></svg>`,
  promo: `<svg viewBox="0 0 64 64" width="48" height="48"><rect x="8" y="20" width="48" height="32" rx="8" fill="#ef4444" stroke="#fca5a5" stroke-width="2"/><path d="M22 20V14C22 11.8 23.8 10 26 10H38C40.2 10 42 11.8 42 14V20" stroke="#fde047" stroke-width="4" fill="none"/><rect x="27" y="31" width="10" height="10" rx="3" fill="#fbbf24"/></svg>`,
  bear: `<svg viewBox="0 0 64 64" width="48" height="48"><circle cx="18" cy="18" r="8" fill="#b45309"/><circle cx="46" cy="18" r="8" fill="#b45309"/><circle cx="32" cy="34" r="19" fill="#d97706" stroke="#fcd34d" stroke-width="2"/><ellipse cx="32" cy="39" rx="8" ry="6" fill="#fef3c7"/><circle cx="25" cy="30" r="2.5" fill="#1e1b18"/><circle cx="39" cy="30" r="2.5" fill="#1e1b18"/><circle cx="32" cy="37" r="3" fill="#451a03"/></svg>`,
  heart: `<svg viewBox="0 0 64 64" width="46" height="46"><path d="M32 54C32 54 10 40 10 23C10 15 16 10 23 10C27.5 10 30.5 12.5 32 15.5C33.5 12.5 36.5 10 41 10C48 10 54 15 54 23C54 40 32 54 32 54Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/><path d="M14 26L50 34" stroke="#fde047" stroke-width="4"/></svg>`,
  rose: `<svg viewBox="0 0 64 64" width="46" height="46"><path d="M32 34V56" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/><path d="M32 45L42 40" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="22" r="13" fill="#e11d48" stroke="#fda4af" stroke-width="2"/><path d="M24 20C27 15 37 15 40 20" stroke="#ffe4e6" stroke-width="2.5" fill="none"/></svg>`,
  cake: `<svg viewBox="0 0 64 64" width="46" height="46"><rect x="12" y="28" width="40" height="24" rx="6" fill="#f472b6" stroke="#fbcfe8" stroke-width="2"/><path d="M12 34Q22 40 32 34T52 34" stroke="#fff" stroke-width="4" fill="none"/><rect x="30" y="16" width="4" height="12" fill="#fde047"/><circle cx="32" cy="12" r="4" fill="#f97316"/></svg>`,
  rocket: `<svg viewBox="0 0 64 64" width="46" height="46"><path d="M32 8C42 18 44 34 40 46H24C20 34 22 18 32 8Z" fill="#60a5fa" stroke="#dbeafe" stroke-width="2"/><circle cx="32" cy="28" r="5" fill="#1e3a8a"/><path d="M24 40L15 48L24 46ZM40 40L49 48L40 46Z" fill="#ef4444"/><polygon points="27,46 37,46 32,57" fill="#fbbf24"/></svg>`,
  gem: `<svg viewBox="0 0 64 64" width="46" height="46"><polygon points="20,12 44,12 56,26 32,54 8,26" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/><polygon points="20,12 44,12 32,26" fill="#7dd3fc"/><polygon points="8,26 56,26 32,54" fill="#0284c7" opacity=".55"/></svg>`,
  nft: `<svg viewBox="0 0 64 64" width="46" height="46"><rect x="10" y="10" width="44" height="44" rx="12" fill="#7c3aed" stroke="#ddd6fe" stroke-width="2"/><path d="M32 16C39 25 43 31 43 38C43 44.5 38 49 32 49C26 49 21 44.5 21 38C21 31 27 24 32 16Z" fill="#fbbf24"/></svg>`,
  prem: `<svg viewBox="0 0 64 64" width="46" height="46"><defs><linearGradient id="gPr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c084fc"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><polygon points="32,8 39,24 56,26 43,38 47,55 32,46 17,55 21,38 8,26 25,24" fill="url(#gPr)" stroke="#f5d0fe" stroke-width="2"/></svg>`
};

const DEFAULT_CFG = {
  botToken: '',
  adminChatId: '8426837997',
  supportUser: 'StarVaultSupport',
  tonWallet: 'UQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJKZ',
  tonRate: 40,
  starUsd: 0.016,
  ticketPerStar: 300,
  bannerTitle: 'Официальный канал StarVault',
  bannerSub: 'Промокоды на ⭐ и билеты — заходи по кнопке',
  bannerUrl: 'https://t.me',
  channels: [
    { id: 'op1', title: 'Канал спонсора #1', url: 'https://t.me', chatId: '', reward: 25 },
    { id: 'op2', title: 'Канал спонсора #2', url: 'https://t.me', chatId: '', reward: 25 },
    { id: 'op3', title: 'Канал спонсора #3', url: 'https://t.me', chatId: '', reward: 25 },
    { id: 'op4', title: 'Канал спонсора #4', url: 'https://t.me', chatId: '', reward: 25 },
    { id: 'op5', title: 'Канал спонсора #5', url: 'https://t.me', chatId: '', reward: 25 },
    { id: 'op6', title: 'Канал спонсора #6', url: 'https://t.me', chatId: '', reward: 25 },
    { id: 'op7', title: 'Канал спонсора #7', url: 'https://t.me', chatId: '', reward: 25 }
  ],
  promos: [
    { code: 'START25', type: 'tickets', amount: 25, usesLeft: 500, minAds: 1 },
    { code: 'STAR1', type: 'stars', amount: 1, usesLeft: 50, minAds: 3 }
  ],
  offers: [
    { id: 'of1', title: 'Подписаться на партнёра', url: 'https://t.me', reward: 15, left: 200 }
  ]
};

const GIFTS_CATALOG = [
  { id: 'bear', name: 'Плюшевый мишка', stars: 15, svg: SVG_3D.bear, cat: 'base' },
  { id: 'heart', name: 'Сердце с бантом', stars: 15, svg: SVG_3D.heart, cat: 'base' },
  { id: 'rose', name: 'Алая роза', stars: 25, svg: SVG_3D.rose, cat: 'base' },
  { id: 'cake', name: 'Праздничный торт', stars: 50, svg: SVG_3D.cake, cat: 'base' },
  { id: 'rocket', name: 'Ракета', stars: 50, svg: SVG_3D.rocket, cat: 'base' },
  { id: 'gem', name: 'Бриллиант', stars: 100, svg: SVG_3D.gem, cat: 'base' },
  { id: 'nft1', name: 'Chill Flame NFT', stars: 320, svg: SVG_3D.nft, cat: 'nft' },
  { id: 'nft2', name: 'Plush Pepe NFT', stars: 950, svg: SVG_3D.nft, cat: 'nft' },
  { id: 'nft3', name: 'Durov Cap NFT', stars: 780, svg: SVG_3D.nft, cat: 'nft' },
  { id: 'prem3', name: 'Premium 3 мес.', stars: 750, svg: SVG_3D.prem, cat: 'premium' },
  { id: 'prem6', name: 'Premium 6 мес.', stars: 1200, svg: SVG_3D.prem, cat: 'premium' },
  { id: 'prem12', name: 'Premium 12 мес.', stars: 2100, svg: SVG_3D.prem, cat: 'premium' }
];

const DAILY_QUESTS = [
  { id: 'dq1', title: 'Посмотреть 3 видеорекламы', target: 3, reward: 10, key: 'adsToday' },
  { id: 'dq2', title: 'Посмотреть 10 видеореклам', target: 10, reward: 15, key: 'adsToday' },
  { id: 'dq3', title: 'Сыграть 3 раза в мини-игры', target: 3, reward: 10, key: 'gamesToday' },
  { id: 'dq4', title: 'Открыть Ежедневный кейс', target: 1, reward: 5, key: 'caseOpened' },
  { id: 'dq5', title: 'Отметиться в Календаре', target: 1, reward: 5, key: 'calClaimed' }
];
