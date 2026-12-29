const ADMIN_ID = 8426837997;
const RATE = 250;

const DEFAULT_PROMOS = { START50: 50, VAULT25: 25 };
const CALENDAR_REWARDS = [15,15,20,15,25,20,30,15,20,25,20,35,15,20,25,30,20,25,35,20,25,30,20,35,25,30,35,30,35,40];
const SPONSOR_CHANNELS = [
  { id: "ch1", title: "StarVault News", handle: "@starvault_news", url: "https://t.me/telegram", reward: 30 },
  { id: "ch2", title: "Telegram Gifts Hub", handle: "@tg_gifts_hub", url: "https://t.me/telegram", reward: 30 },
  { id: "ch3", title: "TON Drops & Stars", handle: "@ton_drops_live", url: "https://t.me/telegram", reward: 30 }
];
const DEFAULT_USER_TASKS = [
  { id: "ut1", title: "Подписаться на канал @crypto_alpha", url: "https://t.me/telegram", reward: 120 },
  { id: "ut2", title: "Поставить реакцию на закреп", url: "https://t.me/telegram", reward: 120 }
];

function getTodayKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function getMonthKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}`; }

let state = JSON.parse(localStorage.getItem("sv_state_v1") || "null") || {
  tickets: 0, adsTotal: 0, adsToday: 0, lastAdDate: getTodayKey(), giftsClaimed: 0,
  lastCaseTs: 0, usedPromos: [], customPromos: {}, calMonth: getMonthKey(),
  calClaimedDays: [], calLastClaimDate: "", joinedSponsors: {}, completedUserTasks: [],
  userTasks: DEFAULT_USER_TASKS, customAvatar: "", botToken: "", orders: []
};

if (state.lastAdDate !== getTodayKey()) { state.adsToday = 0; state.lastAdDate = getTodayKey(); }
if (state.calMonth !== getMonthKey()) { state.calMonth = getMonthKey(); state.calClaimedDays = []; state.calLastClaimDate = ""; }

function saveState() { localStorage.setItem("sv_state_v1", JSON.stringify(state)); }

const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) { tg.ready(); tg.expand(); }
const tgUser = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user : { id: ADMIN_ID, first_name: "Игрок", username: "player" };

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
}

function addTickets(n) { state.tickets = Math.max(0, Math.floor(state.tickets + n)); saveState(); updateUI(); }
function spendTickets(n) {
  if (state.tickets < n) { showToast(`Недостаточно билетов (нужно ${n})`); return false; }
  state.tickets -= n; saveState(); updateUI(); return true;
}

function openModal(html) { document.getElementById("modalBody").innerHTML = html; document.getElementById("modalOverlay").classList.remove("hidden"); }
function closeModal() { document.getElementById("modalOverlay").classList.add("hidden"); }
document.getElementById("modalOverlay").onclick = (e) => { if (e.target.id === "modalOverlay") closeModal(); };

function updateOnlineStatus() {
  const active = document.visibilityState === "visible";
  const countEl = document.getElementById("onlineCount");
  const dotEl = document.getElementById("onlineDot");
  if (countEl) countEl.textContent = active ? "1" : "0";
  if (dotEl) dotEl.classList.toggle("offline", !active);
}
document.addEventListener("visibilitychange", updateOnlineStatus);

function initLiveTicker() {
  const names = ["Alex", "Dima_77", "Kira", "Maks", "Vlad_BY", "Artem", "Sofia", "Denis", "Nikita"];
  const items = [];
  for (let i = 0; i < 12; i++) {
    const g = GIFTS_CATALOG[i % GIFTS_CATALOG.length];
    items.push(`${names[i % names.length]} вывел «${g.name}» (${g.stars} ★)`);
  }
  const str = items.join("   •   ");
  document.getElementById("liveTicker").textContent = str + "   •   " + str;
}

function updateUI() {
  document.getElementById("headerTickets").textContent = state.tickets.toLocaleString("ru-RU");
  document.getElementById("headerName").textContent = tgUser.first_name || "Игрок";

  const avImg = document.getElementById("headerAvatar");
  const avFb = document.getElementById("headerAvatarFallback");
  const avatarSrc = state.customAvatar || tgUser.photo_url || "";
  if (avatarSrc) { avImg.src = avatarSrc; avImg.classList.remove("hidden"); avFb.classList.add("hidden"); }
  else { avImg.classList.add("hidden"); avFb.classList.remove("hidden"); }

  const pct = Math.min(100, (state.tickets / (15 * RATE)) * 100);
  document.getElementById("progCur").textContent = state.tickets.toLocaleString("ru-RU");
  document.getElementById("progFill").style.width = pct + "%";

  document.getElementById("adsToday").textContent = state.adsToday;
  document.getElementById("watchAdBtn").disabled = state.adsToday >= 25;

  const caseBtn = document.getElementById("dailyCaseBtn");
  const caseSub = document.getElementById("caseSub");
  const cdLeft = (state.lastCaseTs + 24 * 3600 * 1000) - Date.now();
  if (cdLeft > 0) { caseSub.textContent = `Через ${Math.ceil(cdLeft / 3600000)} ч.`; caseBtn.disabled = true; }
  else if (state.adsToday < 2) { caseSub.textContent = `Реклам: ${state.adsToday}/2`; caseBtn.disabled = true; }
  else { caseSub.textContent = "Готов к открытию!"; caseBtn.disabled = false; }

  renderCalendar();
  renderTasks();
}

document.getElementById("watchAdBtn").onclick = () => {
  if (state.adsToday >= 25) return showToast("Дневной лимит 25 реклам исчерпан");
  openModal(`<div class="modal-head"><div class="sec-title">Просмотр спонсорского ролика</div><button class="close-x" onclick="closeModal()">×</button></div><div style="text-align:center;padding:16px 0"><div class="sec-hint" style="margin-bottom:10px">Досмотрите ролик до конца</div><div id="adTimer" style="font-size:28px;font-weight:800;color:var(--cyan)">3 сек.</div></div>`);
  let sec = 3;
  const iv = setInterval(() => {
    sec--;
    const tEl = document.getElementById("adTimer");
    if (tEl) tEl.textContent = sec > 0 ? `${sec} сек.` : "Готово!";
    if (sec <= 0) {
      clearInterval(iv); state.adsToday++; state.adsTotal++; addTickets(10); closeModal();
      showToast("+10 билетов за просмотр рекламы!");
    }
  }, 1000);
};

document.getElementById("dailyCaseBtn").onclick = () => {
  if (Date.now() < state.lastCaseTs + 24 * 3600 * 1000) return;
  if (state.adsToday < 2) return showToast("Посмотрите минимум 2 рекламы за сегодня");
  const prize = Math.floor(15 + Math.random() * 186);
  state.lastCaseTs = Date.now();
  addTickets(prize);
  openModal(`<div class="modal-head"><div class="sec-title">Ежедневный кейс открыт!</div><button class="close-x" onclick="closeModal()">×</button></div><div style="text-align:center;padding:14px 0"><div style="font-size:26px;font-weight:900;color:var(--gold);margin-bottom:8px">+${prize} билетов</div><div class="sec-hint" style="margin-bottom:14px">Следующий кейс через 24 часа</div><button class="btn-3d btn-green" style="width:100%" onclick="closeModal()">Отлично</button></div>`);
};

document.getElementById("applyPromoBtn").onclick = () => {
  const inp = document.getElementById("promoInput");
  const code = (inp.value || "").trim().toUpperCase();
  if (!code) return;
  const allPromos = { ...DEFAULT_PROMOS, ...state.customPromos };
  if (!allPromos[code]) return showToast("Промокод не найден");
  if (state.usedPromos.includes(code)) return showToast("Промокод уже активирован");
  state.usedPromos.push(code); addTickets(allPromos[code]); inp.value = "";
  showToast(`Промокод ${code}: +${allPromos[code]} билетов!`);
};

function renderCalendar() {
  const months = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
  document.getElementById("calMonth").textContent = months[new Date().getMonth()];
  const nextDayIdx = state.calClaimedDays.length;
  const canClaimToday = state.adsToday >= 1 && state.calLastClaimDate !== getTodayKey() && nextDayIdx < 30;
  document.getElementById("calendarGrid").innerHTML = CALENDAR_REWARDS.map((rew, idx) => {
    const claimed = state.calClaimedDays.includes(idx);
    const ready = idx === nextDayIdx && canClaimToday;
    return `<div class="cal-day ${claimed ? 'claimed' : ''} ${ready ? 'ready' : ''}" onclick="claimCalendarDay(${idx})"><div class="d-num">День ${idx + 1}</div><div class="d-rew">${claimed ? '✓' : '+' + rew}</div></div>`;
  }).join("");
}

function claimCalendarDay(idx) {
  if (idx !== state.calClaimedDays.length) return showToast("Открывайте дни по порядку");
  if (state.calLastClaimDate === getTodayKey()) return showToast("Сегодня награда уже получена");
  if (state.adsToday < 1) return showToast("Посмотрите 1 рекламу, чтобы открыть день");
  const rew = CALENDAR_REWARDS[idx];
  state.calClaimedDays.push(idx); state.calLastClaimDate = getTodayKey(); addTickets(rew);
  showToast(`День ${idx + 1}: +${rew} билетов!`);
}

let currentGiftFilter = "all";
function renderGiftsShowcase() {
  const list = GIFTS_CATALOG.filter(g => currentGiftFilter === "all" || g.collectible);
  document.getElementById("giftsGrid").innerHTML = list.map(g => `
    <div class="gift-card" onclick="openGiftModal('${g.slug}')">
      ${g.collectible ? '<div class="ribbon-market">маркет</div>' : ''}
      <div class="gift-anim" id="ga_${g.slug}"></div>
      <div class="gift-name">${g.name}</div>
      <div class="star-pill">${getStarSvg(12)} ${g.stars}${g.collectible ? '+' : ''}</div>
    </div>
  `).join("");
  list.forEach(g => mountGiftVisual(document.getElementById("ga_" + g.slug), g));
}

document.querySelectorAll(".filter-pill").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".filter-pill").forEach(b => b.classList.remove("active"));
    btn.classList.add("active"); currentGiftFilter = btn.dataset.filter; renderGiftsShowcase();
  };
});

function openGiftModal(slug) {
  const g = GIFTS_CATALOG.find(x => x.slug === slug);
  if (!g) return;
  const priceTickets = g.stars * RATE;
  const enough = state.tickets >= priceTickets;
  openModal(`
    <div class="modal-head"><div class="sec-title">${g.name}</div><button class="close-x" onclick="closeModal()">×</button></div>
    <div style="text-align:center">
      <div id="modalGiftAnim" style="width:110px;height:110px;margin:0 auto 8px"></div>
      <div class="star-pill" style="font-size:13px;padding:5px 12px;margin-bottom:8px">${getStarSvg(14)} ${g.stars} Stars = ${priceTickets.toLocaleString("ru-RU")} билетов</div>
      <div class="sec-hint" style="margin-bottom:14px">Вывод свободный — подарок отправляется сразу после накопления суммы</div>
      <button class="btn-3d ${enough ? 'btn-green' : 'btn-gold'}" style="width:100%" id="confirmGiftBtn">${enough ? 'Обменять и получить' : `Не хватает ${(priceTickets - state.tickets).toLocaleString("ru-RU")} билетов`}</button>
    </div>
  `);
  mountGiftVisual(document.getElementById("modalGiftAnim"), g);
  document.getElementById("confirmGiftBtn").onclick = () => {
    if (!spendTickets(priceTickets)) return;
    state.giftsClaimed++;
    const order = { id: Date.now(), date: new Date().toLocaleString("ru-RU"), userId: tgUser.id, name: tgUser.first_name || "Игрок", username: tgUser.username ? "@" + tgUser.username : "без_username", gift: g.name, stars: g.stars, ads: state.adsTotal };
    state.orders.unshift(order); saveState(); sendOrderToTelegram(order); closeModal();
    showToast(`Заявка на «${g.name}» отправлена!`);
  };
}

function sendOrderToTelegram(order) {
  if (!state.botToken) return;
  const text = `🎁 ЗАЯВКА STARVAULT
