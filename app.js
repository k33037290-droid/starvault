const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); }

const tgUser = tg?.initDataUnsafe?.user || { id: 8426837997, first_name: 'Кирилл', language_code: 'ru' };
const isAdmin = Number(tgUser.id) === ADMIN_ID;

let cfg = JSON.parse(localStorage.getItem('sv_cfg') || 'null') || structuredClone(DEFAULT_CFG);
let state = JSON.parse(localStorage.getItem('sv_state') || 'null') || {
  tickets: 0, stars: 0, showStars: false, adsToday: 0, gamesToday: 0,
  caseOpened: false, calClaimed: false, claimedDays: {},
  lastDate: new Date().toDateString(), lastMonth: new Date().getMonth(),
  doneOps: {}, openedOps: {}, doneDailies: {}, doneOffers: {}, usedPromos: {},
  refs: 0, refBank: 0, customAva: '', history: []
};
if (!state.claimedDays) state.claimedDays = {};

function saveAll() {
  localStorage.setItem('sv_cfg', JSON.stringify(cfg));
  localStorage.setItem('sv_state', JSON.stringify(state));
  renderHeader();
}

function checkDailyReset() {
  const now = new Date();
  if (state.lastMonth !== now.getMonth()) { state.claimedDays = {}; state.lastMonth = now.getMonth(); }
  if (state.lastDate !== now.toDateString()) {
    state.adsToday = 0; state.gamesToday = 0; state.caseOpened = false;
    state.calClaimed = false; state.doneDailies = {}; state.lastDate = now.toDateString();
  }
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2300);
}

