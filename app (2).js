const ADMIN_ID = 8426837997;
const TICKETS_PER_STAR = 300;
const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;

if (tg) {
  tg.ready();
  tg.expand();
  if (tg.setHeaderColor) tg.setHeaderColor("#101926");
  if (tg.setBackgroundColor) tg.setBackgroundColor("#101926");
}

function haptic(type = "light") {
  try {
    if (tg && tg.HapticFeedback) {
      if (["light", "medium", "heavy"].includes(type)) tg.HapticFeedback.impactOccurred(type);
      else tg.HapticFeedback.notificationOccurred(type);
    }
  } catch (e) {}
}

function defaultState() {
  const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
  const rawLang = (tgUser && tgUser.language_code ? tgUser.language_code : "ru").slice(0, 2).toLowerCase();
  const lang = I18N[rawLang] ? rawLang : "ru";
  const today = new Date().toISOString().slice(0, 10);
  const monthKey = today.slice(0, 7);

  return {
    userId: tgUser ? tgUser.id : ADMIN_ID,
    userName: tgUser ? (tgUser.first_name + (tgUser.last_name ? " " + tgUser.last_name : "")) : "Кирилл",
    username: tgUser && tgUser.username ? "@" + tgUser.username : "",
    avatarData: "",
    lang,
    tickets: 150,
    stars: 0,
    totalStarsEarned: 0,
    adsToday: 0,
    adsDate: today,
    lastCaseTs: 0,
    calMonth: monthKey,
    calClaimedDays: [],
    completedOp: [],
    questProgress: { ads: 0, games: 0, pvpWins: 0 },
    questClaimed: [],
    refCount: 0,
    refClaimed: 0,
    refBank: 0,
    usedPromos: [],
    history: [
      { id: 1001, title: "Приветственный бонус", delta: "+150 🎟", positive: true, date: today }
    ],
    withdrawals: [],
    adminConfig: {
      botToken: "",
      ownerUsername: "StarVaultOwner",
      sponsorTitle: "Спонсор дня • StarVault News",
      sponsorDesc: "Подпишись и забирай бонусные промокоды",
      sponsorUrl: "https://t.me/telegram",
      opChannels: JSON.parse(JSON.stringify(DEFAULT_OP_CHANNELS)),
      exchangeTasks: JSON.parse(JSON.stringify(DEFAULT_EXCHANGE_TASKS)),
      promos: {
        "START100": { reward: 100, usesLeft: 500 },
        "LIVE50": { reward: 50, usesLeft: 100 }
      }
    }
  };
}

let state = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem("starvault_state_v2"));
    if (saved) {
      const def = defaultState();
      const merged = { ...def, ...saved, adminConfig: { ...def.adminConfig, ...(saved.adminConfig || {}) } };
      const today = new Date().toISOString().slice(0, 10);
      if (merged.adsDate !== today) {
        merged.adsDate = today;
        merged.adsToday = 0;
        merged.questProgress = { ads: 0, games: 0, pvpWins: 0 };
        merged.questClaimed = [];
      }
      if (merged.calMonth !== today.slice(0, 7)) {
        merged.calMonth = today.slice(0, 7);
        merged.calClaimedDays = [];
      }
      return merged;
    }
  } catch (e) {}
  return defaultState();
})();

function saveState() {
  try {
    localStorage.setItem("starvault_state_v2", JSON.stringify(state));
  } catch (e) {}
  updateAllUI();
}

function t(key) {
  const dict = I18N[state.lang] || I18N.ru;
  return dict[key] || I18N.ru[key] || key;
}

function addHistory(title, delta, positive = true) {
  const id = Math.floor(100000 + Math.random() * 899999);
  const date = new Date().toLocaleDateString("ru-RU");
  state.history.unshift({ id, title, delta, positive, date });
  if (state.history.length > 60) state.history.pop();
}

function notify(msg, type = "info") {
  haptic(type === "error" ? "error" : "success");
  const el = document.createElement("div");
  el.className = "toast-banner";
  el.textContent = msg;
  Object.assign(el.style, {
    position: "fixed", top: "68px", left: "50%", transform: "translateX(-50%)",
    background: type === "error" ? "#be123c" : "#1e2c3d", color: "#fff",
    border: "1px solid rgba(255,255,255,0.16)", padding: "10px 16px",
    borderRadius: "14px", fontSize: "13px", fontWeight: "700", zIndex: "999",
    boxShadow: "0 10px 25px rgba(0,0,0,0.45)", maxWidth: "90vw", textAlign: "center"
  });
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function renderGiftVisual(gift, size = 64) {
  if (gift.lottie) {
    return `<div class="gift-vis-box" style="width:${size}px;height:${size}px">
      <dotlottie-player src="${gift.lottie}" background="transparent" speed="1" style="width:${size}px;height:${size}px" loop autoplay></dotlottie-player>
    </div>`;
  }
  return `<div class="gift-vis-box" style="width:${size}px;height:${size}px">${gift.svg || ""}</div>`;
}

function updateAllUI() {
  document.getElementById("headerUserName").textContent = state.userName;
  document.getElementById("headerSubStats").textContent = `${state.totalStarsEarned} ⭐ заработано`;
  document.getElementById("headerStars").textContent = state.stars;
  document.getElementById("headerTicketsMini").textContent = `${state.tickets} 🎟`;

  const letter = (state.userName || "S")[0].toUpperCase();
  document.getElementById("headerAvatarLetter").textContent = letter;
  document.getElementById("profAvatarLetter").textContent = letter;
  if (state.avatarData) {
    ["headerAvatarImg", "profAvatarImg"].forEach(id => {
      const img = document.getElementById(id);
      img.src = state.avatarData;
      img.hidden = false;
    });
    document.getElementById("headerAvatarLetter").hidden = true;
    document.getElementById("profAvatarLetter").hidden = true;
  }

  const goalMax = 4500;
  const totalEq = state.tickets + state.stars * TICKETS_PER_STAR;
  const pct = Math.min(100, Math.round((totalEq / goalMax) * 100));
  document.getElementById("goalCounter").textContent = `${Math.min(totalEq, goalMax)} / ${goalMax} 🎟`;
  document.getElementById("goalFill").style.width = `${pct}%`;

  document.getElementById("sponsorTitle").textContent = state.adminConfig.sponsorTitle;
  document.getElementById("sponsorDesc").textContent = state.adminConfig.sponsorDesc;
  document.getElementById("sponsorCard").href = state.adminConfig.sponsorUrl;

  document.getElementById("adLimitText").textContent = `${state.adsToday} / 15`;
  const dayNum = Math.min(30, state.calClaimedDays.length + 1);
  document.getElementById("calStreakText").textContent = `День ${dayNum}/30`;
  document.getElementById("calIconDay").textContent = dayNum;

  const opTotal = state.adminConfig.opChannels.length;
  const opDone = state.completedOp.length;
  document.getElementById("opProgressText").textContent = `Выполнено ${opDone} из ${opTotal}`;
  document.getElementById("opProgressFill").style.width = `${opTotal ? Math.round((opDone / opTotal) * 100) : 0}%`;

  document.getElementById("profUserName").textContent = state.userName;
  document.getElementById("profTicketsVal").textContent = state.tickets;
  const rank = Math.max(1, 500 - Math.floor((state.tickets + state.stars * 300) / 15));
  document.getElementById("profRankText").textContent = `Вы на #${rank} месте`;

  document.getElementById("refCount").textContent = state.refCount;
  document.getElementById("refClaimed").textContent = state.refClaimed;
  document.getElementById("refBank").textContent = state.refBank;

  document.getElementById("langSelect").value = state.lang;
  document.getElementById("adminPanelBtn").hidden = Number(state.userId) !== ADMIN_ID;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (k) el.textContent = t(k);
  });

  renderTasks();
  renderHistory();
  renderRating();
}

