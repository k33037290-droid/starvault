// StarVault App Logic v3
const OWNER_ID = 8426837997;

const DEFAULT_STATE = {
  tickets: 0,
  stars: 0,
  totalStarsEarned: 0,
  adsToday: 0,
  lastAdDate: new Date().toDateString(),
  lastCaseTime: 0,
  calDay: 1,
  lastCalDate: '',
  completedOp: [],
  completedQuests: [],
  gamesPlayedToday: 0,
  pvpWinsToday: 0,
  usedPromos: [],
  refCount: 0,
  refClaimed: 0,
  refBank: 0,
  history: [],
  customAvatar: '',
  lang: '',
  botToken: '',
  sponsorTitle: 'Спонсор дня • StarVault News',
  sponsorDesc: 'Подпишись и забирай бонусные промокоды',
  sponsorUrl: 'https://t.me/telegram',
  promos: {
    'START100': { reward: 100, maxUses: 500, used: 0 },
    'LIVE777': { reward: 150, maxUses: 50, used: 0 }
  },
  exchangeOrders: [
    { id: 'ex1', title: 'Подписка на Crypto News', url: 'https://t.me/telegram', reward: 25, done: false },
    { id: 'ex2', title: 'Запуск бота-партнёра', url: 'https://t.me/telegram', reward: 35, done: false }
  ]
};

let state = loadState();
let tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
let currentUser = { id: 0, name: 'Игрок', username: '' };

function loadState() {
  try {
    const raw = localStorage.getItem('starvault_state_v3');
    if (raw) {
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_STATE, parsed);
    }
  } catch (e) {}
  return Object.assign({}, DEFAULT_STATE);
}

function saveState() {
  try {
    localStorage.setItem('starvault_state_v3', JSON.stringify(state));
  } catch (e) {}
}

function haptic(type) {
  try {
    if (tg && tg.HapticFeedback) {
      if (type === 'success' || type === 'error' || type === 'warning') {
        tg.HapticFeedback.notificationOccurred(type);
      } else {
        tg.HapticFeedback.impactOccurred(type || 'light');
      }
    }
  } catch (e) {}
}

function initApp() {
  if (tg) {
    try {
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor('#101926');
      if (tg.setBackgroundColor) tg.setBackgroundColor('#101926');
    } catch (e) {}
    if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
      const u = tg.initDataUnsafe.user;
      currentUser.id = u.id || 0;
      currentUser.name = [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || 'Игрок';
      currentUser.username = u.username || '';
      if (!state.lang && u.language_code) {
        const code = u.language_code.toLowerCase().slice(0, 2);
        state.lang = (typeof I18N !== 'undefined' && I18N[code]) ? code : (code === 'ru' || code === 'be' || code === 'kk' ? 'ru' : 'en');
      }
      if (u.photo_url && !state.customAvatar) {
        state.customAvatar = u.photo_url;
      }
    }
    if (tg.initDataUnsafe && tg.initDataUnsafe.start_param) {
      handleStartParam(tg.initDataUnsafe.start_param);
    }
  }

  if (!state.lang) state.lang = 'ru';

  const today = new Date().toDateString();
  if (state.lastAdDate !== today) {
    state.adsToday = 0;
    state.gamesPlayedToday = 0;
    state.pvpWinsToday = 0;
    state.completedQuests = [];
    state.lastAdDate = today;
  }

  if (currentUser.id === OWNER_ID || currentUser.id === 0) {
    const admBtn = document.getElementById('adminPanelBtn');
    if (admBtn && currentUser.id === OWNER_ID) admBtn.hidden = false;
  }

  const langSel = document.getElementById('langSelect');
  if (langSel) langSel.value = state.lang;

  applyLanguage();
  renderLiveStrip();
  renderTasks();
  renderGifts('all');
  renderProfile();
  updateUI();
  startOnlineTicker();
  startCaseTimerTicker();

  const avInput = document.getElementById('avatarUploadInput');
  if (avInput) {
    avInput.addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        state.customAvatar = ev.target.result;
        saveState();
        updateUI();
        addHistory('Смена аватара', 0, 'tickets');
      };
      reader.readAsDataURL(file);
    });
  }
}

function handleStartParam(param) {
  if (!param) return;
  const key = 'sv_ref_applied';
  if (localStorage.getItem(key)) return;
  if (param.startsWith('ref_')) {
    localStorage.setItem(key, '1');
    state.tickets += 100;
    addHistory('Бонус по ссылке партнёра', 100, 'tickets');
    saveState();
  }
}

function t(key) {
  const dict = (typeof I18N !== 'undefined' && I18N[state.lang]) ? I18N[state.lang] : ((typeof I18N !== 'undefined' && I18N.ru) ? I18N.ru : {});
  return dict[key] || key;
}

function applyLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    const val = t(k);
    if (val && val !== k) el.textContent = val;
  });
}

function changeLanguage(lang) {
  state.lang = lang;
  saveState();
  applyLanguage();
  renderTasks();
  renderGifts(currentGiftFilter);
  renderProfile();
  updateUI();
}

