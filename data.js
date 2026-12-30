const ADMIN_ID = 8426837997;

const DEFAULT_CFG = {
  botToken: '',
  adminChatId: '8426837997',
  supportUser: 'StarVaultSupport',
  tonWallet: 'UQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJKZ',
  tonRate: 40,
  starUsd: 0.016,
  ticketPerStar: 300,
  bannerTitle: 'Наш звёздный канал',
  bannerSub: 'Забирай бонусы и новости StarVault',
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
  { id: 'bear', name: 'Плюшевый мишка', stars: 15, art: '🧸', cat: 'base' },
  { id: 'heart', name: 'Сердце с бантом', stars: 15, art: '💝', cat: 'base' },
  { id: 'rose', name: 'Алая роза', stars: 25, art: '🌹', cat: 'base' },
  { id: 'cake', name: 'Праздничный торт', stars: 50, art: '🎂', cat: 'base' },
  { id: 'bouquet', name: 'Букет цветов', stars: 50, art: '💐', cat: 'base' },
  { id: 'champ', name: 'Шампанское', stars: 50, art: '🍾', cat: 'base' },
  { id: 'rocket', name: 'Ракета', stars: 50, art: '🚀', cat: 'base' },
  { id: 'trophy', name: 'Золотой кубок', stars: 100, art: '🏆', cat: 'base' },
  { id: 'ring', name: 'Кольцо с алмазом', stars: 100, art: '💍', cat: 'base' },
  { id: 'gem', name: 'Бриллиант', stars: 100, art: '💎', cat: 'base' },
  { id: 'nft1', name: 'Chill Flame NFT', stars: 320, art: '🔥', cat: 'nft' },
  { id: 'nft2', name: 'Plush Pepe NFT', stars: 950, art: '🐸', cat: 'nft' },
  { id: 'nft3', name: 'Durov Cap NFT', stars: 780, art: '🧢', cat: 'nft' },
  { id: 'prem3', name: 'Premium 3 мес.', stars: 750, art: '⭐', cat: 'premium' },
  { id: 'prem6', name: 'Premium 6 мес.', stars: 1200, art: '🌟', cat: 'premium' },
  { id: 'prem12', name: 'Premium 12 мес.', stars: 2100, art: '👑', cat: 'premium' }
];

const DAILY_QUESTS = [
  { id: 'dq1', title: 'Посмотреть 3 видеорекламы', target: 3, reward: 10, key: 'adsToday' },
  { id: 'dq2', title: 'Посмотреть 10 видеореклам', target: 10, reward: 15, key: 'adsToday' },
  { id: 'dq3', title: 'Сыграть 3 раза в мини-игры', target: 3, reward: 10, key: 'gamesToday' },
  { id: 'dq4', title: 'Открыть Ежедневный кейс', target: 1, reward: 5, key: 'caseOpened' },
  { id: 'dq5', title: 'Отметиться в Календаре', target: 1, reward: 5, key: 'calClaimed' }
];
