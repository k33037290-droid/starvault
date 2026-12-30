const ADMIN_ID = 8426837997;
const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) { tg.ready(); tg.expand(); }
const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : { id: 8426837997, first_name: 'Кирилл', language_code: 'ru' };

const defaultState = {
  tickets: 150, stars: 0, promoKeys: 1, adsToday: 0, lastDaily: 0,
  calDay: 1, lastCalClaim: '', refs: 0, refBank: 0, refClaimed: 0,
  rate: 300, bannerTitle: 'Наш звёздный канал', bannerUrl: 'https://t.me',
  walletAddr: 'UQD_ВСТАВЬ_СВОЙ_TON_КОШЕЛЕК', avatar: '', showStars: false,
  completedTasks: [], history: ['🎁 Бонус за вход: +150 🎟️'],
  promos: [{ code: 'START2026', type: 'tickets', val: 300, uses: 100 }, { code: 'GIFTKEY', type: 'case', val: 1, uses: 50 }],
  offers: [{ id: 1, title: 'Подписаться на спонсора #1', reward: 25 }, { id: 2, title: 'Вступить в игровой чат', reward: 25 }]
};
let state = Object.assign({}, defaultState, JSON.parse(localStorage.getItem('starvault_v2') || '{}'));
function saveState() { localStorage.setItem('starvault_v2', JSON.stringify(state)); updateUI(); }
function showToast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(window._tt); window._tt = setTimeout(() => t.style.display = 'none', 2500); }
function addHistory(txt) { state.history.unshift(`[${new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}] ${txt}`); }

const giftsCatalog = [
  { id: 'bear', name: 'Плюшевый мишка', stars: 15, ico: '🧸', nft: false },
  { id: 'heart', name: 'Сердце с лентой', stars: 15, ico: '💝', nft: false },
  { id: 'rose', name: 'Алая роза', stars: 25, ico: '🌹', nft: false },
  { id: 'bouquet', name: 'Букет цветов', stars: 50, ico: '💐', nft: false },
  { id: 'cake', name: 'Праздничный торт', stars: 50, ico: '🎂', nft: false },
  { id: 'ring', name: 'Кольцо', stars: 100, ico: '💍', nft: false },
  { id: 'rocket', name: 'Ракета NFT', stars: 485, ico: '🚀', nft: true },
  { id: 'jester', name: 'Шутовской колпак', stars: 462, ico: '🃏', nft: true },
  { id: 'cup', name: 'Трофей NFT', stars: 100, ico: '🏆', nft: true }
];