function updateUI() {
  const hName = document.getElementById('headerUserName');
  const pName = document.getElementById('profUserName');
  if (hName) hName.textContent = currentUser.name;
  if (pName) pName.textContent = currentUser.name;

  const letter = (currentUser.name || 'S')[0].toUpperCase();
  ['headerAvatarLetter', 'profAvatarLetter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.textContent = letter; el.hidden = !!state.customAvatar; }
  });
  ['headerAvatarImg', 'profAvatarImg'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (state.customAvatar) { el.src = state.customAvatar; el.hidden = false; }
      else { el.hidden = true; }
    }
  });

  const hStars = document.getElementById('headerStars');
  const hTix = document.getElementById('headerTicketsMini');
  const hSub = document.getElementById('headerSubStats');
  const pTix = document.getElementById('profTicketsVal');
  if (hStars) hStars.textContent = state.stars;
  if (hTix) hTix.textContent = state.tickets + ' 🎟';
  if (hSub) hSub.textContent = state.totalStarsEarned + ' ⭐ заработано';
  if (pTix) pTix.textContent = state.tickets;

  const totalTixEquiv = state.tickets + state.stars * 300;
  const pct = Math.min(100, Math.round((totalTixEquiv / 4500) * 100));
  const gCnt = document.getElementById('goalCounter');
  const gFill = document.getElementById('goalFill');
  if (gCnt) gCnt.textContent = Math.min(4500, totalTixEquiv) + ' / 4500 🎟';
  if (gFill) gFill.style.width = pct + '%';

  const adTxt = document.getElementById('adLimitText');
  if (adTxt) adTxt.textContent = state.adsToday + ' / 15';

  const calDayEl = document.getElementById('calIconDay');
  const calStrEl = document.getElementById('calStreakText');
  if (calDayEl) calDayEl.textContent = state.calDay;
  if (calStrEl) calStrEl.textContent = 'День ' + state.calDay + '/30';

  const opDone = state.completedOp.length;
  const opFill = document.getElementById('opProgressFill');
  const opTxt = document.getElementById('opProgressText');
  if (opFill) opFill.style.width = Math.round((opDone / 7) * 100) + '%';
  if (opTxt) opTxt.textContent = 'Выполнено ' + opDone + ' из 7';

  const spTitle = document.getElementById('sponsorTitle');
  const spDesc = document.getElementById('sponsorDesc');
  const spCard = document.getElementById('sponsorCard');
  if (spTitle) spTitle.textContent = state.sponsorTitle;
  if (spDesc) spDesc.textContent = state.sponsorDesc;
  if (spCard) spCard.href = state.sponsorUrl;

  const rCnt = document.getElementById('refCount');
  const rClm = document.getElementById('refClaimed');
  const rBnk = document.getElementById('refBank');
  if (rCnt) rCnt.textContent = state.refCount;
  if (rClm) rClm.textContent = state.refClaimed;
  if (rBnk) rBnk.textContent = state.refBank;
}

function switchTab(tabId) {
  haptic('light');
  document.querySelectorAll('.tab-view').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const view = document.getElementById('tab-' + tabId);
  const nav = document.querySelector('.nav-item[data-tab="' + tabId + '"]');
  if (view) view.classList.add('active');
  if (nav) nav.classList.add('active');
  if (tabId === 'tasks') renderTasks();
  if (tabId === 'gifts') renderGifts(currentGiftFilter);
  if (tabId === 'profile') renderProfile();
}