👤 ${order.name} (${order.username})
🆔 ID: ${order.userId}
🎀 Подарок: ${order.gift} (${order.stars} ⭐)
📺 Реклам: ${order.ads}`;
  fetch(`https://api.telegram.org/bot${state.botToken}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: ADMIN_ID, text })
  }).catch(() => {});
}

function renderTasks() {
  document.getElementById("sponsorList").innerHTML = SPONSOR_CHANNELS.map(ch => {
    const joinedAt = state.joinedSponsors[ch.id];
    return `<div class="task-item"><div><div class="task-title">${ch.title} (${ch.handle})</div><div class="task-sub">Награда: +${ch.reward} билетов • Держать 7 дней</div></div>${joinedAt ? `<button class="btn-3d btn-red btn-xs" onclick="unsubSponsor('${ch.id}')">Отписаться</button>` : `<button class="btn-3d btn-green btn-xs" onclick="subSponsor('${ch.id}')">+${ch.reward}</button>`}</div>`;
  }).join("");
  document.getElementById("userTasksList").innerHTML = state.userTasks.map(t => {
    const done = state.completedUserTasks.includes(t.id);
    return `<div class="task-item"><div><div class="task-title">${t.title}</div><div class="task-sub">Награда исполнителю: +${t.reward} билетов</div></div><button class="btn-3d ${done ? 'btn-cyan' : 'btn-purple'} btn-xs" ${done ? 'disabled' : ''} onclick="completeUserTask('${t.id}')">${done ? 'Выполнено' : '+' + t.reward}</button></div>`;
  }).join("");
}