function buildLayout() {
  document.getElementById('app-root').innerHTML = `
    <section id="tab-home" class="tab-view active">
      <div class="candy-progress-card">
        <div class="candy-top"><span>🧸 <b>Плюшевый мишка</b></span><span><b id="bear-prog-text">0</b> / 4 500 🎟️ (15 ⭐)</span></div>
        <div class="candy-bar-bg"><div class="candy-bar-fill" id="bear-prog-fill" style="width:0%"></div></div>
      </div>
      <div class="sponsor-banner" onclick="openSponsorLink()">
        <div class="sponsor-icon">🎁</div>
        <div style="flex:1"><div style="font-weight:700;font-size:14px" id="sponsor-title">Наш звёздный канал</div><div style="font-size:11px;color:var(--muted)">Подпишись и забирай промокоды</div></div>
        <div style="font-size:22px;color:var(--muted)">›</div>
      </div>
      <div class="striped-showcase">
        <div class="farm-card green-grad" onclick="watchAd()"><div class="farm-badge" id="ad-limit-badge">0/15</div><div class="farm-emoji">🎬</div><div class="farm-name">Реклама</div><div class="gold-pill">+10 🎟️</div></div>
        <div class="farm-card red-grad" onclick="openDailyCase()"><div class="farm-badge">24ч</div><div class="farm-emoji">📦</div><div class="farm-name">Кейс 24ч</div><div class="gold-pill">Открыть</div></div>
        <div class="farm-card amber-grad" onclick="openModal('calendar-modal')"><div class="farm-badge" id="cal-day-badge">День 1</div><div class="farm-emoji">📅</div><div class="farm-name">Календарь</div><div class="gold-pill">Награда</div></div>
      </div>
      <div class="bottom-promo-grid">
        <div class="promo-box-card" onclick="openModal('promo-case-modal')"><div style="font-weight:800;font-size:14px">Promo Box</div><div style="font-size:10px;color:var(--muted)">Код стримера</div><div style="font-size:38px;margin:8px 0">🧰✨</div><div class="promo-keys-pill">🔑 <span id="promo-keys-count">0</span></div></div>
        <div class="promo-box-card" onclick="openModal('calendar-modal')"><div style="font-weight:800;font-size:14px">Календарь</div><div style="font-size:10px;color:var(--muted)">7 → 30 дней</div><div style="font-size:38px;margin:8px 0">🗓️⭐</div><div class="promo-keys-pill">Забрать</div></div>
      </div>
    </section>
    <section id="tab-tasks" class="tab-view">
      <div class="pipe-title"><span class="pipe">|</span><span>Задания (Спонсоры)</span></div>
      <div class="snow-box" id="op-tasks-list"></div>
      <div class="pipe-title"><span><span class="pipe">|</span><span>Биржа и Офферы</span></span><button class="gb-btn btn-blue" onclick="openModal('create-offer-modal')">+ Разместить</button></div>
      <div class="snow-box" id="exchange-offers-list"></div>
      <div class="pipe-title"><span class="pipe">|</span><span>Рефералы (10% копилка)</span></div>
      <div class="snow-box">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:10px"><span>Приглашено: <b id="ref-count">0</b></span><span>Копилка: <b id="ref-bank">0 🎟️</b></span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="full-btn btn-blue" onclick="inviteFriend()">Пригласить</button><button class="full-btn btn-dark" onclick="copyRefLink()">Копировать</button></div>
      </div>
    </section>
    <section id="tab-games" class="tab-view">
      <div class="game-banner-card" onclick="openFullGame('crash')"><div><h3>Краш</h3><p style="font-size:11px;color:var(--muted);margin:4px 0 8px">Ставка от 50 🎟️ • Взлетай и забирай</p><button class="gb-btn btn-blue">Открыть ›</button></div><div style="font-size:50px">🚀</div></div>
      <div class="game-banner-card" onclick="openFullGame('mines')"><div><h3>Мины 5×5</h3><p style="font-size:11px;color:var(--muted);margin:4px 0 8px">Ставка от 100 🎟️ • Обходи бомбы</p><button class="gb-btn btn-purple">Открыть ›</button></div><div style="font-size:50px">💎</div></div>
      <div class="game-banner-card" onclick="openFullGame('roulette')"><div><h3>Рулетка</h3><p style="font-size:11px;color:var(--muted);margin:4px 0 8px">Ставка от 10 🎟️ • До x14</p><button class="gb-btn btn-slate">Открыть ›</button></div><div style="font-size:50px">🎡</div></div>
      <div class="game-banner-card" onclick="openFullGame('pvp')"><div><h3>PvP Jackpot</h3><p style="font-size:11px;color:var(--muted);margin:4px 0 8px">Ставка от 10 🎟️ • Таймер 15 сек</p><button class="gb-btn btn-coral">Открыть ›</button></div><div style="font-size:50px">🏆</div></div>
    </section>
`;
  document.getElementById('app-root').innerHTML += `
    <section id="tab-gifts" class="tab-view">
      <div class="segmented-control">
        <button class="seg-btn active" onclick="filterGifts('all',this)">Все</button>
        <button class="seg-btn" onclick="filterGifts('nft',this)">Коллекционные</button>
      </div>
      <div class="gifts-grid-3" id="gifts-grid"></div>
    </section>
    <section id="tab-profile" class="tab-view">
      <div class="segmented-control">
        <button class="seg-btn active" onclick="switchProfileSub('main',this)">Профиль</button>
        <button class="seg-btn" onclick="switchProfileSub('history',this)">История</button>
        <button class="seg-btn" onclick="switchProfileSub('rating',this)">Рейтинг</button>
      </div>
      <div id="prof-sub-main" class="prof-sub active">
        <div class="snow-box" style="display:flex;align-items:center;gap:14px">
          <div class="avatar-large" id="prof-avatar" onclick="document.getElementById('avatar-input').click()">К</div>
          <input type="file" id="avatar-input" accept="image/*" hidden onchange="uploadAvatar(event)" />
          <div><h3 id="prof-name">Кирилл</h3><p style="font-size:12px;color:var(--muted)">ID: <span id="prof-id">0</span> • Место #148</p><button class="gb-btn btn-dark" style="margin-top:6px" onclick="document.getElementById('avatar-input').click()">Сменить фото</button></div>
        </div>
        <div class="snow-box"><div class="promo-input-row"><input type="text" id="promo-code-input" placeholder="Ввести промокод..." /><button class="btn-blue" onclick="activatePromoCode()">ОК</button></div></div>
        <div class="snow-box" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="openModal('coop-modal')">
          <div><h4>🤝 Сотрудничество и реклама</h4><p style="font-size:11px;color:var(--muted)">Купить баннер, ОП или рассылку</p></div><span style="font-size:20px">›</span>
        </div>
        <div id="admin-panel-box" class="snow-box" style="display:none;border-color:var(--gold)">
          <h3 style="color:var(--gold);font-size:15px;margin-bottom:8px">👑 Админ-панель владельца</h3>
          <input type="number" id="adm-rate" value="300" placeholder="Курс (билетов за 1 ⭐)" onchange="saveAdminSettings()" />
          <input type="text" id="adm-banner-title" value="Наш звёздный канал" placeholder="Заголовок баннера" onchange="saveAdminSettings()" />
          <input type="text" id="adm-banner-url" value="https://t.me" placeholder="Ссылка баннера" onchange="saveAdminSettings()" />
          <input type="text" id="adm-wallet-addr" placeholder="Кошелёк TON / USDT" onchange="saveAdminSettings()" />
          <input type="text" id="adm-promo-name" placeholder="Новый промокод (напр. VIP500)" />
          <select id="adm-promo-type"><option value="tickets">🎟️ Билеты</option><option value="stars">⭐ Звёзды</option><option value="case">📦 Ключ Promo Box</option></select>
          <input type="number" id="adm-promo-val" placeholder="Количество" />
          <input type="number" id="adm-promo-uses" placeholder="Лимит активаций" />
          <button class="full-btn btn-blue" onclick="adminCreatePromo()">+ Создать промокод</button>
          <div id="adm-promos-list"></div>
        </div>
      </div>
      <div id="prof-sub-history" class="prof-sub"><div class="snow-box" id="history-list"></div></div>
      <div id="prof-sub-rating" class="prof-sub"><div class="snow-box" id="leaderboard-list"></div></div>
    </section>`;

  document.getElementById('modals-root').innerHTML = `
    <div id="wallet-modal" class="modal-backdrop" onclick="if(event.target===this)closeAllModals()"><div class="modal-sheet">
      <h3 style="margin-bottom:10px">Кошелёк и обменник</h3>
      <div class="snow-box"><p style="font-size:12px;color:var(--muted);margin-bottom:6px">Курс: <b id="wallet-rate-text" style="color:#fff">300 🎟️ = 1 ⭐</b></p><div class="promo-input-row"><input type="number" id="ex-tickets-input" placeholder="Сколько билетов" /><button class="btn-blue" onclick="exchangeTicketsToStars()">В ⭐</button></div></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px"><button class="full-btn btn-blue" onclick="openPayDetails('Stars')">⭐ Stars</button><button class="full-btn btn-purple" onclick="openPayDetails('TON')">💎 TON</button><button class="full-btn btn-slate" onclick="openPayDetails('USDT')">💵 USDT</button></div>
      <div id="pay-details-box" class="snow-box" style="display:none"></div>
      <button class="full-btn btn-dark" onclick="closeAllModals()">Закрыть</button>
    </div></div>
    <div id="promo-case-modal" class="modal-backdrop" onclick="if(event.target===this)closeAllModals()"><div class="modal-sheet">
      <h3>Promo Box</h3><div class="case-roller-wrap"><div class="case-pointer"></div><div class="case-strip" id="promo-roulette-strip"></div></div>
      <div class="promo-input-row"><input type="text" id="modal-promo-input" placeholder="Промокод или ключ" /><button class="btn-blue" onclick="spinPromoCase()">Открыть</button></div>
    </div></div>
    <div id="calendar-modal" class="modal-backdrop" onclick="if(event.target===this)closeAllModals()"><div class="modal-sheet">
      <h3>Календарь наград</h3><div class="cal-grid" id="calendar-days-grid"></div><button class="full-btn btn-blue" onclick="claimCalendarDay()">Забрать награду</button>
    </div></div>
    <div id="gift-withdraw-modal" class="modal-backdrop" onclick="if(event.target===this)closeAllModals()"><div class="modal-sheet" style="text-align:center">
      <div id="selected-gift-preview"></div><button class="full-btn btn-blue" id="confirm-withdraw-btn" style="margin:10px 0">Вывести подарок</button><button class="full-btn btn-dark" onclick="closeAllModals()">Отмена</button>
    </div></div>
    <div id="coop-modal" class="modal-backdrop" onclick="if(event.target===this)closeAllModals()"><div class="modal-sheet">
      <h3>🤝 Сотрудничество</h3><input type="text" id="coop-contact" placeholder="Ваш @username" /><input type="text" id="coop-msg" placeholder="Задача и бюджет" /><button class="full-btn btn-blue" onclick="sendCoopRequest()">Отправить</button>
    </div></div>
    <div id="create-offer-modal" class="modal-backdrop" onclick="if(event.target===this)closeAllModals()"><div class="modal-sheet">
      <h3>Разместить задание</h3><input type="text" id="new-offer-title" placeholder="Название" /><input type="number" id="new-offer-reward" placeholder="Награда в билетах" /><button class="full-btn btn-blue" onclick="createUserOffer()">Опубликовать</button>
    </div></div>`;
}
function updateUI() {
  document.getElementById('header-name').textContent = tgUser.first_name || 'Кирилл';
  document.getElementById('prof-name').textContent = tgUser.first_name || 'Кирилл';
  document.getElementById('prof-id').textContent = tgUser.id;
  document.getElementById('balance-icon').textContent = state.showStars ? '⭐' : '🎟️';
  document.getElementById('balance-val').textContent = state.showStars ? state.stars : state.tickets;
  const pct = Math.min(100, Math.round((state.tickets / (15 * state.rate)) * 100));
  document.getElementById('bear-prog-text').textContent = state.tickets;
  document.getElementById('bear-prog-fill').style.width = pct + '%';
  document.getElementById('ad-limit-badge').textContent = `${state.adsToday}/15`;
  document.getElementById('promo-keys-count').textContent = state.promoKeys;
  document.getElementById('cal-day-badge').textContent = `День ${state.calDay}`;
  document.getElementById('sponsor-title').textContent = state.bannerTitle;
  document.getElementById('wallet-rate-text').textContent = `${state.rate} 🎟️ = 1 ⭐`;
  if (Number(tgUser.id) === ADMIN_ID) {
    document.getElementById('admin-panel-box').style.display = 'block';
    document.getElementById('adm-promos-list').innerHTML = state.promos.map((p, i) => `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px"><span><b>${p.code}</b> (${p.val}, ост:${p.uses})</span><span style="color:var(--coral);cursor:pointer" onclick="state.promos.splice(${i},1);saveState()">✕</span></div>`).join('');
  }
  if (state.avatar) { document.getElementById('header-avatar').innerHTML = `<img src="${state.avatar}">`; document.getElementById('prof-avatar').innerHTML = `<img src="${state.avatar}">`; }
  document.getElementById('history-list').innerHTML = state.history.map(h => `<div style="font-size:12px;padding:6px 0;border-bottom:1px solid var(--brd)">${h}</div>`).join('');
}

