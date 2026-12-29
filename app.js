(function() {
  const OWNER_ID = 8426837997;
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg) {
    try { tg.ready(); tg.expand(); } catch (e) {}
  }

  const tgUser = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user : {
    id: OWNER_ID,
    first_name: "Кирилл",
    username: "owner"
  };

  const defaultState = {
    tickets: 150,
    stars: 0,
    totalStarsEarned: 0,
    adsToday: 0,
    adDate: new Date().toDateString(),
    lastCaseTime: 0,
    calDay: 1,
    calLastClaim: "",
    completedOp: [],
    completedExchange: [],
    questProgress: { ads5: 0, ads15: 0, streak7: 1, games5: 0, pvp1: 0 },
    questClaimed: [],
    usedPromos: [],
    refCount: 0,
    refClaimed: 0,
    refBank: 0,
    customAvatar: "",
    lang: "auto",
    history: [
      { title: "Бонус за первый вход", delta: "+150 🎟", type: "plus", id: "#1001", date: "Сегодня" }
    ],
    adminSettings: {
      botToken: "",
      ownerUsername: "",
      sponsorTitle: "Спонсор дня • StarVault News",
      sponsorDesc: "Подпишись и забирай бонусные промокоды",
      sponsorUrl: "https://t.me/telegram",
      promos: { "START50": 50, "VIP100": 100 }
    }
  };

  let state = JSON.parse(localStorage.getItem("starvault_v10") || "null") || defaultState;
  if (!state.adminSettings) state.adminSettings = defaultState.adminSettings;
  if (state.adDate !== new Date().toDateString()) {
    state.adDate = new Date().toDateString();
    state.adsToday = 0;
    state.questProgress.ads5 = 0;
    state.questProgress.ads15 = 0;
    state.questProgress.games5 = 0;
    state.questProgress.pvp1 = 0;
    state.questClaimed = [];
  }

  function saveState() {
    localStorage.setItem("starvault_v10", JSON.stringify(state));
  }

  function haptic(type) {
    if (!tg || !tg.HapticFeedback) return;
    try {
      if (type === "win" || type === "error") tg.HapticFeedback.notificationOccurred(type === "win" ? "success" : "error");
      else tg.HapticFeedback.impactOccurred("light");
    } catch (e) {}
  }

  function addHistory(title, delta, type) {
    const num = "#" + (1000 + state.history.length + 1);
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");
    state.history.unshift({ title, delta, type, id: num, date: "Сегодня, " + timeStr });
    if (state.history.length > 40) state.history.pop();
  }

  function getActiveLang() {
    if (state.lang && state.lang !== "auto") return state.lang;
    const code = (tgUser.language_code || "ru").slice(0, 2).toLowerCase();
    return (window.SV_I18N && window.SV_I18N[code]) ? code : "ru";
  }

  function applyTranslations() {
    const lang = getActiveLang();
    const dict = (window.SV_I18N && window.SV_I18N[lang]) || window.SV_I18N.ru;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    const sel = document.getElementById("langSelect");
    if (sel) sel.value = state.lang || "auto";
  }

  function showToast(msg) {
    let t = document.getElementById("svToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "svToast";
      t.style.cssText = "position:fixed;top:72px;left:50%;transform:translateX(-50%);background:#1e293b;color:#fff;padding:10px 16px;border-radius:12px;border:1px solid #38bdf8;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,0.45);transition:opacity .2s;";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.style.opacity = "0"; }, 2400);
  }

  function updateUI() {
    document.getElementById("headerStars").textContent = state.stars;
    document.getElementById("headerTicketsMini").textContent = state.tickets + " 🎟";
    document.getElementById("headerSubStats").textContent = state.totalStarsEarned + " ⭐ заработано";
    document.getElementById("profTicketsVal").textContent = state.tickets;

    const name = tgUser.first_name || "Игрок";
    document.getElementById("headerUserName").textContent = name;
    document.getElementById("profUserName").textContent = name;

    const letter = name.charAt(0).toUpperCase();
    document.getElementById("headerAvatarLetter").textContent = letter;
    document.getElementById("profAvatarLetter").textContent = letter;

    const avatarSrc = state.customAvatar || tgUser.photo_url || "";
    if (avatarSrc) {
      ["headerAvatarImg", "profAvatarImg"].forEach(id => {
        const img = document.getElementById(id);
        img.src = avatarSrc;
        img.hidden = false;
      });
      document.getElementById("headerAvatarLetter").hidden = true;
      document.getElementById("profAvatarLetter").hidden = true;
    }

    const goalTarget = 4500;
    const pct = Math.min(100, Math.round((state.tickets / goalTarget) * 100));
    document.getElementById("goalCounter").textContent = `${state.tickets} / ${goalTarget} 🎟`;
    document.getElementById("goalFill").style.width = pct + "%";

    document.getElementById("adLimitText").textContent = `${state.adsToday} / 15`;
    document.getElementById("calStreakText").textContent = `День ${state.calDay}/30`;
    const calDayEl = document.getElementById("calIconDay");
    if (calDayEl) calDayEl.textContent = state.calDay;

    const opDone = state.completedOp.length;
    document.getElementById("opProgressText").textContent = `Выполнено ${opDone} из 7`;
    document.getElementById("opProgressFill").style.width = Math.round((opDone / 7) * 100) + "%";

    document.getElementById("sponsorTitle").textContent = state.adminSettings.sponsorTitle;
    document.getElementById("sponsorDesc").textContent = state.adminSettings.sponsorDesc;
    document.getElementById("sponsorCard").href = state.adminSettings.sponsorUrl;

    document.getElementById("refCount").textContent = state.refCount;
    document.getElementById("refClaimed").textContent = state.refClaimed;
    document.getElementById("refBank").textContent = state.refBank;

    if (Number(tgUser.id) === OWNER_ID) {
      const admBtn = document.getElementById("adminPanelBtn");
      if (admBtn) admBtn.hidden = false;
    }

    const diff = Date.now() - state.lastCaseTime;
    const caseEl = document.getElementById("caseTimerText");
    if (diff >= 86400000) {
      caseEl.textContent = "Готов";
    } else {
      const hrs = Math.ceil((86400000 - diff) / 3600000);
      caseEl.textContent = `Через ${hrs}ч`;
    }

    renderTasks();
    renderHistory();
  }

  function renderGiftVisual(gift, sizePx) {
    if (gift.lottie) {
      return `<div class="gift-3d-box" style="width:${sizePx}px;height:${sizePx}px;position:relative;display:flex;align-items:center;justify-content:center;">
        <dotlottie-player src="${gift.lottie}" background="transparent" speed="1" style="width:${sizePx}px;height:${sizePx}px;" loop autoplay></dotlottie-player>
      </div>`;
    }
    return `<div class="gift-3d-box" style="width:${sizePx}px;height:${sizePx}px;display:flex;align-items:center;justify-content:center;">${gift.svg}</div>`;
  }

  function renderLiveStrip() {
    const track = document.getElementById("liveTrack");
    if (!track || !window.SV_GIFTS) return;
    const names = ["Alex", "Dmitry", "Maks", "Vlad", "Artem", "Nikita", "Kira", "Egor", "Denis", "Roma"];
    const items = [];
    for (let i = 0; i < 12; i++) {
      const g = window.SV_GIFTS[i % window.SV_GIFTS.length];
      const u = names[i % names.length];
      items.push(`
        <div class="live-item" onclick="switchTab('gifts')">
          <div class="live-art">${g.svg}</div>
          <span class="live-user-tag">${u.charAt(0)}</span>
        </div>
      `);
    }
    track.innerHTML = items.join("") + items.join("");
  }

  let currentGiftFilter = "all";
  function renderGifts(filter) {
    currentGiftFilter = filter || currentGiftFilter;
    const grid = document.getElementById("giftsGrid");
    if (!grid || !window.SV_GIFTS) return;
    const list = window.SV_GIFTS.filter(g => currentGiftFilter === "all" || g.cat === currentGiftFilter);
    grid.innerHTML = list.map(g => `
      <div class="gift-card" onclick="openGiftModal('${g.id}', this)">
        ${g.cat === "nft" ? '<span class="market-ribbon">маркет</span>' : ''}
        <div class="gift-visual-wrap">${renderGiftVisual(g, 68)}</div>
        <div class="gift-title">${g.name}</div>
        <div class="gift-price-pill">⭐ ${g.stars}</div>
      </div>
    `).join("");
  }

  function renderTasks() {
    const opBox = document.getElementById("opChannelsList");
    if (opBox && window.SV_OP_CHANNELS) {
      opBox.innerHTML = window.SV_OP_CHANNELS.map(ch => {
        const done = state.completedOp.includes(ch.id);
        return `
          <div class="task-row" onclick="claimOpChannel('${ch.id}', '${ch.url}', ${ch.reward})">
            <div class="task-ico ico-blue">📢</div>
            <div class="task-info">
              <div class="task-name">${ch.title}</div>
              <div class="task-sub">Подписка на канал</div>
            </div>
            ${done ? '<div class="task-done-check">✓</div>' : `<div class="task-reward-pill">+${ch.reward} 🎟</div>`}
          </div>
        `;
      }).join("");
    }

    const qBox = document.getElementById("dailyQuestsList");
    if (qBox && window.SV_DAILY_QUESTS) {
      qBox.innerHTML = window.SV_DAILY_QUESTS.map(q => {
        const cur = Math.min(q.target, state.questProgress[q.id] || 0);
        const claimed = state.questClaimed.includes(q.id);
        const pct = Math.round((cur / q.target) * 100);
        return `
          <div class="task-row" onclick="claimDailyQuest('${q.id}', ${q.target}, ${q.reward})">
            <div class="task-ico ico-purple">⚡</div>
            <div class="task-info">
              <div class="task-name">${q.title} (${cur}/${q.target})</div>
              <div class="quest-bar"><div class="quest-fill" style="width:${pct}%"></div></div>
            </div>
            ${claimed ? '<div class="task-done-check">✓</div>' : `<div class="task-reward-pill">+${q.reward} 🎟</div>`}
          </div>
        `;
      }).join("");
    }

    const exBox = document.getElementById("exchangeTasksList");
    if (exBox && window.SV_EXCHANGE_TASKS) {
      exBox.innerHTML = window.SV_EXCHANGE_TASKS.map(t => {
        const done = state.completedExchange.includes(t.id);
        return `
          <div class="task-row" onclick="claimExchangeTask('${t.id}', '${t.url}', ${t.reward})">
            <div class="task-ico ico-cyan">💎</div>
            <div class="task-info">
              <div class="task-name">${t.title}</div>
              <div class="task-sub">Задание Биржи</div>
            </div>
            ${done ? '<div class="task-done-check">✓</div>' : `<div class="task-reward-pill">+${t.reward} 🎟</div>`}
          </div>
        `;
      }).join("");
    }
  }

  function renderHistory() {
    const box = document.getElementById("historyList");
    if (!box) return;
    box.innerHTML = state.history.map(h => `
      <div class="hist-row">
        <div class="hist-left">
          <div class="hist-title">${h.title}</div>
          <div class="hist-meta">${h.id} • ${h.date}</div>
        </div>
        <div class="hist-delta ${h.type === 'plus' ? 'delta-plus' : 'delta-minus'}">${h.delta}</div>
      </div>
    `).join("");
  }

  function renderLeaderboard() {
    const prizesBox = document.getElementById("ratingPrizesGrid");
    if (prizesBox && window.SV_GIFTS) {
      const top3Gifts = [window.SV_GIFTS[0], window.SV_GIFTS[2], window.SV_GIFTS[4]];
      const mults = ["x10", "x5", "x1"];
      prizesBox.innerHTML = top3Gifts.map((g, i) => `
        <div class="rp-item">
          <span class="rp-mult">${mults[i]}</span>
          <div style="width:46px;height:46px;margin:0 auto;">${g.svg}</div>
          <div class="rp-name">${g.name}</div>
        </div>
      `).join("");
    }

    const listBox = document.getElementById("leaderboardList");
    if (!listBox) return;
    const leaders = [
      { name: "CryptoKing", stars: 4850 },
      { name: "Dmitry_VIP", stars: 3920 },
      { name: "MashaGift", stars: 3140 },
      { name: "ArtemPlay", stars: 2680 },
      { name: "SanyaTON", stars: 2150 },
      { name: tgUser.first_name || "Вы", stars: state.totalStarsEarned, isMe: true }
    ].sort((a, b) => b.stars - a.stars);

    listBox.innerHTML = leaders.map((l, idx) => `
      <div class="lb-row ${l.isMe ? 'lb-me' : ''}">
        <div class="lb-rank">#${idx + 1}</div>
        <div class="lb-name">${l.name}</div>
        <div class="lb-stars">⭐ ${l.stars}</div>
      </div>
    `).join("");
  }

  function showModal(title, html) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = html;
    const bd = document.getElementById("modalBackdrop");
    bd.classList.add("open");
    bd.style.display = "flex";
    bd.style.pointerEvents = "auto";
  }

  window.hideModal = function() {
    const bd = document.getElementById("modalBackdrop");
    bd.classList.remove("open");
    bd.style.display = "none";
    bd.style.pointerEvents = "none";
    if (window._crashTimer) clearInterval(window._crashTimer);
    if (window._pvpTimer) clearInterval(window._pvpTimer);
  };

  window.closeModal = function(e) {
    if (e.target && e.target.id === "modalBackdrop") window.hideModal();
  };

  window.switchTab = function(tabName) {
    haptic("tap");
    document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
    const target = document.getElementById("tab-" + tabName);
    if (target) target.classList.add("active");
    const btn = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
    if (btn) btn.classList.add("active");
    if (tabName === "gifts") renderGifts(currentGiftFilter);
    if (tabName === "profile") renderLeaderboard();
  };

  window.filterGifts = function(cat, btn) {
    haptic("tap");
    document.querySelectorAll("#tab-gifts .seg-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderGifts(cat);
  };

  window.switchProfileSub = function(pane, btn) {
    haptic("tap");
    document.querySelectorAll(".profile-subtabs .seg-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    document.querySelectorAll(".prof-pane").forEach(p => p.classList.remove("active"));
    const el = document.getElementById("prof-" + pane);
    if (el) el.classList.add("active");
    if (pane === "rating") renderLeaderboard();
  };

  window.openOwnerContact = function() {
    haptic("tap");
    const uname = (state.adminSettings.ownerUsername || "").replace("@", "").trim();
    const link = uname ? `https://t.me/${uname}` : `tg://user?id=${OWNER_ID}`;
    if (tg && tg.openTelegramLink && uname) {
      tg.openTelegramLink(link);
    } else if (tg && tg.openLink) {
      tg.openLink(link);
    } else {
      window.open(link, "_blank");
    }
  };

  window.openWalletModal = function() {
    haptic("tap");
    const maxStars = Math.floor(state.tickets / 300);
    showModal("Кошелёк и обменник", `
      <div class="wallet-bal-grid">
        <div class="wb-card"><span>Билеты</span><strong>${state.tickets} 🎟</strong></div>
        <div class="wb-card"><span>Звёзды</span><strong>${state.stars} ⭐</strong></div>
      </div>
      <div class="wallet-box">
        <div class="wb-label">Обмен билетов в звёзды (300 🎟 = 1 ⭐)</div>
        <div class="wb-sub">Доступно к обмену: <b>${maxStars} ⭐</b></div>
        <div class="promo-input-row" style="margin-top:8px;">
          <input type="number" id="exchangeStarsInput" min="1" max="${Math.max(1, maxStars)}" value="${Math.max(1, maxStars)}" />
          <button class="btn-primary-3d btn-sm" onclick="doExchangeTickets()">Обменять</button>
        </div>
      </div>
      <div class="wallet-box" style="margin-top:12px;">
        <div class="wb-label">Пополнение Stars / TON (для игр)</div>
        <div class="topup-grid-3">
          <button class="topup-btn" onclick="buyPackStars(15, 3000)">15 ⭐<span>+3000 🎟</span></button>
          <button class="topup-btn" onclick="buyPackStars(50, 11000)">50 ⭐<span>+11000 🎟</span></button>
          <button class="topup-btn" onclick="buyPackStars(100, 25000)">100 ⭐<span>+25000 🎟</span></button>
        </div>
      </div>
    `);
  };

  window.doExchangeTickets = function() {
    const count = parseInt(document.getElementById("exchangeStarsInput").value, 10) || 0;
    const cost = count * 300;
    if (count < 1 || state.tickets < cost) {
      haptic("error");
      return showToast("Недостаточно билетов (нужно от 300 🎟)");
    }
    state.tickets -= cost;
    state.stars += count;
    state.totalStarsEarned += count;
    addHistory(`Обмен на ${count} ⭐`, `-${cost} 🎟`, "minus");
    saveState();
    updateUI();
    haptic("win");
    showToast(`Обменяно: +${count} ⭐`);
    window.openWalletModal();
  };

  window.buyPackStars = function(starsAmount, bonusTickets) {
    haptic("tap");
    showToast(`Счёт на ${starsAmount} ⭐ сформирован. После оплаты начислится +${bonusTickets} 🎟`);
  };

  window.watchRewardAd = function() {
    if (state.adsToday >= 15) {
      haptic("error");
      return showToast("Лимит 15 реклам на сегодня исчерпан!");
    }
    haptic("tap");
    showModal("Просмотр видеорекламы", `
      <div style="text-align:center;padding:16px 0;">
        <div style="font-size:15px;font-weight:700;margin-bottom:8px;">Рекламный ролик загружается...</div>
        <div style="font-size:13px;color:#94a3b8;margin-bottom:14px;">Подождите 3 секунды для начисления +10 🎟</div>
        <div class="ppb-bar"><div class="ppb-fill" id="adProgressBar" style="width:10%;transition:width 2.8s linear;"></div></div>
      </div>
    `);
    setTimeout(() => {
      const bar = document.getElementById("adProgressBar");
      if (bar) bar.style.width = "100%";
    }, 50);
    setTimeout(() => {
      state.adsToday += 1;
      state.tickets += 10;
      state.questProgress.ads5 = (state.questProgress.ads5 || 0) + 1;
      state.questProgress.ads15 = (state.questProgress.ads15 || 0) + 1;
      addHistory("Просмотр видеорекламы", "+10 🎟", "plus");
      saveState();
      updateUI();
      window.hideModal();
      haptic("win");
      showToast("Начислено +10 🎟!");
    }, 3000);
  };

  window.openDailyCaseModal = function() {
    const diff = Date.now() - state.lastCaseTime;
    const ready = diff >= 86400000;
    const previewGifts = (window.SV_GIFTS || []).slice(0, 5).map(g => `
      <div class="case-drop-row">
        <div style="width:36px;height:36px;">${g.svg}</div>
        <div style="flex:1;font-size:13px;font-weight:600;">${g.name}</div>
        <div class="task-reward-pill">⭐ ${g.stars}</div>
      </div>
    `).join("");

    showModal("Ежедневный кейс (24ч)", `
      <p style="font-size:13px;color:#94a3b8;margin-bottom:10px;">Возможный дроп билетов и подарков:</p>
      <div style="margin-bottom:14px;">${previewGifts}</div>
      ${ready
        ? `<button class="btn-primary-3d btn-block" onclick="claimDailyCase(false)">Открыть бесплатно (+25 🎟)</button>
           <button class="btn-dark-3d btn-block" style="margin-top:8px;" onclick="claimDailyCase(true)">Удвоить ×2 за рекламу (+50 🎟)</button>`
        : `<button class="btn-dark-3d btn-block" disabled>Кейс уже открыт сегодня</button>`}
    `);
  };

  window.claimDailyCase = function(doubleReward) {
    const reward = doubleReward ? 50 : 25;
    state.lastCaseTime = Date.now();
    state.tickets += reward;
    addHistory(doubleReward ? "Ежедневный кейс ×2" : "Ежедневный кейс", `+${reward} 🎟`, "plus");
    saveState();
    updateUI();
    window.hideModal();
    haptic("win");
    showToast(`Вы выиграли +${reward} 🎟!`);
  };

  window.openCalendarModal = function() {
    const todayStr = new Date().toDateString();
    const claimedToday = state.calLastClaim === todayStr;
    const daysHtml = (window.SV_CALENDAR || []).slice(0, 14).map(d => {
      const active = d.day === state.calDay;
      const past = d.day < state.calDay;
      return `<div class="cal-cell ${active ? 'cal-active' : ''} ${past ? 'cal-past' : ''}">
        <span>День ${d.day}</span>
        <b>+${d.reward} 🎟</b>
      </div>`;
    }).join("");

    showModal("Календарь наград (30 дней)", `
      <div class="cal-grid">${daysHtml}</div>
      <div style="margin-top:12px;">
        ${!claimedToday
          ? `<button class="btn-primary-3d btn-block" onclick="claimCalendarReward()">Забрать награду Дня ${state.calDay}</button>`
          : `<button class="btn-dark-3d btn-block" disabled>Сегодня награда уже получена</button>`}
      </div>
    `);
  };

  window.claimCalendarReward = function() {
    const todayStr = new Date().toDateString();
    if (state.calLastClaim === todayStr) return;
    const item = (window.SV_CALENDAR || []).find(x => x.day === state.calDay) || { reward: 15 };
    state.calLastClaim = todayStr;
    state.tickets += item.reward;
    addHistory(`Календарь (День ${state.calDay})`, `+${item.reward} 🎟`, "plus");
    state.calDay = state.calDay >= 30 ? 1 : state.calDay + 1;
    saveState();
    updateUI();
    window.hideModal();
    haptic("win");
    showToast(`Календарь: +${item.reward} 🎟`);
  };

  window.openPromoCaseModal = function() {
    showModal("Промо-кейс", `
      <p style="font-size:13px;color:#94a3b8;margin-bottom:10px;">Введите промокод со стрима или канала, чтобы открыть бонусный кейс:</p>
      <div class="promo-input-row">
        <input type="text" id="modalPromoInput" placeholder="Например: START50" />
        <button class="btn-primary-3d btn-sm" onclick="activatePromoFromModal()">Открыть</button>
      </div>
    `);
  };

  window.activatePromoFromModal = function() {
    const code = (document.getElementById("modalPromoInput").value || "").trim().toUpperCase();
    applyPromo(code);
  };

  window.activatePromoCode = function() {
    const code = (document.getElementById("promoCodeInput").value || "").trim().toUpperCase();
    applyPromo(code);
  };

  function applyPromo(code) {
    if (!code) return showToast("Введите промокод");
    if (state.usedPromos.includes(code)) return showToast("Этот промокод уже активирован");
    const reward = state.adminSettings.promos[code];
    if (!reward) {
      haptic("error");
      return showToast("Промокод не найден или истёк");
    }
    state.usedPromos.push(code);
    state.tickets += reward;
    addHistory(`Промокод ${code}`, `+${reward} 🎟`, "plus");
    saveState();
    updateUI();
    window.hideModal();
    haptic("win");
    showToast(`Промокод активирован: +${reward} 🎟!`);
  }

  window.claimOpChannel = function(id, url, reward) {
    if (tg && tg.openTelegramLink) tg.openTelegramLink(url);
    else window.open(url, "_blank");

    if (state.completedOp.includes(id)) return;
    setTimeout(() => {
      state.completedOp.push(id);
      state.tickets += reward;
      addHistory("Подписка на канал ОП", `+${reward} 🎟`, "plus");
      saveState();
      updateUI();
      haptic("win");
      showToast(`Подписка засчитана: +${reward} 🎟`);
    }, 1500);
  };

  window.claimDailyQuest = function(id, target, reward) {
    if (state.questClaimed.includes(id)) return showToast("Уже получено");
    const cur = state.questProgress[id] || 0;
    if (cur < target) return showToast(`Выполнено ${cur} из ${target}`);
    state.questClaimed.push(id);
    state.tickets += reward;
    addHistory("Ежедневный квест", `+${reward} 🎟`, "plus");
    saveState();
    updateUI();
    haptic("win");
    showToast(`Квест выполнен: +${reward} 🎟`);
  };

  window.claimExchangeTask = function(id, url, reward) {
    if (url && url !== "#") window.open(url, "_blank");
    if (state.completedExchange.includes(id)) return;
    state.completedExchange.push(id);
    state.tickets += reward;
    addHistory("Задание с Биржи", `+${reward} 🎟`, "plus");
    saveState();
    updateUI();
    haptic("win");
    showToast(`Награда получена: +${reward} 🎟`);
  };

  window.openCreateOrderModal = function() {
    showModal("Разместить задание на Бирже", `
      <p style="font-size:13px;color:#94a3b8;margin-bottom:10px;">Привлеките живых подписчиков в свой канал или бот за Telegram Stars:</p>
      <input type="text" id="orderTitleInput" placeholder="Название канала / бота" style="margin-bottom:8px;" />
      <input type="text" id="orderUrlInput" placeholder="Ссылка https://t.me/..." style="margin-bottom:8px;" />
      <input type="number" id="orderQtyInput" value="100" min="50" placeholder="Количество подписчиков" style="margin-bottom:10px;" />
      <button class="btn-primary-3d btn-block" onclick="submitNewOrder()">Оплатить в Stars и запустить</button>
    `);
  };

  window.submitNewOrder = function() {
    const title = (document.getElementById("orderTitleInput").value || "").trim();
    const url = (document.getElementById("orderUrlInput").value || "").trim();
    const qty = parseInt(document.getElementById("orderQtyInput").value, 10) || 100;
    if (!title || !url) return showToast("Заполните название и ссылку");
    if (Number(tgUser.id) === OWNER_ID) {
      window.SV_EXCHANGE_TASKS.unshift({ id: "ex_" + Date.now(), title: title + ` (${qty} мест)`, url, reward: 25 });
      renderTasks();
      window.hideModal();
      return showToast("Задание добавлено бесплатно (режим владельца)");
    }
    showToast(`Счёт на ${Math.ceil(qty * 0.5)} ⭐ создан для оплаты`);
  };

  window.shareRefLink = function() {
    const link = `https://t.me/share/url?url=${encodeURIComponent("https://t.me/StarVaultBot?start=ref_" + tgUser.id)}&text=${encodeURIComponent("Забирай бесплатные подарки Telegram в StarVault!")}`;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(link);
    else window.open(link, "_blank");
  };

  window.copyRefLink = function() {
    const url = `https://t.me/StarVaultBot?start=ref_${tgUser.id}`;
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    haptic("win");
    showToast("Реферальная ссылка скопирована!");
  };

  window.openGiftModal = function(giftId, cardEl) {
    if (cardEl) {
      cardEl.classList.remove("wobble-hit");
      void cardEl.offsetWidth;
      cardEl.classList.add("wobble-hit");
    }
    haptic("tap");
    const gift = (window.SV_GIFTS || []).find(g => g.id === giftId);
    if (!gift) return;
    const uname = tgUser.username ? "@" + tgUser.username : "";
    showModal(gift.name, `
      <div style="display:flex;flex-direction:column;align-items:center;padding:8px 0 14px;">
        ${renderGiftVisual(gift, 110)}
        <div style="margin-top:10px;font-size:18px;font-weight:800;color:#fde047;">Цена: ⭐ ${gift.stars}</div>
        <div style="font-size:12px;color:#94a3b8;margin-top:2px;">Ваш баланс: ${state.stars} ⭐ (${state.tickets} 🎟)</div>
      </div>
      <input type="text" id="withdrawUsernameInput" value="${uname}" placeholder="Ваш @username в Telegram" style="margin-bottom:10px;" />
      <button class="btn-primary-3d btn-block" onclick="withdrawGift('${gift.id}')">Вывести подарок за ${gift.stars} ⭐</button>
    `);
  };

  window.withdrawGift = function(giftId) {
    const gift = (window.SV_GIFTS || []).find(g => g.id === giftId);
    if (!gift) return;
    const targetUser = (document.getElementById("withdrawUsernameInput").value || "").trim();
    if (!targetUser) return showToast("Укажите @username получателя");
    if (state.stars < gift.stars) {
      haptic("error");
      return showToast(`Не хватает звёзд (нужно ${gift.stars} ⭐)`);
    }

    state.stars -= gift.stars;
    addHistory(`Вывод: ${gift.name}`, `-${gift.stars} ⭐`, "minus");
    saveState();
    updateUI();
    window.hideModal();
    haptic("win");
    showToast(`Заявка на вывод «${gift.name}» отправлена!`);

    const token = (state.adminSettings.botToken || "").trim();
    if (token) {
      const text = `🎁 НОВАЯ ЗАЯВКА НА ВЫВОД!\n\nПодарок: ${gift.name} (${gift.stars} ⭐)\nПолучатель: ${targetUser}\nID игрока: ${tgUser.id}`;
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: OWNER_ID, text })
      }).catch(() => {});
    }
  };

  // ================= 4 ИГРЫ С ПОЛНОЙ ГРАФИКОЙ =================
  window.openGameModal = function(type) {
    haptic("tap");
    if (type === "crash") openCrashGame();
    if (type === "mines") openMinesGame();
    if (type === "wheel") openWheelGame();
    if (type === "pvp") openPvpGame();
  };

  function openCrashGame() {
    showModal("Crash — Взлёт ракеты", `
      <div class="crash-history-strip">
        <span class="ch-pill ch-low">1.24x</span>
        <span class="ch-pill ch-mid">2.85x</span>
        <span class="ch-pill ch-high">11.40x</span>
        <span class="ch-pill ch-low">1.08x</span>
        <span class="ch-pill ch-mid">3.62x</span>
      </div>
      <div class="crash-arena">
        <canvas id="crashCanvas" width="320" height="160" style="width:100%;height:160px;display:block;"></canvas>
        <div class="crash-mult-overlay" id="crashMultText">1.00x</div>
      </div>
      <div class="promo-input-row" style="margin-top:10px;">
        <input type="number" id="crashBetInput" value="50" min="50" placeholder="Ставка от 50 🎟" />
        <button class="btn-primary-3d btn-sm" id="crashActionBtn" onclick="startCrashRound()">Ставка</button>
      </div>
    `);
    drawCrashGraph(1.0, false);
  }

  function drawCrashGraph(mult, crashed) {
    const c = document.getElementById("crashCanvas");
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.strokeStyle = "rgba(148,163,184,0.12)";
    ctx.lineWidth = 1;
    for (let x = 0; x < c.width; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke(); }
    for (let y = 0; y < c.height; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke(); }

    const progress = Math.min(1, (mult - 1) / 4);
    const endX = 24 + progress * (c.width - 56);
    const endY = c.height - 20 - Math.pow(progress, 1.3) * (c.height - 46);

    const grad = ctx.createLinearGradient(0, c.height, endX, endY);
    grad.addColorStop(0, "rgba(56,189,248,0.05)");
    grad.addColorStop(1, crashed ? "rgba(244,63,94,0.35)" : "rgba(56,189,248,0.35)");

    ctx.beginPath();
    ctx.moveTo(20, c.height - 16);
    ctx.quadraticCurveTo(endX * 0.55, c.height - 16, endX, endY);
    ctx.lineTo(endX, c.height - 16);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(20, c.height - 16);
    ctx.quadraticCurveTo(endX * 0.55, c.height - 16, endX, endY);
    ctx.strokeStyle = crashed ? "#f43f5e" : "#38bdf8";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(endX, endY, 6, 0, Math.PI * 2);
    ctx.fillStyle = crashed ? "#f43f5e" : "#fff";
    ctx.fill();
  }

  let crashState = { running: false, mult: 1.0, bet: 0, targetCrash: 1.5 };
  window.startCrashRound = function() {
    if (crashState.running) {
      const win = Math.floor(crashState.bet * crashState.mult);
      crashState.running = false;
      clearInterval(window._crashTimer);
      state.tickets += win;
      state.questProgress.games5 = (state.questProgress.games5 || 0) + 1;
      addHistory(`Выигрыш в Crash (${crashState.mult.toFixed(2)}x)`, `+${win} 🎟`, "plus");
      saveState();
      updateUI();
      haptic("win");
      showToast(`Забрали ${win} 🎟!`);
      const btn = document.getElementById("crashActionBtn");
      if (btn) btn.textContent = "Ставка";
      return;
    }

    const bet = parseInt(document.getElementById("crashBetInput").value, 10) || 0;
    if (bet < 50 || state.tickets < bet) return showToast("Минимум 50 🎟 и достаточно баланса");

    state.tickets -= bet;
    addHistory("Ставка в Crash", `-${bet} 🎟`, "minus");
    saveState();
    updateUI();

    const r = Math.random();
    const crashPoint = r < 0.22 ? 1.00 : (r < 0.72 ? +(1.15 + Math.random() * 1.1).toFixed(2) : +(2.2 + Math.random() * 4.5).toFixed(2));
    crashState = { running: true, mult: 1.00, bet, targetCrash: crashPoint };

    const btn = document.getElementById("crashActionBtn");
    const multEl = document.getElementById("crashMultText");
    if (btn) btn.textContent = "Забрать";
    if (multEl) multEl.style.color = "#fff";

    window._crashTimer = setInterval(() => {
      crashState.mult = +(crashState.mult + 0.04 * crashState.mult).toFixed(2);
      if (multEl) multEl.textContent = crashState.mult.toFixed(2) + "x";
      drawCrashGraph(crashState.mult, false);

      if (crashState.mult >= crashState.targetCrash) {
        crashState.running = false;
        clearInterval(window._crashTimer);
        state.questProgress.games5 = (state.questProgress.games5 || 0) + 1;
        saveState();
        drawCrashGraph(crashState.targetCrash, true);
        if (multEl) {
          multEl.textContent = `BOOM @ ${crashState.targetCrash.toFixed(2)}x`;
          multEl.style.color = "#f43f5e";
        }
        if (btn) btn.textContent = "Ставка";
        haptic("error");
      }
    }, 90);
  };

  // MINES 5x5
  let minesState = { active: false, bet: 0, bombs: [], opened: [], bombCount: 5, mult: 1.0 };
  function openMinesGame() {
    minesState = { active: false, bet: 100, bombs: [], opened: [], bombCount: 5, mult: 1.0 };
    showModal("Mines 5×5 — Кристаллы", `
      <div class="mines-top-info">
        <span>Множитель: <b id="minesMultVal" class="text-gold">1.00x</b></span>
        <span>Выигрыш: <b id="minesWinVal">0 🎟</b></span>
      </div>
      <div class="mines-bombs-bar">
        <span>Бомбы:</span>
        <button class="bomb-opt active" onclick="setMinesBombs(3, this)">3</button>
        <button class="bomb-opt" onclick="setMinesBombs(5, this)">5</button>
        <button class="bomb-opt" onclick="setMinesBombs(10, this)">10</button>
        <button class="bomb-opt" onclick="setMinesBombs(20, this)">20</button>
      </div>
      <div class="mines-grid-5x5" id="minesGrid5x5">
        ${Array.from({ length: 25 }).map((_, i) => `<button class="mine-tile" id="mineTile_${i}" onclick="clickMineTile(${i})">?</button>`).join("")}
      </div>
      <div class="promo-input-row" style="margin-top:10px;">
        <input type="number" id="minesBetInput" value="100" min="100" placeholder="От 100 🎟" />
        <button class="btn-primary-3d btn-sm" id="minesMainBtn" onclick="startOrCashoutMines()">Играть</button>
      </div>
    `);
  }

  window.setMinesBombs = function(cnt, btn) {
    if (minesState.active) return;
    minesState.bombCount = cnt;
    document.querySelectorAll(".bomb-opt").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
  };

  window.startOrCashoutMines = function() {
    if (minesState.active) {
      const win = Math.floor(minesState.bet * minesState.mult);
      minesState.active = false;
      state.tickets += win;
      state.questProgress.games5 = (state.questProgress.games5 || 0) + 1;
      addHistory(`Выигрыш в Mines (${minesState.mult.toFixed(2)}x)`, `+${win} 🎟`, "plus");
      saveState();
      updateUI();
      haptic("win");
      showToast(`Забрали ${win} 🎟!`);
      document.getElementById("minesMainBtn").textContent = "Играть";
      return;
    }

    const bet = parseInt(document.getElementById("minesBetInput").value, 10) || 0;
    if (bet < 100 || state.tickets < bet) return showToast("Минимальная ставка в Mines — 100 🎟");
    state.tickets -= bet;
    addHistory("Ставка в Mines 5×5", `-${bet} 🎟`, "minus");
    saveState();
    updateUI();

    const bombs = [];
    while (bombs.length < minesState.bombCount) {
      const idx = Math.floor(Math.random() * 25);
      if (!bombs.includes(idx)) bombs.push(idx);
    }
    minesState = { active: true, bet, bombs, opened: [], bombCount: minesState.bombCount, mult: 1.0 };
    for (let i = 0; i < 25; i++) {
      const el = document.getElementById("mineTile_" + i);
      if (el) { el.className = "mine-tile"; el.innerHTML = "?"; }
    }
    document.getElementById("minesMainBtn").textContent = "Забрать";
    document.getElementById("minesMultVal").textContent = "1.00x";
    document.getElementById("minesWinVal").textContent = bet + " 🎟";
  };

  window.clickMineTile = function(idx) {
    if (!minesState.active || minesState.opened.includes(idx)) return;
    const el = document.getElementById("mineTile_" + idx);
    if (minesState.bombs.includes(idx)) {
      minesState.active = false;
      state.questProgress.games5 = (state.questProgress.games5 || 0) + 1;
      saveState();
      minesState.bombs.forEach(b => {
        const bEl = document.getElementById("mineTile_" + b);
        if (bEl) { bEl.classList.add("tile-bomb"); bEl.innerHTML = "💣"; }
      });
      document.getElementById("minesMainBtn").textContent = "Играть";
      haptic("error");
      showToast("Вы наткнулись на бомбу!");
      return;
    }

    minesState.opened.push(idx);
    el.classList.add("tile-gem");
    el.innerHTML = "💎";
    const step = 1 + (minesState.bombCount / 22);
    minesState.mult = +(minesState.mult * step).toFixed(2);
    document.getElementById("minesMultVal").textContent = minesState.mult.toFixed(2) + "x";
    document.getElementById("minesWinVal").textContent = Math.floor(minesState.bet * minesState.mult) + " 🎟";
    haptic("tap");
  };

  // РУЛЕТКА
  let wheelAngle = 0;
  function openWheelGame() {
    showModal("Рулетка множителей", `
      <div class="wheel-wrap">
        <div class="wheel-pointer">▼</div>
        <div class="wheel-disc" id="wheelDisc">
          <span class="ws ws1">2x</span>
          <span class="ws ws2">0x</span>
          <span class="ws ws3">3x</span>
          <span class="ws ws4">1.5x</span>
          <span class="ws ws5">5x</span>
          <span class="ws ws6">0x</span>
        </div>
      </div>
      <div class="promo-input-row" style="margin-top:12px;">
        <input type="number" id="wheelBetInput" value="20" min="10" placeholder="От 10 🎟" />
        <button class="btn-primary-3d btn-sm" id="wheelSpinBtn" onclick="spinWheelRound()">Крутить</button>
      </div>
    `);
  }

  window.spinWheelRound = function() {
    const bet = parseInt(document.getElementById("wheelBetInput").value, 10) || 0;
    if (bet < 10 || state.tickets < bet) return showToast("Минимальная ставка 10 🎟");
    const btn = document.getElementById("wheelSpinBtn");
    if (btn.disabled) return;
    btn.disabled = true;

    state.tickets -= bet;
    addHistory("Ставка в Рулетке", `-${bet} 🎟`, "minus");
    saveState();
    updateUI();

    const sectors = [2, 0, 3, 1.5, 5, 0];
    const weights = [0.22, 0.34, 0.12, 0.20, 0.04, 0.08];
    let rnd = Math.random(), acc = 0, pick = 1;
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i];
      if (rnd <= acc) { pick = i; break; }
    }

    const sliceDeg = 60;
    const targetDeg = 360 * 5 + (360 - pick * sliceDeg - 30);
    wheelAngle += targetDeg;
    const disc = document.getElementById("wheelDisc");
    if (disc) disc.style.transform = `rotate(${wheelAngle}deg)`;

    setTimeout(() => {
      btn.disabled = false;
      state.questProgress.games5 = (state.questProgress.games5 || 0) + 1;
      const mult = sectors[pick];
      if (mult > 0) {
        const win = Math.floor(bet * mult);
        state.tickets += win;
        addHistory(`Рулетка (${mult}x)`, `+${win} 🎟`, "plus");
        haptic("win");
        showToast(`Выпало ${mult}x! Выигрыш: +${win} 🎟`);
      } else {
        haptic("error");
        showToast("Выпал сектор 0x — попробуйте ещё!");
      }
      saveState();
      updateUI();
    }, 3100);
  };

  // PVP JACKPOT
  function openPvpGame() {
    let bank = 120;
    let userBet = 0;
    let sec = 15;
    showModal("PvP Jackpot Барабан", `
      <div class="pvp-arena">
        <canvas id="pvpCanvas" width="170" height="170" style="width:170px;height:170px;margin:0 auto;display:block;"></canvas>
        <div class="pvp-stats">
          <div>Банк: <b id="pvpBankVal" class="text-gold">120 🎟</b></div>
          <div>Ваш шанс: <b id="pvpChanceVal">0%</b></div>
          <div>Старт: <b id="pvpTimerVal">Ожидание</b></div>
        </div>
      </div>
      <div class="promo-input-row" style="margin-top:10px;">
        <input type="number" id="pvpBetInput" value="30" min="10" placeholder="От 10 🎟" />
        <button class="btn-primary-3d btn-sm" id="pvpJoinBtn">Внести ставку</button>
      </div>
    `);

    function drawPvpDrum(uBet, total) {
      const c = document.getElementById("pvpCanvas");
      if (!c) return;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 170, 170);
      const userShare = uBet > 0 ? (uBet / total) : 0;
      const bot1Share = (1 - userShare) * 0.55;

      const slices = [
        { share: bot1Share, color: "#6366f1" },
        { share: 1 - userShare - bot1Share, color: "#ec4899" },
        { share: userShare, color: "#22c55e" }
      ];
      let start = -Math.PI / 2;
      slices.forEach(s => {
        if (s.share <= 0) return;
        const end = start + s.share * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(85, 85);
        ctx.arc(85, 85, 76, start, end);
        ctx.closePath();
        ctx.fillStyle = s.color;
        ctx.fill();
        start = end;
      });
      ctx.beginPath();
      ctx.arc(85, 85, 38, 0, Math.PI * 2);
      ctx.fillStyle = "#17212b";
      ctx.fill();
    }

    drawPvpDrum(0, bank);
    document.getElementById("pvpJoinBtn").onclick = function() {
      const b = parseInt(document.getElementById("pvpBetInput").value, 10) || 0;
      if (b < 10 || state.tickets < b) return showToast("Минимум 10 🎟");
      state.tickets -= b;
      userBet += b;
      bank += b;
      addHistory("Ставка в PvP Jackpot", `-${b} 🎟`, "minus");
      saveState();
      updateUI();

      const chance = Math.round((userBet / bank) * 100);
      document.getElementById("pvpBankVal").textContent = bank + " 🎟";
      document.getElementById("pvpChanceVal").textContent = chance + "%";
      drawPvpDrum(userBet, bank);

      if (!window._pvpTimer) {
        window._pvpTimer = setInterval(() => {
          sec -= 1;
          const tEl = document.getElementById("pvpTimerVal");
          if (tEl) tEl.textContent = sec + " сек";
          if (sec <= 0) {
            clearInterval(window._pvpTimer);
            window._pvpTimer = null;
            state.questProgress.games5 = (state.questProgress.games5 || 0) + 1;
            const won = Math.random() * 100 < chance;
            if (won) {
              const prize = Math.floor(bank * 0.9);
              state.tickets += prize;
              state.questProgress.pvp1 = (state.questProgress.pvp1 || 0) + 1;
              addHistory("Победа в PvP Jackpot", `+${prize} 🎟`, "plus");
              haptic("win");
              showToast(`Вы забрали банк PvP: +${prize} 🎟!`);
            } else {
              haptic("error");
              showToast("В этом раунде победил соперник");
            }
            saveState();
            updateUI();
            window.hideModal();
          }
        }, 1000);
      }
    };
  }

  // АДМИН-ПАНЕЛЬ
  window.openAdminModal = function() {
    if (Number(tgUser.id) !== OWNER_ID) return;
    showModal("⚙ Админ-панель владельца", `
      <div class="wallet-box">
        <div class="wb-label">Токен бота (для уведомлений о выводе)</div>
        <input type="text" id="admBotToken" value="${state.adminSettings.botToken}" placeholder="123456:ABC-DEF..." />
        <div class="wb-label" style="margin-top:8px;">Ваш @username (для кнопки Сотрудничество)</div>
        <input type="text" id="admOwnerUser" value="${state.adminSettings.ownerUsername}" placeholder="@username" />
        <div class="wb-label" style="margin-top:8px;">Заголовок спонсора на Главной</div>
        <input type="text" id="admSponsorTitle" value="${state.adminSettings.sponsorTitle}" />
        <div class="wb-label" style="margin-top:8px;">Ссылка спонсора</div>
        <input type="text" id="admSponsorUrl" value="${state.adminSettings.sponsorUrl}" />
        <button class="btn-primary-3d btn-block" style="margin-top:10px;" onclick="saveAdminSettings()">Сохранить настройки</button>
      </div>
      <div class="wallet-box" style="margin-top:10px;">
        <div class="wb-label">Создать промокод</div>
        <div class="promo-input-row">
          <input type="text" id="admNewPromoCode" placeholder="КОД" />
          <input type="number" id="admNewPromoVal" value="50" style="width:80px;" />
          <button class="btn-primary-3d btn-sm" onclick="addAdminPromo()">+</button>
        </div>
      </div>
    `);
  };

  window.saveAdminSettings = function() {
    state.adminSettings.botToken = document.getElementById("admBotToken").value.trim();
    state.adminSettings.ownerUsername = document.getElementById("admOwnerUser").value.trim();
    state.adminSettings.sponsorTitle = document.getElementById("admSponsorTitle").value.trim();
    state.adminSettings.sponsorUrl = document.getElementById("admSponsorUrl").value.trim();
    saveState();
    updateUI();
    window.hideModal();
    showToast("Настройки сохранены!");
  };

  window.addAdminPromo = function() {
    const c = (document.getElementById("admNewPromoCode").value || "").trim().toUpperCase();
    const v = parseInt(document.getElementById("admNewPromoVal").value, 10) || 50;
    if (!c) return;
    state.adminSettings.promos[c] = v;
    saveState();
    showToast(`Промокод ${c} (+${v} 🎟) добавлен`);
  };

  window.changeLanguage = function(val) {
    state.lang = val;
    saveState();
    applyTranslations();
  };

  const avatarInput = document.getElementById("avatarUploadInput");
  if (avatarInput) {
    avatarInput.addEventListener("change", function(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(ev) {
        state.customAvatar = ev.target.result;
        saveState();
        updateUI();
        showToast("Аватарка обновлена!");
      };
      reader.readAsDataURL(file);
    });
  }

  // Старт
  applyTranslations();
  renderLiveStrip();
  renderGifts("all");
  updateUI();

  setInterval(() => {
    const el = document.getElementById("onlineCount");
    if (!el) return;
    const cur = parseInt(el.textContent, 10) || 148;
    const delta = Math.floor(Math.random() * 5) - 2;
    el.textContent = Math.max(42, cur + delta);
  }, 4500);
})();
