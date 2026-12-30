const ADMIN_ID = 8426837997;

const SVG_3D = {
  ad: `<svg viewBox="0 0 64 64" width="54" height="54"><rect x="8" y="20" width="48" height="34" rx="8" fill="#10b981" stroke="#a7f3d0" stroke-width="2"/><path d="M8 20L52 10L55 18L11 28Z" fill="#ecfdf5"/><polygon points="27,30 41,37 27,44" fill="#fff"/></svg>`,
  caseBox: `<svg viewBox="0 0 64 64" width="54" height="54"><rect x="10" y="24" width="44" height="30" rx="7" fill="#e11d48" stroke="#fecdd3" stroke-width="2"/><rect x="7" y="16" width="50" height="11" rx="5" fill="#f43f5e"/><rect x="28" y="16" width="8" height="38" fill="#fbbf24"/><circle cx="32" cy="14" r="5" fill="#fde047"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="54" height="54"><rect x="10" y="12" width="44" height="42" rx="9" fill="#f8fafc" stroke="#fde68a" stroke-width="2"/><path d="M10 20C10 15.6 13.6 12 18 12H46C50.4 12 54 15.6 54 20V25H10V20Z" fill="#f59e0b"/><text x="32" y="44" text-anchor="middle" fill="#0f172a" font-size="18" font-weight="900">30</text></svg>`,
  promo: `<svg viewBox="0 0 64 64" width="48" height="48"><rect x="8" y="20" width="48" height="32" rx="8" fill="#ef4444" stroke="#fca5a5" stroke-width="2"/><path d="M22 20V14C22 11.8 23.8 10 26 10H38C40.2 10 42 11.8 42 14V20" stroke="#fde047" stroke-width="4" fill="none"/><rect x="27" y="31" width="10" height="10" rx="3" fill="#fbbf24"/></svg>`,
  showcase: `<svg viewBox="0 0 64 64" width="48" height="48"><polygon points="32,8 54,20 54,44 32,56 10,44 10,20" fill="#3b82f6" stroke="#93c5fd" stroke-width="2"/><circle cx="32" cy="36" r="9" fill="#fbbf24"/></svg>`,
  safe: `<svg viewBox="0 0 64 64" width="52" height="52"><rect x="10" y="12" width="44" height="40" rx="8" fill="#334155" stroke="#94a3b8" stroke-width="2"/><circle cx="32" cy="32" r="11" fill="#1e293b" stroke="#60a5fa" stroke-width="3"/><circle cx="32" cy="32" r="4" fill="#fbbf24"/></svg>`,
  key3d: `<svg viewBox="0 0 64 64" width="52" height="52"><circle cx="22" cy="24" r="11" stroke="#a855f7" stroke-width="5" fill="#1e1b4b"/><path d="M30 31L50 51M42 43L48 37" stroke="#c084fc" stroke-width="5" stroke-linecap="round"/></svg>`,
  chain: `<svg viewBox="0 0 64 64" width="52" height="52"><rect x="12" y="20" width="24" height="14" rx="7" transform="rotate(-35 24 27)" stroke="#60a5fa" stroke-width="5" fill="none"/><rect x="28" y="30" width="24" height="14" rx="7" transform="rotate(-35 40 37)" stroke="#c084fc" stroke-width="5" fill="none"/></svg>`
};