function switchTab(tabId) {
  haptic("light");
  document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  const target = document.getElementById(`tab-${tabId}`);
  if (target) target.classList.add("active");
  const btn = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
  if (btn) btn.classList.add("active");
}

function switchProfileSub(subId, btn) {
  haptic("light");
  document.querySelectorAll(".profile-subtabs .seg-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  document.querySelectorAll(".prof-pane").forEach(p => p.classList.remove("active"));
  document.getElementById(`prof-${subId}`).classList.add("active");
}

function changeLanguage(lang) {
  state.lang = lang;
  saveState();
}

// LIVE STRIP
function initLiveStrip() {
  const track = document.getElementById("liveTrack");
  const names = ["Alex", "Maks", "Dima", "Vika", "Artem", "Nika", "Vlad", "Egor"];
  const items = [];
  for (let i = 0; i < 14; i++) {
    const g = GIFTS_CATALOG[i % GIFTS_CATALOG.length];
    const nm = names[i % names.length];
    items.push(`
      <div class="live-item" onclick="switchTab('gifts')">
        ${renderGiftVisual(g, 42)}
        <span class="live-user-dot">${nm[0]}</span>
      </div>
    `);
  }
  track.innerHTML = items.join("") + items.join("");
}

// ВИДЕОРЕКЛАМА
function watchRewardAd() {
  if (state.adsToday >= 15) {
    notify("Дневной лимит 15/15 реклам выполнен! Приходи завтра.", "error");
    return;
  }
  showModal("Просмотр рекламы", `
    <div style="text-align:center;padding:12px 0">
      <div style="font-size:15px;font-weight:700;margin-bottom:8px">Рекламный ролик (Adsgram / Monetag)</div>
      <div style="color:#8da2b8;font-size:13px;margin-bottom:16px">Досмотрите ролик до конца, чтобы получить +10 🎟</div>
      <div class="ppb-bar" style="height:10px;margin-bottom:16px"><div class="ppb-fill" id="adSimBar" style="width:0%"></div></div>
      <button class="btn-primary-3d" id="adClaimBtn" disabled style="width:100%;opacity:0.5">Подождите 3 сек...</button>
    </div>
  `);
  let sec = 3;
  const bar = document.getElementById("adSimBar");
  const btn = document.getElementById("adClaimBtn");
  const iv = setInterval(() => {
    sec--;
    if (bar) bar.style.width = `${((3 - sec) / 3) * 100}%`;
    if (sec <= 0) {
      clearInterval(iv);
      if (btn) {
        btn.disabled = false;
        btn.style.opacity = "1";
        btn.textContent = "Забрать +10 🎟";
        btn.onclick = () => {
          state.adsToday++;
          state.tickets += 10;
          state.questProgress.ads++;
          addHistory("Просмотр видеорекламы", "+10 🎟", true);
          saveState();
          hideModal();
          notify("Начислено +10 🎟!");
        };
      }
    } else if (btn) {
      btn.textContent = `Подождите ${sec} сек...`;
    }
  }, 1000);
}

// ЕЖЕДНЕВНЫЙ КЕЙС 24Ч
function openDailyCaseModal() {
  const now = Date.now();
  const leftMs = 24 * 3600 * 1000 - (now - state.lastCaseTs);
  const ready = leftMs <= 0;
  const previewList = GIFTS_CATALOG.slice(0, 8).map(g => `
    <div class="task-row">
      ${renderGiftVisual(g, 42)}
      <div class="tr-info">
        <div class="tr-title">${g.name}</div>
        <div class="tr-sub">Ценность: ⭐ ${g.stars}</div>
      </div>
      <span class="tr-pill">${g.stars * 300} 🎟</span>
    </div>
  `).join("");

  showModal("Ежедневный кейс 24ч", `
    <div style="text-align:center;margin-bottom:14px">
      <p style="font-size:13px;color:#8da2b8;margin:0 0 12px">Открывай раз в 24 часа и выигрывай до 150 🎟 или редкий подарок!</p>
      <button class="btn-primary-3d" style="width:100%" ${ready ? "" : "disabled"} onclick="spinDailyCase()">
        ${ready ? "Открыть бесплатный кейс" : "Следующий через " + Math.ceil(leftMs / 3600000) + " ч."}
      </button>
    </div>
    <div style="font-size:13px;font-weight:800;margin:10px 0 6px;color:#8da2b8">Возможные призы витрины:</div>
    <div class="task-group-card">${previewList}</div>
  `);
}

function spinDailyCase() {
  state.lastCaseTs = Date.now();
  const rewards = [15, 20, 25, 35, 50, 75, 100];
  const won = rewards[Math.floor(Math.random() * rewards.length)];
  state.tickets += won;
  addHistory("Ежедневный кейс 24ч", `+${won} 🎟`, true);
  saveState();
  showModal("Поздравляем!", `
    <div style="text-align:center;padding:14px 0">
      <div style="font-size:26px;font-weight:900;color:#fde047;margin-bottom:8px">+${won} 🎟</div>
      <div style="font-size:13px;color:#8da2b8;margin-bottom:16px">Хочешь удвоить выигрыш за просмотр рекламы?</div>
      <button class="btn-primary-3d" style="width:100%;margin-bottom:8px" onclick="doubleReward(${won})">Удвоить ×2 (+${won} 🎟) за рекламу</button>
      <button class="btn-dark-3d" style="width:100%" onclick="hideModal()">Забрать и закрыть</button>
    </div>
  `);
}

function doubleReward(extra) {
  state.tickets += extra;
  addHistory("Удвоение награды ×2", `+${extra} 🎟`, true);
  saveState();
  hideModal();
  notify(`Награда удвоена: +${extra} 🎟!`);
}

// КАЛЕНДАРЬ 30 ДНЕЙ
function openCalendarModal() {
  const daysHtml = CALENDAR_30.map(d => {
    const claimed = state.calClaimedDays.includes(d.day);
    const nextDay = state.calClaimedDays.length + 1;
    const isCurrent = d.day === nextDay && !claimed;
    return `
      <div onclick="${isCurrent ? `claimCalendarDay(${d.day}, ${d.reward})` : ""}" style="
        background:${claimed ? "rgba(34,197,94,0.18)" : isCurrent ? "rgba(59,130,246,0.28)" : "#131e2b"};
        border:1px solid ${isCurrent ? "#3b82f6" : "rgba(255,255,255,0.08)"};
        border-radius:12px;padding:8px 4px;text-align:center;cursor:${isCurrent ? "pointer" : "default"}">
        <div style="font-size:10px;color:#8da2b8">День ${d.day}</div>
        <div style="font-size:12px;font-weight:900;color:${claimed ? "#4ade80" : "#fde047"};margin-top:3px">
          ${claimed ? "✓" : "+" + d.reward + " 🎟"}
        </div>
      </div>
    `;
  }).join("");

  showModal("Календарь наград (30 дней)", `
    <p style="font-size:12px;color:#8da2b8;margin:0 0 10px">Заходи каждый день! Календарь автоматически обновляется 1-го числа месяца.</p>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${daysHtml}</div>
  `);
}

function claimCalendarDay(day, reward) {
  state.calClaimedDays.push(day);
  state.tickets += reward;
  addHistory(`Календарь: День ${day}`, `+${reward} 🎟`, true);
  saveState();
  hideModal();
  notify(`День ${day}: +${reward} 🎟!`);
}

// ПРОМО-КЕЙС
function openPromoCaseModal() {
  showModal("Промо-кейс", `
    <p style="font-size:13px;color:#8da2b8;margin:0 0 12px">Введи секретный код со стрима или канала спонсора, чтобы открыть бонусный кейс:</p>
    <div class="promo-input-row">
      <input type="text" id="modalPromoInp" placeholder="Например: LIVE50" />
      <button class="btn-primary-3d btn-sm" onclick="activatePromoFromModal()">Открыть</button>
    </div>
  `);
}

function activatePromoFromModal() {
  const code = (document.getElementById("modalPromoInp").value || "").trim().toUpperCase();
  applyPromo(code);
}

function activatePromoCode() {
  const code = (document.getElementById("promoCodeInput").value || "").trim().toUpperCase();
  applyPromo(code);
}

function applyPromo(code) {
  if (!code) return;
  if (state.usedPromos.includes(code)) {
    notify("Ты уже активировал этот промокод!", "error");
    return;
  }
  const p = state.adminConfig.promos[code];
  if (!p || p.usesLeft <= 0) {
    notify("Промокод не найден или закончился.", "error");
    return;
  }
  p.usesLeft--;
  state.usedPromos.push(code);
  state.tickets += p.reward;
  addHistory(`Промокод ${code}`, `+${p.reward} 🎟`, true);
  saveState();
  hideModal();
  notify(`Промокод активирован: +${p.reward} 🎟!`);
}

// ЗАДАНИЯ, БИРЖА И РЕФЕРАЛЫ
function renderTasks() {
  const opEl = document.getElementById("opChannelsList");
  opEl.innerHTML = state.adminConfig.opChannels.map(ch => {
    const done = state.completedOp.includes(ch.id);
    return `
      <div class="task-row" onclick="handleOpClick('${ch.id}', '${ch.url}', ${ch.reward}, '${ch.title}')">
        <div class="tr-ico-circle" style="background:${ch.color}">📢</div>
        <div class="tr-info">
          <div class="tr-title">${ch.title}</div>
          <div class="tr-sub">${ch.sub}</div>
        </div>
        ${done ? `<div class="tr-done">✓</div>` : `<div class="tr-pill">+${ch.reward} 🎟</div>`}
      </div>
    `;
  }).join("");

  const dqEl = document.getElementById("dailyQuestsList");
  dqEl.innerHTML = DAILY_QUESTS.map(q => {
    let cur = 0;
    if (q.type === "ads") cur = state.questProgress.ads;
    if (q.type === "streak") cur = state.calClaimedDays.length;
    if (q.type === "games") cur = state.questProgress.games;
    if (q.type === "pvp") cur = state.questProgress.pvpWins;
    const done = state.questClaimed.includes(q.id);
    const ready = cur >= q.target && !done;
    const pct = Math.min(100, Math.round((cur / q.target) * 100));
    return `
      <div class="task-row" onclick="${ready ? `claimQuest('${q.id}', ${q.reward}, '${q.title}')` : ""}">
        <div class="tr-ico-circle" style="background:#f59e0b">⚡</div>
        <div class="tr-info">
          <div class="tr-title">${q.title}</div>
          <div class="tr-sub">${Math.min(cur, q.target)} / ${q.target}</div>
          <div class="tr-prog"><div class="tr-prog-fill" style="width:${pct}%"></div></div>
        </div>
        ${done ? `<div class="tr-done">✓</div>` : `<div class="tr-pill" style="${ready ? "background:#22c55e;color:#fff" : ""}">+${q.reward} 🎟</div>`}
      </div>
    `;
  }).join("");

  const exEl = document.getElementById("exchangeTasksList");
  exEl.innerHTML = state.adminConfig.exchangeTasks.map(ex => {
    const done = state.completedOp.includes(ex.id);
    return `
      <div class="task-row" onclick="handleOpClick('${ex.id}', '${ex.url}', ${ex.reward}, '${ex.title}')">
        <div class="tr-ico-circle" style="background:#8b5cf6">🚀</div>
        <div class="tr-info">
          <div class="tr-title">${ex.title}</div>
          <div class="tr-sub">${ex.sub}</div>
        </div>
        ${done ? `<div class="tr-done">✓</div>` : `<div class="tr-pill">+${ex.reward} 🎟</div>`}
      </div>
    `;
  }).join("");
}

function handleOpClick(id, url, reward, title) {
  if (state.completedOp.includes(id)) return;
  window.open(url, "_blank");
  showModal("Проверка подписки", `
    <p style="font-size:13px;color:#8da2b8;margin:0 0 14px">Подпишитесь на <b>${title}</b> и нажмите кнопку проверки ниже:</p>
    <button class="btn-primary-3d" style="width:100%" onclick="confirmOpTask('${id}', ${reward}, '${title}')">Проверить и забрать +${reward} 🎟</button>
  `);
}

function confirmOpTask(id, reward, title) {
  if (!state.completedOp.includes(id)) {
    state.completedOp.push(id);
    state.tickets += reward;
    addHistory(`Задание: ${title}`, `+${reward} 🎟`, true);
    saveState();
  }
  hideModal();
  notify(`Выполнено! +${reward} 🎟`);
}

function claimQuest(id, reward, title) {
  state.questClaimed.push(id);
  state.tickets += reward;
  addHistory(`Квест дня: ${title}`, `+${reward} 🎟`, true);
  saveState();
  notify(`Квест выполнен: +${reward} 🎟!`);
}

function openCreateOrderModal() {
  const isOwner = Number(state.userId) === ADMIN_ID;
  showModal("Разместить задание на Бирже", `
    <p style="font-size:12px;color:#8da2b8;margin:0 0 10px">
      ${isOwner ? "Режим владельца: размещение бесплатно." : "Оплата размещения происходит в реальных Telegram Stars (минимум 50 ⭐ за 100 выполнений)."}
    </p>
    <input type="text" id="ordTitle" placeholder="Название канала или бота" style="width:100%;margin-bottom:8px;background:#0e1621;border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:10px;color:#fff" />
    <input type="text" id="ordUrl" placeholder="Ссылка https://t.me/..." style="width:100%;margin-bottom:12px;background:#0e1621;border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:10px;color:#fff" />
    <button class="btn-primary-3d" style="width:100%" onclick="submitExchangeOrder()">
      ${isOwner ? "Добавить на Биржу бесплатно" : "Оплатить 50 ⭐ и запустить"}
    </button>
  `);
}

function submitExchangeOrder() {
  const title = (document.getElementById("ordTitle").value || "").trim();
  const url = (document.getElementById("ordUrl").value || "").trim();
  if (!title || !url) return notify("Заполни название и ссылку!", "error");

  if (Number(state.userId) === ADMIN_ID) {
    state.adminConfig.exchangeTasks.unshift({ id: "ex_" + Date.now(), title, sub: "Спонсорский канал", url, reward: 30 });
    saveState();
    hideModal();
    notify("Задание добавлено на Биржу!");
  } else {
    hideModal();
    notify("Заявка на размещение за Stars отправлена владельцу!");
  }
}

function getRefUrl() {
  return `https://t.me/share/url?url=${encodeURIComponent("https://t.me/StarVault_Gifts_bot?start=ref_" + state.userId)}&text=${encodeURIComponent("Забирай подарки Telegram бесплатно в StarVault!")}`;
}

function shareRefLink() {
  window.open(getRefUrl(), "_blank");
}

function copyRefLink() {
  const link = `https://t.me/StarVault_Gifts_bot?start=ref_${state.userId}`;
  navigator.clipboard?.writeText(link);
  notify("Реферальная ссылка скопирована!");
}

// ВИТРИНА ПОДАРКОВ 1-В-1 КАК В TELEGRAM
let currentGiftFilter = "all";

function renderGifts() {
  const grid = document.getElementById("giftsGrid");
  const filtered = GIFTS_CATALOG.filter(g => currentGiftFilter === "all" ? true : g.type === currentGiftFilter);
  grid.innerHTML = filtered.map(g => `
    <div class="gift-card-tg" onclick="onGiftCardClick(this, '${g.id}')">
      ${g.market ? `<div class="market-ribbon">маркет</div>` : ""}
      ${renderGiftVisual(g, 66)}
      <div class="gift-name-tg">${g.name}</div>
      <div class="gift-price-pill">
        <svg class="ico-star" viewBox="0 0 24 24"><path fill="url(#starGrad)" d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>
        <span>${g.stars}</span>
      </div>
    </div>
  `).join("");
}

function filterGifts(filter, btn) {
  haptic("light");
  currentGiftFilter = filter;
  document.querySelectorAll("#tab-gifts .seg-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderGifts();
}

function onGiftCardClick(cardEl, giftId) {
  haptic("medium");
  cardEl.classList.remove("wobble");
  void cardEl.offsetWidth;
  cardEl.classList.add("wobble");

  const gift = GIFTS_CATALOG.find(x => x.id === giftId);
  if (!gift) return;
  const needTickets = gift.stars * TICKETS_PER_STAR;
  const canAfford = state.stars >= gift.stars;

  showModal(gift.name, `
    <div style="text-align:center">
      <div style="display:flex;justify-content:center;margin:8px 0">${renderGiftVisual(gift, 96)}</div>
      <div style="font-size:18px;font-weight:900;color:#fde047;margin-bottom:4px">Цена: ${gift.stars} ⭐ (${needTickets} 🎟)</div>
      <div style="font-size:12px;color:#8da2b8;margin-bottom:14px">Ваш баланс: ${state.stars} ⭐ • ${state.tickets} 🎟</div>
      <input type="text" id="withdrawUsername" value="${state.username}" placeholder="Ваш @username в Telegram" style="width:100%;margin-bottom:12px;background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:11px;color:#fff;text-align:center;font-weight:700" />
      ${canAfford
        ? `<button class="btn-primary-3d" style="width:100%" onclick="confirmWithdrawGift('${gift.id}')">Обменять и вывести подарок</button>`
        : `<button class="btn-dark-3d" style="width:100%" onclick="openWalletModal()">Не хватает ⭐ — открыть обменник</button>`
      }
    </div>
  `);
}

async function confirmWithdrawGift(giftId) {
  const gift = GIFTS_CATALOG.find(x => x.id === giftId);
  const targetUser = (document.getElementById("withdrawUsername").value || "").trim();
  if (!gift || state.stars < gift.stars) return;
  if (!targetUser) return notify("Укажи свой @username для получения подарка!", "error");

  state.stars -= gift.stars;
  addHistory(`Вывод: ${gift.name}`, `-${gift.stars} ⭐`, false);
  const order = {
    id: Date.now(),
    giftName: gift.name,
    stars: gift.stars,
    username: targetUser,
    userId: state.userId,
    date: new Date().toLocaleString("ru-RU")
  };
  state.withdrawals.unshift(order);
  saveState();
  hideModal();
  notify(`Заявка на «${gift.name}» отправлена! Подарок придёт в течение 24ч.`);

  const token = state.adminConfig.botToken;
  const text = `🎁 НОВАЯ ЗАЯВКА НА ВЫВОД!\n\nПодарок: ${gift.name} (${gift.stars} ⭐)\nПолучатель: ${targetUser}\nID игрока: ${state.userId}\nДата: ${order.date}`;
  if (token) {
    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: ADMIN_ID, text })
      });
    } catch (e) {}
  } else if (tg && tg.sendData) {
    try { tg.sendData(JSON.stringify(order)); } catch (e) {}
  }
}

