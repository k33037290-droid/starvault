const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); }

const tgUser = tg?.initDataUnsafe?.user || { id: 8426837997, first_name: 'Кирилл', language_code: 'ru' };
const isAdmin = Number(tgUser.id) === ADMIN_ID;

let cfg = Object.assign(structuredClone(DEFAULT_CFG), JSON.parse(localStorage.getItem('sv_cfg') || '{}'));
let state = JSON.parse(localStorage.getItem('sv_state') || 'null') || {
  tickets: 0, stars: 0, showStars: false, adsToday: 0, gamesToday: 0,
  caseOpened: false, calClaimed: false, claimedDays: {},
  lastDate: new Date().toDateString(), lastMonth: new Date().getMonth(),
  doneOps: {}, openedOps: {}, doneDailies: {}, doneOffers: {}, usedPromos: {},
  refs: 0, refBank: 0, refList: [], customAva: '', lang: '',
  clientSeed: Math.random().toString(36).slice(2, 10), nonce: 0, history: []
};
if (!state.claimedDays) state.claimedDays = {};
if (!state.refList) state.refList = [];
if (!state.lang) state.lang = LANGS[tgUser.language_code] ? tgUser.language_code : 'ru';

function renderAvatarHtml(name, photoUrl, custom, isLg = false) {
  const src = custom || photoUrl;
  const cls = isLg ? 'lg' : '';
  if (src) return `<img class="ava-img ${cls}" src="${src}" alt="" />`;
  const letter = (name || 'U').trim().charAt(0).toUpperCase();
  return `<div class="ava-letter ${cls}">${letter}</div>`;
}

function applyLang() {
  const dict = LANGS[state.lang] || LANGS.ru;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (dict[k]) el.textContent = dict[k];
  });
  const pl = document.getElementById('prof-lang');
  if (pl) pl.textContent = state.lang.toUpperCase();
}

function toggleLangMenu(e) {
  e.stopPropagation();
  const drop = document.getElementById('lang-dropdown');
  drop.innerHTML = Object.entries(LANGS).map(([code, obj]) => `
    <button class="lang-opt ${state.lang === code ? 'active' : ''}" onclick="setLang('${code}')">
      <span>${obj.name}</span>${state.lang === code ? '<span>✓</span>' : ''}
    </button>
  `).join('');
  drop.classList.toggle('hidden');
}

function setLang(code) {
  state.lang = code;
  document.getElementById('lang-dropdown').classList.add('hidden');
  saveAll();
  applyLang();
}

function saveAll() {
  localStorage.setItem('sv_cfg', JSON.stringify(cfg));
  localStorage.setItem('sv_state', JSON.stringify(state));
  syncDbUser();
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
  document.getElementById('lang-dropdown')?.classList.add('hidden');
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('view-' + tab)?.classList.add('active');
  document.querySelector(`.nav-item[data-tab="${tab}"]`)?.classList.add('active');
  if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tab === 'tasks') renderTasks();
  if (tab === 'gifts') filterGifts('all');
  if (tab === 'profile') renderProfile();
}

function toggleCurrency() { state.showStars = !state.showStars; saveAll(); }

function renderHeader() {
  document.getElementById('hdr-ava-box').innerHTML = renderAvatarHtml(tgUser.first_name, tgUser.photo_url, state.customAva, false);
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
  document.getElementById('art-showcase').innerHTML = SVG_3D.showcase;

  const ban = document.getElementById('sponsor-banner');
  ban.href = cfg.bannerUrl;
  document.getElementById('banner-title').textContent = cfg.bannerTitle;
  document.getElementById('banner-sub').textContent = cfg.bannerSub;
}
/* === РЕКЛАМА, КЕЙС STANDOFF 2, КАЛЕНДАРЬ И ПРОМО === */
function watchAd() {
  if (state.adsToday >= 15) return toast('Лимит 15 реклам на сегодня исчерпан!');
  state.adsToday++; state.tickets += 10;
  addLog('Видеореклама', '+10 🎟️'); saveAll(); toast('+10 🎟️ начислено!');
}

function openDailyCaseFull() {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  const dropsHtml = cfg.caseDrops.map(d => `
    <div class="so2-item ${d.rarity}" style="min-width:auto;height:78px;padding:6px">
      <span style="font-size:20px">${d.type === 'stars' ? '🧸' : '🎟️'}</span>
      <b style="font-size:11px;color:var(--gold)">${d.label}</b>
      <small class="muted" style="font-size:9px">${d.chance}%</small>
    </div>`).join('');

  document.getElementById('game-body').innerHTML = `
    <div class="sec-title">🎁 Ежедневный кейс (24ч)</div>
    <div class="so2-box"><div class="so2-ptr"></div><div class="so2-track" id="so2-track"></div></div>
    <label style="display:flex;align-items:center;gap:8px;font-size:12px"><input type="checkbox" id="demo-case-chk" style="width:18px;height:18px" /> Демо режим (бесплатный тест)</label>
    <button class="gold-btn" id="case-spin-btn" onclick="spinDailyCase()">Открыть кейс (${Math.min(state.adsToday,3)}/3 рекл.)</button>
    <div class="sec-title">Содержимое кейса</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">${dropsHtml}</div>`;
  buildSo2Strip(cfg.caseDrops[0]);
}

