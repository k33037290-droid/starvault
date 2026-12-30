const ADMIN_ID = 8426837997;

const SVG_3D = {
  ad: `<svg viewBox="0 0 64 64" width="54" height="54"><defs><linearGradient id="gAd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><rect x="8" y="20" width="48" height="34" rx="8" fill="url(#gAd)" stroke="#a7f3d0" stroke-width="2"/><path d="M8 20L52 10L55 18L11 28Z" fill="#ecfdf5"/><path d="M16 18L22 25M28 15L34 22M40 12L46 19" stroke="#065f46" stroke-width="3"/><polygon points="27,30 41,37 27,44" fill="#fff"/></svg>`,
  caseBox: `<svg viewBox="0 0 64 64" width="54" height="54"><defs><linearGradient id="gCs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#be123c"/></linearGradient></defs><rect x="10" y="24" width="44" height="30" rx="7" fill="url(#gCs)" stroke="#fecdd3" stroke-width="2"/><rect x="7" y="16" width="50" height="11" rx="5" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.5"/><rect x="28" y="16" width="8" height="38" fill="#fbbf24"/><circle cx="32" cy="14" r="5" fill="#fde047"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="54" height="54"><rect x="10" y="12" width="44" height="42" rx="9" fill="#f8fafc" stroke="#fde68a" stroke-width="2"/><path d="M10 20C10 15.6 13.6 12 18 12H46C50.4 12 54 15.6 54 20V25H10V20Z" fill="#f59e0b"/><rect x="19" y="7" width="5" height="10" rx="2.5" fill="#cbd5e1"/><rect x="40" y="7" width="5" height="10" rx="2.5" fill="#cbd5e1"/><text x="32" y="44" text-anchor="middle" fill="#0f172a" font-size="18" font-weight="900">30</text></svg>`,
  promo: `<svg viewBox="0 0 64 64" width="48" height="48"><rect x="8" y="20" width="48" height="32" rx="8" fill="#ef4444" stroke="#fca5a5" stroke-width="2"/><path d="M22 20V14C22 11.8 23.8 10 26 10H38C40.2 10 42 11.8 42 14V20" stroke="#fde047" stroke-width="4" fill="none"/><rect x="27" y="31" width="10" height="10" rx="3" fill="#fbbf24"/></svg>`,
  showcase: `<svg viewBox="0 0 64 64" width="48" height="48"><polygon points="32,8 54,20 54,44 32,56 10,44 10,20" fill="#3b82f6" stroke="#93c5fd" stroke-width="2"/><polygon points="32,8 54,20 32,32 10,20" fill="#60a5fa"/><circle cx="32" cy="36" r="9" fill="#fbbf24"/></svg>`,
  bear: `<svg viewBox="0 0 64 64" width="48" height="48"><circle cx="18" cy="18" r="8" fill="#b45309"/><circle cx="46" cy="18" r="8" fill="#b45309"/><circle cx="32" cy="34" r="19" fill="#d97706" stroke="#fcd34d" stroke-width="2"/><ellipse cx="32" cy="39" rx="8" ry="6" fill="#fef3c7"/><circle cx="25" cy="30" r="2.5" fill="#1e1b18"/><circle cx="39" cy="30" r="2.5" fill="#1e1b18"/><circle cx="32" cy="37" r="3" fill="#451a03"/></svg>`,
  heart: `<svg viewBox="0 0 64 64" width="48" height="48"><path d="M32 54C32 54 10 40 10 23C10 15 16 10 23 10C27.5 10 30.5 12.5 32 15.5C33.5 12.5 36.5 10 41 10C48 10 54 15 54 23C54 40 32 54 32 54Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/><path d="M14 26L50 34" stroke="#fde047" stroke-width="4"/></svg>`,
  rose: `<svg viewBox="0 0 64 64" width="48" height="48"><path d="M32 34V56" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/><path d="M32 45L42 40" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="22" r="13" fill="#e11d48" stroke="#fda4af" stroke-width="2"/><path d="M24 20C27 15 37 15 40 20" stroke="#ffe4e6" stroke-width="2.5" fill="none"/></svg>`,
  cake: `<svg viewBox="0 0 64 64" width="48" height="48"><rect x="12" y="28" width="40" height="24" rx="6" fill="#f472b6" stroke="#fbcfe8" stroke-width="2"/><path d="M12 34Q22 40 32 34T52 34" stroke="#fff" stroke-width="4" fill="none"/><rect x="30" y="16" width="4" height="12" fill="#fde047"/><circle cx="32" cy="12" r="4" fill="#f97316"/></svg>`,
  bouquet: `<svg viewBox="0 0 64 64" width="48" height="48"><polygon points="22,34 42,34 32,56" fill="#f43f5e"/><circle cx="24" cy="24" r="8" fill="#fb7185"/><circle cx="40" cy="24" r="8" fill="#a855f7"/><circle cx="32" cy="18" r="9" fill="#fbbf24"/></svg>`,
  trophy: `<svg viewBox="0 0 64 64" width="48" height="48"><path d="M20 12H44V28C44 35 38.6 40 32 40C25.4 40 20 35 20 28V12Z" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/><rect x="28" y="40" width="8" height="10" fill="#d97706"/><rect x="20" y="50" width="24" height="6" rx="3" fill="#b45309"/></svg>`,
  ring: `<svg viewBox="0 0 64 64" width="48" height="48"><circle cx="32" cy="38" r="15" stroke="#fbbf24" stroke-width="5" fill="none"/><polygon points="24,14 40,14 44,21 32,27 20,21" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/></svg>`,
  gem: `<svg viewBox="0 0 64 64" width="48" height="48"><polygon points="20,12 44,12 56,26 32,54 8,26" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/><polygon points="20,12 44,12 32,26" fill="#7dd3fc"/><polygon points="8,26 56,26 32,54" fill="#0284c7" opacity=".55"/></svg>`,
  nftFlame: `<svg viewBox="0 0 64 64" width="48" height="48"><rect x="10" y="10" width="44" height="44" rx="12" fill="#7c3aed" stroke="#ddd6fe" stroke-width="2"/><path d="M32 15C40 25 44 31 44 38C44 45 38.5 50 32 50C25.5 50 20 45 20 38C20 31 26 24 32 15Z" fill="#f97316"/><path d="M32 27C36 32 38 35 38 39C38 43 35.5 46 32 46C28.5 46 26 43 26 39C26 35 29 31 32 27Z" fill="#fde047"/></svg>`,
  nftPepe: `<svg viewBox="0 0 64 64" width="48" height="48"><rect x="10" y="10" width="44" height="44" rx="12" fill="#059669" stroke="#a7f3d0" stroke-width="2"/><ellipse cx="32" cy="36" rx="15" ry="11" fill="#22c55e"/><circle cx="25" cy="25" r="5" fill="#fff"/><circle cx="39" cy="25" r="5" fill="#fff"/><circle cx="26" cy="25" r="2.2" fill="#0f172a"/><circle cx="40" cy="25" r="2.2" fill="#0f172a"/><path d="M23 39Q32 44 41 39" stroke="#ef4444" stroke-width="3" fill="none"/></svg>`,
  nftCap: `<svg viewBox="0 0 64 64" width="48" height="48"><rect x="10" y="10" width="44" height="44" rx="12" fill="#1d4ed8" stroke="#bfdbfe" stroke-width="2"/><path d="M18 36C18 25 24 20 32 20C40 20 46 25 46 36H18Z" fill="#0f172a"/><path d="M28 36H50C50 40 45 42 36 42H28V36Z" fill="#38bdf8"/><circle cx="32" cy="28" r="4" fill="#fbbf24"/></svg>`,
  prem3: `<svg viewBox="0 0 64 64" width="48" height="48"><polygon points="32,6 39,22 56,24 43,36 47,52 32,43 17,52 21,36 8,24 25,22" fill="#60a5fa" stroke="#dbeafe" stroke-width="2"/><rect x="16" y="44" width="32" height="14" rx="5" fill="#1e3a8a"/><text x="32" y="54" text-anchor="middle" fill="#fff" font-size="9" font-weight="900">3 МЕС</text></svg>`,
  prem6: `<svg viewBox="0 0 64 64" width="48" height="48"><polygon points="32,6 39,22 56,24 43,36 47,52 32,43 17,52 21,36 8,24 25,22" fill="#a855f7" stroke="#f3e8ff" stroke-width="2"/><rect x="16" y="44" width="32" height="14" rx="5" fill="#4c1d95"/><text x="32" y="54" text-anchor="middle" fill="#fff" font-size="9" font-weight="900">6 МЕС</text></svg>`,
  prem12: `<svg viewBox="0 0 64 64" width="48" height="48"><polygon points="32,6 39,22 56,24 43,36 47,52 32,43 17,52 21,36 8,24 25,22" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/><rect x="14" y="44" width="36" height="14" rx="5" fill="#78350f"/><text x="32" y="54" text-anchor="middle" fill="#fde047" font-size="9" font-weight="900">12 МЕС</text></svg>`,
  safe: `<svg viewBox="0 0 64 64" width="52" height="52"><rect x="10" y="12" width="44" height="40" rx="8" fill="#334155" stroke="#94a3b8" stroke-width="2"/><circle cx="32" cy="32" r="11" fill="#1e293b" stroke="#60a5fa" stroke-width="3"/><circle cx="32" cy="32" r="4" fill="#fbbf24"/></svg>`,
  key3d: `<svg viewBox="0 0 64 64" width="52" height="52"><circle cx="22" cy="24" r="11" stroke="#a855f7" stroke-width="5" fill="#1e1b4b"/><path d="M30 31L50 51M42 43L48 37M47 48L53 42" stroke="#c084fc" stroke-width="5" stroke-linecap="round"/></svg>`,
  chain: `<svg viewBox="0 0 64 64" width="52" height="52"><rect x="12" y="20" width="24" height="14" rx="7" transform="rotate(-35 24 27)" stroke="#60a5fa" stroke-width="5" fill="none"/><rect x="28" y="30" width="24" height="14" rx="7" transform="rotate(-35 40 37)" stroke="#c084fc" stroke-width="5" fill="none"/></svg>`
};
const DEFAULT_CFG = {
  botToken: '',
  botUsername: 'StarVaultBot',
  firebaseUrl: '',
  adminChatId: '8426837997',
  supportUser: 'StarVaultSupport',
  tonWallet: 'UQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJKZ',
  tonRate: 40,
  starUsd: 0.016,
  ticketPerStar: 300,
  bannerTitle: 'Официальный канал StarVault',
  bannerSub: 'Промокоды на ⭐ и билеты — заходи по кнопке',
  bannerUrl: 'https://t.me',
  caseDrops: [
    { id: 'c1', label: '+15 🎟️', type: 'tickets', val: 15, chance: 72, rarity: '' },
    { id: 'c2', label: '+30 🎟️', type: 'tickets', val: 30, chance: 21, rarity: 'r-purple' },
    { id: 'c3', label: '+65 🎟️', type: 'tickets', val: 65, chance: 6.8, rarity: 'r-pink' },
    { id: 'c4', label: '🧸 Мишка (15⭐)', type: 'stars', val: 15, chance: 0.2, rarity: 'r-gold' }
  ],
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
  { id: 'bouquet', name: 'Букет цветов', stars: 50, svg: SVG_3D.bouquet, cat: 'base' },
  { id: 'trophy', name: 'Золотой кубок', stars: 100, svg: SVG_3D.trophy, cat: 'base' },
  { id: 'ring', name: 'Кольцо с алмазом', stars: 100, svg: SVG_3D.ring, cat: 'base' },
  { id: 'gem', name: 'Бриллиант', stars: 100, svg: SVG_3D.gem, cat: 'base' },
  { id: 'nft1', name: 'Chill Flame NFT', stars: 320, svg: SVG_3D.nftFlame, cat: 'nft' },
  { id: 'nft2', name: 'Plush Pepe NFT', stars: 950, svg: SVG_3D.nftPepe, cat: 'nft' },
  { id: 'nft3', name: 'Durov Cap NFT', stars: 780, svg: SVG_3D.nftCap, cat: 'nft' },
  { id: 'prem3', name: 'Premium 3 мес.', stars: 750, svg: SVG_3D.prem3, cat: 'premium' },
  { id: 'prem6', name: 'Premium 6 мес.', stars: 1200, svg: SVG_3D.prem6, cat: 'premium' },
  { id: 'prem12', name: 'Premium 12 мес.', stars: 2100, svg: SVG_3D.prem12, cat: 'premium' }
];

