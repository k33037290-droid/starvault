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