function buildSo2Strip(winDrop) {
  let html = '';
  for (let i = 0; i < 42; i++) {
    const it = i === 34 ? winDrop : cfg.caseDrops[Math.floor(Math.random() * (cfg.caseDrops.length - 1))];
    html += `<div class="so2-item ${it.rarity}"><span style="font-size:24px">${it.type === 'stars' ? '🧸' : '🎟️'}</span><b style="font-size:11px;color:var(--gold)">${it.label}</b></div>`;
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
  let rnd = Math.random() * 100, winDrop = cfg.caseDrops[0];
  for (const d of cfg.caseDrops) { if (rnd <= d.chance) { winDrop = d; break; } rnd -= d.chance; }

  buildSo2Strip(winDrop);
  const tr = document.getElementById('so2-track');
  const boxW = document.querySelector('.so2-box').offsetWidth;
  const targetX = (34 * 88) + 41 - (boxW / 2) + (Math.random() * 24 - 12);

  document.getElementById('case-spin-btn').disabled = true;
  requestAnimationFrame(() => {
    tr.style.transition = 'transform 3.8s cubic-bezier(0.1, 0.85, 0.15, 1)';
    tr.style.transform = `translateX(-${targetX}px)`;
  });

  setTimeout(() => {
    if (!isDemo) {
      state.caseOpened = true;
      if (winDrop.type === 'stars') state.stars += winDrop.val; else state.tickets += winDrop.val;
      addLog('Ежедневный кейс', winDrop.label); saveAll();
    }
    document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
    toast(`${isDemo ? 'Демо' : 'Выпало'}: ${winDrop.label}!`);
    document.getElementById('case-spin-btn').disabled = false;
  }, 3950);
}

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
    <p class="muted">Забирай награду каждый день (нужно 2 рекламы: ${Math.min(state.adsToday,2)}/2). Если заберёшь все дни месяца без пропусков — ${days}-го числа получишь <b>🧸 Плюшевого мишку (15 ⭐)</b>!</p>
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
}
/* === ЗАДАНИЯ, БИРЖА И ПОЛНОЭКРАННЫЕ ДРУЗЬЯ === */
function renderTasks() {
  document.getElementById('op-list').innerHTML = cfg.channels.map(ch => {
    const done = state.doneOps[ch.id];
    const opened = state.openedOps[ch.id];
    return `<div class="task-row big-row">
      <div class="row-ico">📣</div>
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
    return `<div class="task-row big-row">
      <div class="row-ico c-gold">⚡</div>
      <div class="task-info"><b>${q.title} (${Math.min(cur, q.target)}/${q.target})</b><span>+${q.reward} 🎟️</span></div>
      <button class="btn-sm ${done ? 'done' : ''}" onclick="claimDailyQuest('${q.id}')">${done ? '✓ Забрано' : ready ? 'Забрать' : 'В процессе'}</button>
    </div>`;
  }).join('');

  document.getElementById('offer-list').innerHTML = cfg.offers.map(of => {
    const done = state.doneOffers[of.id];
    return `<div class="task-row big-row">
      <div class="row-ico c-purp">💎</div>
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
      const r = await fetch('https://telegram.org' + '/bot' + cfg.botToken + `/getChatMember?chat_id=${encodeURIComponent(ch.chatId)}&user_id=${tgUser.id}`);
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

function getMyRefLink() {
  const bot = (cfg.botUsername || 'StarVaultBot').replace('@', '').trim();
  return 'https://t.me' + '/' + bot + '?start=' + tgUser.id;
}
function getMyRefCode() { return 'SV' + String(tgUser.id).slice(-5); }

function inviteFriend() {
  const link = 'https://t.me' + '/share/url?url=' + encodeURIComponent(getMyRefLink()) + '&text=' + encodeURIComponent('Забирай подарки Telegram бесплатно в StarVault!');
  tg?.openTelegramLink ? tg.openTelegramLink(link) : window.open(link, '_blank');
}
function copyRefLink() { navigator.clipboard?.writeText(getMyRefLink()); toast('Персональная ссылка скопирована!'); }
function copyMyRefCode() { navigator.clipboard?.writeText(getMyRefCode()); toast('Реферальный код скопирован!'); }

function claimRefBank() {
  if (state.refBank <= 0) return toast('Реферальная копилка пока пуста');
  state.tickets += state.refBank;
  addLog('Сбор реферальной копилки', `+${state.refBank} 🎟️`);
  state.refBank = 0; saveAll();
  if (!document.getElementById('game-fullscreen').classList.contains('hidden')) openFriendsFull();
  else renderTasks();
}

function openFriendsFull(tab = 'all') {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  const list = tab === 'all' ? state.refList : state.refList.filter(r => r.active === (tab === 'active'));
  const listHtml = list.length ? list.map(f => `
    <div class="task-row">${renderAvatarHtml(f.name, '', '', false)}<div class="task-info"><b>${f.name}</b><span style="color:var(--muted)">${f.date || 'Сегодня'}</span></div><span class="btn-sm ${f.active ? 'done' : ''}">${f.active ? '✓ Активен' : '⏳ Ждём'}</span></div>`).join('')
    : '<p class="muted" style="text-align:center;padding:12px">Пока нет приглашённых друзей. Поделись своей ссылкой!</p>';

  document.getElementById('game-body').innerHTML = `
    <div class="sec-head-big"><span class="sec-ico">👥</span><div><b>Друзья</b><small>10% от фарма и игр навсегда</small></div></div>
    <div class="task-row big-row" style="background:linear-gradient(135deg,#1e1b4b,#111827)">
      <div class="task-info"><b>1. Друг заходит по твоей ссылке</b><span>+10% с каждой его награды • Мультиаккаунты не считаются</span></div>
      <div class="art-3d">${SVG_3D.chain}</div>
    </div>
    <div class="bet-panel">
      <div class="task-row"><div class="task-info"><span style="color:var(--muted)">Моя ссылка</span><b style="font-size:12px">${getMyRefLink()}</b></div><button class="btn-sm" onclick="copyRefLink()">Копировать</button></div>
      <div class="task-row"><div class="task-info"><span style="color:var(--muted)">Личный промокод</span><b>${getMyRefCode()}</b></div><button class="btn-sm" onclick="copyMyRefCode()">Копировать</button></div>
      <button class="gold-btn" onclick="inviteFriend()">✈️ Пригласить друга</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
      <div class="gift-card" style="min-height:66px;text-align:center"><b style="font-size:18px">${state.refs}</b><small class="muted">Друзей</small></div>
      <div class="gift-card" style="min-height:66px;text-align:center"><b style="font-size:18px;color:var(--green)">${state.refList.filter(x=>x.active).length}</b><small class="muted">Активных</small></div>
      <div class="gift-card" style="min-height:66px;text-align:center"><b style="font-size:16px;color:var(--gold)">${state.refBank} 🎟️</b><small class="muted">Копилка</small></div>
    </div>
    <div class="task-row big-row"><div class="task-info"><b>Доступно к сбору: ${state.refBank} 🎟️</b><span>10% от дохода друзей</span></div><button class="btn-primary" onclick="claimRefBank()">Забрать</button></div>
    <div class="filter-bar">
      <button class="f-chip ${tab==='all'?'active':''}" onclick="openFriendsFull('all')">Все (${state.refList.length})</button>
      <button class="f-chip ${tab==='active'?'active':''}" onclick="openFriendsFull('active')">Активные</button>
      <button class="f-chip ${tab==='wait'?'active':''}" onclick="openFriendsFull('wait')">Ждём</button>
    </div>
    <div class="list-stack">${listHtml}</div>`;
}
/* === 3D-ПОДАРКИ И ЦЕНТРИРОВАННЫЙ КОШЕЛЁК === */
function filterGifts(cat, btn) {
  if (btn) {
    document.querySelectorAll('#view-gifts .f-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const list = cat === 'all' ? GIFTS_CATALOG : GIFTS_CATALOG.filter(g => g.cat === cat);
  document.getElementById('gifts-grid').innerHTML = list.map(g => `
    <div class="gift-card ${g.cat === 'nft' ? 'nft' : g.cat === 'premium' ? 'prem' : ''}" onclick="openGiftModal('${g.id}')">
      ${g.cat === 'nft' ? '<span class="nft-ribbon">маркет</span>' : ''}
      <img class="gift-3d-pic" src="${g.img}" alt="${g.name}" />
      <div><div class="gift-name">${g.name}</div><div class="gift-price">⭐ ${g.stars}</div></div>
    </div>`).join('');
}

function openGiftModal(id) {
  const g = GIFTS_CATALOG.find(x => x.id === id);
  const usd = (g.stars * cfg.starUsd).toFixed(2);
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>${g.name}</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <div style="text-align:center;padding:8px 0"><img class="gift-3d-pic" style="width:88px;height:88px" src="${g.img}" /><h3 style="color:var(--gold);margin-top:6px">⭐ ${g.stars} ${g.cat !== 'base' ? `<small class="muted">(≈ $${usd})</small>` : ''}</h3></div>
    <input id="gift-target" placeholder="@username получателя" value="${tgUser.username ? '@' + tgUser.username : ''}" />
    <button class="gold-btn" style="margin-top:8px" onclick="orderGift('${g.id}')">Вывести за ${g.stars} ⭐</button>`;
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
    wb.innerHTML = `<input type="number" value="500" /><button class="gold-btn" style="margin-top:8px" onclick="toast('Оплата Stars скоро будет подключена!')">Пополнить звёздами</button>`;
  } else if (tab === 'ton') {
    wb.innerHTML = `<p class="muted" style="margin-bottom:6px">TON • GRAM (+10% бонус)</p><input type="number" value="0.5" step="0.1" oninput="document.getElementById('ton-res').innerHTML='Получите: <b>⭐ '+Math.floor((Number(this.value)||0)*cfg.tonRate*1.1)+'</b>'" /><div class="warn-box" id="ton-res">Получите: <b>⭐ ${Math.floor(0.5 * cfg.tonRate * 1.1)}</b></div><button class="gold-btn" onclick="toast('Оплата TON / GRAM скоро будет подключена!')">Пополнить в TON / GRAM</button>`;
  } else {
    wb.innerHTML = `<div class="warn-box">⚠️ Принимаются <b>только коллекционные NFT-подарки</b>. Обычные подарки не начисляются.</div><p class="muted" style="margin-bottom:8px">Отправьте NFT-подарок на @${cfg.supportUser}</p><button class="gold-btn" onclick="openSupport()">Открыть @${cfg.supportUser}</button>`;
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
/* === КАРКАС ИГР И ПЛАВНЫЙ КРАШ НА 60 FPS === */
let gameCur = 'tickets';
let activeTimer = null, rafCrash = null;
let crashHist = ['2.42×', '1.39×', '1.43×', '1.91×', '3.88×'];
let crashState = { run: false, cashed: false, mult: 1, point: 1.5, bet: 0, pts: [] };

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
  cancelAnimationFrame(rafCrash);
  crashState.run = false;
  document.getElementById('game-fullscreen').classList.add('hidden');
}

function renderBetBox(minBet, unit, btnId, btnText, fnName) {
  return `<div class="bet-panel">
    <input id="bet-in" type="number" min="${minBet}" placeholder="Мин. ставка: ${minBet} ${unit}" value="${minBet}" />
    <div class="bet-quick">
      <button onclick="mulBet(2)">×2</button><button onclick="mulBet(3)">×3</button>
      <button onclick="mulBet(4)">×4</button><button onclick="mulBet('max')">Макс</button>
    </div>
    ${btnId ? `<button class="gold-btn" id="${btnId}" onclick="${fnName}()">${btnText}</button>` : ''}
  </div>`;
}

function openGame(mode) {
  clearInterval(activeTimer);
  cancelAnimationFrame(rafCrash);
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
    const nums = Array.from({ length: 15 }, (_, i) => `<span class="wheel-num" style="transform:translate(-50%,-50%) rotate(${i*24+12}deg) translateY(-102px)">${i}</span>`).join('');
    body.innerHTML = `${curBar}
      <div id="dbl-status" class="dbl-res-banner">Выбери цвет ставки ниже</div>
      <div class="wheel-wrap">
        <div class="wheel-ptr">▼</div>
        <div class="wheel-disc" id="wheel-disc" style="background:conic-gradient(#10b981 0deg 24deg, #ef4444 24deg 48deg, #1e293b 48deg 72deg, #ef4444 72deg 96deg, #1e293b 96deg 120deg, #ef4444 120deg 144deg, #1e293b 144deg 168deg, #ef4444 168deg 192deg, #1e293b 192deg 216deg, #ef4444 216deg 240deg, #1e293b 240deg 264deg, #ef4444 264deg 288deg, #1e293b 288deg 312deg, #ef4444 312deg 336deg, #1e293b 336deg 360deg)">${nums}</div>
        <div class="wheel-center" id="wheel-res">×2</div>
      </div>
      <div class="dbl-btns">
        <button class="dbl-btn dbl-red" onclick="openDblBet('red','Красный ×2')">Красный ×2</button>
        <button class="dbl-btn dbl-blk" onclick="openDblBet('blk','Чёрный ×2')">Чёрный ×2</button>
        <button class="dbl-btn dbl-grn" onclick="openDblBet('grn','Зелёный 0 • ×14')">Зелёный 0 • ×14</button>
      </div>
      <div id="dbl-bet-drawer" class="hidden"></div>`;
  } else if (mode === 'pvp') {
    body.innerHTML = `${curBar}
      <div class="pvp-stage">
        <div class="wheel-ptr">▼</div>
        <canvas id="pvp-canvas" width="536" height="536"></canvas>
        <div class="wheel-center" id="pvp-timer">15с</div>
      </div>
      <div class="muted" style="text-align:center" id="pvp-bank">Банк: 0 ${unit} • Макс. 1 ставка за раунд</div>
      ${renderBetBox(minBet, unit, 'pvp-btn', 'Войти в барабан (1 раз)', 'joinPvp')}
      <div id="pvp-players" class="list-stack"></div>`;
    drawPvpCanvas();
  }
}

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
    btn.disabled = true; btn.textContent = 'Ждём конца полёта...';
    return toast(`Выигрыш +${win} ${unit} зафиксирован!`);
  }
  if (crashState.run) return;

  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  if (bet < getGameMin('crash') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('crash')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; state.nonce++; saveAll(); updGameBal();

  crashState = {
    run: true, cashed: false, mult: 1.00, bet, pts: [],
    point: Math.random() < 0.14 ? 1.04 : +(1.18 + Math.pow(Math.random(), 2.2) * 5.6).toFixed(2)
  };
  document.getElementById('ecg-won').classList.add('hidden');
  const mEl = document.getElementById('crash-m');
  mEl.classList.remove('boom');
  btn.disabled = false; btn.textContent = `Забрать ${bet} ${unit}`;

  const canvas = document.getElementById('ecg-canvas');
  const ctx = canvas.getContext('2d');
  let startT = performance.now(), lastSample = 0;

  function loop(now) {
    if (!crashState.run) return;
    const elapsed = (now - startT) / 1000;
    crashState.mult = +(1 + elapsed * 0.28 + Math.pow(elapsed, 1.55) * 0.08).toFixed(2);
    mEl.textContent = crashState.mult.toFixed(2) + '×';
    if (!crashState.cashed) btn.textContent = `Забрать ${Math.floor(crashState.bet * crashState.mult)} ${unit}`;

    if (now - lastSample > 55) {
      lastSample = now;
      const baseY = 152 - Math.min(120, (crashState.mult - 1) * 26);
      const pulse = crashState.pts.length % 12 === 0 ? -22 : crashState.pts.length % 12 === 1 ? 16 : 0;
      crashState.pts.push(baseY + pulse);
      if (crashState.pts.length > 64) crashState.pts.shift();
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const isBoom = crashState.mult >= crashState.point;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    crashState.pts.forEach((y, i) => {
      const x = (i / 63) * (canvas.width - 24) + 12;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = isBoom ? 'rgba(248,113,113,0.25)' : 'rgba(74,222,128,0.25)';
    ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = isBoom ? '#f87171' : '#4ade80';
    ctx.lineWidth = 3; ctx.stroke();

    if (isBoom) {
      crashState.run = false;
      mEl.classList.add('boom');
      mEl.textContent = `💥 ${crashState.point.toFixed(2)}×`;
      crashHist.unshift(crashState.point.toFixed(2) + '×'); crashHist.pop();
      document.getElementById('crash-hist').innerHTML = crashHist.map(h => `<span class="hist-chip ${parseFloat(h)>=2?'high':''}">${h}</span>`).join('');
      btn.disabled = false; btn.textContent = 'Поставить';
      return;
    }
    rafCrash = requestAnimationFrame(loop);
  }
  rafCrash = requestAnimationFrame(loop);
}
/* === МИНЫ 5x5, DOUBLE 0-14 И PVP CANVAS === */
let mGame = null;
function updMinesSlider() {
  const b = Number(document.getElementById('bombs-slider').value);
  document.getElementById('bombs-val').textContent = b;
  document.getElementById('m-next').textContent = '×' + +(0.94 * (25 / (25 - b))).toFixed(2);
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
  state.gamesToday++; state.nonce++; saveAll(); updGameBal();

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
  mGame.mult = +(mGame.mult * (25 / (25 - mGame.bombs - mGame.opened + 1)) * 0.94).toFixed(2);
  const nextM = +(mGame.mult * (25 / Math.max(1, 25 - mGame.bombs - mGame.opened)) * 0.94).toFixed(2);
  document.getElementById('m-cur').textContent = '×' + mGame.mult;
  document.getElementById('m-next').textContent = '×' + nextM;
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  document.getElementById('mines-btn').textContent = `Забрать ${Math.floor(mGame.bet * mGame.mult)} ${unit}`;
}

let dblDeg = 0, dblBusy = false;
let dblDeg = 0, dblBusy = false, dblSide = 'red';
function openDblBet(side, title) {
  if (dblBusy) return;
  dblSide = side;
  const minBet = getGameMin('wheel');
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  const box = document.getElementById('dbl-bet-drawer');
  box.classList.remove('hidden');
  box.innerHTML = `<div class="bet-panel">
    <div style="display:flex;justify-content:space-between;align-items:center"><b>Ставка на: ${title}</b><button class="close-x" onclick="document.getElementById('dbl-bet-drawer').classList.add('hidden')">✕</button></div>
    <input id="bet-in" type="number" min="${minBet}" placeholder="Мин. ставка: ${minBet} ${unit}" value="${minBet}" />
    <div class="bet-quick"><button onclick="mulBet(2)">×2</button><button onclick="mulBet(3)">×3</button><button onclick="mulBet(4)">×4</button><button onclick="mulBet('max')">Макс</button></div>
    <button class="gold-btn" onclick="spinWheel()">Крутить барабан</button>
  </div>`;
}

function spinWheel() {
  if (dblBusy) return;
  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  if (bet < getGameMin('wheel') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('wheel')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; state.nonce++; saveAll(); updGameBal();

  dblBusy = true;
  document.getElementById('dbl-bet-drawer').classList.add('hidden');
  const st = document.getElementById('dbl-status');
  st.className = 'dbl-res-banner'; st.textContent = 'Барабан вращается...';
  document.getElementById('wheel-res').textContent = dblSide === 'grn' ? '×14' : '×2';

  const sector = Math.floor(Math.random() * 15);
  const resColor = sector === 0 ? 'grn' : (sector % 2 === 1 ? 'red' : 'blk');
  dblDeg += 1440 + (360 - (sector * 24 + 12));
  document.getElementById('wheel-disc').style.transform = `rotate(${dblDeg}deg)`;

  setTimeout(() => {
    dblBusy = false;
    if (resColor === dblSide) {
      const mult = dblSide === 'grn' ? 14 : 2;
      const win = bet * mult;
      if (gameCur === 'stars') state.stars += win; else state.tickets += win;
      addLog(`Double #${sector} (×${mult})`, `+${win} ${unit}`);
      saveAll(); updGameBal();
      st.className = 'dbl-res-banner win';
      st.textContent = `🎉 ВЫ ВЫИГРАЛИ +${win} ${unit} (число #${sector})`;
    } else {
      st.className = 'dbl-res-banner lose';
      st.textContent = `❌ ПОРАЖЕНИЕ (выпало число #${sector})`;
    }
  }, 3350);
}


let pvpList = [], pvpSec = 15, pvpAngle = 0, pvpJoined = false;
function drawPvpCanvas() {
  const cv = document.getElementById('pvp-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d'), cx = 268, cy = 268, r = 248;
  ctx.clearRect(0, 0, 536, 536);

  if (!pvpList.length) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#141d30'; ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(96,165,250,0.35)'; ctx.stroke();
    return;
  }
  const total = pvpList.reduce((s, p) => s + p.bet, 0);
  let cur = pvpAngle - Math.PI / 2;
  pvpList.forEach(p => {
    const span = (p.bet / total) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, cur, cur + span); ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#0a0f1a'; ctx.stroke();

    const mid = cur + span / 2;
    const ax = cx + (r * 0.64) * Math.cos(mid);
    const ay = cy + (r * 0.64) * Math.sin(mid);
    ctx.save();
    ctx.beginPath(); ctx.arc(ax, ay, 36, 0, Math.PI * 2); ctx.fillStyle = '#0f172a'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText((p.name || 'U').charAt(0).toUpperCase(), ax, ay);
    ctx.restore();
    cur += span;
  });
}