function subSponsor(id) {
  const ch = SPONSOR_CHANNELS.find(x => x.id === id);
  if (!ch || state.joinedSponsors[id]) return;
  window.open(ch.url, "_blank"); state.joinedSponsors[id] = Date.now(); addTickets(ch.reward);
  showToast(`+${ch.reward} билетов за подписку!`);
}

function unsubSponsor(id) {
  const joinedAt = state.joinedSponsors[id];
  if (!joinedAt) return;
  const days = (Date.now() - joinedAt) / 86400000;
  delete state.joinedSponsors[id];
  if (days < 7) { state.tickets = Math.max(0, state.tickets - 60); saveState(); updateUI(); showToast("Отписка раньше 7 дней: штраф -60 билетов!"); }
  else { saveState(); updateUI(); showToast("Подписка отменена без штрафа"); }
}

function completeUserTask(id) {
  const t = state.userTasks.find(x => x.id === id);
  if (!t || state.completedUserTasks.includes(id)) return;
  window.open(t.url, "_blank"); state.completedUserTasks.push(id); addTickets(t.reward);
  showToast(`Задание выполнено: +${t.reward} билетов!`);
}

document.getElementById("openCreateTaskBtn").onclick = () => {
  openModal(`<div class="modal-head"><div class="sec-title">Разместить задание (150 билетов)</div><button class="close-x" onclick="closeModal()">×</button></div><div class="sec-hint" style="margin-bottom:8px">Исполнитель получит 120 билетов (комиссия 20%)</div><input id="newTaskTitle" class="inp" placeholder="Описание задания" style="margin-bottom:8px" /><input id="newTaskUrl" class="inp" placeholder="Ссылка https://t.me/..." style="margin-bottom:12px" /><button class="btn-3d btn-green" style="width:100%" id="submitNewTaskBtn">Оплатить 150 и опубликовать</button>`);
  document.getElementById("submitNewTaskBtn").onclick = () => {
    const title = document.getElementById("newTaskTitle").value.trim();
    const url = document.getElementById("newTaskUrl").value.trim() || "https://t.me/telegram";
    if (!title) return showToast("Введите описание задания");
    if (!spendTickets(150)) return;
    state.userTasks.unshift({ id: "ut_" + Date.now(), title, url, reward: 120 });
    saveState(); updateUI(); closeModal(); showToast("Задание опубликовано!");
  };
};