// КОШЕЛЁК И ОБМЕННИК (300 🎟 = 1 ⭐)
function openWalletModal() {
  const maxStars = Math.floor(state.tickets / TICKETS_PER_STAR);
  showModal("Кошелёк StarVault", `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
      <div style="background:#131e2b;padding:12px;border-radius:14px;text-align:center">
        <div style="font-size:11px;color:#8da2b8">Билеты</div>
        <div style="font-size:18px;font-weight:900;color:#60a5fa">${state.tickets} 🎟</div>
      </div>
      <div style="background:#131e2b;padding:12px;border-radius:14px;text-align:center">
        <div style="font-size:11px;color:#8da2b8">Звёзды для вывода</div>
        <div style="font-size:18px;font-weight:900;color:#fde047">${state.stars} ⭐</div>
      </div>
    </div>

    <div style="background:#131e2b;padding:12px;border-radius:14px;margin-bottom:12px">
      <div style="font-size:13px;font-weight:800;margin-bottom:6px">Обменник (Курс: 300 🎟 = 1 ⭐)</div>
      <div style="font-size:12px;color:#8da2b8;margin-bottom:10px">Доступно к обмену сейчас: <b>${maxStars} ⭐</b></div>
      <button class="btn-primary-3d" style="width:100%" ${maxStars < 1 ? "disabled" : ""} onclick="exchangeAllTickets()">
        Обменять ${maxStars * TICKETS_PER_STAR} 🎟 на ${maxStars} ⭐
      </button>
    </div>

    <div style="background:#131e2b;padding:12px;border-radius:14px">
      <div style="font-size:13px;font-weight:800;margin-bottom:6px">Пополнить баланс для игр (Telegram Stars)</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
        <button class="btn-dark-3d" onclick="buyTicketsDemo(15, 3000)">15 ⭐<br><small>+3000 🎟</small></button>
        <button class="btn-dark-3d" onclick="buyTicketsDemo(50, 11000)">50 ⭐<br><small>+11000 🎟</small></button>
        <button class="btn-dark-3d" onclick="buyTicketsDemo(100, 25000)">100 ⭐<br><small>+25000 🎟</small></button>
      </div>
    </div>
  `);
}