function addLog(title, delta) {
  state.history.unshift({ title, delta, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  if (state.history.length > 40) state.history.pop();
}

function switchTab(tab, scrollTop = false) {
  closeGame(); closeModal();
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
  document.getElementById('cal-day').textContent = `Собрано: ${Object.keys(state.claimedDays).length}`;

  document.getElementById('art-ad').innerHTML = SVG_3D.ad;
  document.getElementById('art-case').innerHTML = SVG_3D.caseBox;
  document.getElementById('art-cal').innerHTML = SVG_3D.cal;
  document.getElementById('art-promo').innerHTML = SVG_3D.promo;
  document.getElementById('art-bear').innerHTML = SVG_3D.bear;

  const ban = document.getElementById('sponsor-banner');
  ban.href = cfg.bannerUrl;
  document.getElementById('banner-title').textContent = cfg.bannerTitle;
  document.getElementById('banner-sub').textContent = cfg.bannerSub;
}

function watchAd() {
  if (state.adsToday >= 15) return toast('Лимит 15 реклам на сегодня исчерпан!');
  state.adsToday++; state.tickets += 10;
  addLog('Видеореклама', '+10 🎟️'); saveAll(); toast('+10 🎟️ начислено!');
}

/* КРУТКА ЕЖЕДНЕВНОГО КЕЙСА КАК В STANDOFF 2 */
function openDailyCaseFull() {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  document.getElementById('game-body').innerHTML = `
    <div class="sec-title">🎁 Ежедневный кейс (24ч)</div>
    <div class="so2-box"><div class="so2-ptr"></div><div class="so2-track" id="so2-track"></div></div>
    <label style="display:flex;align-items:center;gap:8px;font-size:12px"><input type="checkbox" id="demo-case-chk" style="width:18px;height:18px" /> Демо режим (бесплатный тест)</label>
    <button class="gold-btn" id="case-spin-btn" onclick="spinDailyCase()">Открыть кейс (${Math.min(state.adsToday,3)}/3 рекл.)</button>`;
  buildSo2Strip(15);
}

function buildSo2Strip(winVal) {
  const pool = [
    { val: 15, cls: '', lbl: '+15 🎟️' },
    { val: 30, cls: 'r-purple', lbl: '+30 🎟️' },
    { val: 65, cls: 'r-pink', lbl: '+65 🎟️' },
    { val: 150, cls: 'r-gold', lbl: '+150 🎟️' }
  ];
  let html = '';
  for (let i = 0; i < 42; i++) {
    const it = i === 34 ? pool.find(p => p.val === winVal) : pool[Math.floor(Math.random() * 3)];
    html += `<div class="so2-item ${it.cls}"><span style="font-size:24px">${it.val >= 65 ? '🎁' : '🎟️'}</span><b style="font-size:11px;color:var(--gold)">${it.lbl}</b></div>`;
  }
  const tr = document.getElementById('so2-track');
  tr.style.transition = 'none';
  tr.style.transform = 'translateX(0px)';
  tr.innerHTML = html;
}

function spinDailyCase() {
  const isDemo = document.getElementById('demo-case-chk')?.checked;
  if (!isDemo) {
    if (state.caseOpened) return toast('Кейс уже открыт сегодня!');
    if (state.adsToday < 3) return toast(`Посмотри ещё ${3 - state.adsToday} рекл.!`);
  }
  const r = Math.random();
  const win = r < 0.65 ? 15 : r < 0.90 ? 30 : r < 0.99 ? 65 : 150;
  buildSo2Strip(win);
  const tr = document.getElementById('so2-track');
  const boxW = document.querySelector('.so2-box').offsetWidth;
  const targetX = (34 * 88) + 41 - (boxW / 2) + (Math.random() * 24 - 12);

  document.getElementById('case-spin-btn').disabled = true;
  requestAnimationFrame(() => {
    tr.style.transition = 'transform 3.8s cubic-bezier(0.1, 0.85, 0.15, 1)';
    tr.style.transform = `translateX(-${targetX}px)`;
  });

  setTimeout(() => {
    if (!isDemo) { state.caseOpened = true; state.tickets += win; addLog('Ежедневный кейс', `+${win} 🎟️`); saveAll(); }
    document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
    toast(`${isDemo ? 'Демо-выигрыш' : 'Выпало'}: +${win} 🎟️!`);
    document.getElementById('case-spin-btn').disabled = false;
  }, 3950);
}
/* === КАЛЕНДАРЬ С ЧЕСТНЫМИ ГАЛОЧКАМИ И МИШКОЙ ЗА ПОЛНЫЙ МЕСЯЦ === */
function openCalendarFull() {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  const now = new Date();
  const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  const mName = months[now.getMonth()];
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const today = now.getDate();

  let allPrevClaimed = true;
  for (let i = 1; i < days; i++) { if (!state.claimedDays[i]) { allPrevClaimed = false; break; } }

  let grid = '';
  for (let d = 1; d <= days; d++) {
    const isLast = d === days;
    const rVal = d % 7 === 0 ? 35 : (15 + Math.floor(d / 7) * 5);
    const got = !!state.claimedDays[d];
    const missed = d < today && !got;
    const isCur = d === today && !got;
    const st = got ? 'border-color:var(--green);background:rgba(31,209,121,0.18)'
      : missed ? 'border-color:rgba(255,71,87,0.4);opacity:0.55'
      : isCur ? 'border-color:var(--gold);background:rgba(255,184,0,0.22)'
      : isLast ? 'border-color:#c084fc;background:rgba(124,77,255,0.2)' : 'opacity:0.65';
    const label = got ? '✓' : missed ? '✕' : isLast ? '🧸' : '+' + rVal;
    grid += `<div class="gift-card" style="min-height:62px;padding:5px;text-align:center;${st}"><small class="muted">${d}</small><b style="color:var(--gold);font-size:12px">${label}</b></div>`;
  }

  const todayReward = today % 7 === 0 ? 35 : (15 + Math.floor(today / 7) * 5);
  const canGetBear = today === days && allPrevClaimed;

  document.getElementById('game-body').innerHTML = `
    <div class="sec-title">📅 ${mName} ${now.getFullYear()}</div>
    <p class="muted">Забирай награду каждый день (нужно 2 рекламы: ${Math.min(state.adsToday,2)}/2). Если заберёшь все дни без пропусков — ${days}-го числа получишь <b>🧸 Плюшевого мишку (15 ⭐)</b>!</p>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px">${grid}</div>
    <button class="gold-btn" onclick="claimCalendar(${today}, ${todayReward}, ${canGetBear})">
      ${state.claimedDays[today] ? 'Сегодняшняя награда получена' : canGetBear ? 'Забрать 🧸 Плюшевого мишку!' : `Забрать за ${today} число (+${todayReward} 🎟️)`}
    </button>`;
}

function claimCalendar(day, reward, isBear) {
  if (state.claimedDays[day]) return toast('Ты уже забрал награду за сегодня!');
  if (state.adsToday < 2) return toast('Посмотри минимум 2 рекламы за сегодня!');
  state.claimedDays[day] = true;
  state.calClaimed = true;
  if (isBear) {
    state.stars += 15;
    addLog('Суперприз календаря: Плюшевый мишка', '+15 ⭐');
    toast('Поздравляем! Начислено +15 ⭐ на Плюшевого мишку!');
  } else {
    state.tickets += reward;
    addLog(`Календарь (${day}-й день)`, `+${reward} 🎟️`);
    toast(`Получено +${reward} 🎟️!`);
  }
  saveAll();
  openCalendarFull();
}

function openPromoFull() {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  document.getElementById('game-body').innerHTML = `
    <div class="sec-title">🔑 Promo Case (🎟️ и ⭐)</div>
    <div class="bet-panel"><input id="promo-input" type="text" placeholder="Введи промокод..." /><button class="gold-btn" onclick="activatePromo()">Активировать</button></div>`;
}

function activatePromo() {
  const code = document.getElementById('promo-input').value.trim().toUpperCase();
  const p = cfg.promos.find(x => x.code === code && x.usesLeft > 0);
  if (!code || state.usedPromos[code] || !p) return toast('Код недействителен или уже использован!');
  if (state.adsToday < (p.minAds || 1)) return toast(`Посмотри ${p.minAds} рекл. для активации!`);
  state.usedPromos[code] = true; p.usesLeft--;
  if (p.type === 'stars') { state.stars += p.amount; addLog(`Промо ${code}`, `+${p.amount} ⭐`); toast(`+${p.amount} ⭐!`); }
  else { state.tickets += p.amount; addLog(`Промо ${code}`, `+${p.amount} 🎟️`); toast(`+${p.amount} 🎟️!`); }
  saveAll(); document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
}/* === ЗАДАНИЯ, БИРЖА И РЕФЕРАЛЫ === */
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
  state.openedOps[id] = true; saveAll(); renderTasks();
  tg?.openTelegramLink ? tg.openTelegramLink(ch.url) : window.open(ch.url, '_blank');
}

async function verifyOp(id) {
  const ch = cfg.channels.find(x => x.id === id);
  if (!ch || state.doneOps[id]) return;
  if (cfg.botToken && ch.chatId) {
    try {
      const r = await fetch(`https://telegram.org${cfg.botToken}/getChatMember?chat_id=${encodeURIComponent(ch.chatId)}&user_id=${tgUser.id}`);
      const d = await r.json();
      if (!['member', 'administrator', 'creator'].includes(d?.result?.status)) return toast('Сначала подпишись на канал!');
    } catch (e) {}
  }
  state.doneOps[id] = true; state.tickets += ch.reward;
  addLog(`Подписка: ${ch.title}`, `+${ch.reward} 🎟️`); saveAll(); renderTasks();
  toast(`+${ch.reward} 🎟️! Убери канал в Архив (отписка = -50 🎟️)`);
}

function claimDailyQuest(id) {
  const q = DAILY_QUESTS.find(x => x.id === id);
  const cur = typeof state[q.key] === 'boolean' ? (state[q.key] ? 1 : 0) : (state[q.key] || 0);
  if (state.doneDailies[id] || cur < q.target) return toast('Условие ещё не выполнено!');
  state.doneDailies[id] = true; state.tickets += q.reward;
  addLog(`Дейлик: ${q.title}`, `+${q.reward} 🎟️`); saveAll(); renderTasks();
}

function doOffer(id) {
  const of = cfg.offers.find(x => x.id === id);
  if (!of || state.doneOffers[id] || of.left <= 0) return;
  tg?.openTelegramLink ? tg.openTelegramLink(of.url) : window.open(of.url, '_blank');
  state.doneOffers[id] = true; of.left--; state.tickets += of.reward;
  addLog(`Оффер: ${of.title}`, `+${of.reward} 🎟️`); saveAll(); renderTasks();
}

function openCreateOffer() {
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>📢 Разместить задание</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <p class="muted" style="margin-bottom:8px">${isAdmin ? 'Режим владельца: БЕСПЛАТНО (0 ⭐)' : '100% оплаты в Stars ⭐ идёт владельцу бота'}</p>
    <div style="display:flex;flex-direction:column;gap:8px">
      <input id="of-title" placeholder="Название задания" />
      <input id="of-url" placeholder="Ссылка https://t.me..." />
      <input id="of-cnt" type="number" value="100" min="20" oninput="document.getElementById('of-cost-box').innerHTML='К оплате: <b>'+(isAdmin?0:Math.ceil((Number(this.value)||20)/10))+' ⭐</b>'" />
      <div class="warn-box" id="of-cost-box">К оплате: <b>${isAdmin ? '0 ⭐' : '10 ⭐'}</b></div>
      <button class="gold-btn" onclick="submitOffer()">Опубликовать</button>
    </div>`;
  document.getElementById('modal-backdrop').classList.remove('hidden');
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
    addLog(`Реклама на бирже (${cnt} шт.)`, `-${cost} ⭐`);
    sendAdminNotify(`📢 Заказ рекламы: ${cost} ⭐ от ${tgUser.id}\n${url}`);
  }
  saveAll(); renderTasks(); closeModal(); toast('Задание добавлено!');
}

function inviteFriend() {
  const link = 'https://t.me' + '/share/url?url=' + encodeURIComponent('https://t.me' + '/StarVaultBot?start=' + tgUser.id);
  tg?.openTelegramLink ? tg.openTelegramLink(link) : window.open(link, '_blank');
}
function copyRefLink() { navigator.clipboard?.writeText('https://t.me' + '/StarVaultBot?start=' + tgUser.id); toast('Ссылка скопирована!'); }
function claimRefBank() { if (state.refBank <= 0) return toast('Копилка пуста'); state.tickets += state.refBank; state.refBank = 0; saveAll(); renderTasks(); }
/* === 3D-ПОДАРКИ И КОШЕЛЁК === */
function renderGifts(cat, btn) {
  if (btn) { document.querySelectorAll('#view-gifts .f-chip').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
  const list = cat === 'all' ? GIFTS_CATALOG : GIFTS_CATALOG.filter(g => g.cat === cat);
  document.getElementById('gifts-grid').innerHTML = list.map(g => `
    <div class="gift-card ${g.cat === 'nft' ? 'nft' : g.cat === 'premium' ? 'prem' : ''}" onclick="openGiftModal('${g.id}')">
      ${g.cat === 'nft' ? '<span class="nft-ribbon">маркет</span>' : ''}
      <div class="art-3d" style="margin:4px 0">${g.svg}</div>
      <div><div class="gift-name">${g.name}</div><div class="gift-price">⭐ ${g.stars}</div></div>
    </div>`).join('');
}

function openGiftModal(id) {
  const g = GIFTS_CATALOG.find(x => x.id === id);
  const usd = (g.stars * cfg.starUsd).toFixed(2);
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>${g.name}</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <div style="text-align:center;padding:8px 0"><div class="art-3d" style="transform:scale(1.35);margin:12px 0">${g.svg}</div><h3 style="color:var(--gold)">⭐ ${g.stars} ${g.cat !== 'base' ? `<small class="muted">(≈ $${usd})</small>` : ''}</h3></div>
    <input id="gift-target" placeholder="@username получателя" value="${tgUser.username ? '@' + tgUser.username : ''}" />
    <button class="gold-btn" onclick="orderGift('${g.id}')">Вывести за ${g.stars} ⭐</button>`;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function orderGift(id) {
  const g = GIFTS_CATALOG.find(x => x.id === id);
  const target = document.getElementById('gift-target').value.trim();
  if (!target) return toast('Укажи @username!');
  if (state.stars < g.stars) return toast(`Нужно ${g.stars} ⭐ (обменяй билеты в Кошельке)`);
  state.stars -= g.stars; addLog(`Вывод: ${g.name} (${target})`, `-${g.stars} ⭐`); saveAll();
  sendAdminNotify(`🎁 ВЫВОД: ${g.name} (${g.stars} ⭐) для ${target} от ID ${tgUser.id}`);
  closeModal(); toast('Заявка отправлена!');
}

function openWallet(tab = 'exchange') {
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>Кошелёк • ⭐ ${state.stars} | 🎟️ ${state.tickets}</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <div class="filter-bar">
      <button class="f-chip ${tab === 'exchange' ? 'active' : ''}" onclick="openWallet('exchange')">Обменник</button>
      <button class="f-chip ${tab === 'stars' ? 'active' : ''}" onclick="openWallet('stars')">Звёзды</button>
      <button class="f-chip ${tab === 'ton' ? 'active' : ''}" onclick="openWallet('ton')">TON +10%</button>
      <button class="f-chip ${tab === 'nft' ? 'active' : ''}" onclick="openWallet('nft')">Подарки</button>
    </div><div id="wallet-body"></div>`;
  const wb = document.getElementById('wallet-body');
  if (tab === 'exchange') {
    wb.innerHTML = `<p class="muted" style="margin-bottom:6px">Курс: <b>${cfg.ticketPerStar} 🎟️ = 1 ⭐</b></p>
      <input id="ex-tickets" type="number" value="300" step="300" min="300" oninput="document.getElementById('ex-prev').innerHTML='Получите: <b>'+Math.floor((Number(this.value)||0)/cfg.ticketPerStar)+' ⭐</b>'" />
      <div class="filter-bar" style="margin-top:6px">
        <button class="f-chip" onclick="setExVal(300)">300</button><button class="f-chip" onclick="setExVal(1500)">1500</button>
        <button class="f-chip" onclick="setExVal(4500)">4500</button><button class="f-chip" onclick="setExVal(Math.floor(state.tickets/300)*300)">Макс</button>
      </div><div class="warn-box" id="ex-prev">Получите: <b>1 ⭐</b></div><button class="gold-btn" onclick="doExchange()">Обменять на ⭐</button>`;
  } else if (tab === 'stars') {
    wb.innerHTML = `<input type="number" value="500" /><button class="gold-btn" onclick="toast('Оплата Stars скоро будет подключена!')">Пополнить звёздами</button>`;
  } else if (tab === 'ton') {
    wb.innerHTML = `<p class="muted" style="margin-bottom:6px">TON • GRAM (+10% бонус)</p><input type="number" value="0.5" step="0.1" oninput="document.getElementById('ton-res').innerHTML='Получите: <b>⭐ '+Math.floor((Number(this.value)||0)*cfg.tonRate*1.1)+'</b>'" /><div class="warn-box" id="ton-res">Получите: <b>⭐ ${Math.floor(0.5 * cfg.tonRate * 1.1)}</b></div><button class="gold-btn" onclick="toast('Оплата TON / GRAM скоро будет подключена!')">Пополнить в TON / GRAM</button>`;
  } else {
    wb.innerHTML = `<div class="warn-box">⚠️ Принимаются <b>только коллекционные NFT-подарки</b>. Обычные подарки не начисляются.</div><p class="muted">Отправьте NFT-подарок на @${cfg.supportUser}</p><button class="gold-btn" onclick="openSupport()">Открыть @${cfg.supportUser}</button>`;
  }
  document.getElementById('modal-backdrop').classList.remove('hidden');
}
function setExVal(v) { document.getElementById('ex-tickets').value = v; document.getElementById('ex-prev').innerHTML = `Получите: <b>${Math.floor(v / cfg.ticketPerStar)} ⭐</b>`; }
function doExchange() {
  const stars = Math.floor((Number(document.getElementById('ex-tickets').value) || 0) / cfg.ticketPerStar);
  const spent = stars * cfg.ticketPerStar;
  if (stars <= 0 || state.tickets < spent) return toast(`Минимум ${cfg.ticketPerStar} 🎟️!`);
  state.tickets -= spent; state.stars += stars; addLog(`Обмен (${spent} 🎟️)`, `+${stars} ⭐`); saveAll(); closeModal(); toast(`+${stars} ⭐!`);
}
/* === ИГРЫ: КАРКАС И КРАШ (КАРДИОГРАММА) === */
let gameCur = 'tickets';
let activeTimer = null;
let crashHist = ['2.42×', '1.39×', '1.43×', '1.91×', '3.88×'];
let dblChoice = 'red';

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
  crashState.run = false;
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
  crashState.run = false;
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
      <div class="hist-strip" id="crash-hist">${crashHist.map(h => `<span class="hist-chip ${parseFloat(h)>=2?'high':''}">${h}</span>`).join('')}</div>
      <div class="ecg-box">
        <canvas id="ecg-canvas" width="420" height="185"></canvas>
        <div id="ecg-won" class="ecg-won-tag hidden"></div>
        <div class="ecg-mult" id="crash-m">1.00×</div>
      </div>
      ${renderBetBox(minBet, unit, 'crash-btn', 'Поставить', 'startCrash')}`;
  } else if (mode === 'mines') {
    body.innerHTML = `${curBar}
      <div class="mines-top"><span id="m-cur" style="color:var(--muted)">×0.00</span><span>→</span><span id="m-next" style="color:#4ade80">×1.13</span></div>
      <div class="mines-grid" id="mines-board">${Array(25).fill(0).map((_, i) => `<div class="mine-cell" onclick="hitMine(${i})"></div>`).join('')}</div>
      <div class="task-row"><span>КОЛИЧЕСТВО МИН</span><input id="bombs-slider" type="range" min="2" max="24" value="3" oninput="updMinesSlider()" style="max-width:150px"/><b id="bombs-val" style="color:#38bdf8">3</b></div>
      ${renderBetBox(minBet, unit, 'mines-btn', 'Начать игру', 'startMines')}`;
  } else if (mode === 'wheel') {
    body.innerHTML = `${curBar}
      <div class="wheel-wrap">
        <div class="wheel-ptr">▼</div>
        <div class="wheel-disc" id="wheel-disc" style="background:conic-gradient(#10b981 0deg 24deg, #ef4444 24deg 48deg, #1e293b 48deg 72deg, #ef4444 72deg 96deg, #1e293b 96deg 120deg, #ef4444 120deg 144deg, #1e293b 144deg 168deg, #ef4444 168deg 192deg, #1e293b 192deg 216deg, #ef4444 216deg 240deg, #1e293b 240deg 264deg, #ef4444 264deg 288deg, #1e293b 288deg 312deg, #ef4444 312deg 336deg, #1e293b 336deg 360deg)"></div>
        <div class="wheel-center" id="wheel-res">×2</div>
      </div>
      <div class="dbl-btns">
        <button class="dbl-btn dbl-red active" onclick="pickDbl('red',this)">Красный ×2</button>
        <button class="dbl-btn dbl-blk" onclick="pickDbl('blk',this)">Чёрный ×2</button>
        <button class="dbl-btn dbl-grn" onclick="pickDbl('grn',this)">Зелёный 0 • ×14</button>
      </div>
      ${renderBetBox(minBet, unit, 'wheel-btn', 'Поставить в Double', 'spinWheel')}`;
  } else if (mode === 'pvp') {
    body.innerHTML = `${curBar}
      <div class="wheel-wrap">
        <div class="wheel-ptr">▼</div>
        <div class="wheel-disc" id="pvp-disc" style="background:conic-gradient(#1e293b 0deg 360deg)"><div id="pvp-pins"></div></div>
        <div class="wheel-center" id="pvp-timer">15с</div>
      </div>
      <div class="muted" style="text-align:center" id="pvp-bank">Банк: 0 ${unit} • Макс. 1 ставка за раунд</div>
      ${renderBetBox(minBet, unit, 'pvp-btn', 'Войти в барабан (1 раз)', 'joinPvp')}
      <div id="pvp-players" class="list-stack"></div>`;
  }
}

let crashState = { run: false, cashed: false, mult: 1, point: 1.5, bet: 0, pts: [] };
function startCrash() {
  const btn = document.getElementById('crash-btn');
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';

  if (crashState.run && !crashState.cashed) {
    crashState.cashed = true;
    const win = Math.floor(crashState.bet * crashState.mult);
    if (gameCur === 'stars') state.stars += win; else state.tickets += win;
    addLog(`Краш (${crashState.mult.toFixed(2)}×)`, `+${win} ${unit}`);
    saveAll(); updGameBal();
    const tag = document.getElementById('ecg-won');
    tag.textContent = `Забрано +${win} ${unit} (${crashState.mult.toFixed(2)}×)`;
    tag.classList.remove('hidden');
    btn.disabled = true;
    btn.textContent = 'Ждём конца полёта...';
    return toast(`Выигрыш +${win} ${unit} зафиксирован!`);
  }
  if (crashState.run) return;

  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  if (bet < getGameMin('crash') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('crash')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; saveAll(); updGameBal();

  crashState = {
    run: true, cashed: false, mult: 1.00, bet, pts: [],
    point: Math.random() < 0.14 ? 1.04 : +(1.20 + Math.pow(Math.random(), 2.1) * 5.8).toFixed(2)
  };
  document.getElementById('ecg-won').classList.add('hidden');
  const mEl = document.getElementById('crash-m');
  mEl.classList.remove('boom');
  btn.disabled = false;
  btn.textContent = `Забрать ${bet} ${unit}`;

  const canvas = document.getElementById('ecg-canvas');
  const ctx = canvas.getContext('2d');
  let tick = 0;

  activeTimer = setInterval(() => {
    tick++;
    crashState.mult = +(crashState.mult + 0.03).toFixed(2);
    mEl.textContent = crashState.mult.toFixed(2) + '×';
    if (!crashState.cashed) btn.textContent = `Забрать ${Math.floor(crashState.bet * crashState.mult)} ${unit}`;

    const baseY = 145 - Math.min(115, (crashState.mult - 1) * 26);
    const pulse = tick % 9 === 0 ? -24 : tick % 9 === 1 ? 18 : 0;
    crashState.pts.push(baseY + pulse);
    if (crashState.pts.length > 55) crashState.pts.shift();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = crashState.mult >= crashState.point ? '#f87171' : '#4ade80';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.beginPath();
    crashState.pts.forEach((y, i) => {
      const x = (i / 54) * (canvas.width - 24) + 12;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    if (crashState.mult >= crashState.point) {
      crashState.run = false; clearInterval(activeTimer);
      mEl.classList.add('boom');
      mEl.textContent = `💥 ${crashState.point.toFixed(2)}×`;
      crashHist.unshift(crashState.point.toFixed(2) + '×'); crashHist.pop();
      document.getElementById('crash-hist').innerHTML = crashHist.map(h => `<span class="hist-chip ${parseFloat(h)>=2?'high':''}">${h}</span>`).join('');
      btn.disabled = false;
      btn.textContent = 'Поставить';
    }
  }, 110);
}
/* === МИНЫ 5x5, DOUBLE И PVP JACKPOT С АВАТАРКАМИ === */
let mGame = null;
function updMinesSlider() {
  const b = Number(document.getElementById('bombs-slider').value);
  document.getElementById('bombs-val').textContent = b;
  document.getElementById('m-next').textContent = '×' + +(0.96 * (25 / (25 - b))).toFixed(2);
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
  document.getElementById('m-cur').textContent = '×1.00';
  document.querySelectorAll('.mine-cell').forEach(c => { c.className = 'mine-cell'; c.textContent = ''; });
  document.getElementById('mines-btn').textContent = 'Открой плитку...';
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
  const nextM = +(mGame.mult * (25 / Math.max(1, 25 - mGame.bombs - mGame.opened)) * 0.96).toFixed(2);
  document.getElementById('m-cur').textContent = '×' + mGame.mult;
  document.getElementById('m-next').textContent = '×' + nextM;
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  document.getElementById('mines-btn').textContent = `Забрать ${Math.floor(mGame.bet * mGame.mult)} ${unit}`;
}

/* DOUBLE (x2 / x14) */
let dblDeg = 0;
function pickDbl(c, btn) {
  dblChoice = c;
  document.querySelectorAll('.dbl-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('wheel-res').textContent = c === 'grn' ? '×14' : '×2';
}

function spinWheel() {
  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  if (bet < getGameMin('wheel') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('wheel')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; saveAll(); updGameBal();

  const sector = Math.floor(Math.random() * 15); // 0 = grn, odd = red, even = blk
  const resColor = sector === 0 ? 'grn' : (sector % 2 === 1 ? 'red' : 'blk');
  const stopAngle = sector * 24 + 12;
  dblDeg += 1440 + (360 - stopAngle);
  document.getElementById('wheel-disc').style.transform = `rotate(${dblDeg}deg)`;
  document.getElementById('wheel-btn').disabled = true;

  setTimeout(() => {
    document.getElementById('wheel-btn').disabled = false;
    if (resColor === dblChoice) {
      const mult = dblChoice === 'grn' ? 14 : 2;
      const win = bet * mult;
      if (gameCur === 'stars') state.stars += win; else state.tickets += win;
      addLog(`Double (×${mult})`, `+${win} ${unit}`);
      saveAll(); updGameBal();
      toast(`Победа в Double! +${win} ${unit}`);
    } else toast(`Выпал сектор #${sector}`);
  }, 3350);
}

/* PVP JACKPOT С АВАТАРКАМИ И 1 СТАВКОЙ ЗА РАУНД */
let pvpList = [], pvpSec = 15, pvpDeg = 0, pvpJoined = false;
function drawPvpWheel() {
  const total = pvpList.reduce((s, p) => s + p.bet, 0);
  let acc = 0, pins = '';
  const parts = pvpList.map(p => {
    const start = acc;
    const span = (p.bet / total) * 360;
    acc += span;
    const midRad = ((start + span / 2 - 90) * Math.PI) / 180;
    const px = 50 + 34 * Math.cos(midRad);
    const py = 50 + 34 * Math.sin(midRad);
    pins += `<img class="pvp-ava-pin" src="${p.ava}" style="left:${px}%;top:${py}%" />`;
    return `${p.color} ${start.toFixed(1)}deg ${acc.toFixed(1)}deg`;
  });
  document.getElementById('pvp-disc').style.background = `conic-gradient(${parts.join(', ')})`;
  document.getElementById('pvp-pins').innerHTML = pins;
}

function joinPvp() {
  if (pvpJoined) return toast('Ты уже сделал ставку в этом раунде!');
  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  if (bet < getGameMin('pvp') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('pvp')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; saveAll(); updGameBal();

  pvpJoined = true;
  document.getElementById('pvp-btn').disabled = true;
  document.getElementById('pvp-btn').textContent = 'Ставка принята • Ждём розыгрыш';

  const colors = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b'];
  const myAva = state.customAva || tgUser.photo_url || 'https://dicebear.com' + tgUser.id;

  if (pvpList.length === 0) {
    pvpSec = 15;
    pvpList.push({ name: 'Бот_Alex', bet: Math.max(10, Math.floor(bet * 0.85)), color: colors[0], ava: 'https://dicebear.com', isMe: false });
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
          pvpList = []; pvpJoined = false;
          const btn = document.getElementById('pvp-btn');
          if (btn) { btn.disabled = false; btn.textContent = 'Войти в барабан (1 раз)'; }
        }, 3350);
      }
    }, 1000);
  }
  pvpList.push({ name: tgUser.first_name || 'Ты', bet, color: colors[pvpList.length % colors.length], ava: myAva, isMe: true });
  drawPvpWheel();
  const total = pvpList.reduce((s, p) => s + p.bet, 0);
  document.getElementById('pvp-bank').textContent = `Банк: ${total} ${unit} • Игроков: ${pvpList.length}`;
  document.getElementById('pvp-players').innerHTML = pvpList.map(p => `<div class="task-row"><b><i style="color:${p.color}">●</i> ${p.name}</b><span>${p.bet} ${unit} (${Math.round(p.bet / total * 100)}%)</span></div>`).join('');
}/* === ПРОФИЛЬ, АДМИН-ПАНЕЛЬ И ЖИВАЯ ЛЕНТА LIVE === */
function renderProfile() {
  const ava = state.customAva || tgUser.photo_url || 'https://dicebear.com' + tgUser.id;
  document.getElementById('prof-ava').src = ava;
  document.getElementById('prof-name').textContent = tgUser.first_name || 'Игрок';
  document.getElementById('prof-id').textContent = tgUser.id;
  document.getElementById('prof-lang').textContent = (tgUser.language_code || 'ru').toUpperCase();
  const refEl = document.getElementById('prof-refs');
  if (refEl) refEl.textContent = state.refs;
  if (isAdmin) document.getElementById('admin-open-btn').classList.remove('hidden');

  document.getElementById('history-list').innerHTML = state.history.length
    ? state.history.map(h => `<div class="task-row"><div class="task-info"><b>${h.title}</b><span>${h.time}</span></div><b>${h.delta}</b></div>`).join('')
    : '<p class="muted" style="text-align:center;padding:12px">История операций пока пуста</p>';
  renderLeaderboard('7d');
}

function activateProfPromo() {
  const inp = document.getElementById('prof-promo-in');
  const code = inp.value.trim().toUpperCase();
  const p = cfg.promos.find(x => x.code === code && x.usesLeft > 0);
  if (!code || state.usedPromos[code] || !p) return toast('Код недействителен или уже использован!');
  if (state.adsToday < (p.minAds || 1)) return toast(`Посмотри ${p.minAds} рекл. для активации!`);
  state.usedPromos[code] = true; p.usesLeft--;
  if (p.type === 'stars') { state.stars += p.amount; addLog(`Промо ${code}`, `+${p.amount} ⭐`); toast(`+${p.amount} ⭐!`); }
  else { state.tickets += p.amount; addLog(`Промо ${code}`, `+${p.amount} 🎟️`); toast(`+${p.amount} 🎟️!`); }
  inp.value = ''; saveAll();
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
  const raw = (cfg.supportUser || '').replace('@', '').trim();
  if (!raw || raw === 'StarVaultSupport') {
    if (isAdmin) { openAdminModal(); return toast('Впиши свой @username в Админ-панели!'); }
  }
  const url = 'https://t.me' + '/' + raw;
  if (tg && tg.openTelegramLink) tg.openTelegramLink(url);
  else window.open(url, '_blank');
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
      <input id="adm-sup" value="${cfg.supportUser}" placeholder="Твой @username для сотрудничества и NFT" />
      <input id="adm-ton" value="${cfg.tonWallet}" placeholder="Твой TON / GRAM кошелёк" />
      <div style="display:flex;gap:6px">
        <input id="adm-tonrate" type="number" value="${cfg.tonRate}" placeholder="1 TON = Stars" />
        <input id="adm-usd" type="number" step="0.001" value="${cfg.starUsd}" placeholder="1 Star = $" />
      </div>
      <input id="adm-btitle" value="${cfg.bannerTitle}" placeholder="Заголовок канала на Главной" />
      <input id="adm-burl" value="${cfg.bannerUrl}" placeholder="Ссылка официального канала бота" />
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
    await fetch('https://telegram.org' + '/bot' + cfg.botToken + '/sendMessage', {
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
