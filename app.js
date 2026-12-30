const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); }

const tgUser = tg?.initDataUnsafe?.user || { id: 8426837997, first_name: 'Кирилл', language_code: 'ru' };
const isAdmin = Number(tgUser.id) === ADMIN_ID;

let cfg = JSON.parse(localStorage.getItem('sv_cfg') || 'null') || structuredClone(DEFAULT_CFG);
let state = JSON.parse(localStorage.getItem('sv_state') || 'null') || {
  tickets: 0, stars: 0, showStars: false, adsToday: 0, gamesToday: 0,
  caseOpened: false, calDay: 1, calClaimed: false,
  lastDate: new Date().toDateString(), lastMonth: new Date().getMonth(),
  doneOps: {}, openedOps: {}, doneDailies: {}, doneOffers: {}, usedPromos: {},
  refs: 0, refBank: 0, customAva: '', history: []
};

function saveAll() {
  localStorage.setItem('sv_cfg', JSON.stringify(cfg));
  localStorage.setItem('sv_state', JSON.stringify(state));
  renderHeader();
}

function checkDailyReset() {
  const now = new Date();
  if (state.lastMonth !== now.getMonth()) { state.calDay = 1; state.lastMonth = now.getMonth(); }
  if (state.lastDate !== now.toDateString()) {
    state.adsToday = 0; state.gamesToday = 0; state.caseOpened = false;
    state.calClaimed = false; state.doneDailies = {}; state.lastDate = now.toDateString();
  }
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2300);
}