function exchangeAllTickets() {
  const starsToGet = Math.floor(state.tickets / TICKETS_PER_STAR);
  if (starsToGet < 1) return;
  const spent = starsToGet * TICKETS_PER_STAR;
  state.tickets -= spent;
  state.stars += starsToGet;
  state.totalStarsEarned += starsToGet;
  addHistory(`Обмен билетов в Звёзды`, `+${starsToGet} ⭐`, true);
  saveState();
  hideModal();
  notify(`Обменено ${spent} 🎟 → ${starsToGet} ⭐!`);
}

function buyTicketsDemo(starsCost, ticketsPack) {
  notify(`Оплата ${starsCost} ⭐ через Telegram Stars: подключи токен бота для приёма платежей.`, "info");
}

// 4 ИГРЫ СО СВОБОДНЫМ ВВОДОМ СТАВКИ И ЗАЩИТОЙ ЭКОНОМИКИ
function openGameModal(game) {
  if (game === "crash") renderCrashGame();
  if (game === "mines") renderMinesGame();
  if (game === "wheel") renderWheelGame();
  if (game === "pvp") renderPvpGame();
}

// 1. CRASH (от 50 🎟)
let crashInterval = null;
function renderCrashGame() {
  showModal("Crash — Взлёт ракеты", `
    <div style="background:#0e1621;border-radius:16px;padding:22px;text-align:center;margin-bottom:12px;border:1px solid rgba(56,189,248,0.25)">
      <div id="crashMult" style="font-size:38px;font-weight:900;color:#38bdf8">1.00x</div>
      <div id="crashStatus" style="font-size:12px;color:#8da2b8;margin-top:4px">Мин. ставка: 50 🎟</div>
    </div>
    <div style="display:flex;gap:8px;margin-bottom:10px">
      <input type="number" id="crashBet" value="50" min="50" style="flex:1;background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:11px;color:#fff;font-weight:800" />
      <button class="btn-primary-3d" id="crashBtn" style="flex:1.4" onclick="startCrash()">Ставка</button>
    </div>
  `);
}