document.getElementById("rateBtn").onclick = () => {
  openModal(`<div class="modal-head"><div class="sec-title">Курс обмена StarVault</div><button class="close-x" onclick="closeModal()">×</button></div><div class="card" style="text-align:center;margin-bottom:10px"><div style="font-size:20px;font-weight:900;color:var(--gold)">250 билетов = 1 Telegram Star ★</div><div class="sec-hint" style="margin-top:6px">Ваш баланс: ${state.tickets} билетов (≈ ${(state.tickets / RATE).toFixed(2)} ★)</div></div>`);
};

document.getElementById("openProfileBtn").onclick = () => {
  const rank = state.tickets >= 10000 ? "Легенда" : state.tickets >= 3750 ? "Мастер" : state.tickets >= 500 ? "Искатель" : "Новичок";
  const refLink = `https://t.me/StarVaultBot?start=${tgUser.id}`;
  const isAdmin = Number(tgUser.id) === ADMIN_ID;
  openModal(`
    <div class="modal-head"><div class="sec-title">Профиль игрока</div><button class="close-x" onclick="closeModal()">×</button></div>
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
      <div style="flex:1"><div style="font-weight:800;font-size:16px">${tgUser.first_name || "Игрок"}</div><div class="sec-hint">ID: ${tgUser.id} • Рейтинг: <b style="color:var(--cyan)">${rank}</b></div></div>
      <label class="btn-3d btn-purple btn-xs" style="cursor:pointer">Сменить фото<input type="file" id="avatarUploadInp" accept="image/*" class="hidden" /></label>
    </div>
    <div class="stat-grid"><div class="stat-box"><div class="stat-val">${state.tickets}</div><div class="stat-lbl">Билетов</div></div><div class="stat-box"><div class="stat-val">${state.adsTotal}</div><div class="stat-lbl">Реклам</div></div><div class="stat-box"><div class="stat-val">${state.giftsClaimed}</div><div class="stat-lbl">Подарков</div></div></div>
    <div class="card" style="margin-top:10px"><div class="sec-title" style="font-size:13px">Реферальная программа</div><div class="sec-hint" style="margin:4px 0 8px">+50 билетов за друга + 10% с фарма</div><div class="promo-row"><input class="inp" readonly value="${refLink}" /><button class="btn-3d btn-cyan btn-xs" onclick="navigator.clipboard?.writeText('${refLink}');showToast('Скопировано!')">Копия</button></div></div>
    ${isAdmin ? `<button class="btn-3d btn-gold" style="width:100%;margin-top:8px" onclick="openAdminPanel()">Админ-панель и заявки</button>` : ''}
  `);
  document.getElementById("avatarUploadInp").onchange = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = 128; c.height = 128;
        const ctx = c.getContext("2d"); const minSide = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - minSide) / 2, (img.height - minSide) / 2, minSide, minSide, 0, 0, 128, 128);
        state.customAvatar = c.toDataURL("image/jpeg", 0.8); saveState(); updateUI(); closeModal(); showToast("Аватарка обновлена!");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };
};