const DAILY_QUESTS = [
  { id: 'dq1', title: 'Посмотреть 3 видеорекламы', target: 3, reward: 10, key: 'adsToday' },
  { id: 'dq2', title: 'Посмотреть 10 видеореклам', target: 10, reward: 15, key: 'adsToday' },
  { id: 'dq3', title: 'Сыграть 3 раза в мини-игры', target: 3, reward: 10, key: 'gamesToday' },
  { id: 'dq4', title: 'Открыть Ежедневный кейс', target: 1, reward: 5, key: 'caseOpened' },
  { id: 'dq5', title: 'Отметиться в Календаре', target: 1, reward: 5, key: 'calClaimed' }
];

const LANGS = {
  ru: { name: '🇷🇺 Русский', navHome: 'Главная', navTasks: 'Задания', navGames: 'Игры', navGifts: 'Подарки', navProf: 'Профиль', online: 'онлайн', bearGoal: 'Плюшевый мишка', ad: 'Реклама', case24: 'Кейс 24ч', cal: 'Календарь', open: 'Открыть', claim: 'Забрать', promoSub: 'Коды на 🎟️ и ⭐', activate: 'Активировать', showcase: 'Витрина', showcaseSub: 'Подарки, NFT и Premium', openGifts: 'Открыть подарки', opTitle: 'Задания спонсоров', dailyTitle: 'Задания дня', offersTitle: 'Биржа и Офферы', refTitle: 'Реферальная система', gCrash: 'Краш', gMines: 'Мины 5×5', all: 'Все', history: 'История', rating: 'Рейтинг', invitedFriends: 'Приглашено друзей', friendsSub: 'Нажми, чтобы открыть ссылку и список', fair: 'Честная игра', rules: 'Правила', privacy: 'Конфиденциальность', support: 'Сотрудничество и Поддержка', days7: '7 дней', allTime: 'Общий' },
  en: { name: '🇬🇧 English', navHome: 'Home', navTasks: 'Tasks', navGames: 'Games', navGifts: 'Gifts', navProf: 'Profile', online: 'online', bearGoal: 'Plush Bear', ad: 'Watch Ad', case24: 'Case 24h', cal: 'Calendar', open: 'Open', claim: 'Claim', promoSub: 'Codes for 🎟️ & ⭐', activate: 'Activate', showcase: 'Showcase', showcaseSub: 'Gifts, NFT & Premium', openGifts: 'Open Gifts', opTitle: 'Sponsor Tasks', dailyTitle: 'Daily Quests', offersTitle: 'Offers Exchange', refTitle: 'Referral System', gCrash: 'Crash', gMines: 'Mines 5×5', all: 'All', history: 'History', rating: 'Leaderboard', invitedFriends: 'Invited Friends', friendsSub: 'Tap to open link & list', fair: 'Provably Fair', rules: 'Rules', privacy: 'Privacy Policy', support: 'Partnership & Support', days7: '7 Days', allTime: 'All Time' },
  by: { name: '🇧🇾 Беларуская', navHome: 'Галоўная', navTasks: 'Заданні', navGames: 'Гульні', navGifts: 'Падарункі', navProf: 'Профіль', online: 'анлайн', bearGoal: 'Плюшавы мішка', ad: 'Рэклама', case24: 'Кейс 24г', cal: 'Каляндар', open: 'Адкрыць', claim: 'Забраць', promoSub: 'Коды на 🎟️ і ⭐', activate: 'Актываваць', showcase: 'Вітрына', showcaseSub: 'Падарункі, NFT і Premium', openGifts: 'Адкрыць падарункі', opTitle: 'Заданні спонсараў', dailyTitle: 'Заданні дня', offersTitle: 'Біржа і Оферы', refTitle: 'Рэферальная сістэма', gCrash: 'Краш', gMines: 'Міны 5×5', all: 'Усе', history: 'Гісторыя', rating: 'Рэйтынг', invitedFriends: 'Запрошана сяброў', friendsSub: 'Націсні, каб адкрыць спасылку', fair: 'Сумленная гульня', rules: 'Правілы', privacy: 'Прыватнасць', support: 'Супрацоўніцтва і Падтрымка', days7: '7 дзён', allTime: 'Агульны' },
  ua: { name: '🇺🇦 Українська', navHome: 'Головна', navTasks: 'Завдання', navGames: 'Ігри', navGifts: 'Подарунки', navProf: 'Профіль', online: 'онлайн', bearGoal: 'Плюшевий ведмедик', ad: 'Реклама', case24: 'Кейс 24г', cal: 'Календар', open: 'Відкрити', claim: 'Забрати', promoSub: 'Коди на 🎟️ та ⭐', activate: 'Активувати', showcase: 'Вітрина', showcaseSub: 'Подарунки, NFT та Premium', openGifts: 'Відкрити подарунки', opTitle: 'Завдання спонсорів', dailyTitle: 'Завдання дня', offersTitle: 'Біржа та Офери', refTitle: 'Реферальна система', gCrash: 'Краш', gMines: 'Міни 5×5', all: 'Усі', history: 'Історія', rating: 'Рейтинг', invitedFriends: 'Запрошено друзів', friendsSub: 'Натисни, щоб відкрити посилання', fair: 'Чесна гра', rules: 'Правила', privacy: 'Конфіденційність', support: 'Співпраця та Підтримка', days7: '7 днів', allTime: 'Загальний' },
  kz: { name: '🇰🇿 Қазақша', navHome: 'Басты', navTasks: 'Тапсырмалар', navGames: 'Ойындар', navGifts: 'Сыйлықтар', navProf: 'Профиль', online: 'онлайн', bearGoal: 'Плюш аю', ad: 'Жарнама', case24: 'Кейс 24с', cal: 'Күнтізбе', open: 'Ашу', claim: 'Алу', promoSub: '🎟️ және ⭐ кодтары', activate: 'Белсендіру', showcase: 'Витрина', showcaseSub: 'Сыйлықтар, NFT және Premium', openGifts: 'Сыйлықтарды ашу', opTitle: 'Демеуші тапсырмалары', dailyTitle: 'Күнделікті тапсырма', offersTitle: 'Биржа және Офферлер', refTitle: 'Реферал жүйесі', gCrash: 'Краш', gMines: 'Миналар 5×5', all: 'Барлығы', history: 'Тарих', rating: 'Рейтинг', invitedFriends: 'Шақырылған достар', friendsSub: 'Сілтеме мен тізімді ашу', fair: 'Әділ ойын', rules: 'Ережелер', privacy: 'Құпиялылық', support: 'Серіктестік және Қолдау', days7: '7 күн', allTime: 'Жалпы' }
};