function startCrash() {
  const bet = Math.floor(Number(document.getElementById("crashBet").value));
  if (bet < 50) return notify("Минимальная ставка в Crash — 50 🎟", "error");
  if (state.tickets < bet) return notify("Недостаточно билетов!", "error");

  state.tickets -= bet;
  state.questProgress.games++;
  addHistory("Ставка в Crash", `-${bet} 🎟`, false);
  saveState();

  const btn = document.getElementById("crashBtn");
  const multEl = document.getElementById("crashMult");
  const stEl = document.getElementById("crashStatus");

  // Защита экономики: низкий краш при высоких ставках
  const r = Math.random();
  const crashAt = r < 0.35 ? +(1.05 + Math.random() * 0.35).toFixed(2) : +(1.4 + Math.random() * 2.8).toFixed(2);
  let cur = 1.00;
  let cashed = false;

  btn.textContent = `Забрать ${bet} 🎟`;
  btn.style.background = "linear-gradient(180deg, #22c55e, #15803d)";
  stEl.textContent = "Ракета летит! Успей забрать!";

  btn.onclick = () => {
    if (cashed) return;
    cashed = true;
    clearInterval(crashInterval);
    const win = Math.floor(bet * cur);
    state.tickets += win;
    addHistory(`Выигрыш в Crash (${cur.toFixed(2)}x)`, `+${win} 🎟`, true);
    saveState();
    stEl.textContent = `Ты забрал +${win} 🎟!`;
    btn.textContent = "Играть снова";
    btn.style.background = "";
    btn.onclick = startCrash;
  };

  clearInterval(crashInterval);
  crashInterval = setInterval(() => {
    cur = +(cur + 0.04).toFixed(2);
    if (multEl) multEl.textContent = cur.toFixed(2) + "x";
    if (!cashed && btn) btn.textContent = `Забрать ${Math.floor(bet * cur)} 🎟`;
    if (cur >= crashAt) {
      clearInterval(crashInterval);
      if (!cashed) {
        if (multEl) { multEl.style.color = "#f43f5e"; multEl.textContent = `CRASH ${crashAt}x`; }
        if (stEl) stEl.textContent = "Ракета взорвалась!";
        if (btn) { btn.textContent = "Ставка"; btn.style.background = ""; btn.onclick = startCrash; }
      }
    }
  }, 110);
}