const MONTH_THEMES = [
  { name: 'Январь • Ледяной Дворец', ico: '❄️', bg: 'linear-gradient(135deg,#0284c7,#1e1b4b)' },
  { name: 'Февраль • Алмазная Вьюга', ico: '💎', bg: 'linear-gradient(135deg,#4f46e5,#0f172a)' },
  { name: 'Март • Изумрудное Пробуждение', ico: '🌿', bg: 'linear-gradient(135deg,#059669,#064e3b)' },
  { name: 'Апрель • Неоновый Расцвет', ico: '🌸', bg: 'linear-gradient(135deg,#db2777,#3b0764)' },
  { name: 'Май • Золотой Сезон', ico: '✨', bg: 'linear-gradient(135deg,#d97706,#451a03)' },
  { name: 'Июнь • Тропический Лазурит', ico: '🏝️', bg: 'linear-gradient(135deg,#0891b2,#164e63)' },
  { name: 'Июль • Солнечный Джекпот', ico: '☀️', bg: 'linear-gradient(135deg,#ea580c,#431407)' },
  { name: 'Август • Звёздный Звездопад', ico: '🌠', bg: 'linear-gradient(135deg,#7c3aed,#1e1b4b)' },
  { name: 'Сентябрь • Янтарный Путь', ico: '🍁', bg: 'linear-gradient(135deg,#b45309,#27272a)' },
  { name: 'Октябрь • Мистический Хэллоуин', ico: '🎃', bg: 'linear-gradient(135deg,#9333ea,#18181b)' },
  { name: 'Ноябрь • Сапфировая Ночь', ico: '🔮', bg: 'linear-gradient(135deg,#2563eb,#090d16)' },
  { name: 'Декабрь • Новогодняя Сказка', ico: '🎄', bg: 'linear-gradient(135deg,#dc2626,#065f46)' }
];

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
const IMG_BASE = 'https://zobj.net' + '/source/apple/391/';
const GIFT_FILES = {
  bear: 'teddy-bear_1f9f8.png', heart: 'heart-with-ribbon_1f49d.png', rose: 'rose_1f339.png',
  cake: 'birthday-cake_1f382.png', bouquet: 'bouquet_1f490.png', champ: 'bottle-with-popping-cork_1f37e.png',
  trophy: 'trophy_1f3c6.png', ring: 'ring_1f48d.png', gem: 'gem-stone_1f48e.png',
  nft1: 'fire_1f525.png', nft2: 'frog_1f438.png', nft3: 'billed-cap_1f9e2.png',
  prem3: 'glowing-star_1f31f.png', prem6: 'dizzy_1f4ab.png', prem12: 'crown_1f451.png'
};
GIFTS_CATALOG.forEach(g => { if (GIFT_FILES[g.id]) g.img = IMG_BASE + GIFT_FILES[g.id]; });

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

const DAILY_QUESTS = [
  { id: 'dq1', title: 'Посмотреть 3 видеорекламы', target: 3, reward: 10, key: 'adsToday' },
  { id: 'dq2', title: 'Посмотреть 10 видеореклам', target: 10, reward: 15, key: 'adsToday' },
  { id: 'dq3', title: 'Сыграть 3 раза в мини-игры', target: 3, reward: 10, key: 'gamesToday' },
  { id: 'dq4', title: 'Открыть Ежедневный кейс', target: 1, reward: 5, key: 'caseOpened' },
  { id: 'dq5', title: 'Отметиться в Календаре', target: 1, reward: 5, key: 'calClaimed' }
];

