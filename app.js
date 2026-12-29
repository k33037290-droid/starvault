(function() {
  const OWNER_ID = 8426837997;
  const RATE_TICKETS_PER_STAR = 300;
  const DEFAULT_STATE = {
    tickets: 0,
    stars: 0,
    totalStarsEarned: 0,
    adsWatchedToday: 0,
    lastAdDate: "",
    lastCaseTime: 0,
    calDay: 1,
    calClaimedDate: "",
    opDone: [],
    dailyDone: [],
    exchangeDone: [],
    usedPromos: [],
    refCount: 0,
    refClaimed: 0,
    refBank: 0,
    gamesPlayedToday: 0,
    pvpWinsToday: 0,
    lang: "",
    customAvatar: "",
    history: [],
    adminConfig: {
      botToken: "",
      sponsorTitle: "Спонсор дня • StarVault News",
      sponsorDesc: "Подпишись и забирай бонусные промокоды",
      sponsorUrl: "https://t.me/telegram",
      customPromos: { "START50": 50, "LIVE100": 100, "VIP2026": 150 },
      customOrders: []
    }
  };

  let state = loadState();
  let currentGiftFilter = "all";
  let currentLang = "ru";

  function loadState() {
    try {
      const raw = localStorage.getItem("starvault_state_v4");
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed, {
        adminConfig: Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE.adminConfig)), parsed.adminConfig || {})
      });
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState() {
    try {
      localStorage.setItem("starvault_state_v4", JSON.stringify(state));
    } catch (e) {}
  }

  function haptic(type) {
    try {
      const tg = window.Telegram && window.Telegram.WebApp;
      if (tg && tg.HapticFeedback) {
        if (type === "error" || type === "success" || type === "warning") {
          tg.HapticFeedback.notificationOccurred(type);
        } else {
          tg.HapticFeedback.impactOccurred(type || "light");
        }
      }
    } catch (e) {}
  }

  function addHistory(title, deltaText, isPositive) {
    const id = Math.floor(100000 + Math.random() * 900000);
    const now = new Date();
    const dateStr = now.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" }) + " " +
                    now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    state.history.unshift({ id, title, deltaText, isPositive, dateStr });
    if (state.history.length > 50) state.history.pop();
    saveState();
  }

  function unlockPointerBlockers() {
    const bg = document.querySelector(".bg-particles");
    if (bg) bg.style.pointerEvents = "none";
    const backdrop = document.getElementById("modalBackdrop");
    if (backdrop && !backdrop.classList.contains("open")) {
      backdrop.style.display = "none";
      backdrop.style.pointerEvents = "none";
    }
  }

  function getCatalog() {
    if (typeof GIFTS_CATALOG !== "undefined" && Array.isArray(GIFTS_CATALOG) && GIFTS_CATALOG.length) {
      return GIFTS_CATALOG;
    }
    return [
      { id: "bear", name: "Плюшевый мишка", price: 15, type: "regular", slug: "toybear", svg: '<svg viewBox="0 0 64 64"><circle cx="20" cy="18" r="8" fill="#b45309"/><circle cx="44" cy="18" r="8" fill="#b45309"/><circle cx="32" cy="34" r="18" fill="#d97706"/><circle cx="32" cy="38" r="8" fill="#fde68a"/><circle cx="26" cy="30" r="2.5" fill="#1e293b"/><circle cx="38" cy="30" r="2.5" fill="#1e293b"/><circle cx="32" cy="35" r="3" fill="#451a03"/></svg>' },
      { id: "heart", name: "Сердце с бантом", price: 15, type: "regular", slug: "lovepotion", svg: '<svg viewBox="0 0 64 64"><path d="M32 54C32 54 10 40 10 23a12 12 0 0 1 22-6.5A12 12 0 0 1 54 23c0 17-22 31-22 31z" fill="#f43f5e"/></svg>' },
      { id: "rose", name: "Вечная роза", price: 25, type: "regular", slug: "eternalrose", svg: '<svg viewBox="0 0 64 64"><rect x="30" y="30" width="4" height="24" rx="2" fill="#10b981"/><circle cx="32" cy="22" r="13" fill="#e11d48"/><circle cx="32" cy="22" r="7" fill="#fb7185"/></svg>' },
      { id: "cake", name: "Праздничный торт", price: 50, type: "regular", slug: "homemadecake", svg: '<svg viewBox="0 0 64 64"><rect x="14" y="30" width="36" height="20" rx="6" fill="#f472b6"/><rect x="14" y="30" width="36" height="7" rx="3" fill="#fff"/><rect x="30" y="16" width="4" height="14" fill="#38bdf8"/><circle cx="32" cy="13" r="3.5" fill="#fbbf24"/></svg>' },
      { id: "ring", name: "Кольцо с бриллиантом", price: 100, type: "regular", slug: "diamondring", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="38" r="15" fill="none" stroke="#fbbf24" stroke-width="5"/><polygon points="32,10 42,20 32,27 22,20" fill="#38bdf8"/></svg>' },
      { id: "pepe", name: "Plush Pepe", price: 500, type: "nft", slug: "plushpepe", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="18" fill="#22c55e"/><circle cx="25" cy="24" r="6" fill="#fff"/><circle cx="39" cy="24" r="6" fill="#fff"/><circle cx="25" cy="24" r="3" fill="#0f172a"/><circle cx="39" cy="24" r="3" fill="#0f172a"/><path d="M22 40 Q32 46 42 40" stroke="#ef4444" stroke-width="4" fill="none" stroke-linecap="round"/></svg>' },
      { id: "cap", name: "Durov's Cap", price: 350, type: "nft", slug: "durovscap", svg: '<svg viewBox="0 0 64 64"><path d="M14 38 C14 22 50 22 50 38 Z" fill="#1e293b"/><rect x="12" y="36" width="44" height="7" rx="3.5" fill="#334155"/><circle cx="32" cy="28" r="4" fill="#38bdf8"/></svg>' },
      { id: "prem3", name: "Telegram Premium (3 мес.)", price: 1200, type: "premium", slug: "", svg: '<svg viewBox="0 0 64 64"><defs><linearGradient id="pG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a855f7"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs><polygon points="32,8 39,24 56,26 43,38 47,55 32,46 17,55 21,38 8,26 25,24" fill="url(#pG)"/></svg>' }
    ];
  }

  function renderGiftArt(gift, sizePx) {
    const sz = sizePx || 64;
    const fallbackSvg = gift.svg || '<svg viewBox="0 0 64 64"><rect x="12" y="22" width="40" height="30" rx="8" fill="#3b82f6"/><rect x="10" y="16" width="44" height="9" rx="4" fill="#60a5fa"/><rect x="29" y="16" width="6" height="36" fill="#fde047"/></svg>';
    if (gift.slug && gift.type === "nft") {
      const url = `https://nft.fragment.com/gift/${gift.slug}-1.lottie.json`;
      return `<div class="gift-art-box" style="width:${sz}px;height:${sz}px">
        <dotlottie-player src="${url}" background="transparent" speed="1" style="width:${sz}px;height:${sz}px" loop autoplay></dotlottie-player>
      </div>`;
    }
    return `<div class="gift-art-box" style="width:${sz}px;height:${sz}px">${fallbackSvg}</div>`;
  }

  function renderLiveStrip() {
    const track = document.getElementById("liveTrack");
    if (!track) return;
    const catalog = getCatalog();
    const names = ["Alex", "Maks", "Kirill", "Dima", "Anna", "Vlad", "Timur", "Sofa", "Egor", "Nika"];
    const colors = ["#3b82f6", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#06b6d4"];
    let html = "";
    for (let i = 0; i < 12; i++) {
      const item = catalog[i % catalog.length];
      const uName = names[(i * 3) % names.length];
      const bg = colors[i % colors.length];
      html += `<div class="live-card" onclick="window.switchTab('gifts')">
        ${renderGiftArt(item, 42)}
        <span class="live-user-dot" style="background:${bg}">${uName[0]}</span>
      </div>`;
    }
    track.innerHTML = html;
  }

  function checkDailyReset() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastAdDate !== today) {
      state.lastAdDate = today;
      state.adsWatchedToday = 0;
      state.gamesPlayedToday = 0;
      state.pvpWinsToday = 0;
      state.dailyDone = [];
      saveState();
    }
  }

  function updateUI() {
    checkDailyReset();
    const tg = window.Telegram && window.Telegram.WebApp;
    const user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
    const uName = user ? (user.first_name || user.username || "Игрок") : "Кирилл";
    const uId = user ? Number(user.id) : OWNER_ID;

    const hName = document.getElementById("headerUserName");
    const pName = document.getElementById("profUserName");
    if (hName) hName.textContent = uName;
    if (pName) pName.textContent = uName;

    const letter = (uName[0] || "S").toUpperCase();
    ["headerAvatarLetter", "profAvatarLetter"].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = letter;
        el.hidden = Boolean(state.customAvatar);
      }
    });
    ["headerAvatarImg", "profAvatarImg"].forEach(id => {
      const img = document.getElementById(id);
      if (img) {
        if (state.customAvatar) {
          img.src = state.customAvatar;
          img.hidden = false;
        } else {
          img.hidden = true;
        }
      }
    });

    const hStars = document.getElementById("headerStars");
    const hTick = document.getElementById("headerTicketsMini");
    const hSub = document.getElementById("headerSubStats");
    const pTick = document.getElementById("profTicketsVal");
    if (hStars) hStars.textContent = state.stars;
    if (hTick) hTick.textContent = `${state.tickets} 🎟`;
    if (hSub) hSub.textContent = `${state.totalStarsEarned} ⭐ заработано`;
    if (pTick) pTick.textContent = state.tickets;

    const totalEqTickets = state.tickets + state.stars * RATE_TICKETS_PER_STAR;
    const pct = Math.min(100, Math.round((totalEqTickets / 4500) * 100));
    const gCounter = document.getElementById("goalCounter");
    const gFill = document.getElementById("goalFill");
    if (gCounter) gCounter.textContent = `${totalEqTickets} / 4500 🎟`;
    if (gFill) gFill.style.width = `${pct}%`;

    const adLim = document.getElementById("adLimitText");
    if (adLim) adLim.textContent = `${state.adsWatchedToday} / 15`;

    const caseTxt = document.getElementById("caseTimerText");
    if (caseTxt) {
      const diff = Date.now() - state.lastCaseTime;
      if (diff >= 86400000) {
        caseTxt.textContent = "Готов";
      } else {
        const hrs = Math.ceil((86400000 - diff) / 3600000);
        caseTxt.textContent = `Через ${hrs}ч`;
      }
    }

    const calIcon = document.getElementById("calIconDay");
    const calStreak = document.getElementById("calStreakText");
    if (calIcon) calIcon.textContent = state.calDay;
    if (calStreak) calStreak.textContent = `День ${state.calDay}/30`;

    const opCount = state.opDone.length;
    const opFill = document.getElementById("opProgressFill");
    const opTxt = document.getElementById("opProgressText");
    if (opFill) opFill.style.width = `${Math.round((opCount / 7) * 100)}%`;
    if (opTxt) opTxt.textContent = `Выполнено ${opCount} из 7`;

    const spCard = document.getElementById("sponsorCard");
    const spTitle = document.getElementById("sponsorTitle");
    const spDesc = document.getElementById("sponsorDesc");
    if (spCard && state.adminConfig.sponsorUrl) spCard.href = state.adminConfig.sponsorUrl;
    if (spTitle) spTitle.textContent = state.adminConfig.sponsorTitle;
    if (spDesc) spDesc.textContent = state.adminConfig.sponsorDesc;

    const rCount = document.getElementById("refCount");
    const rClaimed = document.getElementById("refClaimed");
    const rBank = document.getElementById("refBank");
    if (rCount) rCount.textContent = state.refCount;
    if (rClaimed) rClaimed.textContent = state.refClaimed;
    if (rBank) rBank.textContent = state.refBank;

    const adminBtn = document.getElementById("adminPanelBtn");
    if (adminBtn) {
      adminBtn.hidden = (uId !== OWNER_ID);
    }

    renderTasks();
    renderGifts();
    renderHistory();
    renderLeaderboard();
  }

  window.switchTab = function(tabName) {
    haptic("light");
    document.querySelectorAll(".tab-view").forEach(el => el.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
    const target = document.getElementById(`tab-${tabName}`);
    const nav = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
    if (target) target.classList.add("active");
    if (nav) nav.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.switchProfileSub = function(subName, btn) {
    haptic("light");
    document.querySelectorAll(".profile-subtabs .seg-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    document.querySelectorAll(".prof-pane").forEach(p => p.classList.remove("active"));
    const pane = document.getElementById(`prof-${subName}`);
    if (pane) pane.classList.add("active");
  };

  function showModal(title, htmlContent) {
    const backdrop = document.getElementById("modalBackdrop");
    const mTitle = document.getElementById("modalTitle");
    const mBody = document.getElementById("modalBody");
    if (!backdrop || !mTitle || !mBody) return;
    mTitle.textContent = title;
    mBody.innerHTML = htmlContent;
    backdrop.style.display = "flex";
    backdrop.style.pointerEvents = "auto";
    requestAnimationFrame(() => backdrop.classList.add("open"));
  }

  window.hideModal = function() {
    const backdrop = document.getElementById("modalBackdrop");
    if (!backdrop) return;
    backdrop.classList.remove("open");
    setTimeout(() => {
      backdrop.style.display = "none";
      backdrop.style.pointerEvents = "none";
    }, 200);
  };

  window.closeModal = function(e) {
    if (e && e.target && e.target.id === "modalBackdrop") {
      window.hideModal();
    }
  };

  window.openWalletModal = function() {
    haptic("light");
    const maxStars = Math.floor(state.tickets / RATE_TICKETS_PER_STAR);
    showModal("Кошелёк и обменник", `
      <div class="wallet-summary-grid">
        <div class="ws-box"><div class="ws-lbl">Билеты</div><div class="ws-num">${state.tickets} 🎟</div></div>
        <div class="ws-box"><div class="ws-lbl">Звёзды</div><div class="ws-num text-gold">${state.stars} ⭐</div></div>
      </div>
      <div class="prof-box" style="margin-top:12px">
        <div class="prof-box-title">Обмен билетов на звёзды (300 🎟 = 1 ⭐)</div>
        <p style="font-size:12px;color:#94a3b8;margin:4px 0 10px">Доступно к обмену: <b>${maxStars} ⭐</b></p>
        <div class="promo-input-row">
          <input type="number" id="exchangeStarsInput" min="1" max="${Math.max(1, maxStars)}" value="${Math.max(1, maxStars)}" />
          <button class="btn-primary-3d btn-sm" onclick="window.confirmExchangeStars()">Обменять</button>
        </div>
      </div>
      <div class="prof-box" style="margin-top:10px">
        <div class="prof-box-title">Быстрое пополнение Stars (для игр)</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px">
          <button class="btn-dark-3d" onclick="window.topupDemoStars(15, 3000)">15 ⭐<br><small>+3000 🎟</small></button>
          <button class="btn-dark-3d" onclick="window.topupDemoStars(50, 11000)">50 ⭐<br><small>+11000 🎟</small></button>
          <button class="btn-dark-3d" onclick="window.topupDemoStars(100, 25000)">100 ⭐<br><small>+25000 🎟</small></button>
        </div>
      </div>
    `);
  };

  window.confirmExchangeStars = function() {
    const inp = document.getElementById("exchangeStarsInput");
    const wantStars = Math.floor(Number(inp ? inp.value : 0));
    const cost = wantStars * RATE_TICKETS_PER_STAR;
    if (wantStars < 1 || state.tickets < cost) {
      haptic("error");
      alert("Недостаточно билетов! Нужно минимум 300 🎟 за 1 ⭐.");
      return;
    }
    state.tickets -= cost;
    state.stars += wantStars;
    state.totalStarsEarned += wantStars;
    addHistory(`Обмен на ${wantStars} ⭐`, `-${cost} 🎟 / +${wantStars} ⭐`, true);
    haptic("success");
    updateUI();
    window.openWalletModal();
  };

  window.topupDemoStars = function(starsPkg, bonusTickets) {
    haptic("light");
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.showConfirm) {
      tg.showConfirm(`Пополнить баланс на ${starsPkg} ⭐ (+${bonusTickets} 🎟)?`, (ok) => {
        if (ok) {
          state.tickets += bonusTickets;
          addHistory(`Пополнение (${starsPkg} ⭐)`, `+${bonusTickets} 🎟`, true);
          haptic("success");
          updateUI();
          window.hideModal();
        }
      });
    } else {
      state.tickets += bonusTickets;
      addHistory(`Пополнение (${starsPkg} ⭐)`, `+${bonusTickets} 🎟`, true);
      updateUI();
      window.hideModal();
    }
  };

  window.watchRewardAd = function() {
    checkDailyReset();
    if (state.adsWatchedToday >= 15) {
      haptic("error");
      alert("Дневной лимит 15/15 реклам исчерпан. Возвращайся завтра!");
      return;
    }
    haptic("medium");
    showModal("Просмотр рекламы...", `
      <div style="text-align:center;padding:20px 10px">
        <div style="font-size:38px;margin-bottom:10px">🎬</div>
        <div style="font-weight:700;margin-bottom:6px">Идёт показ рекламного ролика</div>
        <div style="font-size:13px;color:#94a3b8" id="adCountdownTxt">Подождите 3 секунды...</div>
      </div>
    `);
    let sec = 3;
    const timer = setInterval(() => {
      sec--;
      const el = document.getElementById("adCountdownTxt");
      if (el) el.textContent = `Подождите ${sec} сек...`;
      if (sec <= 0) {
        clearInterval(timer);
        state.adsWatchedToday += 1;
        state.tickets += 10;
        addHistory("Просмотр видеорекламы", "+10 🎟", true);
        haptic("success");
        updateUI();
        window.hideModal();
      }
    }, 1000);
  };

  window.openDailyCaseModal = function() {
    haptic("light");
    const diff = Date.now() - state.lastCaseTime;
    const ready = diff >= 86400000;
    const catalog = getCatalog().slice(0, 5);
    const itemsHtml = catalog.map(g => `
      <div class="case-drop-row">
        ${renderGiftArt(g, 38)}
        <div style="flex:1"><div style="font-weight:700;font-size:13px">${g.name}</div><div style="font-size:11px;color:#94a3b8">Ценность: ${g.price} ⭐</div></div>
      </div>
    `).join("");

    showModal("Ежедневный кейс (24ч)", `
      <div style="margin-bottom:12px;font-size:12px;color:#94a3b8">Возможные награды внутри кейса:</div>
      <div class="case-drops-list">${itemsHtml}</div>
      <button class="btn-primary-3d" style="width:100%;margin-top:14px" ${ready ? "" : "disabled"} onclick="window.claimDailyCase()">
        ${ready ? "Открыть бесплатный кейс" : "Кейс уже открыт сегодня"}
      </button>
    `);
  };

  window.claimDailyCase = function() {
    if (Date.now() - state.lastCaseTime < 86400000) return;
    const rewards = [25, 40, 50, 75, 100];
    const win = rewards[Math.floor(Math.random() * rewards.length)];
    state.lastCaseTime = Date.now();
    state.tickets += win;
    addHistory("Ежедневный кейс 24ч", `+${win} 🎟`, true);
    haptic("success");
    updateUI();
    showModal("Поздравляем!", `
      <div style="text-align:center;padding:14px 0">
        <div style="font-size:42px">🎁</div>
        <div style="font-size:18px;font-weight:800;margin:8px 0">Вы выиграли +${win} 🎟!</div>
        <button class="btn-primary-3d" style="width:100%;margin-top:10px" onclick="window.doubleLastWin(${win})">Удвоить ×2 за рекламу (+${win} 🎟)</button>
        <button class="btn-dark-3d" style="width:100%;margin-top:8px" onclick="window.hideModal()">Забрать</button>
      </div>
    `);
  };

  window.doubleLastWin = function(amount) {
    state.tickets += amount;
    addHistory("Удвоение ×2 за рекламу", `+${amount} 🎟`, true);
    haptic("success");
    updateUI();
    window.hideModal();
  };

  window.openCalendarModal = function() {
    haptic("light");
    const today = new Date().toISOString().slice(0, 10);
    const canClaim = state.calClaimedDate !== today;
    let grid = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">';
    for (let d = 1; d <= 30; d++) {
      const reward = d % 7 === 0 ? 100 : (10 + d * 2);
      const isDone = d < state.calDay || (d === state.calDay && !canClaim);
      const isCurr = d === state.calDay && canClaim;
      grid += `<div class="cal-cell ${isDone ? 'done' : ''} ${isCurr ? 'curr' : ''}">
        <div style="font-size:10px;opacity:.7">Д${d}</div>
        <div style="font-weight:800;font-size:12px">+${reward}</div>
      </div>`;
    }
    grid += "</div>";
    showModal("Календарь наград (30 дней)", `
      ${grid}
      <button class="btn-primary-3d" style="width:100%;margin-top:14px" ${canClaim ? "" : "disabled"} onclick="window.claimCalendarDay()">
        ${canClaim ? `Забрать награду за День ${state.calDay}` : "Сегодня награда получена"}
      </button>
    `);
  };

  window.claimCalendarDay = function() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.calClaimedDate === today) return;
    const d = state.calDay;
    const reward = d % 7 === 0 ? 100 : (10 + d * 2);
    state.calClaimedDate = today;
    state.tickets += reward;
    state.calDay = d >= 30 ? 1 : d + 1;
    addHistory(`Календарь: День ${d}`, `+${reward} 🎟`, true);
    haptic("success");
    updateUI();
    window.openCalendarModal();
  };

  window.openPromoCaseModal = function() {
    haptic("light");
    showModal("Промо-кейс стримеров", `
      <p style="font-size:13px;color:#94a3b8;margin-bottom:10px">Введи секретный код со стрима или из TikTok, чтобы открыть бонусный кейс:</p>
      <div class="promo-input-row">
        <input type="text" id="modalPromoInp" placeholder="Например: START50" />
        <button class="btn-primary-3d btn-sm" onclick="window.activatePromoFromModal()">Открыть</button>
      </div>
    `);
  };

  window.activatePromoFromModal = function() {
    const inp = document.getElementById("modalPromoInp");
    if (inp) {
      const mainInp = document.getElementById("promoCodeInput");
      if (mainInp) mainInp.value = inp.value;
      window.activatePromoCode();
    }
  };

  window.activatePromoCode = function() {
    const inp = document.getElementById("promoCodeInput");
    const code = (inp ? inp.value : "").trim().toUpperCase();
    if (!code) return;
    if (state.usedPromos.includes(code)) {
      haptic("error");
      alert("Вы уже активировали этот промокод!");
      return;
    }
    const promos = state.adminConfig.customPromos || {};
    if (!promos[code]) {
      haptic("error");
      alert("Промокод не найден или закончились активации.");
      return;
    }
    const bonus = Number(promos[code]);
    state.usedPromos.push(code);
    state.tickets += bonus;
    if (inp) inp.value = "";
    addHistory(`Промокод ${code}`, `+${bonus} 🎟`, true);
    haptic("success");
    updateUI();
    window.hideModal();
    alert(`Промокод активирован! Начислено +${bonus} 🎟`);
  };

  function renderTasks() {
    const opList = document.getElementById("opChannelsList");
    if (opList) {
      const channels = [
        { id: "op1", title: "StarVault Official", url: "https://t.me/telegram", reward: 25 },
        { id: "op2", title: "Gift Drop News", url: "https://t.me/telegram", reward: 25 },
        { id: "op3", title: "TON & Stars Hub", url: "https://t.me/telegram", reward: 25 },
        { id: "op4", title: "Crypto Games CIS", url: "https://t.me/telegram", reward: 25 },
        { id: "op5", title: "NFT Market Alerts", url: "https://t.me/telegram", reward: 25 },
        { id: "op6", title: "Telegram Trends", url: "https://t.me/telegram", reward: 25 },
        { id: "op7", title: "Daily Bonus Chat", url: "https://t.me/telegram", reward: 25 }
      ];
      opList.innerHTML = channels.map(ch => {
        const done = state.opDone.includes(ch.id);
        return `<div class="task-row" onclick="window.completeOpChannel('${ch.id}', '${ch.title}', '${ch.url}', ${ch.reward})">
          <div class="tr-ico">📢</div>
          <div class="tr-info"><div class="tr-title">${ch.title}</div><div class="tr-sub">Подписка на канал</div></div>
          ${done ? '<span class="tr-check">✓</span>' : `<span class="tr-pill">+${ch.reward} 🎟</span>`}
        </div>`;
      }).join("");
    }

    const dqList = document.getElementById("dailyQuestsList");
    if (dqList) {
      const quests = [
        { id: "dq1", title: "Посмотри 5 видеореклам", curr: Math.min(5, state.adsWatchedToday), max: 5, reward: 20 },
        { id: "dq2", title: "Посмотри все 15 реклам дня", curr: Math.min(15, state.adsWatchedToday), max: 15, reward: 50 },
        { id: "dq3", title: "Сыграй 5 раундов в мини-игры", curr: Math.min(5, state.gamesPlayedToday), max: 5, reward: 15 },
        { id: "dq4", title: "Выиграй 1 раз в PvP Jackpot", curr: Math.min(1, state.pvpWinsToday), max: 1, reward: 25 }
      ];
      dqList.innerHTML = quests.map(q => {
        const done = state.dailyDone.includes(q.id);
        const ready = q.curr >= q.max && !done;
        const pct = Math.round((q.curr / q.max) * 100);
        return `<div class="task-row" onclick="window.claimDailyQuest('${q.id}', '${q.title}', ${q.curr >= q.max}, ${q.reward})">
          <div class="tr-ico">⚡</div>
          <div class="tr-info">
            <div class="tr-title">${q.title} (${q.curr}/${q.max})</div>
            <div class="tr-bar"><div class="tr-fill" style="width:${pct}%"></div></div>
          </div>
          ${done ? '<span class="tr-check">✓</span>' : `<span class="tr-pill ${ready ? 'ready' : ''}">+${q.reward} 🎟</span>`}
        </div>`;
      }).join("");
    }

    const exList = document.getElementById("exchangeTasksList");
    if (exList) {
      const baseOrders = [
        { id: "ex1", title: "Запустить бот-партнёр", url: "https://t.me/telegram", reward: 30 },
        { id: "ex2", title: "Оффер: пройти мини-опрос", url: "https://t.me/telegram", reward: 60 }
      ].concat(state.adminConfig.customOrders || []);
      exList.innerHTML = baseOrders.map(o => {
        const done = state.exchangeDone.includes(o.id);
        return `<div class="task-row" onclick="window.completeExchangeTask('${o.id}', '${o.title}', '${o.url}', ${o.reward})">
          <div class="tr-ico">💎</div>
          <div class="tr-info"><div class="tr-title">${o.title}</div><div class="tr-sub">Задание Биржи</div></div>
          ${done ? '<span class="tr-check">✓</span>' : `<span class="tr-pill">+${o.reward} 🎟</span>`}
        </div>`;
      }).join("");
    }
  }

  window.completeOpChannel = function(id, title, url, reward) {
    if (state.opDone.includes(id)) return;
    haptic("light");
    try { window.open(url, "_blank"); } catch (e) {}
    state.opDone.push(id);
    state.tickets += reward;
    addHistory(`Подписка: ${title}`, `+${reward} 🎟`, true);
    haptic("success");
    updateUI();
  };

  window.claimDailyQuest = function(id, title, isReady, reward) {
    if (state.dailyDone.includes(id)) return;
    if (!isReady) {
      haptic("error");
      alert("Сначала выполните условие квеста!");
      return;
    }
    state.dailyDone.push(id);
    state.tickets += reward;
    addHistory(`Квест: ${title}`, `+${reward} 🎟`, true);
    haptic("success");
    updateUI();
  };

  window.completeExchangeTask = function(id, title, url, reward) {
    if (state.exchangeDone.includes(id)) return;
    haptic("light");
    try { window.open(url, "_blank"); } catch (e) {}
    state.exchangeDone.push(id);
    state.tickets += reward;
    addHistory(`Биржа: ${title}`, `+${reward} 🎟`, true);
    haptic("success");
    updateUI();
  };

  window.openCreateOrderModal = function() {
    haptic("light");
    showModal("Разместить задание на Бирже", `
      <p style="font-size:12px;color:#94a3b8;margin-bottom:10px">Привлеките живых подписчиков в свой канал или бот (оплата в Telegram Stars).</p>
      <input type="text" id="ordTitleInp" placeholder="Название канала или задания" style="width:100%;margin-bottom:8px" />
      <input type="text" id="ordUrlInp" placeholder="Ссылка https://t.me/..." style="width:100%;margin-bottom:8px" />
      <button class="btn-primary-3d" style="width:100%" onclick="window.submitNewOrder()">Разместить за 50 ⭐</button>
    `);
  };

  window.submitNewOrder = function() {
    const t = (document.getElementById("ordTitleInp")?.value || "").trim();
    const u = (document.getElementById("ordUrlInp")?.value || "").trim();
    if (!t || !u) return alert("Заполните название и ссылку!");
    if (state.stars < 50) {
      alert("На балансе нужно минимум 50 ⭐ для размещения заказа на Бирже!");
      return;
    }
    state.stars -= 50;
    state.adminConfig.customOrders.push({ id: "ord_" + Date.now(), title: t, url: u, reward: 25 });
    addHistory(`Заказ на Бирже: ${t}`, `-50 ⭐`, false);
    haptic("success");
    updateUI();
    window.hideModal();
  };

  window.copyRefLink = function() {
    const link = "https://t.me/StarVaultBot?start=ref_8426837997";
    if (navigator.clipboard) navigator.clipboard.writeText(link).catch(() => {});
    haptic("success");
    alert("Реферальная ссылка скопирована:\n" + link);
  };

  window.shareRefLink = function() {
    const link = "https://t.me/StarVaultBot?start=ref_8426837997";
    const text = encodeURIComponent("Забирай бесплатные подарки и Stars Telegram в StarVault!");
    window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${text}`, "_blank");
  };

  window.openGameModal = function(gameType) {
    haptic("light");
    if (gameType === "crash") {
      showModal("Crash — Взлёт ракеты", `
        <div class="game-stage" id="crashStage">
          <div style="font-size:32px;font-weight:900;color:#38bdf8" id="crashMult">1.00x</div>
          <div style="font-size:12px;color:#94a3b8" id="crashStatus">Введите ставку от 50 🎟</div>
        </div>
        <div class="promo-input-row" style="margin-top:10px">
          <input type="number" id="crashBetInp" value="50" min="50" />
          <button class="btn-primary-3d btn-sm" id="crashActionBtn" onclick="window.startCrashGame()">Старт</button>
        </div>
      `);
    } else if (gameType === "mines") {
      showModal("Mines 5×5 — Кристаллы", `
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px">
          <span>Множитель: <b id="minesMult" class="text-gold">1.00x</b></span>
          <span>Выигрыш: <b id="minesWinVal">0 🎟</b></span>
        </div>
        <div class="mines-grid-5" id="minesGrid5"></div>
        <div class="promo-input-row" style="margin-top:10px">
          <input type="number" id="minesBetInp" value="100" min="100" />
          <button class="btn-primary-3d btn-sm" id="minesStartBtn" onclick="window.startMinesGame()">Играть</button>
        </div>
      `);
    } else if (gameType === "wheel") {
      showModal("Рулетка множителей", `
        <div class="game-stage">
          <div style="font-size:28px;font-weight:900;color:#fbbf24" id="wheelResTxt">x2 • x3 • x5</div>
          <div style="font-size:12px;color:#94a3b8">Ставка от 10 🎟</div>
        </div>
        <div class="promo-input-row" style="margin-top:10px">
          <input type="number" id="wheelBetInp" value="20" min="10" />
          <button class="btn-primary-3d btn-sm" onclick="window.spinWheelGame()">Крутить</button>
        </div>
      `);
    } else if (gameType === "pvp") {
      showModal("PvP Jackpot Барабан", `
        <div class="game-stage">
          <div style="font-size:14px;color:#94a3b8">Общий банк раунда: <b class="text-gold" id="pvpPotTxt">120 🎟</b></div>
          <div style="font-size:24px;font-weight:800;margin:8px 0" id="pvpStatusTxt">Ваш шанс зависит от ставки</div>
        </div>
        <div class="promo-input-row" style="margin-top:10px">
          <input type="number" id="pvpBetInp" value="30" min="10" />
          <button class="btn-primary-3d btn-sm" onclick="window.playPvpJackpot()">Внести ставку</button>
        </div>
      `);
    }
  };

  let crashInterval = null;
  let crashRunning = false;
  let crashCurrentMult = 1.0;
  let crashCurrentBet = 0;

  window.startCrashGame = function() {
    const btn = document.getElementById("crashActionBtn");
    if (crashRunning) {
      clearInterval(crashInterval);
      crashRunning = false;
      const win = Math.floor(crashCurrentBet * crashCurrentMult);
      state.tickets += win;
      addHistory(`Crash (${crashCurrentMult.toFixed(2)}x)`, `+${win} 🎟`, true);
      haptic("success");
      updateUI();
      const st = document.getElementById("crashStatus");
      if (st) st.textContent = `Успешно забрали +${win} 🎟!`;
      if (btn) btn.textContent = "Старт";
      return;
    }
    const bet = Math.floor(Number(document.getElementById("crashBetInp")?.value || 0));
    if (bet < 50 || state.tickets < bet) {
      haptic("error");
      alert("Минимальная ставка 50 🎟 (проверьте баланс).");
      return;
    }
    state.tickets -= bet;
    state.gamesPlayedToday += 1;
    crashCurrentBet = bet;
    crashCurrentMult = 1.0;
    crashRunning = true;
    updateUI();
    if (btn) btn.textContent = "Забрать";
    const bustPoint = Math.random() < 0.45 ? (1.05 + Math.random() * 0.45) : (1.5 + Math.random() * 2.8);
    crashInterval = setInterval(() => {
      crashCurrentMult += 0.07;
      const mEl = document.getElementById("crashMult");
      if (mEl) mEl.textContent = crashCurrentMult.toFixed(2) + "x";
      if (crashCurrentMult >= bustPoint) {
        clearInterval(crashInterval);
        crashRunning = false;
        addHistory("Проигрыш в Crash", `-${bet} 🎟`, false);
        haptic("error");
        updateUI();
        const st = document.getElementById("crashStatus");
        if (st) st.textContent = `Ракета взорвалась на ${crashCurrentMult.toFixed(2)}x!`;
        if (btn) btn.textContent = "Старт";
      }
    }, 200);
  };

  let minesState = null;
  window.startMinesGame = function() {
    const betInp = document.getElementById("minesBetInp");
    const btn = document.getElementById("minesStartBtn");
    if (minesState && minesState.active && minesState.step > 0) {
      const win = Math.floor(minesState.bet * minesState.mult);
      state.tickets += win;
      minesState.active = false;
      addHistory(`Выигрыш в Mines (${minesState.mult.toFixed(2)}x)`, `+${win} 🎟`, true);
      haptic("success");
      updateUI();
      if (btn) btn.textContent = "Играть";
      return;
    }
    const bet = Math.floor(Number(betInp?.value || 0));
    if (bet < 100 || state.tickets < bet) {
      haptic("error");
      alert("Минимальная ставка в Mines — 100 🎟.");
      return;
    }
    state.tickets -= bet;
    state.gamesPlayedToday += 1;
    updateUI();
    const bombs = new Set();
    while (bombs.size < 5) bombs.add(Math.floor(Math.random() * 25));
    minesState = { active: true, bet, mult: 1.0, step: 0, bombs };
    if (btn) btn.textContent = "Забрать";
    const grid = document.getElementById("minesGrid5");
    if (!grid) return;
    grid.innerHTML = "";
    for (let i = 0; i < 25; i++) {
      const cell = document.createElement("button");
      cell.className = "mine-cell";
      cell.textContent = "?";
      cell.onclick = function() {
        if (!minesState || !minesState.active || cell.dataset.opened) return;
        cell.dataset.opened = "1";
        if (minesState.bombs.has(i)) {
          cell.classList.add("bomb");
          cell.textContent = "💣";
          minesState.active = false;
          addHistory("Проигрыш в Mines", `-${minesState.bet} 🎟`, false);
          haptic("error");
          updateUI();
          if (btn) btn.textContent = "Играть";
        } else {
          cell.classList.add("gem");
          cell.textContent = "💎";
          minesState.step += 1;
          minesState.mult = +(minesState.mult * 1.22).toFixed(2);
          haptic("light");
          const mEl = document.getElementById("minesMult");
          const wEl = document.getElementById("minesWinVal");
          if (mEl) mEl.textContent = minesState.mult + "x";
          if (wEl) wEl.textContent = Math.floor(minesState.bet * minesState.mult) + " 🎟";
        }
      };
      grid.appendChild(cell);
    }
  };

  window.spinWheelGame = function() {
    const bet = Math.floor(Number(document.getElementById("wheelBetInp")?.value || 0));
    if (bet < 10 || state.tickets < bet) {
      haptic("error");
      alert("Минимальная ставка 10 🎟.");
      return;
    }
    state.tickets -= bet;
    state.gamesPlayedToday += 1;
    const roll = Math.random();
    const mult = roll < 0.58 ? 0 : (roll < 0.85 ? 2 : (roll < 0.96 ? 3 : 5));
    const txt = document.getElementById("wheelResTxt");
    if (mult > 0) {
      const win = bet * mult;
      state.tickets += win;
      addHistory(`Рулетка (${mult}x)`, `+${win} 🎟`, true);
      haptic("success");
      if (txt) txt.textContent = `Выпало ${mult}x (+${win} 🎟)!`;
    } else {
      addHistory("Проигрыш в Рулетке", `-${bet} 🎟`, false);
      haptic("error");
      if (txt) txt.textContent = "Мимо (0x)! Попробуй ещё";
    }
    updateUI();
  };

  window.playPvpJackpot = function() {
    const bet = Math.floor(Number(document.getElementById("pvpBetInp")?.value || 0));
    if (bet < 10 || state.tickets < bet) {
      haptic("error");
      alert("Минимальная ставка 10 🎟.");
      return;
    }
    state.tickets -= bet;
    state.gamesPlayedToday += 1;
    const pot = bet + 90;
    const chance = Math.min(0.65, bet / pot);
    const won = Math.random() < chance;
    const st = document.getElementById("pvpStatusTxt");
    if (won) {
      const prize = Math.floor(pot * 0.9);
      state.tickets += prize;
      state.pvpWinsToday += 1;
      addHistory("Победа в PvP Jackpot", `+${prize} 🎟`, true);
      haptic("success");
      if (st) st.textContent = `Вы забрали банк +${prize} 🎟!`;
    } else {
      addHistory("PvP Jackpot раунд", `-${bet} 🎟`, false);
      haptic("error");
      if (st) st.textContent = "Банк забрал соперник!";
    }
    updateUI();
  };

  window.filterGifts = function(filterType, btn) {
    haptic("light");
    currentGiftFilter = filterType;
    document.querySelectorAll("#tab-gifts .seg-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderGifts();
  };

  function renderGifts() {
    const grid = document.getElementById("giftsGrid");
    if (!grid) return;
    const list = getCatalog().filter(g => currentGiftFilter === "all" || g.type === currentGiftFilter);
    grid.innerHTML = list.map(g => `
      <div class="gift-card" onclick="window.openGiftDetail('${g.id}', this)">
        ${g.type === "nft" ? '<span class="market-ribbon">маркет</span>' : ''}
        <div class="gc-wobble">${renderGiftArt(g, 68)}</div>
        <div class="gc-title-sm">${g.name}</div>
        <div class="star-price-pill">⭐ ${g.price}</div>
      </div>
    `).join("");
  }

  window.openGiftDetail = function(giftId, cardEl) {
    haptic("medium");
    if (cardEl) {
      cardEl.classList.remove("wobbling");
      void cardEl.offsetWidth;
      cardEl.classList.add("wobbling");
    }
    const gift = getCatalog().find(x => x.id === giftId);
    if (!gift) return;
    const tg = window.Telegram && window.Telegram.WebApp;
    const defaultUser = tg?.initDataUnsafe?.user?.username ? "@" + tg.initDataUnsafe.user.username : "";

    showModal(gift.name, `
      <div style="text-align:center;padding:8px 0">
        <div style="display:inline-block">${renderGiftArt(gift, 108)}</div>
        <div style="font-size:15px;font-weight:800;margin-top:8px">Стоимость: <span class="text-gold">${gift.price} ⭐</span></div>
        <div style="font-size:12px;color:#94a3b8;margin-bottom:12px">Ваш баланс: <b>${state.stars} ⭐</b></div>
        <input type="text" id="withdrawUsernameInp" value="${defaultUser}" placeholder="Ваш @username в Telegram" style="width:100%;margin-bottom:10px" />
        <button class="btn-primary-3d" style="width:100%" onclick="window.submitGiftWithdraw('${gift.id}')">Вывести подарок (${gift.price} ⭐)</button>
      </div>
    `);
  };

  window.submitGiftWithdraw = function(giftId) {
    const gift = getCatalog().find(x => x.id === giftId);
    if (!gift) return;
    const uName = (document.getElementById("withdrawUsernameInp")?.value || "").trim();
    if (!uName) {
      haptic("error");
      alert("Укажите ваш @username для получения подарка!");
      return;
    }
    if (state.stars < gift.price) {
      haptic("error");
      alert(`Недостаточно звёзд! Нужно ${gift.price} ⭐ (обменяйте билеты в Кошельке).`);
      return;
    }
    state.stars -= gift.price;
    addHistory(`Заявка на вывод: ${gift.name}`, `-${gift.price} ⭐`, false);
    haptic("success");
    updateUI();

    const token = state.adminConfig.botToken;
    if (token) {
      const msg = `🎁 Новая заявка на вывод StarVault!\nПодарок: ${gift.name} (${gift.price} ⭐)\nПолучатель: ${uName}`;
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: OWNER_ID, text: msg })
      }).catch(() => {});
    }

    window.hideModal();
    alert(`Заявка на «${gift.name}» для ${uName} отправлена! Подарок придёт в течение 5–30 минут.`);
  };

  function renderHistory() {
    const list = document.getElementById("historyList");
    if (!list) return;
    if (!state.history.length) {
      list.innerHTML = '<div style="text-align:center;color:#64748b;padding:24px 0;font-size:13px">История пока пуста. Посмотрите рекламу или сыграйте!</div>';
      return;
    }
    list.innerHTML = state.history.map(h => `
      <div class="hist-row">
        <div class="hist-left">
          <div class="hist-title">${h.title}</div>
          <div class="hist-meta">#${h.id} • ${h.dateStr}</div>
        </div>
        <div class="hist-delta ${h.isPositive ? 'pos' : 'neg'}">${h.deltaText}</div>
      </div>
    `).join("");
  }

  function renderLeaderboard() {
    const pGrid = document.getElementById("ratingPrizesGrid");
    if (pGrid) {
      const top3 = getCatalog().slice(0, 3);
      const counts = ["x10", "x5", "x1"];
      pGrid.innerHTML = top3.map((g, idx) => `
        <div class="rp-item">
          <span class="rp-cnt">${counts[idx]}</span>
          ${renderGiftArt(g, 46)}
          <div style="font-size:11px;margin-top:4px;font-weight:700">${g.name}</div>
        </div>
      `).join("");
    }
    const lb = document.getElementById("leaderboardList");
    if (lb) {
      const leaders = [
        { name: "CryptoKing", stars: 420 },
        { name: "MinskStar", stars: 315 },
        { name: "LuckyBoy", stars: 260 },
        { name: "DurovFan", stars: 190 },
        { name: "NightWolf", stars: 145 }
      ];
      lb.innerHTML = leaders.map((l, i) => `
        <div class="lb-row">
          <div class="lb-rank">#${i + 1}</div>
          <div style="flex:1;font-weight:700">${l.name}</div>
          <div class="text-gold" style="font-weight:800">${l.stars} ⭐</div>
        </div>
      `).join("");
    }
  }

  window.openAdminModal = function() {
    haptic("medium");
    showModal("Админ-панель владельца", `
      <div class="prof-box">
        <div class="prof-box-title">Токен бота (для заявок на ID ${OWNER_ID})</div>
        <input type="text" id="admTokenInp" value="${state.adminConfig.botToken || ''}" placeholder="123456:ABC-DEF..." style="width:100%;margin-top:6px" />
      </div>
      <div class="prof-box" style="margin-top:8px">
        <div class="prof-box-title">Спонсор дня на Главной</div>
        <input type="text" id="admSpTitle" value="${state.adminConfig.sponsorTitle}" style="width:100%;margin-top:6px" />
        <input type="text" id="admSpUrl" value="${state.adminConfig.sponsorUrl}" style="width:100%;margin-top:6px" />
      </div>
      <div class="prof-box" style="margin-top:8px">
        <div class="prof-box-title">Создать промокод</div>
        <div class="promo-input-row" style="margin-top:6px">
          <input type="text" id="admNewCode" placeholder="Код (напр. STREAM50)" />
          <input type="number" id="admNewVal" placeholder="🎟" style="width:80px" />
        </div>
      </div>
      <button class="btn-primary-3d" style="width:100%;margin-top:12px" onclick="window.saveAdminSettings()">Сохранить настройки</button>
    `);
  };

  window.saveAdminSettings = function() {
    const tok = document.getElementById("admTokenInp")?.value.trim();
    const spt = document.getElementById("admSpTitle")?.value.trim();
    const spu = document.getElementById("admSpUrl")?.value.trim();
    const nc = document.getElementById("admNewCode")?.value.trim().toUpperCase();
    const nv = Number(document.getElementById("admNewVal")?.value || 0);
    if (tok !== undefined) state.adminConfig.botToken = tok;
    if (spt) state.adminConfig.sponsorTitle = spt;
    if (spu) state.adminConfig.sponsorUrl = spu;
    if (nc && nv > 0) state.adminConfig.customPromos[nc] = nv;
    saveState();
    haptic("success");
    updateUI();
    window.hideModal();
    alert("Настройки Админ-панели сохранены!");
  };

  window.changeLanguage = function(lang) {
    currentLang = lang;
    state.lang = lang;
    saveState();
    if (typeof I18N !== "undefined" && I18N[lang]) {
      document.querySelectorAll("[data-i18n]").forEach(el => {
        const k = el.getAttribute("data-i18n");
        if (I18N[lang][k]) el.textContent = I18N[lang][k];
      });
    }
  };

  function setupAvatarUpload() {
    const inp = document.getElementById("avatarUploadInput");
    if (!inp) return;
    inp.addEventListener("change", function(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(ev) {
        state.customAvatar = ev.target.result;
        saveState();
        updateUI();
      };
      reader.readAsDataURL(file);
    });
  }

  function startOnlineTicker() {
    let base = 151;
    setInterval(() => {
      base += Math.floor(Math.random() * 5) - 2;
      if (base < 110) base = 115;
      const el = document.getElementById("onlineCount");
      if (el) el.textContent = base;
    }, 4500);
  }

  function init() {
    unlockPointerBlockers();
    try {
      const tg = window.Telegram && window.Telegram.WebApp;
      if (tg) {
        tg.ready();
        tg.expand();
        const tgLang = tg.initDataUnsafe?.user?.language_code;
        if (!state.lang && tgLang) {
          const short = tgLang.slice(0, 2).toLowerCase();
          if (["ru", "en", "es", "uk", "uz"].includes(short)) currentLang = short;
        }
      }
    } catch (e) {}

    if (state.lang) currentLang = state.lang;
    const langSel = document.getElementById("langSelect");
    if (langSel) langSel.value = currentLang;

    setupAvatarUpload();
    renderLiveStrip();
    updateUI();
    window.changeLanguage(currentLang);
    startOnlineTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