// 2. MINES 5x5 (от 100 🎟)
let minesState = null;
function renderMinesGame() {
  showModal("Mines 5×5 (5 бомб)", `
    <div id="minesBoard" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px">
      ${Array.from({ length: 25 }, (_, i) => `<button class="mine-cell" data-idx="${i}" onclick="clickMineCell(${i})" style="aspect-ratio:1;background:#131e2b;border:1px solid rgba(255,255,255,0.1);border-radius:10px;color:#fff;font-weight:900;font-size:16px">?</button>`).join("")}
    </div>
    <div style="display:flex;gap:8px">
      <input type="number" id="minesBet" value="100" min="100" style="flex:1;background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:11px;color:#fff;font-weight:800" />
      <button class="btn-primary-3d" id="minesActionBtn" style="flex:1.4" onclick="startMines()">Начать (от 100 🎟)</button>
    </div>
  `);
}

function startMines() {
  const bet = Math.floor(Number(document.getElementById("minesBet").value));
  if (bet < 100) return notify("Минимальная ставка в Mines — 100 🎟", "error");
  if (state.tickets < bet) return notify("Недостаточно билетов!", "error");

  state.tickets -= bet;
  state.questProgress.games++;
  addHistory("Ставка в Mines", `-${bet} 🎟`, false);
  saveState();

  const bombs = new Set();
  while (bombs.size < 5) bombs.add(Math.floor(Math.random() * 25));
  minesState = { bet, bombs, opened: 0, active: true };

  document.querySelectorAll(".mine-cell").forEach(c => {
    c.textContent = "?";
    c.style.background = "#1c2d42";
  });
  const btn = document.getElementById("minesActionBtn");
  btn.textContent = `Забрать ${bet} 🎟`;
  btn.onclick = cashoutMines;
}