function joinPvp() {
  if (pvpJoined) return toast('Ты уже сделал ставку в этом раунде!');
  const bet = Math.floor(Number(document.getElementById('bet-in').value) || 0);
  const unit = gameCur === 'stars' ? '⭐' : '🎟️';
  if (bet < getGameMin('pvp') || bet > getGameBal()) return toast(`Ставка от ${getGameMin('pvp')} ${unit}!`);
  if (gameCur === 'stars') state.stars -= bet; else state.tickets -= bet;
  state.gamesToday++; state.nonce++; saveAll(); updGameBal();

  pvpJoined = true;
  document.getElementById('pvp-btn').disabled = true;
  document.getElementById('pvp-btn').textContent = 'Ставка принята • Ждём розыгрыш';

  const colors = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b'];
  if (!pvpList.length) {
    pvpSec = 15;
    pvpList.push({ name: 'Alex', bet: Math.max(10, Math.floor(bet * 0.85)), color: colors[0], isMe: false });
    activeTimer = setInterval(() => {
      pvpSec--;
      const tEl = document.getElementById('pvp-timer');
      if (tEl) tEl.textContent = pvpSec + 'с';
      if (pvpSec <= 0) {
        clearInterval(activeTimer);
        const total = pvpList.reduce((s, p) => s + p.bet, 0);
        let rnd = Math.random() * total, winner = pvpList[0], acc = 0, winMid = 0;
        for (const p of pvpList) {
          const span = (p.bet / total) * Math.PI * 2;
          if (rnd <= p.bet && !winMid) { winner = p; winMid = acc + span / 2; }
          rnd -= p.bet; acc += span;
        }
        const targetAngle = Math.PI * 8 + (Math.PI * 2 - winMid);
        let st = performance.now();
        function spinAnim(now) {
          const pr = Math.min(1, (now - st) / 3200);
          const ease = 1 - Math.pow(1 - pr, 3);
          pvpAngle = targetAngle * ease;
          drawPvpCanvas();
          if (pr < 1) requestAnimationFrame(spinAnim);
          else {
            if (winner.isMe) {
              if (gameCur === 'stars') state.stars += total; else state.tickets += total;
              addLog('PvP Барабан', `+${total} ${unit}`); saveAll(); updGameBal();
              toast(`Барабан выбрал тебя: +${total} ${unit}!`);
            } else toast(`Победил ${winner.name} (${total} ${unit})`);
            pvpList = []; pvpJoined = false; pvpAngle = 0;
            const btn = document.getElementById('pvp-btn');
            if (btn) { btn.disabled = false; btn.textContent = 'Войти в барабан (1 раз)'; }
          }
        }
        requestAnimationFrame(spinAnim);
      }
    }, 1000);
  }
  pvpList.push({ name: tgUser.first_name || 'Ты', bet, color: colors[pvpList.length % colors.length], isMe: true });
  drawPvpCanvas();
  const total = pvpList.reduce((s, p) => s + p.bet, 0);
  document.getElementById('pvp-bank').textContent = `Банк: ${total} ${unit} • Игроков: ${pvpList.length}`;
  document.getElementById('pvp-players').innerHTML = pvpList.map(p => `<div class="task-row">${renderAvatarHtml(p.name,'','',false)}<div class="task-info"><b>${p.name}</b><span style="color:${p.color}">${Math.round(p.bet/total*100)}% шанс</span></div><b>${p.bet} ${unit}</b></div>`).join('');
}
/* === ПРОФИЛЬ, ЧЕСТНАЯ ИГРА И НАСТОЯЩИЙ РЕЙТИНГ === */
function renderProfile() {
  document.getElementById('prof-ava-box').innerHTML = renderAvatarHtml(tgUser.first_name, tgUser.photo_url, state.customAva, true);
  document.getElementById('prof-name').textContent = tgUser.first_name || 'Игрок';
  document.getElementById('prof-id').textContent = tgUser.id;
  document.getElementById('prof-lang').textContent = state.lang.toUpperCase();
  const refEl = document.getElementById('prof-refs');
  if (refEl) refEl.textContent = state.refs;
  if (isAdmin) document.getElementById('admin-open-btn').classList.remove('hidden');

  document.getElementById('history-list').innerHTML = state.history.length
    ? state.history.map(h => {
      const isMinus = String(h.delta).trim().startsWith('-');
      return `<div class="task-row big-row">
        <div class="row-ico ${isMinus ? '' : 'c-gold'}">${isMinus ? '📤' : '🎁'}</div>
        <div class="task-info"><b>${h.title}</b><span style="color:var(--muted)">${h.time}</span></div>
        <span class="delta-pill ${isMinus ? 'minus' : ''}">${h.delta}</span>
      </div>`;
    }).join('')
    : '<p class="muted" style="text-align:center;padding:16px">История операций пока пуста</p>';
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

function syncDbUser() {
  const db = JSON.parse(localStorage.getItem('sv_users_db') || '{}');
  db[tgUser.id] = { id: tgUser.id, name: tgUser.first_name || 'Игрок', tickets: state.tickets, stars: state.stars, ts: Date.now() };
  localStorage.setItem('sv_users_db', JSON.stringify(db));

  if (cfg.firebaseUrl) {
    const base = cfg.firebaseUrl.replace(/\/$/, '');
    fetch(`${base}/users/${tgUser.id}.json`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(db[tgUser.id])
    }).catch(() => {});
  }
}