function switchProfileSub(subId, btn) {
  haptic('light');
  document.querySelectorAll('#tab-profile .seg-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.querySelectorAll('.prof-pane').forEach(p => p.classList.remove('active'));
  const pane = document.getElementById('prof-' + subId);
  if (pane) pane.classList.add('active');
  if (subId === 'history') renderHistory();
  if (subId === 'rating') renderRating();
}

function openModal(title, html) {
  const mTitle = document.getElementById('modalTitle');
  const mBody = document.getElementById('modalBody');
  const mBack = document.getElementById('modalBackdrop');
  if (mTitle) mTitle.textContent = title;
  if (mBody) mBody.innerHTML = html;
  if (mBack) mBack.classList.add('open');
}

function hideModal() {
  const mBack = document.getElementById('modalBackdrop');
  if (mBack) mBack.classList.remove('open');
}

function closeModal(e) {
  if (e && e.target && e.target.id === 'modalBackdrop') hideModal();
}

function addHistory(title, amount, currency) {
  state.history.unshift({
    id: Math.floor(100000 + Math.random() * 900000),
    title: title,
    amount: amount,
    currency: currency || 'tickets',
    date: new Date().toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  });
  if (state.history.length > 50) state.history.pop();
}

function startOnlineTicker() {
  let online = 148;
  setInterval(() => {
    const delta = Math.floor(Math.random() * 5) - 2;
    online = Math.max(94, Math.min(340, online + delta));
    const el = document.getElementById('onlineCount');
    if (el) el.textContent = online;
  }, 4500);
}

function renderLiveStrip() {
  const track = document.getElementById('liveTrack');
  if (!track) return;
  const gifts = (typeof GIFTS_CATALOG !== 'undefined') ? GIFTS_CATALOG : [
    { name: 'Мишка', stars: 15, svg: '' },
    { name: 'Роза', stars: 25, svg: '' },
    { name: 'Торт', stars: 50, svg: '' }
  ];
  const names = ['Alex', 'Dima', 'Kirill', 'Max', 'Artur', 'Vlad', 'Sasha', 'Nikita', 'Daniil', 'Egor'];
  let html = '';
  for (let i = 0; i < 14; i++) {
    const g = gifts[i % gifts.length];
    const nm = names[i % names.length];
    html += `
      <div class="live-item" onclick="switchTab('gifts')">
        <div class="live-gift-art">${g.svg || '🎁'}</div>
        <span class="live-user-tag">${nm[0]}</span>
      </div>`;
  }
  track.innerHTML = html + html;
}

// КОШЕЛЁК И ОБМЕННИК (300 🎟 = 1 ⭐)
function openWalletModal() {
  haptic('light');
  const maxStars = Math.floor(state.tickets / 300);
  openModal('Кошелёк и обменник', `
    <div class="wallet-summary">
      <div class="ws-box"><span>Билеты</span><strong>${state.tickets} 🎟</strong></div>
      <div class="ws-box"><span>Звёзды</span><strong class="text-gold">${state.stars} ⭐</strong></div>
    </div>
    <div class="exchange-card">
      <div class="ex-rate">Курс обмена: <b>300 🎟 = 1 ⭐</b></div>
      <div class="ex-input-row">
        <input type="number" id="exStarsInput" min="1" max="${Math.max(1, maxStars)}" value="${Math.max(1, maxStars)}" placeholder="Кол-во ⭐" />
        <button class="btn-primary-3d" onclick="exchangeTicketsToStars()">Обменять</button>
      </div>
      <div class="ex-hint">Доступно к обмену: <b>${maxStars} ⭐</b> (${maxStars * 300} 🎟)</div>
    </div>
    <div class="topup-card">
      <div class="topup-title">Пополнение баланса Stars (для игр)</div>
      <div class="topup-grid">
        <button class="btn-dark-3d" onclick="simulateTopup(50)">+50 ⭐ (10 000 🎟)</button>
        <button class="btn-dark-3d" onclick="simulateTopup(150)">+150 ⭐ (30 000 🎟)</button>
      </div>
    </div>
  `);
}

function exchangeTicketsToStars() {
  const inp = document.getElementById('exStarsInput');
  const wantStars = parseInt(inp ? inp.value : 0, 10);
  if (!wantStars || wantStars <= 0) return alert('Введите количество звёзд');
  const needTix = wantStars * 300;
  if (state.tickets < needTix) return alert('Недостаточно билетов! Нужно ' + needTix + ' 🎟');
  state.tickets -= needTix;
  state.stars += wantStars;
  state.totalStarsEarned += wantStars;
  addHistory('Обмен билетов в Звёзды', wantStars, 'stars');
  saveState();
  updateUI();
  haptic('success');
  openWalletModal();
}

function simulateTopup(starsAmt) {
  haptic('medium');
  if (tg && tg.showAlert) {
    tg.showAlert('Для подключения приёма платежей Telegram Stars укажите токен бота в Админ-панели.');
  } else {
    alert('Оплата ' + starsAmt + ' ⭐ подключается через BotFather (Telegram Stars).');
  }
}

// РЕКЛАМА (+10 🎟, лимит 15/день)
function watchRewardAd() {
  if (state.adsToday >= 15) {
    haptic('error');
    return alert('Дневной лимит видеорекламы (15/15) исчерпан. Возвращайтесь завтра!');
  }
  haptic('medium');
  openModal('Просмотр видеорекламы', `
    <div class="ad-player-box">
      <div class="ad-spinner"></div>
      <div class="ad-status" id="adCountdownText">Рекламный ролик... 5 сек</div>
      <div class="ad-sub">Не закрывайте окно до конца таймера</div>
    </div>
  `);
  let sec = 5;
  const iv = setInterval(() => {
    sec--;
    const el = document.getElementById('adCountdownText');
    if (el) el.textContent = sec > 0 ? ('Рекламный ролик... ' + sec + ' сек') : 'Награда готова!';
    if (sec <= 0) {
      clearInterval(iv);
      state.adsToday += 1;
      state.tickets += 10;
      addHistory('Просмотр видеорекламы', 10, 'tickets');
      saveState();
      updateUI();
      haptic('success');
      openModal('Награда получена!', `
        <div class="reward-popup">
          <div class="rp-big">+10 🎟</div>
          <p>Просмотрено сегодня: ${state.adsToday} / 15</p>
          <button class="btn-primary-3d btn-block" onclick="hideModal()">Отлично</button>
        </div>
      `);
    }
  }, 1000);
}

// ЕЖЕДНЕВНЫЙ КЕЙС 24Ч + УДВОЕНИЕ X2 ЗА РЕКЛАМУ
function startCaseTimerTicker() {
  setInterval(() => {
    const el = document.getElementById('caseTimerText');
    if (!el) return;
    const diff = 86400000 - (Date.now() - state.lastCaseTime);
    if (diff <= 0) {
      el.textContent = t('ready');
    } else {
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      el.textContent = h + 'ч ' + m + 'м';
    }
  }, 10000);
}

function openDailyCaseModal() {
  const diff = 86400000 - (Date.now() - state.lastCaseTime);
  if (diff > 0) {
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return openModal('Ежедневный кейс', `<p style="text-align:center;padding:16px 0;">Следующий бесплатный кейс будет доступен через <b>${h}ч ${m}м</b>.</p><button class="btn-dark-3d btn-block" onclick="hideModal()">Понятно</button>`);
  }
  const prizes = [25, 35, 50, 75, 100, 150];
  const won = prizes[Math.floor(Math.random() * prizes.length)];
  state.lastCaseTime = Date.now();
  state.tickets += won;
  addHistory('Ежедневный кейс 24ч', won, 'tickets');
  saveState();
  updateUI();
  haptic('success');

  openModal('Ежедневный кейс открыт!', `
    <div class="reward-popup">
      <div class="rp-big">+${won} 🎟</div>
      <p>Вы можете удвоить эту награду за просмотр 1 короткой рекламы!</p>
      <button class="btn-primary-3d btn-block" onclick="doubleCaseReward(${won})">Удвоить ×2 (+${won} 🎟 за рекламу)</button>
      <button class="btn-dark-3d btn-block" style="margin-top:8px;" onclick="hideModal()">Просто забрать</button>
    </div>
  `);
}

function doubleCaseReward(extra) {
  haptic('medium');
  state.tickets += extra;
  addHistory('Удвоение кейса ×2 (реклама)', extra, 'tickets');
  saveState();
  updateUI();
  haptic('success');
  hideModal();
}

// КАЛЕНДАРЬ НАГРАД (7 -> 30 ДНЕЙ)
function openCalendarModal() {
  const days = (typeof CALENDAR_DAYS !== 'undefined') ? CALENDAR_DAYS : Array.from({ length: 30 }, (_, i) => ({ day: i + 1, reward: (i + 1) * 15 }));
  const todayStr = new Date().toDateString();
  const canClaim = state.lastCalDate !== todayStr;

  let gridHtml = '<div class="cal-grid-5">';
  days.forEach(d => {
    const claimed = d.day < state.calDay || (d.day === state.calDay && !canClaim);
    const isCurrent = d.day === state.calDay && canClaim;
    gridHtml += `
      <div class="cal-cell ${claimed ? 'claimed' : ''} ${isCurrent ? 'current' : ''}">
        <span class="cc-day">День ${d.day}</span>
        <strong class="cc-val">${claimed ? '✓' : '+' + d.reward + ' 🎟'}</strong>
      </div>`;
  });
  gridHtml += '</div>';

  openModal('Календарь наград (30 дней)', `
    ${gridHtml}
    ${canClaim
      ? `<button class="btn-primary-3d btn-block" style="margin-top:12px;" onclick="claimCalendarDay()">Забрать награду за День ${state.calDay}</button>`
      : `<button class="btn-dark-3d btn-block" style="margin-top:12px;" onclick="hideModal()">Сегодня награда уже забрана</button>`}
  `);
}

function claimCalendarDay() {
  const todayStr = new Date().toDateString();
  if (state.lastCalDate === todayStr) return;
  const days = (typeof CALENDAR_DAYS !== 'undefined') ? CALENDAR_DAYS : [];
  const item = days.find(x => x.day === state.calDay) || { reward: 30 };
  state.tickets += item.reward;
  state.lastCalDate = todayStr;
  addHistory('Календарь: День ' + state.calDay, item.reward, 'tickets');
  if (state.calDay < 30) state.calDay += 1;
  saveState();
  updateUI();
  haptic('success');
  openCalendarModal();
}

// ПРОМО-КЕЙС
function openPromoCaseModal() {
  openModal('Промо-кейс', `
    <p style="color:#94a3b8;font-size:13px;margin-bottom:10px;">Введите секретный код со стрима или из канала спонсора, чтобы открыть бесплатный кейс:</p>
    <div class="promo-input-row">
      <input type="text" id="modalPromoInp" placeholder="Например: LIVE777" />
      <button class="btn-primary-3d" onclick="activatePromoCode('modalPromoInp')">Открыть</button>
    </div>
  `);
}

function activatePromoCode(inputId) {
  const el = document.getElementById(inputId || 'promoCodeInput');
  const code = (el ? el.value : '').trim().toUpperCase();
  if (!code) return alert('Введите промокод');
  if (state.usedPromos.includes(code)) return alert('Вы уже активировали этот промокод');
  const promo = state.promos[code];
  if (!promo || promo.used >= promo.maxUses) return alert('Промокод не найден или закончились активации');

  promo.used += 1;
  state.usedPromos.push(code);
  state.tickets += promo.reward;
  addHistory('Промокод ' + code, promo.reward, 'tickets');
  saveState();
  updateUI();
  haptic('success');
  if (el) el.value = '';
  alert('Успешно! Начислено +' + promo.reward + ' 🎟');
  hideModal();
}

// ЗАДАНИЯ (7 ОП, ЕЖЕДНЕВНЫЕ КВЕСТЫ, БИРЖА, РЕФЕРАЛЫ)
function renderTasks() {
  const opBox = document.getElementById('opChannelsList');
  if (opBox && typeof OP_CHANNELS !== 'undefined') {
    opBox.innerHTML = OP_CHANNELS.map(ch => {
      const done = state.completedOp.includes(ch.id);
      return `
        <div class="task-row" onclick="doOpTask('${ch.id}', '${ch.url}', ${ch.reward})">
          <div class="tr-ico" style="background:${ch.color || '#2563eb'}">${ch.icon || '📢'}</div>
          <div class="tr-info">
            <div class="tr-title">${ch.title}</div>
            <div class="tr-sub">${ch.sub || 'Подписка на канал спонсора'}</div>
          </div>
          ${done ? '<span class="tr-done">✓</span>' : `<span class="tr-reward">+${ch.reward} 🎟</span>`}
        </div>`;
    }).join('');
  }

  const dqBox = document.getElementById('dailyQuestsList');
  if (dqBox && typeof DAILY_QUESTS !== 'undefined') {
    dqBox.innerHTML = DAILY_QUESTS.map(q => {
      const done = state.completedQuests.includes(q.id);
      let cur = 0;
      if (q.type === 'ads') cur = state.adsToday;
      if (q.type === 'streak') cur = state.calDay;
      if (q.type === 'games') cur = state.gamesPlayedToday;
      if (q.type === 'pvp') cur = state.pvpWinsToday;
      const ready = cur >= q.target && !done;
      const pct = Math.min(100, Math.round((cur / q.target) * 100));
      return `
        <div class="task-row" onclick="claimDailyQuest('${q.id}', ${q.target}, ${cur}, ${q.reward})">
          <div class="tr-ico" style="background:#7c3aed">${q.icon || '⚡'}</div>
          <div class="tr-info">
            <div class="tr-title">${q.title} (${Math.min(cur, q.target)}/${q.target})</div>
            <div class="tr-pbar"><div class="tr-pfill" style="width:${pct}%"></div></div>
          </div>
          ${done ? '<span class="tr-done">✓</span>' : `<span class="tr-reward ${ready ? 'pulse-ready' : ''}">+${q.reward} 🎟</span>`}
        </div>`;
    }).join('');
  }

  const exBox = document.getElementById('exchangeTasksList');
  if (exBox) {
    exBox.innerHTML = state.exchangeOrders.map(ord => `
      <div class="task-row" onclick="doExchangeTask('${ord.id}')">
        <div class="tr-ico" style="background:#059669">💎</div>
        <div class="tr-info">
          <div class="tr-title">${ord.title}</div>
          <div class="tr-sub">Задание с Биржи</div>
        </div>
        ${ord.done ? '<span class="tr-done">✓</span>' : `<span class="tr-reward">+${ord.reward} 🎟</span>`}
      </div>`).join('');
  }
}

function doOpTask(id, url, reward) {
  if (state.completedOp.includes(id)) return;
  haptic('medium');
  if (tg && tg.openTelegramLink && url.includes('t.me/')) {
    tg.openTelegramLink(url);
  } else {
    window.open(url, '_blank');
  }
  setTimeout(() => {
    if (!state.completedOp.includes(id)) {
      state.completedOp.push(id);
      state.tickets += reward;
      addHistory('Подписка на спонсора ОП', reward, 'tickets');
      saveState();
      updateUI();
      renderTasks();
      haptic('success');
    }
  }, 2500);
}

function claimDailyQuest(id, target, cur, reward) {
  if (state.completedQuests.includes(id)) return;
  if (cur < target) return alert('Выполните условие задания (' + cur + ' из ' + target + ')');
  state.completedQuests.push(id);
  state.tickets += reward;
  addHistory('Ежедневный квест выполнен', reward, 'tickets');
  saveState();
  updateUI();
  renderTasks();
  haptic('success');
}

function doExchangeTask(id) {
  const ord = state.exchangeOrders.find(x => x.id === id);
  if (!ord || ord.done) return;
  window.open(ord.url, '_blank');
  setTimeout(() => {
    ord.done = true;
    state.tickets += ord.reward;
    addHistory('Биржа: ' + ord.title, ord.reward, 'tickets');
    saveState();
    updateUI();
    renderTasks();
    haptic('success');
  }, 2500);
}

function openCreateOrderModal() {
  openModal('Разместить задание на Бирже', `
    <p style="font-size:13px;color:#94a3b8;margin-bottom:10px;">Рекламодатели размещают задания за Telegram Stars (для владельца ID ${OWNER_ID} — бесплатно).</p>
    <input type="text" id="newOrdTitle" class="sheet-inp" placeholder="Название задания (например: Подписка на канал)" />
    <input type="text" id="newOrdUrl" class="sheet-inp" placeholder="Ссылка https://t.me/..." style="margin-top:8px;" />
    <button class="btn-primary-3d btn-block" style="margin-top:12px;" onclick="submitNewOrder()">Опубликовать задание</button>
  `);
}

function submitNewOrder() {
  const title = (document.getElementById('newOrdTitle').value || '').trim();
  const url = (document.getElementById('newOrdUrl').value || '').trim();
  if (!title || !url) return alert('Заполните название и ссылку');
  if (currentUser.id !== OWNER_ID && state.stars < 15) {
    return alert('Для размещения задания на Бирже нужно минимум 15 ⭐ на балансе.');
  }
  if (currentUser.id !== OWNER_ID) state.stars -= 15;
  state.exchangeOrders.unshift({ id: 'ex_' + Date.now(), title: title, url: url, reward: 25, done: false });
  saveState();
  updateUI();
  renderTasks();
  hideModal();
  haptic('success');
}

function getRefLink() {
  const uid = currentUser.id || 100001;
  return 'https://t.me/StarVaultBot?startapp=ref_' + uid;
}

function shareRefLink() {
  const link = getRefLink();
  const text = encodeURIComponent('Забирай подарки Telegram и NFT бесплатно в StarVault! Бонус +100 билетов по моей ссылке:');
  const shareUrl = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + text;
  if (tg && tg.openTelegramLink) tg.openTelegramLink(shareUrl);
  else window.open(shareUrl, '_blank');
}

function copyRefLink() {
  const link = getRefLink();
  if (navigator.clipboard) navigator.clipboard.writeText(link);
  haptic('success');
  alert('Реферальная ссылка скопирована:\n' + link);
}

// 4 ИГРЫ СО СВОБОДНЫМ ВВОДОМ СТАВКИ И ЗАЩИТОЙ ЭКОНОМИКИ
function openGameModal(type) {
  haptic('light');
  if (type === 'crash') return renderCrashGame();
  if (type === 'mines') return renderMinesGame();
  if (type === 'wheel') return renderWheelGame();
  if (type === 'pvp') return renderPvpGame();
}

function renderCrashGame() {
  openModal('Crash (минимум 50 🎟)', `
    <div class="game-arena">
      <div class="crash-screen">
        <div class="crash-mult" id="crashMult">1.00x</div>
        <div class="crash-status" id="crashStatus">Сделайте ставку и успейте забрать до взрыва</div>
      </div>
      <div class="bet-row">
        <input type="number" id="crashBet" min="50" value="50" placeholder="Ставка от 50 🎟" />
        <button class="btn-primary-3d" id="crashActionBtn" onclick="startCrashRound()">Ставка</button>
      </div>
    </div>
  `);
}

let crashIv = null;
let crashRunning = false;
let crashCurrentMult = 1.0;
let crashCurrentBet = 0;

function startCrashRound() {
  if (crashRunning) {
    // Забрать выигрыш
    clearInterval(crashIv);
    crashRunning = false;
    const win = Math.floor(crashCurrentBet * crashCurrentMult);
    state.tickets += win;
    state.gamesPlayedToday += 1;
    addHistory('Выигрыш в Crash (' + crashCurrentMult.toFixed(2) + 'x)', win, 'tickets');
    saveState();
    updateUI();
    haptic('success');
    const st = document.getElementById('crashStatus');
    const btn = document.getElementById('crashActionBtn');
    if (st) st.textContent = 'Вы забрали +' + win + ' 🎟!';
    if (btn) btn.textContent = 'Ставка';
    return;
  }

  const bet = parseInt(document.getElementById('crashBet').value, 10);
  if (!bet || bet < 50) return alert('Минимальная ставка в Crash — 50 🎟');
  if (state.tickets < bet) return alert('Недостаточно билетов!');

  state.tickets -= bet;
  addHistory('Ставка в Crash', -bet, 'tickets');
  saveState();
  updateUI();

  crashRunning = true;
  crashCurrentBet = bet;
  crashCurrentMult = 1.0;

  // Защита экономики: чем крупнее ставка, тем ниже порог краша
  const maxCap = bet >= 500 ? 1.85 : (bet >= 200 ? 2.6 : 4.5);
  const r = Math.random();
  const crashPoint = r < 0.35 ? 1.05 : +(1.1 + Math.pow(Math.random(), 2.2) * (maxCap - 1.1)).toFixed(2);

  const btn = document.getElementById('crashActionBtn');
  const st = document.getElementById('crashStatus');
  if (btn) btn.textContent = 'Забрать';
  if (st) st.textContent = 'Ракета летит...';

  crashIv = setInterval(() => {
    crashCurrentMult = +(crashCurrentMult + 0.04).toFixed(2);
    const mEl = document.getElementById('crashMult');
    if (mEl) mEl.textContent = crashCurrentMult.toFixed(2) + 'x';
    if (crashCurrentMult >= crashPoint) {
      clearInterval(crashIv);
      crashRunning = false;
      state.gamesPlayedToday += 1;
      saveState();
      haptic('error');
      if (mEl) mEl.style.color = '#f43f5e';
      if (st) st.textContent = 'Взрыв на ' + crashPoint.toFixed(2) + 'x! Ставка сгорела.';
      if (btn) btn.textContent = 'Ставка';
    }
  }, 140);
}

// МИНы 5x5
let minesState = { active: false, bet: 0, opened: 0, mult: 1.0, bombs: [] };

function renderMinesGame() {
  let cells = '';
  for (let i = 0; i < 25; i++) {
    cells += `<button class="mine-cell" id="mcell_${i}" onclick="clickMineCell(${i})">?</button>`;
  }
  openModal('Mines 5×5 (минимум 100 🎟)', `
    <div class="mines-top-info">Множитель: <b id="minesMult">1.00x</b> • Выигрыш: <b id="minesWin">0 🎟</b></div>
    <div class="mines-grid-5">${cells}</div>
    <div class="bet-row" style="margin-top:10px;">
      <input type="number" id="minesBet" min="100" value="100" placeholder="От 100 🎟" />
      <button class="btn-primary-3d" id="minesBtn" onclick="startOrCashoutMines()">Играть</button>
    </div>
  `);
}

function startOrCashoutMines() {
  if (minesState.active) {
    const win = Math.floor(minesState.bet * minesState.mult);
    minesState.active = false;
    state.tickets += win;
    state.gamesPlayedToday += 1;
    addHistory('Выигрыш в Mines (' + minesState.mult.toFixed(2) + 'x)', win, 'tickets');
    saveState();
    updateUI();
    haptic('success');
    alert('Вы забрали +' + win + ' 🎟!');
    renderMinesGame();
    return;
  }
  const bet = parseInt(document.getElementById('minesBet').value, 10);
  if (!bet || bet < 100) return alert('Минимальная ставка в Mines — 100 🎟');
  if (state.tickets < bet) return alert('Недостаточно билетов!');

  state.tickets -= bet;
  addHistory('Ставка в Mines', -bet, 'tickets');
  saveState();
  updateUI();

  const bombs = [];
  while (bombs.length < 5) {
    const idx = Math.floor(Math.random() * 25);
    if (!bombs.includes(idx)) bombs.push(idx);
  }
  minesState = { active: true, bet: bet, opened: 0, mult: 1.0, bombs: bombs };
  const btn = document.getElementById('minesBtn');
  if (btn) btn.textContent = 'Забрать';
}

function clickMineCell(idx) {
  if (!minesState.active) return;
  const cell = document.getElementById('mcell_' + idx);
  if (!cell || cell.classList.contains('open')) return;
  cell.classList.add('open');

  // Защита экономики при >4 открытых клетках на крупной ставке
  const forceBomb = minesState.bombs.includes(idx) || (minesState.bet >= 300 && minesState.opened >= 4 && Math.random() < 0.55);
  if (forceBomb) {
    minesState.active = false;
    state.gamesPlayedToday += 1;
    saveState();
    cell.classList.add('bomb');
    cell.textContent = '💣';
    haptic('error');
    const btn = document.getElementById('minesBtn');
    if (btn) btn.textContent = 'Играть';
  } else {
    minesState.opened += 1;
    minesState.mult = +(1 + minesState.opened * 0.24).toFixed(2);
    cell.classList.add('gem');
    cell.textContent = '💎';
    haptic('light');
    const mEl = document.getElementById('minesMult');
    const wEl = document.getElementById('minesWin');
    if (mEl) mEl.textContent = minesState.mult.toFixed(2) + 'x';
    if (wEl) wEl.textContent = Math.floor(minesState.bet * minesState.mult) + ' 🎟';
  }
}

// РУЛЕТКА (от 10 🎟)
function renderWheelGame() {
  openModal('Рулетка (минимум 10 🎟)', `
    <div class="wheel-box">
      <div class="wheel-pointer">▼</div>
      <div class="wheel-disc" id="wheelDisc">
        <span>×2</span><span>0</span><span>×3</span><span>0</span><span>×5</span><span>0</span>
      </div>
    </div>
    <div class="bet-row" style="margin-top:12px;">
      <input type="number" id="wheelBet" min="10" value="20" placeholder="От 10 🎟" />
      <button class="btn-primary-3d" onclick="spinWheel()">Крутить</button>
    </div>
  `);
}

function spinWheel() {
  const bet = parseInt(document.getElementById('wheelBet').value, 10);
  if (!bet || bet < 10) return alert('Минимальная ставка — 10 🎟');
  if (state.tickets < bet) return alert('Недостаточно билетов!');

  state.tickets -= bet;
  state.gamesPlayedToday += 1;
  addHistory('Ставка в Рулетке', -bet, 'tickets');
  saveState();
  updateUI();
  haptic('medium');

  const roll = Math.random();
  let mult = 0;
  if (roll < 0.34) mult = 2;
  else if (roll < 0.44 && bet < 300) mult = 3;
  else if (roll < 0.47 && bet < 150) mult = 5;

  const disc = document.getElementById('wheelDisc');
  if (disc) disc.style.transform = 'rotate(' + (720 + Math.floor(Math.random() * 360)) + 'deg)';

  setTimeout(() => {
    if (mult > 0) {
      const win = bet * mult;
      state.tickets += win;
      addHistory('Выигрыш в Рулетке (×' + mult + ')', win, 'tickets');
      saveState();
      updateUI();
      haptic('success');
      alert('Победа! Выпало ×' + mult + ' (+' + win + ' 🎟)');
    } else {
      haptic('error');
      alert('Выпал пустой сектор (0). Попробуйте ещё!');
    }
  }, 1100);
}

// PVP JACKPOT (от 10 🎟, таймер 15с)
let pvpTimer = null;
let pvpPool = 0;
let pvpUserBet = 0;

function renderPvpGame() {
  openModal('PvP Jackpot Барабан (от 10 🎟)', `
    <div class="pvp-arena">
      <div class="pvp-bank">Общий банк: <b id="pvpBankVal">${pvpPool} 🎟</b></div>
      <div class="pvp-chance">Ваш шанс: <b id="pvpChanceVal">${pvpPool > 0 ? Math.round((pvpUserBet / pvpPool) * 100) : 0}%</b></div>
      <div class="pvp-timer" id="pvpTimerVal">Ожидание первой ставки (15 сек)</div>
    </div>
    <div class="bet-row" style="margin-top:12px;">
      <input type="number" id="pvpBet" min="10" value="30" placeholder="От 10 🎟" />
      <button class="btn-primary-3d" onclick="joinPvpRound()">Внести в банк</button>
    </div>
  `);
}

function joinPvpRound() {
  const bet = parseInt(document.getElementById('pvpBet').value, 10);
  if (!bet || bet < 10) return alert('Минимальная ставка — 10 🎟');
  if (state.tickets < bet) return alert('Недостаточно билетов!');

  state.tickets -= bet;
  pvpUserBet += bet;
  pvpPool += bet;
  addHistory('Ставка в PvP Jackpot', -bet, 'tickets');
  saveState();
  updateUI();
  haptic('medium');

  if (!pvpTimer) {
    // Добавляем соперников в банк
    const bot1 = Math.max(20, Math.floor(bet * (0.8 + Math.random())));
    const bot2 = Math.max(15, Math.floor(bet * (0.6 + Math.random())));
    pvpPool += bot1 + bot2;
    let sec = 15;
    pvpTimer = setInterval(() => {
      sec--;
      const tEl = document.getElementById('pvpTimerVal');
      const bEl = document.getElementById('pvpBankVal');
      const cEl = document.getElementById('pvpChanceVal');
      if (bEl) bEl.textContent = pvpPool + ' 🎟';
      if (cEl) cEl.textContent = Math.round((pvpUserBet / pvpPool) * 100) + '%';
      if (tEl) tEl.textContent = 'Розыгрыш через: ' + sec + ' сек...';
      if (sec <= 0) {
        clearInterval(pvpTimer);
        pvpTimer = null;
        const chance = pvpUserBet / pvpPool;
        const won = Math.random() < chance * 0.85;
        const prize = Math.floor(pvpPool * 0.9);
        state.gamesPlayedToday += 1;
        if (won) {
          state.tickets += prize;
          state.pvpWinsToday += 1;
          addHistory('Победа в PvP Jackpot!', prize, 'tickets');
          haptic('success');
          alert('Поздравляем! Вы забрали банк PvP Jackpot: +' + prize + ' 🎟!');
        } else {
          haptic('error');
          alert('В этот раз банк забрал соперник.');
        }
        pvpPool = 0;
        pvpUserBet = 0;
        saveState();
        updateUI();
        renderPvpGame();
      }
    }, 1000);
  }
  const bEl = document.getElementById('pvpBankVal');
  const cEl = document.getElementById('pvpChanceVal');
  if (bEl) bEl.textContent = pvpPool + ' 🎟';
  if (cEl) cEl.textContent = Math.round((pvpUserBet / pvpPool) * 100) + '%';
}

// ВИТРИНА ПОДАРКОВ (1-В-1 TELEGRAM + 3D LOTTIE FRAGMENT)
let currentGiftFilter = 'all';

function filterGifts(filter, btn) {
  currentGiftFilter = filter;
  document.querySelectorAll('#tab-gifts .seg-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderGifts(filter);
}

function renderGifts(filter) {
  const grid = document.getElementById('giftsGrid');
  if (!grid || typeof GIFTS_CATALOG === 'undefined') return;
  const list = GIFTS_CATALOG.filter(g => filter === 'all' || g.category === filter);

  grid.innerHTML = list.map(g => {
    const mediaHtml = g.lottie
      ? `<dotlottie-player src="${g.lottie}" background="transparent" speed="1" loop autoplay style="width:74px;height:74px;"></dotlottie-player>`
      : `<div class="gift-svg-wrap">${g.svg}</div>`;
    return `
      <div class="tg-gift-card" onclick="wobbleAndOpenGift(this, '${g.id}')">
        ${g.isMarket ? '<div class="market-ribbon">маркет</div>' : ''}
        <div class="tg-gift-media">${mediaHtml}</div>
        <div class="tg-gift-name">${g.name}</div>
        <div class="tg-gift-price">
          <svg class="ico-star-sm" viewBox="0 0 24 24"><path fill="url(#starGrad)" d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>
          <span>${g.stars}</span>
        </div>
      </div>`;
  }).join('');
}

function wobbleAndOpenGift(cardEl, giftId) {
  haptic('light');
  if (cardEl) {
    cardEl.classList.remove('wobble');
    void cardEl.offsetWidth;
    cardEl.classList.add('wobble');
  }
  const g = GIFTS_CATALOG.find(x => x.id === giftId);
  if (!g) return;
  setTimeout(() => {
    const defaultUser = currentUser.username ? '@' + currentUser.username : '';
    openModal(g.name, `
      <div class="gift-detail-modal">
        <div class="gdm-art">${g.lottie ? `<dotlottie-player src="${g.lottie}" background="transparent" speed="1" loop autoplay style="width:110px;height:110px;margin:0 auto;"></dotlottie-player>` : g.svg}</div>
        <div class="gdm-price">Стоимость: <b>${g.stars} ⭐</b> (${g.stars * 300} 🎟)</div>
        <p class="gdm-desc">Подарок будет отправлен прямо в ваш профиль Telegram после проверки заявки.</p>
        <input type="text" id="withdrawUsername" class="sheet-inp" value="${defaultUser}" placeholder="Ваш @username в Telegram" />
        <button class="btn-primary-3d btn-block" style="margin-top:12px;" onclick="withdrawGift('${g.id}')">Вывести за ${g.stars} ⭐</button>
      </div>
    `);
  }, 180);
}

function withdrawGift(giftId) {
  const g = GIFTS_CATALOG.find(x => x.id === giftId);
  if (!g) return;
  const uname = (document.getElementById('withdrawUsername').value || '').trim();
  if (!uname) return alert('Укажите ваш @username в Telegram для отправки подарка!');
  if (state.stars < g.stars) {
    return alert('Недостаточно звёзд! У вас ' + state.stars + ' ⭐, а нужно ' + g.stars + ' ⭐. Обменяйте билеты в Кошельке.');
  }

  state.stars -= g.stars;
  addHistory('Заявка на вывод: ' + g.name, -g.stars, 'stars');
  saveState();
  updateUI();
  haptic('success');

  // Отправка заявки владельцу ID 8426837997
  if (state.botToken) {
    const msg = `🎁 Новая заявка на вывод в StarVault!\n\nПодарок: ${g.name} (${g.stars} ⭐)\nПолучатель: ${uname}\nID игрока: ${currentUser.id}\nИмя: ${currentUser.name}`;
    fetch('https://api.telegram.org/bot' + state.botToken + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: OWNER_ID, text: msg })
    }).catch(() => {});
  }

  hideModal();
  alert('Заявка на «' + g.name + '» отправлена! Ожидайте подарок на ' + uname + ' в течение 24 часов.');
}