function clickMineCell(idx) {
  if (!minesState || !minesState.active) return;
  const cell = document.querySelector(`.mine-cell[data-idx="${idx}"]`);
  if (!cell || cell.dataset.done) return;
  cell.dataset.done = "1";

  if (minesState.bombs.has(idx)) {
    minesState.active = false;
    cell.textContent = "💣";
    cell.style.background = "#be123c";
    notify("Бум! Вы попали на бомбу.", "error");
    const btn = document.getElementById("minesActionBtn");
    btn.textContent = "Играть снова";
    btn.onclick = renderMinesGame;
  } else {
    minesState.opened++;
    cell.textContent = "💎";
    cell.style.background = "#15803d";
    const mult = +(1 + minesState.opened * 0.22).toFixed(2);
    const curWin = Math.floor(minesState.bet * mult);
    document.getElementById("minesActionBtn").textContent = `Забрать ${curWin} 🎟 (${mult}x)`;
  }
}

function cashoutMines() {
  if (!minesState || !minesState.active || minesState.opened === 0) return;
  minesState.active = false;
  const mult = +(1 + minesState.opened * 0.22).toFixed(2);
  const win = Math.floor(minesState.bet * mult);
  state.tickets += win;
  addHistory(`Выигрыш в Mines (${mult}x)`, `+${win} 🎟`, true);
  saveState();
  hideModal();
  notify(`Вы забрали +${win} 🎟!`);
}

// 3. РУЛЕТКА (от 10 🎟)
function renderWheelGame() {
  showModal("Колесо Рулетки", `
    <div style="text-align:center;margin-bottom:14px">
      <div id="wheelResult" style="font-size:22px;font-weight:900;color:#fde047;padding:24px;background:#0e1621;border-radius:16px;border:1px solid rgba(251,191,36,0.3)">
        Сектора: 0x • 1.5x • 2x • 3x • 5x
      </div>
    </div>
    <div style="display:flex;gap:8px">
      <input type="number" id="wheelBet" value="20" min="10" style="flex:1;background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:11px;color:#fff;font-weight:800" />
      <button class="btn-primary-3d" style="flex:1.4" onclick="spinWheel()">Крутить (от 10 🎟)</button>
    </div>
  `);
}

function spinWheel() {
  const bet = Math.floor(Number(document.getElementById("wheelBet").value));
  if (bet < 10) return notify("Минимальная ставка — 10 🎟", "error");
  if (state.tickets < bet) return notify("Недостаточно билетов!", "error");

  state.tickets -= bet;
  state.questProgress.games++;
  const pool = [0, 0, 0, 1.5, 1.5, 2, 3, 5];
  const mult = pool[Math.floor(Math.random() * pool.length)];
  const win = Math.floor(bet * mult);
  if (win > 0) {
    state.tickets += win;
    addHistory(`Рулетка (${mult}x)`, `+${win} 🎟`, true);
  } else {
    addHistory("Рулетка (0x)", `-${bet} 🎟`, false);
  }
  saveState();
  document.getElementById("wheelResult").textContent = win > 0 ? `Выпало ${mult}x → +${win} 🎟!` : `Выпало 0x — попробуй ещё!`;
}

// 4. PVP JACKPOT БАРАБАН (от 10 🎟, таймер 15 сек от первой ставки)
function renderPvpGame() {
  showModal("PvP Jackpot Барабан", `
    <div style="background:#0e1621;border-radius:16px;padding:14px;text-align:center;margin-bottom:12px">
      <div style="font-size:12px;color:#8da2b8">Соперники в комнате (ожидание 15 сек после ставки):</div>
      <div id="pvpRoomInfo" style="font-size:15px;font-weight:800;margin-top:6px;color:#60a5fa">Сделайте ставку, чтобы запустить 15-сек. таймер</div>
    </div>
    <div style="display:flex;gap:8px">
      <input type="number" id="pvpBet" value="30" min="10" style="flex:1;background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:11px;color:#fff;font-weight:800" />
      <button class="btn-primary-3d" id="pvpStartBtn" style="flex:1.4" onclick="startPvpRound()">Войти в раунд</button>
    </div>
  `);
}

function startPvpRound() {
  const bet = Math.floor(Number(document.getElementById("pvpBet").value));
  if (bet < 10) return notify("Минимальная ставка — 10 🎟", "error");
  if (state.tickets < bet) return notify("Недостаточно билетов!", "error");

  state.tickets -= bet;
  state.questProgress.games++;
  saveState();

  const bot1 = Math.max(10, Math.floor(bet * (0.7 + Math.random() * 0.8)));
  const bot2 = Math.max(10, Math.floor(bet * (0.5 + Math.random() * 0.9)));
  const totalBank = bet + bot1 + bot2;
  const myChance = Math.round((bet / totalBank) * 100);

  let sec = 15;
  const info = document.getElementById("pvpRoomInfo");
  const btn = document.getElementById("pvpStartBtn");
  btn.disabled = true;

  const iv = setInterval(() => {
    sec--;
    if (info) info.innerHTML = `Банк: <b>${totalBank} 🎟</b> • Ваш шанс: <b>${myChance}%</b><br>Крутим барабан через <b>${sec} сек...</b>`;
    if (sec <= 0) {
      clearInterval(iv);
      const roll = Math.random() * 100;
      if (roll < myChance) {
        const prize = Math.floor(totalBank * 0.9);
        state.tickets += prize;
        state.questProgress.pvpWins++;
        addHistory("Победа в PvP Jackpot", `+${prize} 🎟`, true);
        if (info) info.innerHTML = `<span style="color:#4ade80">Победа! Вы забрали банк +${prize} 🎟!</span>`;
      } else {
        addHistory("Проигрыш в PvP Jackpot", `-${bet} 🎟`, false);
        if (info) info.innerHTML = `<span style="color:#f43f5e">Победил соперник! Попробуй ещё раз.</span>`;
      }
      saveState();
      if (btn) { btn.disabled = false; btn.textContent = "Новый раунд"; }
    }
  }, 1000);
}