function openAdminPanel() {
  const ordersHtml = state.orders.length ? state.orders.map(o => `<div class="task-item"><div><div class="task-title">${o.gift} (${o.stars} ★)</div><div class="task-sub">${o.name} (${o.username}) • ID ${o.userId} • Реклам: ${o.ads}</div></div></div>`).join("") : `<div class="sec-hint">Заявок пока нет</div>`;
  openModal(`
    <div class="modal-head"><div class="sec-title">Админ-панель StarVault</div><button class="close-x" onclick="closeModal()">×</button></div>
    <div class="sec-hint mb-8">Токен бота (chat_id: ${ADMIN_ID}):</div>
    <div class="promo-row" style="margin-bottom:12px"><input id="admBotToken" class="inp" placeholder="123456:ABC..." value="${state.botToken || ''}" /><button class="btn-3d btn-green btn-xs" id="saveTokenBtn">Сохранить</button></div>
    <div class="sec-hint mb-8">Создать промокод:</div>
    <div class="promo-row" style="margin-bottom:12px"><input id="admPromoCode" class="inp" placeholder="КОД" /><input id="admPromoVal" class="inp" type="number" placeholder="Билеты" style="max-width:95px" /><button class="btn-3d btn-cyan btn-xs" id="addPromoBtn">Создать</button></div>
    <div class="grid-2"><button class="btn-3d btn-purple btn-xs" onclick="addTickets(1000);showToast('+1000 билетов')">+1000 билетов</button><button class="btn-3d btn-red btn-xs" onclick="state.tickets=0;saveState();updateUI();showToast('Сброшено')">Сбросить баланс</button></div>
    <div class="sec-title mt-12 mb-8">Заявки на вывод (${state.orders.length})</div>
    <div class="stack-list">${ordersHtml}</div>
  `);
  document.getElementById("saveTokenBtn").onclick = () => { state.botToken = document.getElementById("admBotToken").value.trim(); saveState(); showToast("Токен сохранён!"); };
  document.getElementById("addPromoBtn").onclick = () => {
    const c = document.getElementById("admPromoCode").value.trim().toUpperCase();
    const v = Number(document.getElementById("admPromoVal").value);
    if (!c || v <= 0) return showToast("Укажите код и сумму");
    state.customPromos[c] = v; saveState(); showToast(`Промокод ${c} (+${v}) добавлен!`);
  };
}

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.dataset.tab;
    document.getElementById("tab-" + tab).classList.add("active");
    if (tab === "games") initGamesLobby();
  };
});

mountGiftVisual(document.getElementById("firstGiftPreview"), GIFTS_CATALOG[0]);
initLiveTicker();
updateOnlineStatus();
renderGiftsShowcase();
initGamesLobby();
updateUI();