// ПРОФИЛЬ, ИСТОРИЯ, РЕЙТИНГ И АДМИНКА
function renderProfile() {
  renderHistory();
  renderRating();
}

function renderHistory() {
  const box = document.getElementById('historyList');
  if (!box) return;
  if (!state.history.length) {
    box.innerHTML = '<div class="empty-msg">История действий пока пуста.</div>';
    return;
  }
  box.innerHTML = state.history.map(item => {
    const pos = item.amount > 0;
    const unit = item.currency === 'stars' ? '⭐' : '🎟';
    return `
      <div class="hist-row">
        <div class="hr-ico">${pos ? '🟢' : '🔵'}</div>
        <div class="hr-info">
          <div class="hr-title">${item.title}</div>
          <div class="hr-meta">#${item.id} • ${item.date}</div>
        </div>
        ${item.amount !== 0 ? `<div class="hr-amt ${pos ? 'pos' : 'neg'}">${pos ? '+' : ''}${item.amount} ${unit}</div>` : ''}
      </div>`;
  }).join('');
}

function renderRating() {
  const prizesBox = document.getElementById('ratingPrizesGrid');
  if (prizesBox && typeof GIFTS_CATALOG !== 'undefined') {
    const top3 = GIFTS_CATALOG.slice(0, 3);
    const counts = ['x1', 'x3', 'x5'];
    prizesBox.innerHTML = top3.map((g, i) => `
      <div class="rp-item">
        <span class="rp-count">${counts[i]}</span>
        <div class="rp-art">${g.svg}</div>
        <div class="rp-name">${g.name}</div>
      </div>`).join('');
  }

  const lbBox = document.getElementById('leaderboardList');
  if (!lbBox) return;
  const leaders = [
    { name: 'CryptoKing', stars: 420 },
    { name: 'Artem_TG', stars: 315 },
    { name: 'Maksik', stars: 280 },
    { name: 'VikaStar', stars: 195 },
    { name: 'Danya777', stars: 160 }
  ];
  lbBox.innerHTML = leaders.map((u, idx) => `
    <div class="lb-row">
      <div class="lb-av">${u.name[0]}</div>
      <div class="lb-info">
        <div class="lb-name">${u.name}</div>
        <div class="lb-stars">${u.stars} ⭐</div>
      </div>
      <div class="lb-rank rank-${idx + 1}">#${idx + 1}</div>
    </div>`).join('');
}