// ИСТОРИЯ И РЕЙТИНГ
function renderHistory() {
  const el = document.getElementById("historyList");
  el.innerHTML = state.history.map(h => `
    <div class="hist-row">
      <div class="hist-bag">💰</div>
      <div class="hist-mid">
        <div class="hist-title">${h.title}</div>
        <div class="hist-delta ${h.positive ? "delta-pos" : "delta-neg"}">${h.delta}</div>
      </div>
      <div class="hist-right">
        <div>#${h.id}</div>
        <div class="hist-date">${h.date}</div>
      </div>
    </div>
  `).join("");
}

function renderRating() {
  const prizesEl = document.getElementById("ratingPrizesGrid");
  const topGifts = [GIFTS_CATALOG[5], GIFTS_CATALOG[4], GIFTS_CATALOG[2]];
  const counts = ["x10", "x5", "x3"];
  prizesEl.innerHTML = topGifts.map((g, i) => `
    <div class="rp-item">
      ${renderGiftVisual(g, 54)}
      <span class="rp-pill">${counts[i]}</span>
    </div>
  `).join("");

  const leaders = [
    { name: "lovewerts", stars: 3141 },
    { name: "vliyanie_ars", stars: 2348 },
    { name: "kirill_top", stars: 1890 },
    { name: "cryptokid", stars: 1420 },
    { name: state.userName, stars: state.totalStarsEarned, me: true }
  ].sort((a, b) => b.stars - a.stars);

  document.getElementById("leaderboardList").innerHTML = leaders.map((u, idx) => `
    <div class="lb-row" style="${u.me ? "border:1px solid #3b82f6" : ""}">
      <div class="lb-ava">${u.name[0].toUpperCase()}</div>
      <div class="lb-info">
        <div class="lb-name">${u.name} ${u.me ? "(Вы)" : ""}</div>
        <div class="lb-stars">${u.stars} звёзд заработано</div>
      </div>
      <div class="lb-rank">#${idx + 1}</div>
    </div>
  `).join("");
}

// АДМИН-ПАНЕЛЬ ВЛАДЕЛЬЦА (ID 8426837997)
function openAdminModal() {
  if (Number(state.userId) !== ADMIN_ID) return;
  const ordersHtml = state.withdrawals.length
    ? state.withdrawals.map(w => `<div style="font-size:12px;padding:6px;border-bottom:1px solid rgba(255,255,255,0.08)"><b>${w.giftName}</b> (${w.stars} ⭐) → ${w.username} (${w.date})</div>`).join("")
    : `<div style="font-size:12px;color:#8da2b8">Заявок на вывод пока нет</div>`;

  showModal("⚙ Админ-панель владельца", `
    <div style="display:flex;flex-direction:column;gap:10px">
      <label style="font-size:12px;color:#8da2b8">Токен бота (для мгновенных заявок в личку):</label>
      <input type="text" id="admToken" value="${state.adminConfig.botToken}" placeholder="123456:ABC-DEF..." style="background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:10px;padding:9px;color:#fff" />

      <label style="font-size:12px;color:#8da2b8">Спонсорский баннер на Главной (Заголовок / Ссылка):</label>
      <input type="text" id="admSpTitle" value="${state.adminConfig.sponsorTitle}" style="background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:10px;padding:9px;color:#fff" />
      <input type="text" id="admSpUrl" value="${state.adminConfig.sponsorUrl}" style="background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:10px;padding:9px;color:#fff" />

      <label style="font-size:12px;color:#8da2b8">Создать промокод (Код / Награда в 🎟):</label>
      <div style="display:flex;gap:6px">
        <input type="text" id="admNewPromo" placeholder="DROP100" style="flex:1;background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:10px;padding:9px;color:#fff" />
        <input type="number" id="admNewPromoVal" value="100" style="width:80px;background:#0e1621;border:1px solid rgba(255,255,255,0.14);border-radius:10px;padding:9px;color:#fff" />
      </div>

      <button class="btn-primary-3d" onclick="saveAdminSettings()">Сохранить настройки</button>

      <div style="font-size:13px;font-weight:800;margin-top:8px">Последние заявки на вывод:</div>
      <div style="background:#0e1621;border-radius:12px;padding:8px;max-height:140px;overflow-y:auto">${ordersHtml}</div>
    </div>
  `);
}

function saveAdminSettings() {
  state.adminConfig.botToken = document.getElementById("admToken").value.trim();
  state.adminConfig.sponsorTitle = document.getElementById("admSpTitle").value.trim();
  state.adminConfig.sponsorUrl = document.getElementById("admSpUrl").value.trim();
  const pCode = document.getElementById("admNewPromo").value.trim().toUpperCase();
  const pVal = Number(document.getElementById("admNewPromoVal").value);
  if (pCode && pVal > 0) {
    state.adminConfig.promos[pCode] = { reward: pVal, usesLeft: 200 };
  }
  saveState();
  hideModal();
  notify("Настройки Админ-панели сохранены!");
}

// СМЕНА АВАТАРКИ
document.getElementById("avatarUploadInput")?.addEventListener("change", e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.avatarData = reader.result;
    saveState();
    notify("Аватарка обновлена!");
  };
  reader.readAsDataURL(file);
});

// МОДАЛЬНЫЕ ОКНА
function showModal(title, html) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = html;
  document.getElementById("modalBackdrop").classList.add("open");
}

function hideModal() {
  document.getElementById("modalBackdrop").classList.remove("open");
}

function closeModal(e) {
  if (e.target.id === "modalBackdrop") hideModal();
}

// ЖИВОЙ ОНЛАЙН
setInterval(() => {
  const el = document.getElementById("onlineCount");
  if (!el) return;
  const cur = Number(el.textContent) || 148;
  const next = Math.max(95, cur + Math.floor(Math.random() * 7) - 3);
  el.textContent = next;
}, 4500);

// ЗАПУСК
initLiveStrip();
renderGifts();
updateAllUI();