function addLog(title, delta) {
  state.history.unshift({ title, delta, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  if (state.history.length > 40) state.history.pop();
}

function switchTab(tab, scrollTop = false) {
  closeGame();
  closeModal();
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('view-' + tab)?.classList.add('active');
  document.querySelector(`.nav-item[data-tab="${tab}"]`)?.classList.add('active');
  if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tab === 'tasks') renderTasks();
  if (tab === 'gifts') renderGifts('all');
  if (tab === 'profile') renderProfile();
}

function toggleCurrency() { state.showStars = !state.showStars; saveAll(); }

function renderHeader() {
  const ava = state.customAva || tgUser.photo_url || 'https://dicebear.com' + tgUser.id;
  document.getElementById('hdr-ava').src = ava;
  document.getElementById('hdr-name').textContent = tgUser.first_name || 'Игрок';
  document.getElementById('hdr-cur-icon').textContent = state.showStars ? '⭐' : '🎟️';
  document.getElementById('hdr-bal').textContent = state.showStars ? state.stars : state.tickets.toLocaleString('ru-RU');

  const goalMax = 15 * cfg.ticketPerStar;
  document.getElementById('goal-txt').textContent = `${state.tickets} / ${goalMax.toLocaleString('ru-RU')} 🎟️`;
  document.getElementById('goal-bar').style.width = Math.min(100, Math.round((state.tickets / goalMax) * 100)) + '%';

  document.getElementById('ad-limit').textContent = `${state.adsToday} / 15`;
  document.getElementById('case-status').textContent = state.caseOpened ? 'Открыт' : `${Math.min(state.adsToday, 3)} / 3 рекл.`;
  document.getElementById('cal-day').textContent = `День ${state.calDay}/30`;

  const ban = document.getElementById('sponsor-banner');
  ban.href = cfg.bannerUrl;
  document.getElementById('banner-title').textContent = cfg.bannerTitle;
  document.getElementById('banner-sub').textContent = cfg.bannerSub;
}

function watchAd() {
  if (state.adsToday >= 15) return toast('Дневной лимит 15 реклам исчерпан!');
  state.adsToday++;
  state.tickets += 10;
  addLog('Просмотр видеорекламы', '+10 🎟️');
  saveAll();
  toast('Начислено +10 🎟️!');
}

/* ПОЛНОЭКРАННЫЕ: КЕЙС 24Ч, КАЛЕНДАРЬ И ПРОМО */
function openDailyCaseFull() {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  const slots = Array(28).fill(0).map((_, i) => {
    const v = i % 7 === 0 ? 65 : i % 3 === 0 ? 30 : 15;
    return `<div class="case-slot"><b>${v === 65 ? '🎁' : '🎟️'}</b><small style="color:var(--gold)">+${v} 🎟️</small></div>`;
  }).join('');

  document.getElementById('game-body').innerHTML = `
    <div class="sec-title">🎁 Ежедневный кейс (24ч)</div>
    <div class="case-roulette"><div class="case-line"></div><div class="case-strip" id="case-strip">${slots}</div></div>
    <label style="display:flex;align-items:center;gap:8px;font-size:12px">
      <input type="checkbox" id="demo-case-chk" style="width:18px;height:18px" /> Демо режим (бесплатный тест)
    </label>
    <button class="gold-btn" id="case-spin-btn" onclick="spinDailyCase()">Крутить кейс (${Math.min(state.adsToday,3)}/3 рекл.)</button>
  `;
}

function spinDailyCase() {
  const isDemo = document.getElementById('demo-case-chk')?.checked;
  if (!isDemo) {
    if (state.caseOpened) return toast('Кейс уже открыт сегодня!');
    if (state.adsToday < 3) return toast(`Посмотри ещё ${3 - state.adsToday} рекл.!`);
  }
  const r = Math.random();
  const win = r < 0.65 ? 15 : r < 0.90 ? 30 : r < 0.99 ? 65 : 150;
  const strip = document.getElementById('case-strip');
  strip.style.transform = `translateX(-${1450 + Math.floor(Math.random() * 120)}px)`;
  document.getElementById('case-spin-btn').disabled = true;

  setTimeout(() => {
    if (!isDemo) {
      state.caseOpened = true;
      state.tickets += win;
      addLog('Ежедневный кейс', `+${win} 🎟️`);
      saveAll();
      document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
    }
    toast(`${isDemo ? 'Демо-выигрыш' : 'Твоя награда'}: +${win} 🎟️!`);
    document.getElementById('case-spin-btn').disabled = false;
  }, 3500);
}

function openCalendarFull() {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  const now = new Date();
  const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  const mName = months[now.getMonth()];
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const today = now.getDate();
  const reward = Math.min(45, 15 + Math.floor(state.calDay / 3) * 5);

  let grid = '';
  for (let d = 1; d <= days; d++) {
    const rVal = Math.min(45, 15 + Math.floor(d / 3) * 5);
    const past = d < today || (d === today && state.calClaimed);
    const cur = d === today && !state.calClaimed;
    const st = past ? 'border-color:var(--green);background:rgba(31,209,121,0.18)' : cur ? 'border-color:var(--gold);background:rgba(255,184,0,0.22)' : 'opacity:0.55';
    grid += `<div class="gift-card" style="min-height:64px;padding:6px;text-align:center;${st}"><small class="muted">${d}</small><b style="color:var(--gold);font-size:12px">${past ? '✓' : '+' + rVal}</b></div>`;
  }

  document.getElementById('game-body').innerHTML = `
    <div class="sec-title">📅 Календарь • ${mName} ${now.getFullYear()}</div>
    <p class="muted">Сброс 1-го числа. Для награды нужно 2 рекламы за день (${Math.min(state.adsToday,2)}/2).</p>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px">${grid}</div>
    <button class="gold-btn" onclick="claimCalendar(${reward})">${state.calClaimed ? 'Сегодня получено' : `Забрать за ${today} ${mName.toLowerCase()} (+${reward} 🎟️)`}</button>
  `;
}

function claimCalendar(reward) {
  if (state.calClaimed) return toast('Уже получено сегодня!');
  if (state.adsToday < 2) return toast('Посмотри минимум 2 рекламы!');
  state.calClaimed = true;
  state.calDay = state.calDay >= 30 ? 1 : state.calDay + 1;
  state.tickets += reward;
  addLog('Календарь наград', `+${reward} 🎟️`);
  saveAll();
  openCalendarFull();
  toast(`Получено +${reward} 🎟️!`);
}

function openPromoFull() {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  document.getElementById('game-body').innerHTML = `
    <div class="sec-title">🔑 Promo Case (Билеты 🎟️ и Звёзды ⭐)</div>
    <div class="bet-panel">
      <p class="muted">Вводи коды из нашего официального канала и от стримеров:</p>
      <input id="promo-input" type="text" placeholder="Введи промокод..." />
      <button class="gold-btn" onclick="activatePromo()">Активировать код</button>
    </div>
  `;
}

function activatePromo() {
  const code = document.getElementById('promo-input').value.trim().toUpperCase();
  if (!code) return toast('Введи промокод!');
  if (state.usedPromos[code]) return toast('Ты уже использовал этот код!');
  const p = cfg.promos.find(x => x.code === code && x.usesLeft > 0);
  if (!p) return toast('Код не найден или закончился!');
  if (state.adsToday < (p.minAds || 1)) return toast(`Сначала посмотри ${p.minAds} рекл.!`);
  state.usedPromos[code] = true; p.usesLeft--;
  if (p.type === 'stars') { state.stars += p.amount; addLog(`Промокод ${code}`, `+${p.amount} ⭐`); toast(`+${p.amount} ⭐!`); }
  else { state.tickets += p.amount; addLog(`Промокод ${code}`, `+${p.amount} 🎟️`); toast(`+${p.amount} 🎟️!`); }
  saveAll();
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
}
/* === ЗАДАНИЯ, БИРЖА И РЕФЕРАЛЫ === */
function renderTasks() {
  document.getElementById('op-list').innerHTML = cfg.channels.map(ch => {
    const done = state.doneOps[ch.id];
    const opened = state.openedOps[ch.id];
    return `<div class="task-row">
      <div class="task-info"><b>${ch.title}</b><span>+${ch.reward} 🎟️ • ОП канал</span></div>
      ${done ? `<span class="btn-sm done">✓ Готово</span>` :
        opened ? `<button class="btn-sm" onclick="verifyOp('${ch.id}')">Проверить</button>` :
        `<button class="btn-sm" onclick="openOp('${ch.id}')">Подписаться</button>`}
    </div>`;
  }).join('');

  document.getElementById('daily-list').innerHTML = DAILY_QUESTS.map(q => {
    const cur = typeof state[q.key] === 'boolean' ? (state[q.key] ? 1 : 0) : (state[q.key] || 0);
    const done = state.doneDailies[q.id];
    const ready = cur >= q.target && !done;
    return `<div class="task-row">
      <div class="task-info"><b>${q.title} (${Math.min(cur, q.target)}/${q.target})</b><span>+${q.reward} 🎟️</span></div>
      <button class="btn-sm ${done ? 'done' : ''}" onclick="claimDailyQuest('${q.id}')">${done ? '✓ Забрано' : ready ? 'Забрать' : 'В процессе'}</button>
    </div>`;
  }).join('');

  document.getElementById('offer-list').innerHTML = cfg.offers.map(of => {
    const done = state.doneOffers[of.id];
    return `<div class="task-row">
      <div class="task-info"><b>${of.title}</b><span>+${of.reward} 🎟️ • Осталось: ${of.left}</span></div>
      <button class="btn-sm ${done ? 'done' : ''}" onclick="doOffer('${of.id}')">${done ? '✓ Выполнено' : 'Перейти'}</button>
    </div>`;
  }).join('');

  document.getElementById('ref-cnt').textContent = state.refs;
  document.getElementById('ref-bank').textContent = `${state.refBank} 🎟️`;
}

function openOp(id) {
  const ch = cfg.channels.find(x => x.id === id);
  if (!ch) return;
  state.openedOps[id] = true;
  saveAll();
  renderTasks();
  tg?.openTelegramLink ? tg.openTelegramLink(ch.url) : window.open(ch.url, '_blank');
}

async function verifyOp(id) {
  const ch = cfg.channels.find(x => x.id === id);
  if (!ch || state.doneOps[id]) return;
  if (cfg.botToken && ch.chatId) {
    try {
      const r = await fetch(`https://telegram.org{cfg.botToken}/getChatMember?chat_id=${encodeURIComponent(ch.chatId)}&user_id=${tgUser.id}`);
      const d = await r.json();
      const st = d?.result?.status;
      if (!['member', 'administrator', 'creator'].includes(st)) return toast('Сначала подпишись на канал!');
    } catch (e) {}
  }
  state.doneOps[id] = true;
  state.tickets += ch.reward;
  addLog(`Подписка: ${ch.title}`, `+${ch.reward} 🎟️`);
  saveAll();
  renderTasks();
  toast(`+${ch.reward} 🎟️! Совет: убери канал в Архив, отписка = штраф -50 🎟️`);
}

function claimDailyQuest(id) {
  const q = DAILY_QUESTS.find(x => x.id === id);
  const cur = typeof state[q.key] === 'boolean' ? (state[q.key] ? 1 : 0) : (state[q.key] || 0);
  if (state.doneDailies[id] || cur < q.target) return toast('Условие ещё не выполнено!');
  state.doneDailies[id] = true;
  state.tickets += q.reward;
  addLog(`Дейлик: ${q.title}`, `+${q.reward} 🎟️`);
  saveAll();
  renderTasks();
  toast(`Награда +${q.reward} 🎟️ получена!`);
}

function doOffer(id) {
  const of = cfg.offers.find(x => x.id === id);
  if (!of || state.doneOffers[id] || of.left <= 0) return;
  tg?.openTelegramLink ? tg.openTelegramLink(of.url) : window.open(of.url, '_blank');
  state.doneOffers[id] = true;
  of.left--;
  state.tickets += of.reward;
  addLog(`Оффер: ${of.title}`, `+${of.reward} 🎟️`);
  saveAll();
  renderTasks();
  toast(`Выполнено! +${of.reward} 🎟️`);
}

function openCreateOffer() {
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>📢 Разместить задание на бирже</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <p class="muted" style="margin-bottom:8px">${isAdmin ? 'Режим владельца: размещение БЕСПЛАТНО (0 ⭐)' : 'Оплата за размещение идёт в Stars ⭐, исполнители получают билеты 🎟️'}</p>
    <div style="display:flex;flex-direction:column;gap:8px">
      <input id="of-title" placeholder="Название (например: Подпишись на канал)" />
      <input id="of-url" placeholder="Ссылка https://t.me..." />
      <input id="of-cnt" type="number" value="100" min="20" oninput="calcOfferCost()" placeholder="Количество выполнений" />
      <div class="warn-box" id="of-cost-box">К оплате: <b>${isAdmin ? '0 ⭐ (Админ)' : '10 ⭐'}</b></div>
      <button class="gold-btn" onclick="submitOffer()">Опубликовать задание</button>
    </div>
  `;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function calcOfferCost() {
  const cnt = Math.max(20, Number(document.getElementById('of-cnt').value) || 20);
  const starsCost = isAdmin ? 0 : Math.ceil(cnt / 10);
  document.getElementById('of-cost-box').innerHTML = `К оплате: <b>${starsCost} ⭐</b> (Исполнителям по +15 🎟️)`;
}

function submitOffer() {
  const title = document.getElementById('of-title').value.trim();
  const url = document.getElementById('of-url').value.trim();
  const cnt = Math.max(20, Number(document.getElementById('of-cnt').value) || 20);
  const cost = isAdmin ? 0 : Math.ceil(cnt / 10);
  if (!title || !url) return toast('Заполни название и ссылку!');
  if (state.stars < cost) return toast(`Не хватает ⭐ (нужно ${cost} ⭐)!`);

  state.stars -= cost;
  cfg.offers.unshift({ id: 'of' + Date.now(), title, url, reward: 15, left: cnt });
  if (cost > 0) {
    addLog(`Оплата рекламы на бирже (${cnt} шт.)`, `-${cost} ⭐`);
    sendAdminNotify(`📢 Новый заказ рекламы!\nОт: ${tgUser.first_name} (${tgUser.id})\nОплачено: ${cost} ⭐ (100% тебе)\nСсылка: ${url}`);
  }
  saveAll();
  renderTasks();
  closeModal();
  toast('Задание опубликовано на бирже!');
}

function inviteFriend() {
  const link = `https://t.me{encodeURIComponent('https://t.me' + tgUser.id)}&text=${encodeURIComponent('Копи билеты и забирай подарки Telegram бесплатно в StarVault!')}`;
  tg?.openTelegramLink ? tg.openTelegramLink(link) : window.open(link, '_blank');
}

function copyRefLink() {
  navigator.clipboard?.writeText(`https://t.me{tgUser.id}`);
  toast('Реферальная ссылка скопирована!');
}

function claimRefBank() {
  if (state.refBank <= 0) return toast('Копилка пока пуста');
  state.tickets += state.refBank;
  addLog('Сбор реферальной копилки', `+${state.refBank} 🎟️`);
  state.refBank = 0;
  saveAll();
  renderTasks();
}
/* === ПОДАРКИ И КОШЕЛЁК === */
function renderGifts(cat, btn) {
  if (btn) {
    document.querySelectorAll('#view-gifts .f-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const list = cat === 'all' ? GIFTS_CATALOG : GIFTS_CATALOG.filter(g => g.cat === cat);
  document.getElementById('gifts-grid').innerHTML = list.map(g => `
    <div class="gift-card ${g.cat === 'nft' ? 'nft' : g.cat === 'premium' ? 'prem' : ''}" onclick="openGiftModal('${g.id}')">
      ${g.cat === 'nft' ? '<span class="nft-ribbon">маркет</span>' : ''}
      <div class="gift-art">${g.art}</div>
      <div>
        <div class="gift-name">${g.name}</div>
        <div class="gift-price">⭐ ${g.stars}</div>
      </div>
    </div>
  `).join('');
}

function openGiftModal(id) {
  const g = GIFTS_CATALOG.find(x => x.id === id);
  const usd = (g.stars * cfg.starUsd).toFixed(2);
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>${g.name}</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <div style="text-align:center;padding:8px 0">
      <div style="font-size:66px">${g.art}</div>
      <h3 style="color:var(--gold);margin:6px 0">⭐ ${g.stars} ${g.cat !== 'base' ? `<small style="color:var(--muted)">(≈ $${usd})</small>` : ''}</h3>
    </div>
    <input id="gift-target" placeholder="@username получателя (или свой)" value="${tgUser.username ? '@' + tgUser.username : ''}" />
    <button class="gold-btn" onclick="orderGift('${g.id}')">Вывести за ${g.stars} ⭐</button>
  `;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function orderGift(id) {
  const g = GIFTS_CATALOG.find(x => x.id === id);
  const target = document.getElementById('gift-target').value.trim();
  if (!target) return toast('Укажи @username получателя!');
  if (state.stars < g.stars) return toast(`Не хватает звёзд! Нужно ${g.stars} ⭐`);

  state.stars -= g.stars;
  addLog(`Вывод: ${g.name} (${target})`, `-${g.stars} ⭐`);
  saveAll();
  sendAdminNotify(`🎁 ЗАЯВКА НА ВЫВОД!\nПодарок: ${g.name} (${g.stars} ⭐)\nПолучатель: ${target}\nОт ID: ${tgUser.id}`);
  closeModal();
  toast('Заявка на вывод отправлена администратору!');
}

function openWallet(tab = 'exchange') {
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>Кошелёк • ⭐ ${state.stars} | 🎟️ ${state.tickets}</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <div class="filter-bar">
      <button class="f-chip ${tab === 'exchange' ? 'active' : ''}" onclick="openWallet('exchange')">Обменник</button>
      <button class="f-chip ${tab === 'stars' ? 'active' : ''}" onclick="openWallet('stars')">Звёзды</button>
      <button class="f-chip ${tab === 'ton' ? 'active' : ''}" onclick="openWallet('ton')">TON +10%</button>
      <button class="f-chip ${tab === 'nft' ? 'active' : ''}" onclick="openWallet('nft')">Подарки</button>
    </div>
    <div id="wallet-body"></div>
  `;
  const wb = document.getElementById('wallet-body');
  if (tab === 'exchange') {
    wb.innerHTML = `
      <p class="muted" style="margin-bottom:8px">Курс обмена: <b>${cfg.ticketPerStar} 🎟️ = 1 ⭐</b></p>
      <input id="ex-tickets" type="number" value="300" step="300" min="300" oninput="updExPreview()" />
      <div class="filter-bar" style="margin-top:6px">
        <button class="f-chip" onclick="setExVal(300)">300 (1⭐)</button>
        <button class="f-chip" onclick="setExVal(1500)">1500 (5⭐)</button>
        <button class="f-chip" onclick="setExVal(4500)">4500 (15⭐)</button>
        <button class="f-chip" onclick="setExVal(Math.floor(state.tickets/300)*300)">Макс</button>
      </div>
      <div class="warn-box" id="ex-prev">Получите: <b>1 ⭐</b></div>
      <button class="gold-btn" onclick="doExchange()">Обменять билеты на ⭐</button>
    `;
  } else if (tab === 'stars') {
    wb.innerHTML = `
      <p class="muted" style="margin-bottom:8px">Сколько звёзд пополнить</p>
      <input type="number" value="500" placeholder="Количество звёзд" />
      <button class="gold-btn" onclick="toast('Платёжный шлюз Telegram Stars скоро будет подключён!')">Пополнить звёздами</button>
    `;
  } else if (tab === 'ton') {
    wb.innerHTML = `
      <p class="muted" style="margin-bottom:8px">TON • GRAM (+10% бонус к пополнению)</p>
      <input type="number" value="0.5" step="0.1" oninput="document.getElementById('ton-res').innerHTML='Получите: <b>⭐ '+Math.floor((Number(this.value)||0)*cfg.tonRate*1.1)+'</b>'" />
      <div class="warn-box" id="ton-res">Получите: <b>⭐ ${Math.floor(0.5 * cfg.tonRate * 1.1)}</b></div>
      <button class="gold-btn" onclick="toast('Оплата через TON / GRAM скоро будет подключена!')">Пополнить в TON / GRAM</button>
    `;
  } else {
    wb.innerHTML = `
      <div class="warn-box">⚠️ Принимаются <b>только коллекционные NFT-подарки</b>. Обычные подарки (мишка, сердце, кольцо) не начисляются и не возвращаются.</div>
      <p class="muted" style="line-height:1.5">1. Перейдите в профиль @${cfg.supportUser}<br>2. Отправьте коллекционный NFT-подарок<br>3. Звёзды зачислятся на баланс</p>
      <button class="gold-btn" onclick="openSupport()">Открыть профиль @${cfg.supportUser}</button>
    `;
  }
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function setExVal(v) { document.getElementById('ex-tickets').value = v; updExPreview(); }
function updExPreview() {
  const t = Number(document.getElementById('ex-tickets').value) || 0;
  document.getElementById('ex-prev').innerHTML = `Получите: <b>${Math.floor(t / cfg.ticketPerStar)} ⭐</b>`;
}
function doExchange() {
  const t = Number(document.getElementById('ex-tickets').value) || 0;
  const stars = Math.floor(t / cfg.ticketPerStar);
  const spent = stars * cfg.ticketPerStar;
  if (stars <= 0 || state.tickets < spent) return toast(`Минимум ${cfg.ticketPerStar} 🎟️ на балансе!`);
  state.tickets -= spent;
  state.stars += stars;
  addLog(`Обменник (${spent} 🎟️ → ${stars} ⭐)`, `+${stars} ⭐`);
  saveAll();
  closeModal();
  toast(`Успешно обменяно: +${stars} ⭐!`);
}
/* === ПОЛНОЭКРАННЫЕ ИГРЫ И КНОПКИ x2 x3 x4 === */
let gameCur = 'tickets';
let activeTimer = null;
let crashHist = ['2.14×', '1.35×', '5.80×', '1.12×', '3.42×'];
let wheelChoice = 2;

function setGameCur(c, mode) { gameCur = c; openGame(mode); }
function getGameMin(mode) { return gameCur === 'stars' ? 1 : (mode === 'crash' ? 50 : mode === 'mines' ? 100 : 10); }
function getGameBal() { return gameCur === 'stars' ? state.stars : state.tickets; }
function updGameBal() { document.getElementById('game-bal').textContent = gameCur === 'stars' ? `⭐ ${state.stars}` : `🎟️ ${state.tickets}`; }

function mulBet(k) {
  const inp = document.getElementById('bet-in');
  if (!inp) return;
  const max = getGameBal();
  const next = k === 'max' ? max : Math.floor((Number(inp.value) || 0) * k);
  inp.value = Math.max(Number(inp.min) || 1, Math.min(max, next));
}

function closeGame() {
  clearInterval(activeTimer);
  document.getElementById('game-fullscreen').classList.add('hidden');
}

function renderBetBox(minBet, unit, btnId, btnText, fnName) {
  return `<div class="bet-panel">
    <input id="bet-in" type="number" min="${minBet}" placeholder="Мин. ставка: ${minBet} ${unit}" value="${minBet}" />
    <div class="bet-quick">
      <button onclick="mulBet(2)">×2</button>
      <button onclick="mulBet(3)">×3</button>
      <button onclick="mulBet(4)">×4</button>
      <button onclick="mulBet('max')">Макс</button>
    </div>
    <button class="gold-btn" id="${btnId}" onclick="${fnName}()">${btnText}</button>
  </div>`;
}

function openGame(mode) {
  clearInterval(activeTimer);
  document.getElementById('game-fullscreen').classList.remove('hidden');
  updGameBal();
  const minBet = getGameMin(mode);
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  const body = document.getElementById('game-body');

  const curBar = `<div class="cur-switch">
    <button class="${gameCur === 'tickets' ? 'active' : ''}" onclick="setGameCur('tickets','${mode}')">🎟️ Билеты</button>
    <button class="${gameCur === 'stars' ? 'active' : ''}" onclick="setGameCur('stars','${mode}')">⭐ Звёзды</button>
  </div>`;

  if (mode === 'crash') {
    body.innerHTML = `${curBar}
      <div class="hist-strip" id="crash-hist">${crashHist.map(h => `<span class="hist-chip ${parseFloat(h)>=3?'high':''}">${h}</span>`).join('')}</div>
      <div class="crash-arena">
        <div class="rocket-fly" id="rocket-fly">🚀</div>
        <div class="big-mult" id="crash-m">1.00×</div>
        <div class="muted" id="crash-st">Мин. ставка: ${minBet} ${unit}</div>
      </div>
      ${renderBetBox(minBet, unit, 'crash-btn', 'Запустить ракету', 'startCrash')}`;
  } else if (mode === 'mines') {
    body.innerHTML = `${curBar}
      <div class="task-row"><span>Бомб: <b id="bombs-val">5</b></span><input id="bombs-slider" type="range" min="2" max="24" value="5" oninput="updMinesSlider()" style="max-width:155px"/><span>Кэф 1-й: <b id="mines-k" style="color:var(--gold)">1.19×</b></span></div>
      <div class="mines-grid" id="mines-board">${Array(25).fill(0).map((_, i) => `<div class="mine-cell" onclick="hitMine(${i})">❓</div>`).join('')}</div>
      ${renderBetBox(minBet, unit, 'mines-btn', 'Начать игру', 'startMines')}`;
  } else if (mode === 'wheel') {
    body.innerHTML = `${curBar}
      <div class="wheel-wrap">
        <div class="wheel-ptr">▼</div>
        <div class="wheel-disc" id="wheel-disc" style="background:conic-gradient(#3b82f6 0deg 180deg, #8b5cf6 180deg 300deg, #f59e0b 300deg 360deg)"></div>
        <div class="wheel-center" id="wheel-res">×${wheelChoice}</div>
      </div>
      <div class="bet-quick">
        <button class="${wheelChoice===2?'active':''}" onclick="pickWheel(2,this)">Сектор ×2 (Синий)</button>
        <button class="${wheelChoice===3?'active':''}" onclick="pickWheel(3,this)">Сектор ×3 (Фиол.)</button>
        <button class="${wheelChoice===5?'active':''}" onclick="pickWheel(5,this)" style="grid-column:span 2">Сектор ×5 (Золотой)</button>
      </div>
      ${renderBetBox(minBet, unit, 'wheel-btn', 'Крутить барабан', 'spinWheel')}`;
  } else if (mode === 'pvp') {
    body.innerHTML = `${curBar}
      <div class="wheel-wrap">
        <div class="wheel-ptr">▼</div>
        <div class="wheel-disc" id="pvp-disc" style="background:conic-gradient(#1e293b 0deg 360deg)"></div>
        <div class="wheel-center" id="pvp-timer">15с</div>
      </div>
      <div class="muted" style="text-align:center" id="pvp-bank">Банк: 0 ${unit} • Чем больше ставка, тем больше сектор</div>
      ${renderBetBox(minBet, unit, 'pvp-btn', 'Войти в барабан', 'joinPvp')}
      <div id="pvp-players" class="list-stack"></div>`;
  }
}

/* КРАШ И МИНЫ */
let crashRun = false, crashMult = 1, crashPoint = 1.5, crashBet = 0;
function startCrash() {
  const btn = document.getElementById('crash-btn');
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  if (crashRun) {
    crashRun = false; clearInterval(activeTimer);
    const win = Math.floor(crashBet * crashMult);
    if (gameCur === 'stars') state.stars += win; else state.tickets += win;
    addLog(`Краш (${crashMult.toFixed(2)}×)`, `+${win} ${unit}`);
    saveAll(); updGameBal();
    btn.textContent = 'Запустить ракету';
    return toast(`Забрано +${win} ${unit}!`);
  }
  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  if (bet < getGameMin('crash') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('crash')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; saveAll(); updGameBal();

  crashBet = bet; crashMult = 1.00; crashRun = true;
  crashPoint = Math.random() < 0.14 ? 1.03 : +(1.18 + Math.pow(Math.random(), 2.2) * 5.5).toFixed(2);
  const rEl = document.getElementById('rocket-fly');
  rEl.textContent = '🚀';
  btn.textContent = `Забрать ${bet} ${unit}`;

  activeTimer = setInterval(() => {
    crashMult = +(crashMult + 0.04).toFixed(2);
    const shift = Math.min(45, (crashMult - 1) * 14);
    rEl.style.transform = `translate(${shift}px, -${shift * 0.7}px) rotate(-12deg)`;
    document.getElementById('crash-m').textContent = crashMult.toFixed(2) + '×';
    btn.textContent = `Забрать ${Math.floor(crashBet * crashMult)} ${unit}`;
    if (crashMult >= crashPoint) {
      crashRun = false; clearInterval(activeTimer);
      rEl.textContent = '💥'; rEl.style.transform = 'scale(1.2)';
      document.getElementById('crash-m').textContent = `💥 Улетела на ${crashPoint}×`;
      crashHist.unshift(crashPoint.toFixed(2) + '×'); crashHist.pop();
      document.getElementById('crash-hist').innerHTML = crashHist.map(h => `<span class="hist-chip ${parseFloat(h)>=3?'high':''}">${h}</span>`).join('');
      btn.textContent = 'Запустить ракету';
    }
  }, 130);
}

let mGame = null;
function updMinesSlider() {
  const b = Number(document.getElementById('bombs-slider').value);
  document.getElementById('bombs-val').textContent = b;
  document.getElementById('mines-k').textContent = +(0.95 * (25 / (25 - b))).toFixed(2) + '×';
}
function startMines() {
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  if (mGame && mGame.active && mGame.opened > 0) {
    const win = Math.floor(mGame.bet * mGame.mult);
    if (gameCur === 'stars') state.stars += win; else state.tickets += win;
    addLog(`Мины (${mGame.mult}×)`, `+${win} ${unit}`);
    mGame.active = false; saveAll(); updGameBal();
    document.getElementById('mines-btn').textContent = 'Начать игру';
    return toast(`Выигрыш +${win} ${unit}!`);
  }
  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  if (bet < getGameMin('mines') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('mines')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; saveAll(); updGameBal();

  const bombs = Number(document.getElementById('bombs-slider').value);
  const set = new Set();
  while (set.size < bombs) set.add(Math.floor(Math.random() * 25));
  mGame = { active: true, bet, bombs, set, opened: 0, mult: 1 };
  document.querySelectorAll('.mine-cell').forEach(c => { c.className = 'mine-cell'; c.textContent = '❓'; });
  document.getElementById('mines-btn').textContent = 'Выбери клетку...';
}
function hitMine(idx) {
  if (!mGame || !mGame.active) return;
  const cells = document.querySelectorAll('.mine-cell');
  if (cells[idx].classList.contains('safe')) return;
  if (mGame.set.has(idx)) {
    mGame.active = false;
    mGame.set.forEach(i => { cells[i].classList.add('boom'); cells[i].textContent = '💣'; });
    document.getElementById('mines-btn').textContent = 'Начать игру';
    return toast('Бум! Попал на мину');
  }
  cells[idx].classList.add('safe'); cells[idx].textContent = '💎';
  mGame.opened++;
  mGame.mult = +(mGame.mult * (25 / (25 - mGame.bombs - mGame.opened + 1)) * 0.96).toFixed(2);
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  document.getElementById('mines-btn').textContent = `Забрать ${Math.floor(mGame.bet * mGame.mult)} ${unit} (${mGame.mult}×)`;
}
/* === БАРАБАН РУЛЕТКА И PVP JACKPOT === */
let wheelDeg = 0;
function pickWheel(m, btn) {
  wheelChoice = m;
  document.querySelectorAll('#game-body .bet-quick button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('wheel-res').textContent = '×' + m;
}

function spinWheel() {
  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  if (bet < getGameMin('wheel') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('wheel')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; saveAll(); updGameBal();

  const hit = Math.random() < (wheelChoice === 2 ? 0.47 : wheelChoice === 3 ? 0.31 : 0.18);
  const stopAngle = hit ? (wheelChoice === 2 ? 90 : wheelChoice === 3 ? 240 : 330) : (wheelChoice === 2 ? 250 : 90);
  wheelDeg += 1440 + (360 - stopAngle);
  document.getElementById('wheel-disc').style.transform = `rotate(${wheelDeg}deg)`;
  document.getElementById('wheel-btn').disabled = true;

  setTimeout(() => {
    document.getElementById('wheel-btn').disabled = false;
    if (hit) {
      const win = bet * wheelChoice;
      if (gameCur === 'stars') state.stars += win; else state.tickets += win;
      addLog(`Барабан (×${wheelChoice})`, `+${win} ${unit}`);
      saveAll(); updGameBal();
      toast(`Победа! +${win} ${unit}`);
    } else toast('Сектор не выпал!');
  }, 3250);
}

let pvpList = [], pvpSec = 15, pvpDeg = 0;
function drawPvpWheel() {
  const total = pvpList.reduce((s, p) => s + p.bet, 0);
  let acc = 0;
  const parts = pvpList.map(p => {
    const start = acc;
    acc += (p.bet / total) * 360;
    return `${p.color} ${start.toFixed(1)}deg ${acc.toFixed(1)}deg`;
  });
  document.getElementById('pvp-disc').style.background = `conic-gradient(${parts.join(', ')})`;
}

function joinPvp() {
  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  if (bet < getGameMin('pvp') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('pvp')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; saveAll(); updGameBal();

  const colors = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6'];
  if (pvpList.length === 0) {
    pvpSec = 15;
    pvpList.push({ name: 'Бот_Alex', bet: Math.max(10, Math.floor(bet * 0.85)), color: colors[0], isMe: false });
    activeTimer = setInterval(() => {
      pvpSec--;
      document.getElementById('pvp-timer').textContent = pvpSec + 'с';
      if (pvpSec <= 0) {
        clearInterval(activeTimer);
        const total = pvpList.reduce((s, p) => s + p.bet, 0);
        let rnd = Math.random() * total, winner = pvpList[0], accDeg = 0, winCenter = 0;
        for (const p of pvpList) {
          const span = (p.bet / total) * 360;
          if (rnd <= p.bet && !winCenter) { winner = p; winCenter = accDeg + span / 2; }
          rnd -= p.bet; accDeg += span;
        }
        pvpDeg += 1440 + (360 - winCenter);
        document.getElementById('pvp-disc').style.transform = `rotate(${pvpDeg}deg)`;
        setTimeout(() => {
          if (winner.isMe) {
            if (gameCur === 'stars') state.stars += total; else state.tickets += total;
            addLog('PvP Барабан', `+${total} ${unit}`);
            saveAll(); updGameBal();
            toast(`Барабан выбрал тебя: +${total} ${unit}!`);
          } else toast(`Победил ${winner.name} (${total} ${unit})`);
          pvpList = [];
        }, 3250);
      }
    }, 1000);
  }
  pvpList.push({ name: tgUser.first_name || 'Ты', bet, color: colors[pvpList.length % colors.length], isMe: true });
  drawPvpWheel();
  const total = pvpList.reduce((s, p) => s + p.bet, 0);
  document.getElementById('pvp-bank').textContent = `Банк: ${total} ${unit} • Игроков: ${pvpList.length}`;
  document.getElementById('pvp-players').innerHTML = pvpList.map(p => `<div class="task-row"><b><i style="color:${p.color}">●</i> ${p.name}</b><span>${p.bet} ${unit} (${Math.round(p.bet / total * 100)}%)</span></div>`).join('');
}
/* === ПРОФИЛЬ, АДМИН-ПАНЕЛЬ И ЖИВАЯ ЛЕНТА LIVE === */
function renderProfile() {
  const ava = state.customAva || tgUser.photo_url || 'https://dicebear.com' + tgUser.id;
  document.getElementById('prof-ava').src = ava;
  document.getElementById('prof-name').textContent = tgUser.first_name || 'Игрок';
  document.getElementById('prof-id').textContent = tgUser.id;
  document.getElementById('prof-lang').textContent = (tgUser.language_code || 'ru').toUpperCase();
  if (isAdmin) document.getElementById('admin-open-btn').classList.remove('hidden');

  document.getElementById('history-list').innerHTML = state.history.length
    ? state.history.map(h => `<div class="task-row"><div class="task-info"><b>${h.title}</b><span>${h.time}</span></div><b>${h.delta}</b></div>`).join('')
    : '<p class="muted" style="text-align:center;padding:12px">История операций пока пуста</p>';
  renderLeaderboard('7d');
}

function switchProfTab(tab, btn) {
  document.querySelectorAll('.p-tab').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.ptab').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('ptab-' + tab).classList.add('active');
}

function changeAvatar(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { state.customAva = reader.result; saveAll(); renderProfile(); toast('Аватарка обновлена!'); };
  reader.readAsDataURL(file);
}

function renderLeaderboard(period, btn) {
  if (btn) {
    document.querySelectorAll('#ptab-top .f-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const mult = period === 'all' ? 4 : 1;
  const rows = [
    { name: 'CryptoKing', val: 14200 * mult },
    { name: 'Anna_Star', val: 11850 * mult },
    { name: tgUser.first_name || 'Ты', val: state.tickets },
    { name: 'MaxTON', val: 6400 * mult }
  ].sort((a, b) => b.val - a.val);

  document.getElementById('top-list').innerHTML = rows.map((r, i) => `
    <div class="task-row"><b>#${i + 1} ${r.name}</b><span style="color:var(--gold);font-weight:800">${r.val.toLocaleString('ru-RU')} 🎟️</span></div>
  `).join('');
}

function openSupport() {
  const url = `https://t.me{cfg.supportUser.replace('@', '')}`;
  tg?.openTelegramLink ? tg.openTelegramLink(url) : window.open(url, '_blank');
}

function openInfoModal(type) {
  const map = {
    fair: ['🛡️ Честная игра', 'Все мини-игры работают на генераторе случайных чисел с прозрачными коэффициентами и проверкой баланса перед каждым раундом.'],
    rules: ['📜 Правила StarVault', 'Запрещено использование мультиаккаунтов и ботов. Отписка от спонсорских каналов (ОП) в течение 7 дней приводит к штрафу -50 билетов.'],
    privacy: ['🔒 Конфиденциальность', 'Приложение использует только публичный Telegram ID и имя профиля для начисления наград и отправки выигранных подарков.']
  };
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>${map[type][0]}</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <p class="muted" style="font-size:13px;line-height:1.5">${map[type][1]}</p>
    <button class="gold-btn" onclick="closeModal()">Понятно</button>
  `;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function openAdminModal() {
  if (!isAdmin) return;
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>⚙️ Админ-панель StarVault</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <input id="adm-token" value="${cfg.botToken}" placeholder="Токен бота (уведомления и проверка ОП)" />
      <input id="adm-sup" value="${cfg.supportUser}" placeholder="@username для поддержки и NFT" />
      <input id="adm-ton" value="${cfg.tonWallet}" placeholder="Твой TON / GRAM кошелёк" />
      <div style="display:flex;gap:6px">
        <input id="adm-tonrate" type="number" value="${cfg.tonRate}" placeholder="1 TON = Stars" />
        <input id="adm-usd" type="number" step="0.001" value="${cfg.starUsd}" placeholder="1 Star = $" />
      </div>
      <input id="adm-btitle" value="${cfg.bannerTitle}" placeholder="Заголовок канала на Главной" />
      <input id="adm-burl" value="${cfg.bannerUrl}" placeholder="Ссылка канала бота" />
      <button class="btn-primary" onclick="saveAdminCfg()">Сохранить настройки</button>

      <div class="sec-title">Создать промокод (🎟️ или ⭐)</div>
      <div style="display:flex;gap:6px">
        <input id="pr-code" placeholder="КОД" />
        <select id="pr-type"><option value="tickets">🎟️ Билеты</option><option value="stars">⭐ Звёзды</option></select>
      </div>
      <div style="display:flex;gap:6px">
        <input id="pr-amt" type="number" placeholder="Сумма" />
        <input id="pr-uses" type="number" value="50" placeholder="Активаций" />
      </div>
      <button class="gold-btn" onclick="createPromoAdmin()">+ Добавить промокод</button>
    </div>
  `;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function saveAdminCfg() {
  cfg.botToken = document.getElementById('adm-token').value.trim();
  cfg.supportUser = document.getElementById('adm-sup').value.trim().replace('@', '');
  cfg.tonWallet = document.getElementById('adm-ton').value.trim();
  cfg.tonRate = Number(document.getElementById('adm-tonrate').value) || 40;
  cfg.starUsd = Number(document.getElementById('adm-usd').value) || 0.016;
  cfg.bannerTitle = document.getElementById('adm-btitle').value.trim();
  cfg.bannerUrl = document.getElementById('adm-burl').value.trim();
  saveAll();
  toast('Настройки сохранены!');
}

function createPromoAdmin() {
  const code = document.getElementById('pr-code').value.trim().toUpperCase();
  const type = document.getElementById('pr-type').value;
  const amount = Number(document.getElementById('pr-amt').value) || 0;
  const usesLeft = Number(document.getElementById('pr-uses').value) || 10;
  if (!code || amount <= 0) return toast('Укажи код и сумму!');
  cfg.promos.unshift({ code, type, amount, usesLeft, minAds: type === 'stars' ? 3 : 1 });
  saveAll();
  toast(`Промокод ${code} создан!`);
}

async function sendAdminNotify(text) {
  if (!cfg.botToken || !cfg.adminChatId) return;
  try {
    await fetch(`https://telegram.org{cfg.botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: cfg.adminChatId, text })
    });
  } catch (e) {}
}

function closeModal(e) {
  if (!e || e.target.id === 'modal-backdrop') {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }
}

function initLive() {
  const track = document.getElementById('live-track');
  const gifts = ['🧸', '💝', '🌹', '🎂', '🚀', '💎', '🔥', '👑'];
  const letters = ['А', 'М', 'В', 'Д', 'С', 'К', 'Р', 'И'];
  const pushDrop = (isNew = false) => {
    const ic = gifts[Math.floor(Math.random() * gifts.length)];
    const lt = letters[Math.floor(Math.random() * letters.length)];
    const div = document.createElement('div');
    div.className = 'live-item' + (isNew ? ' new' : '');
    div.innerHTML = `${ic}<small>${lt}</small>`;
    track.prepend(div);
    if (track.children.length > 9) track.lastElementChild.remove();
  };
  for (let i = 0; i < 7; i++) pushDrop(false);
  setInterval(() => {
    pushDrop(true);
    const el = document.getElementById('online-cnt');
    if (el) el.textContent = (1410 + Math.floor(Math.random() * 45)).toLocaleString('ru-RU');
  }, 3200);
}

checkDailyReset();
initLive();
renderHeader();
