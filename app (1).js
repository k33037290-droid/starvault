(function(){
  const ADMIN_ID = 8426837997;
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg) { tg.ready(); tg.expand(); }

  const DEF = {
    tickets: 0, stars: 0, earnedStars: 0,
    adsToday: 0, adDate: new Date().toDateString(),
    lastCase: 0, calDay: 1, calClaimedDate: "",
    doneOp: [], doneQuests: [], questProg: { ads: 0, games: 0, pvpWin: 0 },
    refs: 0, refClaimed: 0, refBank: 0,
    usedPromos: [], history: [],
    cfg: {
      botToken: "",
      ownerUser: "",
      sponsorTitle: "Спонсор дня • StarVault News",
      sponsorDesc: "Подпишись и забирай бонусные промокоды",
      sponsorUrl: "https://t.me/telegram",
      promos: { "START50": 50, "STAR100": 100 },
      opChannels: [
        { id: "op1", title: "StarVault Official", url: "https://t.me/telegram", reward: 25 },
        { id: "op2", title: "Gift Drop News", url: "https://t.me/telegram", reward: 25 },
        { id: "op3", title: "TON & Stars Hub", url: "https://t.me/telegram", reward: 25 },
        { id: "op4", title: "Crypto Games CIS", url: "https://t.me/telegram", reward: 25 },
        { id: "op5", title: "NFT Market Alerts", url: "https://t.me/telegram", reward: 25 },
        { id: "op6", title: "Telegram Trends", url: "https://t.me/telegram", reward: 25 },
        { id: "op7", title: "Daily Bonus Chat", url: "https://t.me/telegram", reward: 25 }
      ],
      exchange: [
        { id: "ex1", title: "Запустить бот-партнёр", url: "https://t.me/telegram", reward: 35 },
        { id: "ex2", title: "Оффер: пройти мини-опрос", url: "https://t.me/telegram", reward: 60 }
      ]
    }
  };

  let S = JSON.parse(localStorage.getItem("sv_state_v10") || "null") || DEF;
  S.cfg = Object.assign({}, DEF.cfg, S.cfg || {});
  if (S.adDate !== new Date().toDateString()) {
    S.adsToday = 0; S.adDate = new Date().toDateString();
    S.questProg = { ads: 0, games: 0, pvpWin: 0 }; S.doneQuests = [];
  }

  const save = () => { localStorage.setItem("sv_state_v10", JSON.stringify(S)); syncUI(); };
  const hap = (t="light") => { try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred(t); } catch(e){} };
  const u = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || { id: 0, first_name: "Игрок", username: "" };
  const isAdmin = Number(u.id) === ADMIN_ID;

  const GIFTS = [
    { id: "bear", name: "Плюшевый мишка", price: 15, cat: "std", art: "bear" },
    { id: "heart", name: "Сердце с бантом", price: 15, cat: "std", art: "heart" },
    { id: "rose", name: "Вечная роза", price: 25, cat: "std", art: "rose" },
    { id: "box", name: "Сюрприз-бокс", price: 25, cat: "std", art: "box" },
    { id: "cake", name: "Праздничный торт", price: 50, cat: "std", art: "cake" },
    { id: "bouquet", name: "Букет цветов", price: 50, cat: "std", art: "bouquet" },
    { id: "champagne", name: "Шампанское", price: 50, cat: "std", art: "champagne" },
    { id: "rocket", name: "Ракета", price: 50, cat: "std", art: "rocket" },
    { id: "ring", name: "Кольцо с алмазом", price: 100, cat: "std", art: "ring" },
    { id: "trophy", name: "Золотой кубок", price: 100, cat: "std", art: "trophy" },
    { id: "pepe", name: "Plush Pepe", price: 1500, cat: "nft", slug: "plushpepe", art: "nft" },
    { id: "cap", name: "Durov's Cap", price: 1200, cat: "nft", slug: "durovscap", art: "nft" },
    { id: "peach", name: "Precious Peach", price: 850, cat: "nft", slug: "preciouspeach", art: "nft" },
    { id: "perfume", name: "Perfume Bottle", price: 650, cat: "nft", slug: "perfumebottle", art: "nft" },
    { id: "potion", name: "Magic Potion", price: 600, cat: "nft", slug: "magicpotion", art: "nft" },
    { id: "shard", name: "Astral Shard", price: 550, cat: "nft", slug: "astralshard", art: "nft" },
    { id: "hcake", name: "Homemade Cake", price: 450, cat: "nft", slug: "homemadecake", art: "nft" },
    { id: "cat", name: "Scared Cat", price: 500, cat: "nft", slug: "scaredcat", art: "nft" },
    { id: "crystal", name: "Crystal Ball", price: 480, cat: "nft", slug: "crystalball", art: "nft" },
    { id: "prem3", name: "Telegram Premium (3 мес.)", price: 1200, cat: "premium", art: "premium" }
  ];

  function giftArt(g, sz=64) {
    if (g.slug) {
      return `<div class="gift-lottie-wrap" style="width:${sz}px;height:${sz}px"><dotlottie-player src="https://nft.fragment.com/gift/${g.slug}-1.lottie.json" background="transparent" speed="1" style="width:${sz}px;height:${sz}px" loop autoplay></dotlottie-player></div>`;
    }
    const map = {
      bear: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><defs><radialGradient id="bG" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></radialGradient></defs><circle cx="19" cy="18" r="8" fill="#b45309"/><circle cx="45" cy="18" r="8" fill="#b45309"/><circle cx="32" cy="34" r="19" fill="url(#bG)"/><ellipse cx="32" cy="39" rx="8" ry="6" fill="#fde68a"/><circle cx="26" cy="30" r="2.5" fill="#1e293b"/><circle cx="38" cy="30" r="2.5" fill="#1e293b"/><circle cx="32" cy="37" r="2.5" fill="#451a03"/></svg>`,
      heart: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><defs><linearGradient id="hG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#be123c"/></linearGradient></defs><path d="M32 54C32 54 10 39 10 23a12 12 0 0 1 22-6.7A12 12 0 0 1 54 23c0 16-22 31-22 31z" fill="url(#hG)"/><path d="M18 28l28-10" stroke="#fde047" stroke-width="4" stroke-linecap="round"/></svg>`,
      rose: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><path d="M32 32v24" stroke="#10b981" stroke-width="4" stroke-linecap="round"/><path d="M32 44c6-4 12-2 12 2s-6 4-12-2z" fill="#34d399"/><circle cx="32" cy="22" r="13" fill="#e11d48"/><path d="M24 20a8 8 0 0 1 16 0c0 6-8 10-8 10s-8-4-8-10z" fill="#fb7185"/></svg>`,
      box: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><rect x="12" y="24" width="40" height="28" rx="6" fill="#6366f1"/><rect x="10" y="16" width="44" height="10" rx="4" fill="#818cf8"/><rect x="29" y="16" width="6" height="36" fill="#fde047"/></svg>`,
      cake: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><rect x="12" y="30" width="40" height="22" rx="6" fill="#f472b6"/><path d="M12 34c5 4 10-4 15 0s10-4 15 0 10-4 10 0" stroke="#fff" stroke-width="4" fill="none"/><rect x="30" y="16" width="4" height="14" fill="#fde047"/><circle cx="32" cy="13" r="3.5" fill="#f97316"/></svg>`,
      bouquet: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><polygon points="20,32 44,32 32,56" fill="#f59e0b"/><circle cx="24" cy="24" r="8" fill="#ec4899"/><circle cx="40" cy="24" r="8" fill="#a855f7"/><circle cx="32" cy="18" r="9" fill="#f43f5e"/></svg>`,
      champagne: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><rect x="24" y="24" width="16" height="30" rx="5" fill="#10b981"/><rect x="28" y="12" width="8" height="14" rx="2" fill="#059669"/><rect x="27" y="10" width="10" height="4" fill="#fbbf24"/></svg>`,
      rocket: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><path d="M32 8c10 10 12 24 10 34H22c-2-10 0-24 10-34z" fill="#38bdf8"/><circle cx="32" cy="26" r="5" fill="#0f172a"/><polygon points="22,36 14,46 22,44" fill="#f43f5e"/><polygon points="42,36 50,46 42,44" fill="#f43f5e"/></svg>`,
      ring: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><circle cx="32" cy="38" r="15" fill="none" stroke="#fbbf24" stroke-width="5"/><polygon points="32,8 42,18 32,26 22,18" fill="#38bdf8"/><polygon points="32,8 37,18 32,26 27,18" fill="#bae6fd"/></svg>`,
      trophy: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><path d="M20 14h24v16a12 12 0 0 1-24 0V14z" fill="#fbbf24"/><rect x="29" y="42" width="6" height="8" fill="#d97706"/><rect x="22" y="50" width="20" height="5" rx="2" fill="#f59e0b"/></svg>`,
      premium: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><defs><linearGradient id="pG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c084fc"/><stop offset="50%" stop-color="#6366f1"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><path d="M32 6l7.8 16.5L58 25l-13 12.6L48 56 32 47.4 16 56l3-18.4L6 25l18.2-2.5L32 6z" fill="url(#pG)"/></svg>`,
      nft: `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}"><polygon points="32,6 54,22 46,54 18,54 10,22" fill="#8b5cf6"/><polygon points="32,6 44,22 32,54 20,22" fill="#c4b5fd" opacity="0.7"/></svg>`
    };
    return map[g.art] || map.trophy;
  }

  function addLog(title, delta, type="plus") {
    S.history.unshift({ id: Math.floor(100000 + Math.random()*900000), title, delta, type, date: new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}) });
    if (S.history.length > 40) S.history.pop();
  }

  function toast(msg) {
    let el = document.getElementById("svToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "svToast";
      el.style.cssText = "position:fixed;top:70px;left:50%;transform:translateX(-50%);background:#1e293b;color:#fff;padding:10px 18px;border-radius:14px;font-size:13px;font-weight:700;z-index:9999;border:1px solid rgba(56,189,248,.4);box-shadow:0 10px 25px rgba(0,0,0,.5);transition:.2s";
      document.body.appendChild(el);
    }
    el.textContent = msg; el.style.opacity = "1";
    clearTimeout(el._t); el._t = setTimeout(() => el.style.opacity = "0", 2400);
  }

  function openModal(title, html) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = html;
    const b = document.getElementById("modalBackdrop");
    b.style.display = "flex"; b.classList.add("open");
  }
  window.hideModal = function() {
    const b = document.getElementById("modalBackdrop");
    b.classList.remove("open"); b.style.display = "none";
  };
  window.closeModal = function(e) { if (e.target.id === "modalBackdrop") window.hideModal(); };

  window.switchTab = function(tab) {
    hap("light");
    document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
    const tv = document.getElementById("tab-" + tab);
    const nb = document.querySelector(`.nav-item[data-tab="${tab}"]`);
    if (tv) tv.classList.add("active");
    if (nb) nb.classList.add("active");
    if (tab === "gifts") renderGifts("all");
    if (tab === "tasks") renderTasks();
    if (tab === "profile") renderProfile();
  };

  function renderLive() {
    const names = ["Alex", "Макс", "Dima", "Vlad", "Kate", "Nikita", "Artem", "Sofia"];
    const track = document.getElementById("liveTrack");
    if (!track) return;
    const items = GIFTS.slice(0, 12).map((g, i) => {
      const nm = names[i % names.length];
      return `<div class="live-item" onclick="switchTab('gifts')"><div class="live-art">${giftArt(g, 38)}</div><div class="live-tag">${nm}</div></div>`;
    }).join("");
    track.innerHTML = items + items;
  }

  function renderGifts(filter) {
    const grid = document.getElementById("giftsGrid");
    if (!grid) return;
    const list = GIFTS.filter(g => filter === "all" || g.cat === filter);
    grid.innerHTML = list.map(g => `<div class="gift-card-tg" onclick="openGiftModal('${g.id}')">${g.cat === "nft" ? `<span class="nft-ribbon">маркет</span>` : ""}<div class="gift-art-box">${giftArt(g, 68)}</div><div class="gift-name">${g.name}</div><div class="gift-price-pill">⭐ ${g.price}</div></div>`).join("");
  }
  window.filterGifts = function(f, btn) {
    document.querySelectorAll("#tab-gifts .seg-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderGifts(f);
  };

  window.openGiftModal = function(id) {
    const g = GIFTS.find(x => x.id === id);
    if (!g) return;
    hap("medium");
    openModal(g.name, `<div style="text-align:center;padding:10px 0"><div style="margin:0 auto 12px;width:96px;height:96px;display:flex;align-items:center;justify-content:center">${giftArt(g, 90)}</div><div style="font-size:18px;font-weight:800;margin-bottom:4px">${g.name}</div><div style="color:#fbbf24;font-weight:700;margin-bottom:14px">Цена: ${g.price} ⭐ (Баланс: ${S.stars} ⭐)</div><input type="text" id="withdrawUser" value="${u.username ? "@"+u.username : ""}" placeholder="Ваш @username в Telegram" style="width:100%;padding:12px;border-radius:12px;border:1px solid #334155;background:#0f172a;color:#fff;margin-bottom:12px" /><button class="btn-primary-3d" style="width:100%" onclick="submitGiftWithdraw('${g.id}')">Вывести подарок (${g.price} ⭐)</button></div>`);
  };

  window.submitGiftWithdraw = function(id) {
    const g = GIFTS.find(x => x.id === id);
    const target = (document.getElementById("withdrawUser").value || "").trim();
    if (!target) return toast("Укажите @username получателя");
    if (S.stars < g.price) return toast(`Не хватает звёзд! Нужно ${g.price} ⭐`);
    S.stars -= g.price;
    addLog(`Вывод: ${g.name} (${target})`, `-${g.price} ⭐`, "minus");
    save();
    if (S.cfg.botToken) {
      const txt = `🎁 ЗАЯВКА НА ВЫВОД!
Подарок: ${g.name} (${g.price} ⭐)
Получатель: ${target}
ID: ${u.id}`;
      fetch(`https://api.telegram.org/bot${S.cfg.botToken}/sendMessage`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: ADMIN_ID, text: txt })
      }).catch(()=>{});
    }
    window.hideModal();
    toast("Заявка отправлена! Подарок придёт за 5–15 минут.");
  };

  window.openWalletModal = function() {
    hap("light");
    const maxStars = Math.floor(S.tickets / 300);
    openModal("Кошелёк и обменник", `<div class="prof-box" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>Билеты:</span><strong>${S.tickets} 🎟</strong></div><div style="display:flex;justify-content:space-between"><span>Звёзды:</span><strong style="color:#fbbf24">${S.stars} ⭐</strong></div></div><div class="prof-box" style="margin-bottom:12px"><div style="font-weight:700;margin-bottom:6px">Обмен билетов (300 🎟 = 1 ⭐)</div><div style="font-size:12px;color:#94a3b8;margin-bottom:8px">Доступно: ${maxStars} ⭐</div><div style="display:flex;gap:8px"><input type="number" id="exStarsInput" value="${Math.max(1, maxStars)}" min="1" style="flex:1;padding:10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff" /><button class="btn-primary-3d" onclick="exchangeTickets()">Обменять</button></div></div><div class="prof-box"><div style="font-weight:700;margin-bottom:8px">Пополнение Stars для игр</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><button class="btn-dark-3d" onclick="buyPack(15,3000)">15 ⭐<br><small>+3000 🎟</small></button><button class="btn-dark-3d" onclick="buyPack(50,11000)">50 ⭐<br><small>+11000 🎟</small></button><button class="btn-dark-3d" onclick="buyPack(100,25000)">100 ⭐<br><small>+25000 🎟</small></button></div></div>`);
  };

  window.exchangeTickets = function() {
    const cnt = parseInt(document.getElementById("exStarsInput").value || "0", 10);
    if (cnt < 1 || S.tickets < cnt * 300) return toast("Недостаточно билетов (300 🎟 = 1 ⭐)");
    S.tickets -= cnt * 300; S.stars += cnt; S.earnedStars += cnt;
    addLog("Обмен в Звёзды", `+${cnt} ⭐`, "plus");
    save(); window.openWalletModal(); toast(`Обменяно ${cnt} ⭐!`);
  };

  window.buyPack = function(st, tk) {
    if (isAdmin) {
      S.tickets += tk; addLog("Тест пополнение (Админ)", `+${tk} 🎟`, "plus"); save(); window.openWalletModal();
      return toast(`Начислено ${tk} 🎟`);
    }
    toast(`Для оплаты ${st} ⭐ впишите токен бота в Админ-панели`);
  };

  window.watchRewardAd = function() {
    if (S.adsToday >= 15) return toast("Дневной лимит 15/15 реклам исчерпан!");
    hap("medium");
    openModal("Просмотр рекламы...", `<div style="text-align:center;padding:20px"><div style="font-size:32px;margin-bottom:10px">🎬</div><p>Загрузка рекламного ролика (3 сек)...</p></div>`);
    setTimeout(() => {
      S.adsToday++; S.tickets += 10; S.questProg.ads++;
      addLog("Просмотр рекламы", "+10 🎟", "plus");
      save(); window.hideModal(); toast("+10 🎟 начислено!");
    }, 2000);
  };

  window.openDailyCaseModal = function() {
    const left = 86400000 - (Date.now() - S.lastCase);
    if (left > 0) return toast(`Кейс будет готов через ${Math.ceil(left/3600000)} ч.`);
    const prize = [25, 40, 60, 100][Math.floor(Math.random()*4)];
    S.lastCase = Date.now(); S.tickets += prize;
    addLog("Ежедневный кейс 24ч", `+${prize} 🎟`, "plus");
    save();
    openModal("Ежедневный кейс", `<div style="text-align:center;padding:16px"><h3>Вы выиграли ${prize} 🎟!</h3><button class="btn-primary-3d" style="margin-top:12px;width:100%" onclick="doublePrize(${prize})">Удвоить ×2 за рекламу (+${prize} 🎟)</button></div>`);
  };
  window.doublePrize = function(p) {
    S.tickets += p; addLog("Удвоение кейса ×2", `+${p} 🎟`, "plus"); save(); window.hideModal(); toast(`Удвоено! +${p} 🎟`);
  };

  window.openCalendarModal = function() {
    const today = new Date().toDateString();
    const canClaim = S.calClaimedDate !== today;
    let grid = "";
    for (let d = 1; d <= 30; d++) {
      const rw = d % 7 === 0 ? 100 : 15 + d * 2;
      const done = d < S.calDay || (d === S.calDay && !canClaim);
      const cur = d === S.calDay && canClaim;
      grid += `<div style="padding:8px 4px;border-radius:10px;text-align:center;background:${cur?"#2563eb":done?"#065f46":"#1e293b"};border:1px solid ${cur?"#60a5fa":"#334155"}"><div style="font-size:11px;color:#94a3b8">День ${d}</div><div style="font-weight:800;font-size:12px">+${rw} 🎟</div></div>`;
    }
    openModal("Календарь наград (30 дней)", `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:14px">${grid}</div>${canClaim ? `<button class="btn-primary-3d" style="width:100%" onclick="claimCalDay()">Забрать награду за День ${S.calDay}</button>` : `<div style="text-align:center;color:#34d399;font-weight:700">Награда за сегодня уже получена!</div>`}`);
  };
  window.claimCalDay = function() {
    const rw = S.calDay % 7 === 0 ? 100 : 15 + S.calDay * 2;
    S.tickets += rw; S.calClaimedDate = new Date().toDateString();
    addLog(`Календарь: День ${S.calDay}`, `+${rw} 🎟`, "plus");
    S.calDay = S.calDay >= 30 ? 1 : S.calDay + 1;
    save(); window.openCalendarModal(); toast(`+${rw} 🎟 получено!`);
  };

  window.openPromoCaseModal = function() {
    openModal("Промо-кейс", `<p style="color:#94a3b8;margin-bottom:10px">Введите промокод со стрима или канала партнёра:</p><div style="display:flex;gap:8px"><input type="text" id="modalPromoInp" placeholder="Например: START50" style="flex:1;padding:10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff"/><button class="btn-primary-3d" onclick="activatePromoCode(document.getElementById('modalPromoInp').value)">Открыть</button></div>`);
  };

  function renderTasks() {
    const opEl = document.getElementById("opChannelsList");
    if (opEl) {
      opEl.innerHTML = S.cfg.opChannels.map(c => {
        const done = S.doneOp.includes(c.id);
        return `<div class="task-row" onclick="doOpTask('${c.id}')"><div class="task-ico">📢</div><div class="task-info"><div class="task-title">${c.title}</div><div class="task-sub">Подписка на канал</div></div><div class="task-reward ${done?"done":""}">${done?"✓":`+${c.reward} 🎟`}</div></div>`;
      }).join("");
    }
    const qEl = document.getElementById("dailyQuestsList");
    if (qEl) {
      const quests = [
        { id: "q1", title: "Посмотри 5 видеореклам", cur: S.questProg.ads, max: 5, rw: 20 },
        { id: "q2", title: "Посмотри все 15 реклам дня", cur: S.questProg.ads, max: 15, rw: 50 },
        { id: "q3", title: "Сыграй 5 раундов в мини-игры", cur: S.questProg.games, max: 5, rw: 15 },
        { id: "q4", title: "Выиграй 1 раз в PvP Jackpot", cur: S.questProg.pvpWin, max: 1, rw: 25 }
      ];
      qEl.innerHTML = quests.map(q => {
        const done = S.doneQuests.includes(q.id);
        const ready = q.cur >= q.max && !done;
        return `<div class="task-row" onclick="claimQuest('${q.id}',${q.cur},${q.max},${q.rw})"><div class="task-ico">⚡</div><div class="task-info"><div class="task-title">${q.title} (${Math.min(q.cur,q.max)}/${q.max})</div><div class="task-sub">${ready?"Нажмите, чтобы забрать!":"Ежедневный квест"}</div></div><div class="task-reward ${done?"done":""}">${done?"✓":`+${q.rw} 🎟`}</div></div>`;
      }).join("");
    }
    const exEl = document.getElementById("exchangeTasksList");
    if (exEl) {
      exEl.innerHTML = S.cfg.exchange.map(x => {
        const done = S.doneOp.includes(x.id);
        return `<div class="task-row" onclick="doOpTask('${x.id}',true)"><div class="task-ico">💎</div><div class="task-info"><div class="task-title">${x.title}</div><div class="task-sub">Задание Биржи</div></div><div class="task-reward ${done?"done":""}">${done?"✓":`+${x.reward} 🎟`}</div></div>`;
      }).join("");
    }
  }

  window.doOpTask = function(id, isEx=false) {
    if (S.doneOp.includes(id)) return toast("Задание уже выполнено!");
    const list = isEx ? S.cfg.exchange : S.cfg.opChannels;
    const item = list.find(x => x.id === id);
    if (!item) return;
    window.open(item.url, "_blank");
    setTimeout(() => {
      if (!S.doneOp.includes(id)) {
        S.doneOp.push(id); S.tickets += item.reward;
        addLog(`Задание: ${item.title}`, `+${item.reward} 🎟`, "plus");
        save(); renderTasks(); toast(`Засчитано! +${item.reward} 🎟`);
      }
    }, 1800);
  };

  window.claimQuest = function(id, cur, max, rw) {
    if (S.doneQuests.includes(id)) return toast("Награда уже получена");
    if (cur < max) return toast("Сначала выполните условие квеста!");
    S.doneQuests.push(id); S.tickets += rw;
    addLog("Ежедневный квест", `+${rw} 🎟`, "plus");
    save(); renderTasks(); toast(`+${rw} 🎟 получено!`);
  };

  window.openCreateOrderModal = function() {
    openModal("Разместить задание на Бирже", `<p style="color:#94a3b8;font-size:13px;margin-bottom:10px">Привлеките живых подписчиков в ваш канал или бот за Telegram Stars.</p><input type="text" id="ordTitle" placeholder="Название канала / бота" style="width:100%;padding:10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;margin-bottom:8px"/><input type="text" id="ordUrl" placeholder="Ссылка https://t.me/..." style="width:100%;padding:10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;margin-bottom:10px"/><button class="btn-primary-3d" style="width:100%" onclick="submitOrder()">Опубликовать (100 ⭐ / Бесплатно для Админа)</button>`);
  };
  window.submitOrder = function() {
    const t = document.getElementById("ordTitle").value.trim();
    const l = document.getElementById("ordUrl").value.trim();
    if (!t || !l) return toast("Заполните все поля");
    if (!isAdmin && S.stars < 100) return toast("Нужно 100 ⭐ на балансе");
    if (!isAdmin) S.stars -= 100;
    S.cfg.exchange.unshift({ id: "ex_"+Date.now(), title: t, url: l, reward: 30 });
    save(); renderTasks(); window.hideModal(); toast("Задание добавлено на Биржу!");
  };

  window.openGameModal = function(type) {
    hap("medium");
    if (type === "crash") {
      openModal("Crash — Ракетка", `<div style="background:#0b1120;border-radius:14px;padding:12px;text-align:center;border:1px solid #1e293b;margin-bottom:10px"><div style="display:flex;gap:6px;justify-content:center;margin-bottom:8px;font-size:11px"><span style="background:#1e293b;padding:3px 8px;border-radius:6px;color:#34d399">2.14x</span><span style="background:#1e293b;padding:3px 8px;border-radius:6px;color:#f43f5e">1.12x</span><span style="background:#1e293b;padding:3px 8px;border-radius:6px;color:#38bdf8">5.80x</span></div><canvas id="crashCanvas" width="300" height="130" style="width:100%;height:130px;display:block"></canvas><div id="crashMult" style="font-size:32px;font-weight:900;color:#38bdf8;margin-top:-75px;margin-bottom:45px">1.00x</div></div><div style="display:flex;gap:8px"><input type="number" id="crashBet" value="50" min="50" style="flex:1;padding:12px;border-radius:12px;border:1px solid #334155;background:#0f172a;color:#fff" /><button class="btn-primary-3d" id="crashActionBtn" onclick="startCrash()">Старт (от 50 🎟)</button></div>`);
    } else if (type === "mines") {
      openModal("Mines 5×5 — Кристаллы", `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:13px"><span>Бомб: <select id="minesBombs" style="background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;padding:3px 6px"><option value="3">3</option><option value="5" selected>5</option><option value="10">10</option></select></span><span>Множитель: <strong id="minesMult" style="color:#34d399">1.00x</strong></span></div><div id="minesGrid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px">${Array(25).fill(0).map((_,i)=>`<button class="mine-cell" data-idx="${i}" onclick="clickMine(${i})" style="aspect-ratio:1;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:18px;font-weight:800">?</button>`).join("")}</div><div style="display:flex;gap:8px"><input type="number" id="minesBet" value="100" min="100" style="flex:1;padding:12px;border-radius:12px;border:1px solid #334155;background:#0f172a;color:#fff" /><button class="btn-primary-3d" id="minesMainBtn" onclick="startMines()">Играть</button></div>`);
    } else if (type === "wheel") {
      openModal("Рулетка множителей", `<div style="position:relative;width:180px;height:180px;margin:0 auto 14px"><div style="position:absolute;top:-8px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:16px solid #f43f5e;z-index:2"></div><div id="wheelDisc" style="width:180px;height:180px;border-radius:50%;border:5px solid #fbbf24;background:conic-gradient(#334155 0deg 90deg,#2563eb 90deg 180deg,#10b981 180deg 250deg,#334155 250deg 310deg,#a855f7 310deg 360deg);transition:transform 2.5s cubic-bezier(.15,.85,.25,1);display:flex;align-items:center;justify-content:center"><div style="width:46px;height:46px;border-radius:50%;background:#0f172a;border:2px solid #fbbf24;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px">SPIN</div></div></div><div style="text-align:center;font-size:12px;color:#94a3b8;margin-bottom:10px">Сектора: Серый 0x • Синий 1.5x • Зелёный 2x • Фиолет 5x</div><div style="display:flex;gap:8px"><input type="number" id="wheelBet" value="20" min="10" style="flex:1;padding:12px;border-radius:12px;border:1px solid #334155;background:#0f172a;color:#fff" /><button class="btn-primary-3d" onclick="spinWheel()">Крутить</button></div>`);
    } else if (type === "pvp") {
      openModal("PvP Jackpot Барабан", `<div style="text-align:center;margin-bottom:10px"><canvas id="pvpCanvas" width="170" height="170" style="margin:0 auto;display:block"></canvas><div style="font-size:13px;color:#94a3b8;margin-top:6px">Банк комнаты: <strong id="pvpPot" style="color:#fbbf24">120 🎟</strong> • Ваши шансы: <strong id="pvpChance" style="color:#34d399">0%</strong></div></div><div style="display:flex;gap:8px"><input type="number" id="pvpBet" value="30" min="10" style="flex:1;padding:12px;border-radius:12px;border:1px solid #334155;background:#0f172a;color:#fff" /><button class="btn-primary-3d" onclick="playPvp()">Внести и крутить</button></div>`);
      drawPvpWheel(0, 120);
    }
  };

  let crashState = { active: false, mult: 1, bet: 0, timer: null };
  window.startCrash = function() {
    const btn = document.getElementById("crashActionBtn");
    if (crashState.active) {
      clearInterval(crashState.timer); crashState.active = false;
      const win = Math.floor(crashState.bet * crashState.mult);
      S.tickets += win; addLog(`Crash (${crashState.mult.toFixed(2)}x)`, `+${win} 🎟`, "plus"); save();
      btn.textContent = "Старт (от 50 🎟)"; return toast(`Вы забрали ${win} 🎟!`);
    }
    const bet = parseInt(document.getElementById("crashBet").value || "0", 10);
    if (bet < 50 || S.tickets < bet) return toast("Минимальная ставка 50 🎟");
    S.tickets -= bet; S.questProg.games++; addLog("Ставка в Crash", `-${bet} 🎟`, "minus"); save();
    crashState = { active: true, mult: 1.0, bet, crashAt: +(1.15 + Math.random()*2.5).toFixed(2) };
    btn.textContent = "Забрать выигрыш";
    const cv = document.getElementById("crashCanvas");
    const ctx = cv && cv.getContext("2d");
    crashState.timer = setInterval(() => {
      crashState.mult += 0.04;
      const mEl = document.getElementById("crashMult");
      if (mEl) mEl.textContent = crashState.mult.toFixed(2) + "x";
      if (ctx) {
        ctx.clearRect(0,0,300,130); ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3; ctx.beginPath();
        ctx.moveTo(10,120); ctx.quadraticCurveTo(150, 115, 270, Math.max(15, 120 - (crashState.mult-1)*35)); ctx.stroke();
      }
      if (crashState.mult >= crashState.crashAt) {
        clearInterval(crashState.timer); crashState.active = false;
        if (mEl) { mEl.style.color = "#f43f5e"; mEl.textContent = "BOOM " + crashState.crashAt + "x"; }
        btn.textContent = "Старт (от 50 🎟)"; toast("Ракета взорвалась!");
      }
    }, 90);
  };

  let minesState = { active: false, bet: 0, mines: [], opened: 0, mult: 1 };
  window.startMines = function() {
    const btn = document.getElementById("minesMainBtn");
    if (minesState.active && minesState.opened > 0) {
      const win = Math.floor(minesState.bet * minesState.mult);
      S.tickets += win; addLog(`Mines (${minesState.mult.toFixed(2)}x)`, `+${win} 🎟`, "plus"); save();
      minesState.active = false; btn.textContent = "Играть"; return toast(`Вы забрали ${win} 🎟!`);
    }
    const bet = parseInt(document.getElementById("minesBet").value || "0", 10);
    const bCnt = parseInt(document.getElementById("minesBombs").value || "5", 10);
    if (bet < 100 || S.tickets < bet) return toast("Минимальная ставка 100 🎟");
    S.tickets -= bet; S.questProg.games++; addLog("Ставка в Mines", `-${bet} 🎟`, "minus"); save();
    const arr = Array.from({length:25}, (_,i)=>i).sort(()=>Math.random()-0.5).slice(0, bCnt);
    minesState = { active: true, bet, mines: arr, opened: 0, mult: 1.0 };
    document.querySelectorAll(".mine-cell").forEach(c => { c.textContent = "?"; c.style.background = "#1e293b"; });
    btn.textContent = "Забрать";
  };
  window.clickMine = function(idx) {
    if (!minesState.active) return toast("Нажмите «Играть»!");
    const cell = document.querySelector(`.mine-cell[data-idx="${idx}"]`);
    if (!cell || cell.textContent !== "?") return;
    if (minesState.mines.includes(idx)) {
      cell.textContent = "💣"; cell.style.background = "#be123c";
      minesState.active = false; document.getElementById("minesMainBtn").textContent = "Играть";
      return toast("Бум! Вы попали на бомбу.");
    }
    cell.textContent = "💎"; cell.style.background = "#065f46";
    minesState.opened++; minesState.mult += 0.28;
    document.getElementById("minesMult").textContent = minesState.mult.toFixed(2) + "x";
    document.getElementById("minesMainBtn").textContent = `Забрать (${Math.floor(minesState.bet*minesState.mult)} 🎟)`;
  };

  let wheelDeg = 0;
  window.spinWheel = function() {
    const bet = parseInt(document.getElementById("wheelBet").value || "0", 10);
    if (bet < 10 || S.tickets < bet) return toast("Минимальная ставка 10 🎟");
    S.tickets -= bet; S.questProg.games++; addLog("Ставка в Рулетке", `-${bet} 🎟`, "minus"); save();
    const outcomes = [0, 1.5, 2, 0, 5];
    const pick = Math.floor(Math.random()*outcomes.length);
    wheelDeg += 1080 + pick * 72;
    const disc = document.getElementById("wheelDisc");
    if (disc) disc.style.transform = `rotate(${wheelDeg}deg)`;
    setTimeout(() => {
      const m = outcomes[pick];
      if (m > 0) {
        const win = Math.floor(bet * m);
        S.tickets += win; addLog(`Рулетка (${m}x)`, `+${win} 🎟`, "plus"); save();
        toast(`Выигрыш ${win} 🎟 (${m}x)!`);
      } else toast("Выпал сектор 0x");
    }, 2600);
  };

  function drawPvpWheel(myBet, basePot) {
    const cv = document.getElementById("pvpCanvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const total = basePot + myBet;
    const myAngle = (myBet / total) * Math.PI * 2;
    ctx.clearRect(0,0,170,170);
    ctx.beginPath(); ctx.moveTo(85,85); ctx.arc(85,85,78,0,Math.PI*2); ctx.fillStyle="#334155"; ctx.fill();
    if (myBet > 0) {
      ctx.beginPath(); ctx.moveTo(85,85); ctx.arc(85,85,78,-Math.PI/2,-Math.PI/2+myAngle); ctx.fillStyle="#38bdf8"; ctx.fill();
    }
  }
  window.playPvp = function() {
    const bet = parseInt(document.getElementById("pvpBet").value || "0", 10);
    if (bet < 10 || S.tickets < bet) return toast("Минимальная ставка 10 🎟");
    S.tickets -= bet; S.questProg.games++; addLog("Ставка в PvP Jackpot", `-${bet} 🎟`, "minus"); save();
    const pot = 120 + bet; const chance = bet / pot;
    document.getElementById("pvpPot").textContent = pot + " 🎟";
    document.getElementById("pvpChance").textContent = Math.round(chance*100) + "%";
    drawPvpWheel(bet, 120);
    setTimeout(() => {
      if (Math.random() < chance) {
        const win = Math.floor(pot * 0.9);
        S.tickets += win; S.questProg.pvpWin++; addLog("Победа в PvP Jackpot", `+${win} 🎟`, "plus"); save();
        toast(`Победа в барабане! +${win} 🎟`);
      } else toast("Победил другой игрок комнаты!");
    }, 1500);
  };

  window.switchProfileSub = function(sub, btn) {
    document.querySelectorAll(".profile-subtabs .seg-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".prof-pane").forEach(p => p.classList.remove("active"));
    if (btn) btn.classList.add("active");
    const pane = document.getElementById("prof-" + sub);
    if (pane) pane.classList.add("active");
    if (sub === "history") renderHistory();
    if (sub === "rating") renderRating();
  };

  function renderProfile() {
    const ab = document.getElementById("adminPanelBtn");
    if (ab) ab.hidden = !isAdmin;
  }

  function renderHistory() {
    const el = document.getElementById("historyList");
    if (!el) return;
    el.innerHTML = S.history.length ? S.history.map(h => `<div class="task-row"><div class="task-ico">${h.type==="plus"?"🟢":"🔴"}</div><div class="task-info"><div class="task-title">${h.title}</div><div class="task-sub">#${h.id} • ${h.date}</div></div><div class="task-reward ${h.type==="plus"?"done":""}">${h.delta}</div></div>`).join("") : `<div style="text-align:center;color:#94a3b8;padding:20px">История пока пуста</div>`;
  }

  function renderRating() {
    const pGrid = document.getElementById("ratingPrizesGrid");
    if (pGrid) {
      pGrid.innerHTML = [GIFTS[0], GIFTS[2], GIFTS[8]].map((g, i) => `<div class="gift-card-tg"><div class="gift-art-box">${giftArt(g, 48)}</div><div class="gift-name">${g.name}</div><div class="gift-price-pill">x${[10,5,1][i]}</div></div>`).join("");
    }
    const lb = document.getElementById("leaderboardList");
    if (lb) {
      const top = [
        { name: "CryptoKing", st: 420 }, { name: "DurovFan", st: 315 }, { name: "MinskStar", st: 280 },
        { name: u.first_name || "Вы", st: S.earnedStars }
      ].sort((a,b)=>b.st-a.st);
      lb.innerHTML = top.map((p, idx) => `<div class="task-row"><div class="task-ico">#${idx+1}</div><div class="task-info"><div class="task-title">${p.name}</div></div><div class="task-reward">⭐ ${p.st}</div></div>`).join("");
    }
  }

  window.activatePromoCode = function(raw) {
    const code = (raw || document.getElementById("promoCodeInput").value || "").trim().toUpperCase();
    if (!code) return toast("Введите промокод");
    if (S.usedPromos.includes(code)) return toast("Вы уже активировали этот промокод");
    const bonus = S.cfg.promos[code];
    if (!bonus) return toast("Промокод не найден или истёк");
    S.usedPromos.push(code); S.tickets += bonus;
    addLog(`Промокод ${code}`, `+${bonus} 🎟`, "plus");
    save(); toast(`Промокод активирован! +${bonus} 🎟`);
  };

  window.openOwnerContact = function() {
    const link = S.cfg.ownerUser ? `https://t.me/${S.cfg.ownerUser.replace("@","")}` : `tg://user?id=${ADMIN_ID}`;
    if (tg && tg.openTelegramLink && link.startsWith("https://t.me")) tg.openTelegramLink(link);
    else window.open(link, "_blank");
  };

  window.shareRefLink = function() {
    const url = `https://t.me/share/url?url=${encodeURIComponent("https://t.me/StarVaultBot?start=ref_"+u.id)}&text=${encodeURIComponent("Забирай бесплатные подарки Telegram в StarVault!")}`;
    window.open(url, "_blank");
  };
  window.copyRefLink = function() {
    const url = `https://t.me/StarVaultBot?start=ref_${u.id}`;
    navigator.clipboard && navigator.clipboard.writeText(url);
    toast("Реферальная ссылка скопирована!");
  };

  window.openAdminModal = function() {
    if (!isAdmin) return;
    openModal("Админ-панель владельца", `<div style="display:flex;flex-direction:column;gap:8px"><label style="font-size:12px;color:#94a3b8">Токен бота (для заявок на вывод в личку):</label><input type="text" id="admToken" value="${S.cfg.botToken}" placeholder="123456:ABC..." style="padding:10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff"/><label style="font-size:12px;color:#94a3b8">Ваш @username для кнопки «Сотрудничество»:</label><input type="text" id="admOwner" value="${S.cfg.ownerUser}" placeholder="@username" style="padding:10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff"/><label style="font-size:12px;color:#94a3b8">Спонсор дня (Заголовок / Ссылка):</label><input type="text" id="admSpTitle" value="${S.cfg.sponsorTitle}" style="padding:10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff"/><input type="text" id="admSpUrl" value="${S.cfg.sponsorUrl}" style="padding:10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff"/><button class="btn-primary-3d" onclick="saveAdminCfg()">Сохранить настройки</button></div>`);
  };
  window.saveAdminCfg = function() {
    S.cfg.botToken = document.getElementById("admToken").value.trim();
    S.cfg.ownerUser = document.getElementById("admOwner").value.trim();
    S.cfg.sponsorTitle = document.getElementById("admSpTitle").value.trim();
    S.cfg.sponsorUrl = document.getElementById("admSpUrl").value.trim();
    save(); window.hideModal(); toast("Настройки сохранены!");
  };

  function syncUI() {
    const nm = u.first_name || "Игрок";
    document.getElementById("headerUserName").textContent = nm;
    document.getElementById("profUserName").textContent = nm;
    document.getElementById("headerAvatarLetter").textContent = nm[0].toUpperCase();
    document.getElementById("profAvatarLetter").textContent = nm[0].toUpperCase();
    document.getElementById("headerStars").textContent = S.stars;
    document.getElementById("headerTicketsMini").textContent = S.tickets + " 🎟";
    document.getElementById("headerSubStats").textContent = `${S.earnedStars} ⭐ заработано`;
    document.getElementById("profTicketsVal").textContent = S.tickets;
    document.getElementById("adLimitText").textContent = `${S.adsToday} / 15`;
    document.getElementById("calStreakText").textContent = `День ${S.calDay}/30`;
    document.getElementById("calIconDay").textContent = S.calDay;
    document.getElementById("goalCounter").textContent = `${Math.min(S.tickets,4500)} / 4500 🎟`;
    document.getElementById("goalFill").style.width = Math.min(100, (S.tickets/4500)*100) + "%";
    document.getElementById("opProgressText").textContent = `Выполнено ${S.doneOp.filter(x=>x.startsWith("op")).length} из 7`;
    document.getElementById("opProgressFill").style.width = (S.doneOp.filter(x=>x.startsWith("op")).length/7)*100 + "%";
    document.getElementById("sponsorTitle").textContent = S.cfg.sponsorTitle;
    document.getElementById("sponsorCard").href = S.cfg.sponsorUrl;
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncUI(); renderLive(); renderGifts("all"); renderTasks(); renderProfile();
    setInterval(() => {
      const el = document.getElementById("onlineCount");
      if (el) el.textContent = Math.max(120, parseInt(el.textContent||"148",10) + (Math.random()>0.5?1:-1));
    }, 4500);
  });
})();