// СКРЫТАЯ АДМИН-ПАНЕЛЬ (ТОЛЬКО ID 8426837997)
function openAdminModal() {
  if (currentUser.id !== OWNER_ID) return;
  openModal('Админ-панель StarVault', `
    <div class="admin-form">
      <label>Токен Telegram-бота (для заявок на вывод):</label>
      <input type="text" id="admBotToken" class="sheet-inp" value="${state.botToken || ''}" placeholder="123456:ABC-DEF..." />

      <label style="margin-top:10px;display:block;">Заголовок спонсора на Главной:</label>
      <input type="text" id="admSpTitle" class="sheet-inp" value="${state.sponsorTitle}" />

      <label style="margin-top:10px;display:block;">Ссылка спонсора:</label>
      <input type="text" id="admSpUrl" class="sheet-inp" value="${state.sponsorUrl}" />

      <label style="margin-top:10px;display:block;">Создать промокод (код / награда 🎟):</label>
      <div class="promo-input-row">
        <input type="text" id="admNewPromoCode" placeholder="Код (напр. STREAM50)" />
        <input type="number" id="admNewPromoVal" value="50" style="width:80px;" />
      </div>

      <button class="btn-primary-3d btn-block" style="margin-top:14px;" onclick="saveAdminSettings()">Сохранить настройки</button>
    </div>
  `);
}

function saveAdminSettings() {
  if (currentUser.id !== OWNER_ID) return;
  state.botToken = (document.getElementById('admBotToken').value || '').trim();
  state.sponsorTitle = (document.getElementById('admSpTitle').value || '').trim() || state.sponsorTitle;
  state.sponsorUrl = (document.getElementById('admSpUrl').value || '').trim() || state.sponsorUrl;

  const pCode = (document.getElementById('admNewPromoCode').value || '').trim().toUpperCase();
  const pVal = parseInt(document.getElementById('admNewPromoVal').value, 10);
  if (pCode && pVal > 0) {
    state.promos[pCode] = { reward: pVal, maxUses: 200, used: 0 };
  }

  saveState();
  updateUI();
  hideModal();
  haptic('success');
  alert('Настройки Админ-панели сохранены!');
}

document.addEventListener('DOMContentLoaded', initApp);
