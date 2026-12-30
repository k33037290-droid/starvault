const ADMIN_ID = 8426837997;

const SVG_3D = {
  ad: `<svg viewBox="0 0 64 64" width="54" height="54"><defs><linearGradient id="gAd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><rect x="8" y="20" width="48" height="34" rx="8" fill="url(#gAd)" stroke="#a7f3d0" stroke-width="2"/><path d="M8 20L52 10L55 18L11 28Z" fill="#ecfdf5"/><path d="M16 18L22 25M28 15L34 22M40 12L46 19" stroke="#065f46" stroke-width="3"/><polygon points="27,30 41,37 27,44" fill="#fff"/></svg>`,
  caseBox: `<svg viewBox="0 0 64 64" width="54" height="54"><defs><linearGradient id="gCs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#be123c"/></linearGradient></defs><rect x="10" y="24" width="44" height="30" rx="7" fill="url(#gCs)" stroke="#fecdd3" stroke-width="2"/><rect x="7" y="16" width="50" height="11" rx="5" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.5"/><rect x="28" y="16" width="8" height="38" fill="#fbbf24"/><circle cx="32" cy="14" r="5" fill="#fde047"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="54" height="54"><rect x="10" y="12" width="44" height="42" rx="9" fill="#f8fafc" stroke="#fde68a" stroke-width="2"/><path d="M10 20C10 15.6 13.6 12 18 12H46C50.4 12 54 15.6 54 20V25H10V20Z" fill="#f59e0b"/><rect x="19" y="7" width="5" height="10" rx="2.5" fill="#cbd5e1"/><rect x="40" y="7" width="5" height="10" rx="2.5" fill="#cbd5e1"/><text x="32" y="44" text-anchor="middle" fill="#0f172a" font-size="18" font-weight="900">30</text></svg>`,
  promo: `<svg viewBox="0 0 64 64" width="48" height="48"><rect x="8" y="20" width="48" height="32" rx="8" fill="#ef4444" stroke="#fca5a5" stroke-width="2"/><path d="M22 20V14C22 11.8 23.8 10 26 10H38C40.2 10 42 11.8 42 14V20" stroke="#fde047" stroke-width="4" fill="none"/><rect x="27" y="31" width="10" height="10" rx="3" fill="#fbbf24"/></svg>`,
  showcase: `<svg viewBox="0 0 64 64" width="48" height="48"><polygon points="32,8 54,20 54,44 32,56 10,44 10,20" fill="#3b82f6" stroke="#93c5fd" stroke-width="2"/><polygon points="32,8 54,20 32,32 10,20" fill="#60a5fa"/><circle cx="32" cy="36" r="9" fill="#fbbf24"/></svg>`,
  bear: `<svg viewBox="0 0 64 64" width="52" height="52"><circle cx="17" cy="17" r="8" fill="#92400e"/><circle cx="47" cy="17" r="8" fill="#92400e"/><circle cx="17" cy="17" r="4" fill="#fcd34d"/><circle cx="47" cy="17" r="4" fill="#fcd34d"/><circle cx="32" cy="35" r="20" fill="#d97706" stroke="#fde68a" stroke-width="2"/><ellipse cx="32" cy="40" rx="9" ry="6.5" fill="#fef3c7"/><circle cx="24" cy="30" r="2.8" fill="#1c1917"/><circle cx="40" cy="30" r="2.8" fill="#1c1917"/><ellipse cx="32" cy="37" rx="3.5" ry="2.5" fill="#451a03"/></svg>`,
  heart: `<svg viewBox="0 0 64 64" width="52" height="52"><defs><linearGradient id="gHt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f472b6"/><stop offset="100%" stop-color="#db2777"/></linearGradient></defs><path d="M32 55C32 55 9 41 9 23C9 15 15 9 22.5 9C27.2 9 30.4 11.6 32 14.8C33.6 11.6 36.8 9 41.5 9C49 9 55 15 55 23C55 41 32 55 32 55Z" fill="url(#gHt)" stroke="#fbcfe8" stroke-width="2"/><path d="M13 26L51 35" stroke="#fde047" stroke-width="4.5"/><circle cx="32" cy="30" r="5" fill="#fef08a"/></svg>`,
  rose: `<svg viewBox="0 0 64 64" width="52" height="52"><path d="M32 34V57" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/><path d="M32 46L43 40" stroke="#4ade80" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="21" r="14" fill="#e11d48" stroke="#fda4af" stroke-width="2"/><path d="M23 19C26 13 38 13 41 19" stroke="#ffe4e6" stroke-width="2.5" fill="none"/><circle cx="32" cy="22" r="6" fill="#9f1239"/></svg>`,
  cake: `<svg viewBox="0 0 64 64" width="52" height="52"><rect x="11" y="28" width="42" height="25" rx="7" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/><path d="M11 35Q21 41 32 35T53 35" stroke="#fff" stroke-width="4" fill="none"/><rect x="30" y="15" width="4" height="13" fill="#fde047"/><circle cx="32" cy="11" r="4.5" fill="#fb923c"/></svg>`,
  bouquet: `<svg viewBox="0 0 64 64" width="52" height="52"><polygon points="21,34 43,34 32,57" fill="#f43f5e" stroke="#fecdd3" stroke-width="1.5"/><circle cx="23" cy="24" r="8.5" fill="#fb7185"/><circle cx="41" cy="24" r="8.5" fill="#a855f7"/><circle cx="32" cy="17" r="9.5" fill="#fbbf24"/></svg>`,
  trophy: `<svg viewBox="0 0 64 64" width="52" height="52"><path d="M19 11H45V28C45 35.5 39.2 41 32 41C24.8 41 19 35.5 19 28V11Z" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/><rect x="28" y="41" width="8" height="10" fill="#d97706"/><rect x="19" y="51" width="26" height="6" rx="3" fill="#b45309"/></svg>`,
  ring: `<svg viewBox="0 0 64 64" width="52" height="52"><circle cx="32" cy="39" r="15" stroke="#fbbf24" stroke-width="5.5" fill="none"/><polygon points="23,13 41,13 45,21 32,28 19,21" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/></svg>`,
  gem: `<svg viewBox="0 0 64 64" width="52" height="52"><polygon points="20,11 44,11 56,26 32,55 8,26" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/><polygon points="20,11 44,11 32,26" fill="#7dd3fc"/><polygon points="8,26 56,26 32,55" fill="#0284c7" opacity=".55"/></svg>`,
  nftFlame: `<svg viewBox="0 0 64 64" width="52" height="52"><rect x="9" y="9" width="46" height="46" rx="13" fill="#6d28d9" stroke="#ddd6fe" stroke-width="2"/><path d="M32 14C41 25 45 31 45 38C45 45.5 39 51 32 51C25 51 19 45.5 19 38C19 31 25 24 32 14Z" fill="#f97316"/><path d="M32 27C36 32 38 35 38 39C38 43 35.5 46 32 46C28.5 46 26 43 26 39C26 35 29 31 32 27Z" fill="#fde047"/></svg>`,
  nftPepe: `<svg viewBox="0 0 64 64" width="52" height="52"><rect x="9" y="9" width="46" height="46" rx="13" fill="#047857" stroke="#a7f3d0" stroke-width="2"/><ellipse cx="32" cy="37" rx="16" ry="11" fill="#22c55e"/><circle cx="25" cy="25" r="5.5" fill="#fff"/><circle cx="39" cy="25" r="5.5" fill="#fff"/><circle cx="26" cy="25" r="2.4" fill="#0f172a"/><circle cx="40" cy="25" r="2.4" fill="#0f172a"/><path d="M22 40Q32 45 42 40" stroke="#ef4444" stroke-width="3" fill="none"/></svg>`,
  nftCap: `<svg viewBox="0 0 64 64" width="52" height="52"><rect x="9" y="9" width="46" height="46" rx="13" fill="#1d4ed8" stroke="#bfdbfe" stroke-width="2"/><path d="M17 36C17 24 24 19 32 19C40 19 47 24 47 36H17Z" fill="#0f172a"/><path d="M28 36H51C51 41 45 43 36 43H28V36Z" fill="#38bdf8"/><circle cx="32" cy="28" r="4.5" fill="#fbbf24"/></svg>`,
  prem3: `<svg viewBox="0 0 64 64" width="52" height="52"><polygon points="32,5 39,21 56,23 43,35 47,52 32,43 17,52 21,35 8,23 25,21" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/><rect x="15" y="44" width="34" height="14" rx="5" fill="#1e3a8a"/><text x="32" y="54" text-anchor="middle" fill="#fff" font-size="9" font-weight="900">3 МЕС</text></svg>`,
  prem6: `<svg viewBox="0 0 64 64" width="52" height="52"><polygon points="32,5 39,21 56,23 43,35 47,52 32,43 17,52 21,35 8,23 25,21" fill="#a855f7" stroke="#f3e8ff" stroke-width="2"/><rect x="15" y="44" width="34" height="14" rx="5" fill="#4c1d95"/><text x="32" y="54" text-anchor="middle" fill="#fff" font-size="9" font-weight="900">6 МЕС</text></svg>`,
  prem12: `<svg viewBox="0 0 64 64" width="52" height="52"><polygon points="32,5 39,21 56,23 43,35 47,52 32,43 17,52 21,35 8,23 25,21" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/><rect x="13" y="44" width="38" height="14" rx="5" fill="#78350f"/><text x="32" y="54" text-anchor="middle" fill="#fde047" font-size="9" font-weight="900">12 МЕС</text></svg>`,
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
const GIFTS_CATALOG = [
  { id: 'bear', name: 'Плюшевый мишка', stars: 15, img: 'https://zobj.net', cat: 'base' },
  { id: 'heart', name: 'Сердце с бантом', stars: 15, img: 'https://zobj.net', cat: 'base' },
  { id: 'rose', name: 'Алая роза', stars: 25, img: 'https://zobj.net', cat: 'base' },
  { id: 'cake', name: 'Праздничный торт', stars: 50, img: 'https://zobj.net', cat: 'base' },
  { id: 'bouquet', name: 'Букет цветов', stars: 50, img: 'https://zobj.net', cat: 'base' },
  { id: 'champ', name: 'Шампанское', stars: 50, img: 'https://zobj.net', cat: 'base' },
  { id: 'trophy', name: 'Золотой кубок', stars: 100, img: 'https://zobj.net', cat: 'base' },
  { id: 'ring', name: 'Кольцо с алмазом', stars: 100, img: 'https://zobj.net', cat: 'base' },
  { id: 'gem', name: 'Бриллиант', stars: 100, img: 'https://zobj.net', cat: 'base' },
  { id: 'nft1', name: 'Chill Flame NFT', stars: 320, img: 'https://zobj.net', cat: 'nft' },
  { id: 'nft2', name: 'Plush Pepe NFT', stars: 950, img: 'https://zobj.net', cat: 'nft' },
  { id: 'nft3', name: 'Durov Cap NFT', stars: 780, img: 'https://zobj.net', cat: 'nft' },
  { id: 'prem3', name: 'Premium 3 мес.', stars: 750, img: 'https://zobj.net', cat: 'premium' },
  { id: 'prem6', name: 'Premium 6 мес.', stars: 1200, img: 'https://zobj.net', cat: 'premium' },
  { id: 'prem12', name: 'Premium 12 мес.', stars: 2100, img: 'https://zobj.net', cat: 'premium' }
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