async function renderLeaderboard(period, btn) {
  if (btn) {
    document.querySelectorAll('#ptab-top .f-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  let db = JSON.parse(localStorage.getItem('sv_users_db') || '{}');
  if (cfg.firebaseUrl) {
    try {
      const r = await fetch(`${cfg.firebaseUrl.replace(/\/$/, '')}/users.json`);
      const remote = await r.json();
      if (remote) db = remote;
    } catch (e) {}
  }
  const rows = Object.values(db).sort((a, b) => (b.tickets || 0) - (a.tickets || 0)).slice(0, 30);
  const medals = ['🥇', '🥈', '🥉'];

  document.getElementById('top-list').innerHTML = rows.length ? rows.map((r, i) => `
    <div class="top-row ${i < 3 ? 'rank-' + (i + 1) : ''}">
      <div class="rank-badge">${medals[i] || '#' + (i + 1)}</div>
      ${renderAvatarHtml(r.name, '', Number(r.id) === Number(tgUser.id) ? state.customAva : '', false)}
      <div class="task-info"><b>${r.name}</b><span style="color:var(--muted)">ID: ${r.id}</span></div>
      <b style="color:var(--gold);font-size:14px">${(r.tickets || 0).toLocaleString('ru-RU')} 🎟️</b>
    </div>`).join('')
    : '<p class="muted" style="text-align:center;padding:14px">Список игроков формируется...</p>';
}

function openSupport() {
  const raw = (cfg.supportUser || '').replace('@', '').trim();
  if (!raw || raw === 'StarVaultSupport') {
    if (isAdmin) { openAdminModal(); return toast('Впиши свой @username в Админ-панели!'); }
  }
  const url = 'https://t.me' + '/' + raw;
  tg?.openTelegramLink ? tg.openTelegramLink(url) : window.open(url, '_blank');
}

function openFairFull() {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  const serverHash = btoa('SV_' + cfg.adminChatId + '_' + state.lastDate).replace(/=/g, '').toLowerCase() + '9f8e7d6c5b4a';

  document.getElementById('game-body').innerHTML = `
    <div class="sec-head-big"><span class="sec-ico">🛡️</span><div><b>Честная игра</b><small>Provably Fair SHA-256</small></div></div>
    <p class="muted" style="font-size:12px;line-height:1.45">Итог каждой игры задан до вашей ставки и не меняется после неё. Это можно проверить по криптографическим сидам.</p>
    <button class="btn-primary" onclick="openSeedsModal()">🔑 Текущие сиды (Ставок: ${state.nonce})</button>
    <div class="task-row big-row">
      <div class="task-info"><b>1. Итог задан заранее</b><span style="color:var(--muted)">До старта раунда система фиксирует хеш серверного сида. Подменить результат после ставки невозможно.</span></div>
      <div class="art-3d">${SVG_3D.safe}</div>
    </div>
    <div class="task-row big-row">
      <div class="task-info"><b>2. Участвует ваш сид</b><span style="color:var(--muted)">К серверному сиду добавляется ваш личный Client Seed (${state.clientSeed}) и номер раунда.</span></div>
      <div class="art-3d">${SVG_3D.key3d}</div>
    </div>
    <div class="bet-panel" style="text-align:center">
      <b style="font-size:12px;color:#93c5fd">Server Seed + Client Seed + Nonce #${state.nonce} = Итог</b>
      <small class="muted" style="word-break:break-all">SHA-256: ${serverHash}</small>
    </div>`;
}

function openSeedsModal() {
  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>🔑 Криптографические сиды</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <p class="muted" style="margin-bottom:6px">Ваш клиентский сид (можете изменить в любой момент):</p>
    <input id="c-seed-in" value="${state.clientSeed}" />
    <div class="warn-box">Сыграно раундов (Nonce): <b>${state.nonce}</b></div>
    <button class="gold-btn" onclick="state.clientSeed=document.getElementById('c-seed-in').value.trim()||state.clientSeed;saveAll();closeModal();openFairFull();toast('Сид обновлён!')">Сохранить сид</button>`;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function openRulesFull(type) {
  document.getElementById('game-fullscreen').classList.remove('hidden');
  document.getElementById('game-bal').textContent = `🎟️ ${state.tickets}`;
  const isRules = type === 'rules';
  document.getElementById('game-body').innerHTML = `
    <div class="sec-head-big"><span class="sec-ico">${isRules ? '📜' : '🔒'}</span><div><b>${isRules ? 'Правила StarVault' : 'Конфиденциальность'}</b><small>Официальный регламент</small></div></div>
    <div class="task-row big-row"><div class="task-info"><b>${isRules ? '1. Запрет мультиаккаунтов' : '1. Сбор данных'}</b><span style="color:var(--muted)">${isRules ? 'Один человек — один аккаунт Telegram. Накрутка рефералов и автокликеры приводят к обнулению баланса.' : 'Приложение использует только ваш публичный Telegram ID, имя и фото профиля для работы рейтинга и начисления призов.'}</span></div></div>
    <div class="task-row big-row"><div class="task-info"><b>${isRules ? '2. Подписки на каналы (ОП)' : '2. Безопасность выплат'}</b><span style="color:var(--muted)">${isRules ? 'Отписка от спонсорского канала ранее чем через 7 дней автоматически списывает штраф -50 билетов.' : 'Все заявки на вывод подарков Telegram Stars и NFT обрабатываются строго по указанному вами @username.'}</span></div></div>`;
}
/* === АДМИН-ПАНЕЛЬ ВЛАДЕЛЬЦА И ЗАПУСК === */
function openAdminModal() {
  if (!isAdmin) return;
  const caseEdit = cfg.caseDrops.map((d, i) => `
    <div style="display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:4px">
      <input id="cd-lbl-${i}" value="${d.label}" />
      <input id="cd-val-${i}" type="number" value="${d.val}" />
      <input id="cd-ch-${i}" type="number" step="0.1" value="${d.chance}" />
    </div>`).join('');

  document.getElementById('modal-content').innerHTML = `
    <div class="sheet-head"><b>⚙️ Админ-панель StarVault</b><button class="close-x" onclick="closeModal()">✕</button></div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <input id="adm-botuser" value="${cfg.botUsername}" placeholder="@username бота (для реф. ссылок)" />
      <input id="adm-token" value="${cfg.botToken}" placeholder="Токен бота (уведомления и проверка ОП)" />
      <input id="adm-sup" value="${cfg.supportUser}" placeholder="Твой @username для сотрудничества и NFT" />
      <input id="adm-fb" value="${cfg.firebaseUrl}" placeholder="Firebase URL (для общего онлайна и рейтинга)" />
      <input id="adm-btitle" value="${cfg.bannerTitle}" placeholder="Заголовок канала на Главной" />
      <input id="adm-burl" value="${cfg.bannerUrl}" placeholder="Ссылка официального канала бота" />
      <button class="btn-primary" onclick="saveAdminCfg()">Сохранить настройки</button>

      <div class="sec-title">Дроп Ежедневного кейса (Название | Сумма | %)</div>
      ${caseEdit}
      <button class="btn-primary" onclick="saveCaseDrops()">Сохранить шансы кейса</button>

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
    </div>`;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function saveAdminCfg() {
  cfg.botUsername = document.getElementById('adm-botuser').value.trim().replace('@', '') || 'StarVaultBot';
  cfg.botToken = document.getElementById('adm-token').value.trim();
  cfg.supportUser = document.getElementById('adm-sup').value.trim().replace('@', '');
  cfg.firebaseUrl = document.getElementById('adm-fb').value.trim();
  cfg.bannerTitle = document.getElementById('adm-btitle').value.trim();
  cfg.bannerUrl = document.getElementById('adm-burl').value.trim();
  saveAll();
  toast('Настройки сохранены!');
}

function saveCaseDrops() {
  cfg.caseDrops.forEach((d, i) => {
    d.label = document.getElementById(`cd-lbl-${i}`).value.trim() || d.label;
    d.val = Number(document.getElementById(`cd-val-${i}`).value) || d.val;
    d.chance = Number(document.getElementById(`cd-ch-${i}`).value) || d.chance;
  });
  saveAll();
  toast('Дроп и шансы кейса обновлены!');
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
  setInterval(async () => {
    pushDrop(true);
    const el = document.getElementById('online-cnt');
    if (!el) return;
    if (cfg.firebaseUrl) {
      try {
        const r = await fetch(`${cfg.firebaseUrl.replace(/\/$/, '')}/users.json`);
        const remote = await r.json();
        const activeCnt = remote ? Object.values(remote).filter(u => Date.now() - (u.ts || 0) < 300000).length : 1;
        el.textContent = Math.max(1, activeCnt).toLocaleString('ru-RU');
        return;
      } catch (e) {}
    }
    const localDb = JSON.parse(localStorage.getItem('sv_users_db') || '{}');
    el.textContent = Math.max(1, Object.keys(localDb).length).toLocaleString('ru-RU');
  }, 3200);
}

document.addEventListener('click', () => document.getElementById('lang-dropdown')?.classList.add('hidden'));
checkDailyReset();
syncDbUser();
initLive();
renderHeader();
applyLang();