function toggleCurrency() { state.showStars = !state.showStars; updateUI(); }
function switchTab(id) { document.querySelectorAll('.tab-view').forEach(e => e.classList.remove('active')); document.getElementById('tab-' + id).classList.add('active'); document.querySelectorAll('.nav-item').forEach(e => e.classList.toggle('active', e.dataset.tab === id)); }
function switchProfileSub(s, b) { document.querySelectorAll('.prof-sub').forEach(e => e.classList.remove('active')); document.getElementById('prof-sub-' + s).classList.add('active'); b.parentElement.querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active')); b.classList.add('active'); }
function openModal(id) { document.getElementById(id).classList.add('open'); if (id === 'calendar-modal') renderCalendar(); }
function closeAllModals() { document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open')); }

function watchAd() { if (state.adsToday >= 15) return showToast('Лимит 15 видео!'); state.adsToday++; state.tickets += 10; addHistory('🎬 Реклама: +10 🎟️'); saveState(); showToast('+10 🎟️!'); }
function openDailyCase() { if (Date.now() - state.lastDaily < 86400000) return showToast('Кейс уже открыт сегодня!'); state.lastDaily = Date.now(); state.tickets += 30; addHistory('📦 Кейс 24ч: +30 🎟️'); saveState(); showToast('+30 🎟️!'); }
function renderCalendar() { let h = ''; for (let d = 1; d <= 30; d++) h += `<div class="cal-cell ${d < state.calDay ? 'claimed' : d === state.calDay ? 'today' : ''}"><b>Д${d}</b><br>+${d*10}🎟️</div>`; document.getElementById('calendar-days-grid').innerHTML = h; }
function claimCalendarDay() { const t = new Date().toDateString(); if (state.lastCalClaim === t) return showToast('Уже забрано сегодня!'); const r = state.calDay * 10; state.tickets += r; state.lastCalClaim = t; addHistory(`📅 Календарь Д${state.calDay}: +${r} 🎟️`); state.calDay = state.calDay >= 30 ? 1 : state.calDay + 1; saveState(); renderCalendar(); showToast(`+${r} 🎟️!`); }

function activatePromoCode(c) {
  const inp = document.getElementById('promo-code-input'); const code = (c || inp.value).trim().toUpperCase();
  const p = state.promos.find(x => x.code === code && x.uses > 0);
  if (!p) return showToast('Код не найден');
  p.uses--; if (p.type === 'tickets') state.tickets += +p.val; if (p.type === 'stars') state.stars += +p.val; if (p.type === 'case') state.promoKeys += +p.val;
  addHistory(`🎟️ Промокод ${code}`); inp.value = ''; saveState(); showToast(`Код ${code} активирован!`);
}

function spinPromoCase() {
  const c = document.getElementById('modal-promo-input').value.trim(); if (c) { activatePromoCode(c); document.getElementById('modal-promo-input').value = ''; return; }
  if (state.promoKeys <= 0) return showToast('Нет ключей Promo Box!');
  state.promoKeys--; saveState(); const strip = document.getElementById('promo-roulette-strip');
  const pool = ['🎟️ +50', '🧸 Мишка', '🎟️ +100', '🌹 Роза']; let h = '';
  for (let i = 0; i < 30; i++) { const x = (i === 24 ? pool[0] : pool[Math.floor(Math.random()*pool.length)]).split(' '); h += `<div class="case-drop-item">${x[0]}<span style="font-size:10px;color:var(--gold)">${x[1]}</span></div>`; }
  strip.style.transition = 'none'; strip.style.transform = 'translateX(0)'; strip.innerHTML = h;
  setTimeout(() => { strip.style.transition = 'transform 3.6s cubic-bezier(0.12,0.82,0.2,1)'; strip.style.transform = 'translateX(-1920px)'; }, 50);
  setTimeout(() => { state.tickets += 50; addHistory('🧰 Promo Box: +50 🎟️'); saveState(); showToast('Выпало +50 🎟️!'); }, 3700);
}

function renderGifts(f = 'all') {
  const list = f === 'nft' ? giftsCatalog.filter(g => g.nft) : giftsCatalog;
  document.getElementById('gifts-grid').innerHTML = list.map(g => `<div class="gift-tile" onclick="selectGift('${g.id}',this)">${g.nft?'<div class="nft-ribbon">маркет</div>':''}<div style="font-size:40px;margin:6px 0">${g.ico}</div><div style="font-size:10px;color:var(--muted);margin-bottom:4px">${g.name}</div><div class="gold-pill">⭐ ${g.stars}</div></div>`).join('');
}
function filterGifts(f, b) { b.parentElement.querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active')); b.classList.add('active'); renderGifts(f); }
function selectGift(id, el) {
  el.classList.add('wobble'); setTimeout(() => el.classList.remove('wobble'), 300);
  const g = giftsCatalog.find(x => x.id === id), cost = g.stars * state.rate;
  document.getElementById('selected-gift-preview').innerHTML = `<div style="font-size:60px">${g.ico}</div><h3>${g.name}</h3><p style="color:var(--muted);font-size:13px;margin-top:4px">Цена: <b style="color:var(--gold)">${cost} 🎟️</b></p>`;
  document.getElementById('confirm-withdraw-btn').onclick = () => { if (state.tickets < cost) return showToast('Мало билетов!'); state.tickets -= cost; addHistory(`🎁 Вывод: ${g.name}`); saveState(); closeAllModals(); showToast(`Заявка на ${g.name} отправлена!`); };
  openModal('gift-withdraw-modal');
}

function renderTasks() {
  document.getElementById('op-tasks-list').innerHTML = ['Канал спонсора #1', 'Чат игроков StarVault'].map((t, i) => {
    const id = 'op' + i, done = state.completedTasks.includes(id);
    return `<div class="task-row"><div class="task-ico">📢</div><div style="flex:1"><div style="font-size:13px;font-weight:700">${t}</div><div style="font-size:11px;color:var(--muted)">+25 🎟️</div></div><button class="reward-pill ${done?'done':''}" onclick="claimTask('${id}',25)">${done?'✓':'+25 🎟️'}</button></div>`;
  }).join('');
  document.getElementById('exchange-offers-list').innerHTML = state.offers.map(o => {
    const id = 'off' + o.id, done = state.completedTasks.includes(id);
    return `<div class="task-row"><div class="task-ico">⭐</div><div style="flex:1"><div style="font-size:13px;font-weight:700">${o.title}</div></div><button class="reward-pill ${done?'done':''}" onclick="claimTask('${id}',${o.reward})">${done?'✓':'+'+o.reward+' 🎟️'}</button></div>`;
  }).join('');
}
function claimTask(id, r) { if (state.completedTasks.includes(id)) return; state.completedTasks.push(id); state.tickets += r; addHistory(`✅ Задание: +${r} 🎟️`); saveState(); renderTasks(); showToast(`+${r} 🎟️!`); }
function createUserOffer() { const t = document.getElementById('new-offer-title').value.trim(), r = +document.getElementById('new-offer-reward').value || 25; if (!t) return; if (Number(tgUser.id) !== ADMIN_ID) { if (state.stars < 50) return showToast('Нужно 50 ⭐'); state.stars -= 50; } state.offers.unshift({ id: Date.now(), title: t, reward: r }); saveState(); renderTasks(); closeAllModals(); showToast('Опубликовано!'); }
function exchangeTicketsToStars() { const v = +document.getElementById('ex-tickets-input').value; if (v < state.rate || state.tickets < v) return showToast(`Минимум ${state.rate} 🎟️`); const s = Math.floor(v / state.rate); state.tickets -= s * state.rate; state.stars += s; saveState(); showToast(`+${s} ⭐!`); }
function openPayDetails(m) { const b = document.getElementById('pay-details-box'); b.style.display = 'block'; b.innerHTML = m === 'Stars' ? `<button class="full-btn btn-blue" onclick="showToast('Заявка на 100 ⭐ отправлена!')">Оплатить 100 ⭐</button>` : `<p style="font-size:11px;word-break:break-all;margin-bottom:8px">${state.walletAddr}</p><button class="full-btn btn-blue" onclick="showToast('Заявка ${m} отправлена!')">Я оплатил ${m}</button>`; }
function saveAdminSettings() { state.rate = +document.getElementById('adm-rate').value || 300; state.bannerTitle = document.getElementById('adm-banner-title').value; state.bannerUrl = document.getElementById('adm-banner-url').value; state.walletAddr = document.getElementById('adm-wallet-addr').value; saveState(); showToast('Сохранено!'); }

function adminCreatePromo() {
  const code = document.getElementById('adm-promo-name').value.trim().toUpperCase();
  const type = document.getElementById('adm-promo-type').value;
  const val = +document.getElementById('adm-promo-val').value || 100;
  const uses = +document.getElementById('adm-promo-uses').value || 10;
  if (!code) return;
  state.promos.unshift({ code, type, val, uses });
  saveState(); showToast(`Код ${code} создан!`);
}
function uploadAvatar(e) { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { state.avatar = r.result; saveState(); }; r.readAsDataURL(f); }
function sendCoopRequest() { closeAllModals(); showToast('Заявка отправлена владельцу!'); }
function inviteFriend() { const l = `https://t.me{tgUser.id}`; if (tg) tg.openTelegramLink(l); else window.open(l); }
function copyRefLink() { navigator.clipboard.writeText(`https://t.me{tgUser.id}`); showToast('Ссылка скопирована!'); }
function openSponsorLink() { if (tg) tg.openTelegramLink(state.bannerUrl); else window.open(state.bannerUrl); }

let gTimer = null;
function openFullGame(t) {
  const ov = document.getElementById('fullscreen-game-overlay'); ov.classList.add('open');
  const head = `<div style="display:flex;justify-content:space-between;align-items:center"><button class="gb-btn btn-dark" onclick="closeFullGame()">← Назад</button><div class="balance-capsule">🎟️ ${state.tickets}</div></div>`;
  if (t === 'crash') ov.innerHTML = head + `<div class="fg-stage"><div id="cr-x" style="font-size:46px;font-weight:900">1.00x</div><div style="font-size:60px;margin-top:8px">🚀</div></div><input type="number" id="cr-bet" value="50"><button class="full-btn btn-purple" id="cr-btn" onclick="playCrash()">Ставка (от 50 🎟️)</button>`;
  if (t === 'mines') ov.innerHTML = head + `<div class="fg-stage"><div class="mines-grid" id="m-grid"></div></div><input type="number" id="m-bet" value="100"><button class="full-btn btn-blue" id="m-btn" onclick="playMines()">Играть (от 100 🎟️)</button>`;
  if (t === 'roulette') ov.innerHTML = head + `<div class="fg-stage"><div id="r-res" style="font-size:50px">🎡</div></div><input type="number" id="r-bet" value="10"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><button class="full-btn btn-coral" onclick="playRoul('red',2)">Красн x2</button><button class="full-btn" style="background:var(--green)" onclick="playRoul('green',14)">Зеро x14</button><button class="full-btn btn-slate" onclick="playRoul('black',2)">Чёрн x2</button></div>`;
  if (t === 'pvp') ov.innerHTML = head + `<div class="fg-stage"><div class="pvp-ring" id="pvp-w"><b id="pvp-s">ЖДЁМ ИГРОКОВ</b></div></div><input type="number" id="pvp-bet" value="10"><button class="full-btn btn-coral" onclick="playPvp()">Войти (от 10 🎟️)</button>`;
}
function closeFullGame() { clearInterval(gTimer); document.getElementById('fullscreen-game-overlay').classList.remove('open'); }
let crOn = false, crM = 1, crB = 0;
function playCrash() {
  const btn = document.getElementById('cr-btn');
  if (crOn) { crOn = false; clearInterval(gTimer); const w = Math.floor(crB * crM); state.tickets += w; saveState(); btn.textContent = 'Ставка (от 50 🎟️)'; return showToast(`+${w} 🎟️!`); }
  const b = +document.getElementById('cr-bet').value; if (b < 50 || state.tickets < b) return showToast('От 50 🎟️!');
  state.tickets -= b; crB = b; crM = 1; crOn = true; saveState(); btn.textContent = 'Забрать';
  const bust = Math.random() < 0.48 ? 1.04 : +(1.1 + Math.random() * 1.3).toFixed(2);
  gTimer = setInterval(() => { crM += 0.04; document.getElementById('cr-x').textContent = crM.toFixed(2) + 'x'; if (crM >= bust) { crOn = false; clearInterval(gTimer); document.getElementById('cr-x').textContent = '💥 ' + bust + 'x'; btn.textContent = 'Ставка (от 50 🎟️)'; } }, 120);
}

let mOn = false, mB = 0, mM = 1;
function playMines() {
  const btn = document.getElementById('m-btn');
  if (mOn) { mOn = false; const w = Math.floor(mB * mM); state.tickets += w; saveState(); btn.textContent = 'Играть (от 100 🎟️)'; return showToast(`+${w} 🎟️!`); }
  const b = +document.getElementById('m-bet').value; if (b < 100 || state.tickets < b) return showToast('От 100 🎟️!');
  state.tickets -= b; mB = b; mM = 1; mOn = true; saveState(); btn.textContent = 'Забрать';
  const g = document.getElementById('m-grid'); g.innerHTML = '';
  for (let i = 0; i < 25; i++) { const c = document.createElement('div'); c.className = 'mine-cell'; c.textContent = '?'; c.onclick = () => { if (!mOn || c.classList.contains('safe')) return; if (Math.random() < 0.35) { mOn = false; c.classList.add('boom'); c.textContent = '💣'; btn.textContent = 'Играть'; showToast('Бум!'); } else { c.classList.add('safe'); c.textContent = '💎'; mM += 0.22; btn.textContent = `Забрать x${mM.toFixed(2)}`; } }; g.appendChild(c); }
}

function playRoul(col, mult) { const b = +document.getElementById('r-bet').value; if (b < 10 || state.tickets < b) return showToast('От 10 🎟️!'); state.tickets -= b; saveState(); const r = Math.random(), res = r < 0.04 ? 'green' : r < 0.52 ? 'red' : 'black'; document.getElementById('r-res').textContent = res === 'green' ? '🟢 x14' : res === 'red' ? '🔴 x2' : '⚫ x2'; if (res === col) { state.tickets += b * mult; saveState(); showToast(`+${b*mult} 🎟️!`); } }
function playPvp() { const b = +document.getElementById('pvp-bet').value; if (b < 10 || state.tickets < b) return showToast('От 10 🎟️!'); state.tickets -= b; saveState(); document.getElementById('pvp-s').textContent = 'КРУТИМ...'; document.getElementById('pvp-w').style.transform = `rotate(${720+Math.floor(Math.random()*360)}deg)`; setTimeout(() => { document.getElementById('pvp-s').textContent = 'ЖДЁМ ИГРОКОВ'; if (Math.random() < 0.32) { state.tickets += Math.floor(b*1.8); saveState(); showToast('Победа в PvP!'); } else showToast('Забрал соперник!'); }, 3100); }

buildLayout();
const live = [['🧸','К'],['🌹','А'],['💎','М'],['🚀','В'],['🏆','Д'],['🎂','С']];
document.getElementById('live-track').innerHTML = [...live,...live].map(x => `<div class="live-item">${x[0]}<div class="live-mini-ava">${x[1]}</div></div>`).join('');
document.getElementById('leaderboard-list').innerHTML = [['lovewerts','3 141 ⭐'],['vliyanie_ars','2 348 ⭐'],['crypto_king','1 920 ⭐']].map((u,i) => `<div class="task-row"><div class="task-ico">#${i+1}</div><div><b>${u[0]}</b><div style="font-size:11px;color:var(--muted)">${u[1]}</div></div></div>`).join('');
renderGifts('all'); renderTasks(); updateUI();