const LANGS = {
  ru: { name: '🇷🇺 Русский', back: '← Назад', navHome: 'Главная', navTasks: 'Задания', navGames: 'Игры', navGifts: 'Подарки', navProf: 'Профиль', online: 'онлайн', bearGoal: 'Плюшевый мишка', bannerSub: 'Промокоды на ⭐ и билеты — заходи по кнопке', ad: 'Реклама', case24: 'Кейс 24ч', cal: 'Календарь', open: 'Открыть', claim: 'Забрать', promoSub: 'Коды на 🎟️ и ⭐', activate: 'Активировать', showcase: 'Витрина', showcaseSub: 'Подарки, NFT и Premium', openGifts: 'Открыть подарки', opTitle: 'Задания спонсоров', opSub: '7 каналов ОП', dailyTitle: 'Задания дня', dailySub: 'Сброс каждые 24ч', offersTitle: 'Биржа и Офферы', offersSub: 'Задания от игроков', addOffer: '+ Разместить', refTitle: 'Реферальная система', refSub: '10% навсегда', friendsWord: 'Друзей', bank10: 'Копилка 10%', invite: 'Пригласить', more: 'Подробнее ›', gCrash: 'Краш', gMines: 'Мины 5×5', all: 'Все', history: 'История', rating: 'Рейтинг', invitedFriends: 'Приглашено друзей', friendsSub: 'Нажми, чтобы открыть ссылку и список', promoPh: 'Введи промокод (🎟️ / ⭐)...', fair: 'Честная игра', rules: 'Правила', privacy: 'Конфиденциальность', support: 'Сотрудничество и Поддержка', days7: '7 дней', allTime: 'Общий', bet: 'Поставить', take: 'Забрать', winBanner: 'ВЫ ВЫИГРАЛИ', loseBanner: 'ПОРАЖЕНИЕ', chooseColor: 'Выбери цвет ставки ниже', liveBets: 'Ставки игроков в раунде' },
  en: { name: '🇬🇧 English', back: '← Back', navHome: 'Home', navTasks: 'Tasks', navGames: 'Games', navGifts: 'Gifts', navProf: 'Profile', online: 'online', bearGoal: 'Plush Bear', bannerSub: 'Promo codes for ⭐ & tickets — join now', ad: 'Watch Ad', case24: 'Case 24h', cal: 'Calendar', open: 'Open', claim: 'Claim', promoSub: 'Codes for 🎟️ & ⭐', activate: 'Activate', showcase: 'Showcase', showcaseSub: 'Gifts, NFT & Premium', openGifts: 'Open Gifts', opTitle: 'Sponsor Tasks', opSub: '7 Channels', dailyTitle: 'Daily Quests', dailySub: 'Resets every 24h', offersTitle: 'Offers Exchange', offersSub: 'Player tasks', addOffer: '+ Create', refTitle: 'Referral System', refSub: '10% forever', friendsWord: 'Friends', bank10: '10% Vault', invite: 'Invite', more: 'Details ›', gCrash: 'Crash', gMines: 'Mines 5×5', all: 'All', history: 'History', rating: 'Leaderboard', invitedFriends: 'Invited Friends', friendsSub: 'Tap to open link & list', promoPh: 'Enter promo code (🎟️ / ⭐)...', fair: 'Provably Fair', rules: 'Rules', privacy: 'Privacy Policy', support: 'Partnership & Support', days7: '7 Days', allTime: 'All Time', bet: 'Place Bet', take: 'Cash Out', winBanner: 'YOU WON', loseBanner: 'YOU LOST', chooseColor: 'Choose your bet color below', liveBets: 'Live Player Bets' },
  by: { name: '🇧🇾 Беларуская', back: '← Назад', navHome: 'Галоўная', navTasks: 'Заданні', navGames: 'Гульні', navGifts: 'Падарункі', navProf: 'Профіль', online: 'анлайн', bearGoal: 'Плюшавы мішка', bannerSub: 'Промакоды на ⭐ і білеты — заходзь па кнопцы', ad: 'Рэклама', case24: 'Кейс 24г', cal: 'Каляндар', open: 'Адкрыць', claim: 'Забраць', promoSub: 'Коды на 🎟️ і ⭐', activate: 'Актываваць', showcase: 'Вітрына', showcaseSub: 'Падарункі, NFT і Premium', openGifts: 'Адкрыць падарункі', opTitle: 'Заданні спонсараў', opSub: '7 каналаў АП', dailyTitle: 'Заданні дня', dailySub: 'Скід кожныя 24г', offersTitle: 'Біржа і Оферы', offersSub: 'Заданні ад гульцоў', addOffer: '+ Размясціць', refTitle: 'Рэферальная сістэма', refSub: '10% назаўжды', friendsWord: 'Сяброў', bank10: 'Скарбонка 10%', invite: 'Запрасіць', more: 'Падрабязней ›', gCrash: 'Краш', gMines: 'Міны 5×5', all: 'Усе', history: 'Гісторыя', rating: 'Рэйтынг', invitedFriends: 'Запрошана сяброў', friendsSub: 'Націсні, каб адкрыць спасылку', promoPh: 'Увядзі промакод...', fair: 'Сумленная гульня', rules: 'Правілы', privacy: 'Прыватнасць', support: 'Супрацоўніцтва і Падтрымка', days7: '7 дзён', allTime: 'Агульны', bet: 'Паставіць', take: 'Забраць', winBanner: 'ВЫ ВЫЙГРАЛІ', loseBanner: 'ПАРАЖЭННЕ', chooseColor: 'Выберы колер стаўкі ніжэй', liveBets: 'Стаўкі гульцоў у раўндзе' },
  ua: { name: '🇺🇦 Українська', back: '← Назад', navHome: 'Головна', navTasks: 'Завдання', navGames: 'Ігри', navGifts: 'Подарунки', navProf: 'Профіль', online: 'онлайн', bearGoal: 'Плюшевий ведмедик', bannerSub: 'Промокоди на ⭐ та квитки — заходь', ad: 'Реклама', case24: 'Кейс 24г', cal: 'Календар', open: 'Відкрити', claim: 'Забрати', promoSub: 'Коди на 🎟️ та ⭐', activate: 'Активувати', showcase: 'Вітрина', showcaseSub: 'Подарунки, NFT та Premium', openGifts: 'Відкрити подарунки', opTitle: 'Завдання спонсорів', opSub: '7 каналів ОП', dailyTitle: 'Завдання дня', dailySub: 'Скидання кожні 24г', offersTitle: 'Біржа та Офери', offersSub: 'Завдання від гравців', addOffer: '+ Розмістити', refTitle: 'Реферальна система', refSub: '10% назавжди', friendsWord: 'Друзів', bank10: 'Скарбничка 10%', invite: 'Запросити', more: 'Детальніше ›', gCrash: 'Краш', gMines: 'Міни 5×5', all: 'Усі', history: 'Історія', rating: 'Рейтинг', invitedFriends: 'Запрошено друзів', friendsSub: 'Натисни, щоб відкрити посилання', promoPh: 'Введи промокод...', fair: 'Чесна гра', rules: 'Правила', privacy: 'Конфіденційність', support: 'Співпраця та Підтримка', days7: '7 днів', allTime: 'Загальний', bet: 'Поставити', take: 'Забрати', winBanner: 'ВИ ВИГРАЛИ', loseBanner: 'ПОРАЗКА', chooseColor: 'Обери колір ставки нижче', liveBets: 'Ставки гравців у раунді' },
  kz: { name: '🇰🇿 Қазақша', back: '← Артқа', navHome: 'Басты', navTasks: 'Тапсырмалар', navGames: 'Ойындар', navGifts: 'Сыйлықтар', navProf: 'Профиль', online: 'онлайн', bearGoal: 'Плюш аю', bannerSub: '⭐ және билеттерге промокодтар', ad: 'Жарнама', case24: 'Кейс 24с', cal: 'Күнтізбе', open: 'Ашу', claim: 'Алу', promoSub: '🎟️ және ⭐ кодтары', activate: 'Белсендіру', showcase: 'Витрина', showcaseSub: 'Сыйлықтар, NFT және Premium', openGifts: 'Сыйлықтарды ашу', opTitle: 'Демеуші тапсырмалары', opSub: '7 арна', dailyTitle: 'Күнделікті тапсырма', dailySub: '24 сағат сайын', offersTitle: 'Биржа және Офферлер', offersSub: 'Ойыншылар тапсырмасы', addOffer: '+ Орналастыру', refTitle: 'Реферал жүйесі', refSub: '10% мәңгілік', friendsWord: 'Достар', bank10: '10% жинақ', invite: 'Шақыру', more: 'Толығырақ ›', gCrash: 'Краш', gMines: 'Миналар 5×5', all: 'Барлығы', history: 'Тарих', rating: 'Рейтинг', invitedFriends: 'Шақырылған достар', friendsSub: 'Сілтемені ашу үшін басыңыз', promoPh: 'Промокод енгізіңіз...', fair: 'Әділ ойын', rules: 'Ережелер', privacy: 'Құпиялылық', support: 'Серіктестік және Қолдау', days7: '7 күн', allTime: 'Жалпы', bet: 'Тігу', take: 'Алу', winBanner: 'СІЗ ҰТТЫҢЫЗ', loseBanner: 'ЖЕҢІЛІС', chooseColor: 'Төменде ставка түсін таңдаңыз', liveBets: 'Раундтағы ойыншылар ставкасы' }
};
