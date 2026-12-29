const GAME_ICONS = {
  crash: `<svg viewBox="0 0 64 64" width="60" height="60"><defs><linearGradient id="gc1" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#6d28d9"/><stop offset="100%" stop-color="#22d3ee"/></linearGradient></defs><rect x="6" y="6" width="52" height="52" rx="14" fill="url(#gc1)" opacity="0.2"/><path d="M14 46 L26 34 L34 38 L48 16" stroke="url(#gc1)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><polygon points="48,14 39,17 46,24" fill="#22d3ee"/><circle cx="26" cy="34" r="3.5" fill="#fff"/><circle cx="34" cy="38" r="3.5" fill="#fff"/></svg>`,
  mines: `<svg viewBox="0 0 64 64" width="60" height="60"><defs><linearGradient id="gm1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><polygon points="32,10 50,24 32,54 14,24" fill="url(#gm1)"/><polygon points="32,10 42,24 32,54 22,24" fill="rgba(255,255,255,0.3)"/><line x1="14" y1="24" x2="50" y2="24" stroke="#a7f3d0" stroke-width="1.5"/></svg>`,
  wheel: `<svg viewBox="0 0 64 64" width="60" height="60"><defs><linearGradient id="gw1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs><circle cx="32" cy="34" r="20" fill="none" stroke="url(#gw1)" stroke-width="7"/><path d="M32 14v40M12 34h40M18 20l28 28M46 20L18 48" stroke="#fde68a" stroke-width="2"/><circle cx="32" cy="34" r="6" fill="#fff"/><polygon points="32,8 27,16 37,16" fill="#ef4444"/></svg>`,
  pvp: `<svg viewBox="0 0 64 64" width="60" height="60"><defs><linearGradient id="gp1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#8b5cf6"/></linearGradient></defs><path d="M16 48L46 18M42 16l6 6M14 44l6 6" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/><path d="M48 48L18 18M22 16l-6 6M50 44l-6 6" stroke="url(#gp1)" stroke-width="5" stroke-linecap="round"/></svg>`
};

const CRYSTAL_SVG = `<svg viewBox="0 0 40 40" width="28" height="28"><defs><linearGradient id="crG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><polygon points="20,4 34,15 20,36 6,15" fill="url(#crG)"/><polygon points="20,4 27,15 20,36 13,15" fill="rgba(255,255,255,0.35)"/></svg>`;
const BOMB_SVG = `<svg viewBox="0 0 40 40" width="28" height="28"><defs><radialGradient id="bmG" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#64748b"/><stop offset="100%" stop-color="#0f172a"/></radialGradient></defs><circle cx="19" cy="23" r="12" fill="url(#bmG)"/><path d="M26 13c3-4 6-4 8-2" stroke="#f59e0b" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="34" cy="11" r="3" fill="#ef4444"/></svg>`;

let crashHistory = [1.42, 2.85, 1.00, 4.10, 1.76, 1.00, 3.20];
let crashRaf = null;

function initGamesLobby() {
  const lobby = document.getElementById("gamesLobby");
  const stage = document.getElementById("gameStage");
  if (!lobby || !stage) return;
  if (crashRaf) cancelAnimationFrame(crashRaf);
  stage.classList.add("hidden");
  lobby.classList.remove("hidden");

  const cards = [
    { id: "crash", title: "Краш", desc: "Успей забрать до обвала • RTP 85%" },
    { id: "mines", title: "Мины 5×5", desc: "Кристаллы без бомб • RTP 88%" },
    { id: "wheel", title: "Рулетка", desc: "Ставка 100 • до 1000 билетов" },
    { id: "pvp", title: "PvP Дуэль", desc: "Шанс 42% • Приз 180 билетов" }
  ];

  lobby.innerHTML = cards.map(c => `
    <div class="game-card">
      <div class="game-art">${GAME_ICONS[c.id]}</div>
      <div class="game-title">${c.title}</div>
      <div class="game-desc">${c.desc}</div>
      <button class="btn-3d btn-cyan btn-xs" style="width:100%" onclick="openGame('${c.id}')">Играть</button>
    </div>
  `).join("");
}

function openGame(type) {
  document.getElementById("gamesLobby").classList.add("hidden");
  const stage = document.getElementById("gameStage");
  stage.classList.remove("hidden");
  if (type === "crash") renderCrashGame(stage);
  if (type === "mines") renderMinesGame(stage);
  if (type === "wheel") renderWheelGame(stage);
  if (type === "pvp") renderPvpGame(stage);
}

function renderCrashGame(stage) {
  let bet = 50, running = false, cashed = false, mult = 1.00, targetCrash = 1.00, startTime = 0;
  stage.innerHTML = `
    <div class="game-header">
      <button class="btn-3d btn-cyan btn-xs" onclick="initGamesLobby()">← В лобби</button>
      <div class="sec-title">Краш (RTP 85%)</div>
    </div>
    <div class="hist-strip" id="crashHist"></div>
    <div class="card" style="padding:10px">
      <canvas id="crashCanvas" class="game-canvas" width="460" height="190"></canvas>
      <div class="bet-row" id="crashBets">
        ${[50, 100, 250, 500].map(v => `<button class="bet-chip ${v===bet?'active':''}" data-v="${v}">${v}</button>`).join("")}
      </div>
      <button class="btn-3d btn-green" style="width:100%" id="crashActionBtn">Поставить ${bet} билетов</button>
    </div>
  `;

  const updateHist = () => {
    document.getElementById("crashHist").innerHTML = crashHistory.slice(0, 8).map(x =>
      `<span class="hist-badge ${x < 1.5 ? 'low' : ''}">${x.toFixed(2)}x</span>`
    ).join("");
  };
  updateHist();

  const canvas = document.getElementById("crashCanvas");
  const ctx = canvas.getContext("2d");

  const drawFrame = (m, crashed) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let y = 35; y < 190; y += 38) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(460, y); ctx.stroke(); }
    const progress = Math.min((m - 1) / 4, 1);
    const endX = 30 + progress * 390;
    const endY = 165 - Math.pow(progress, 0.85) * 130;
    ctx.beginPath();
    ctx.moveTo(30, 165);
    ctx.quadraticCurveTo(30 + progress * 180, 165, endX, endY);
    ctx.strokeStyle = crashed ? "#ef4444" : "#22d3ee";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = crashed ? "#ef4444" : (cashed ? "#10b981" : "#ffffff");
    ctx.font = "800 34px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(m.toFixed(2) + "x", 230, 95);
    ctx.font = "600 12px sans-serif";
    ctx.fillStyle = "#8b95a7";
    ctx.fillText(crashed ? "КРАШ!" : (cashed ? "ЗАБРАНО!" : "ПОЛЁТ..."), 230, 118);
  };
  drawFrame(1.00, false);

  const btn = document.getElementById("crashActionBtn");
  document.querySelectorAll("#crashBets .bet-chip").forEach(ch => {
    ch.onclick = () => {
      if (running) return;
      bet = Number(ch.dataset.v);
      document.querySelectorAll("#crashBets .bet-chip").forEach(b => b.classList.remove("active"));
      ch.classList.add("active");
      btn.textContent = `Поставить ${bet} билетов`;
    };
  });

  btn.onclick = () => {
    if (!running) {
      if (!spendTickets(bet)) return;
      running = true; cashed = false; mult = 1.00;
      if (Math.random() < 0.12) targetCrash = 1.00;
      else targetCrash = Math.max(1.05, Math.min(25, (0.85 / 0.88) / (1 - Math.random() * 0.96)));
      startTime = performance.now();
      btn.className = "btn-3d btn-gold";
      const tick = (now) => {
        const elapsed = (now - startTime) / 1000;
        mult = 1 + Math.pow(elapsed, 1.45) * 0.45;
        if (mult >= targetCrash) {
          running = false; mult = targetCrash; drawFrame(mult, true);
          crashHistory.unshift(Number(mult.toFixed(2))); updateHist();
          btn.className = "btn-3d btn-green"; btn.textContent = `Поставить ${bet} билетов`;
          if (!cashed) showToast(`Обвал на ${mult.toFixed(2)}x!`);
          return;
        }
        drawFrame(mult, false);
        if (!cashed) btn.textContent = `Забрать ${Math.floor(bet * mult)} билетов`;
        crashRaf = requestAnimationFrame(tick);
      };
      crashRaf = requestAnimationFrame(tick);
    } else if (!cashed) {
      cashed = true;
      const win = Math.floor(bet * mult);
      addTickets(win);
      btn.className = "btn-3d btn-cyan"; btn.textContent = `Выигрыш +${win} забран!`;
      showToast(`Забрано +${win} билетов (${mult.toFixed(2)}x)`);
    }
  };
}

function renderMinesGame(stage) {
  let bet = 50, bombsCount = 3, active = false, board = [], opened = [], safeOpened = 0;
  const calcMult = (k, b) => {
    let prob = 1;
    for (let i = 0; i < k; i++) prob *= (25 - b - i) / (25 - i);
    return Math.max(1.05, (0.88 / prob));
  };
  stage.innerHTML = `
    <div class="game-header">
      <button class="btn-3d btn-cyan btn-xs" onclick="initGamesLobby()">← В лобби</button>
      <div class="sec-title">Мины 5×5 (RTP 88%)</div>
    </div>
    <div class="card" style="padding:10px">
      <div class="sec-hint">Бомбы:</div>
      <div class="bet-row" id="mineBombs">${[3, 5, 10, 20].map(b => `<button class="bet-chip ${b===bombsCount?'active':''}" data-b="${b}">${b} бомб</button>`).join("")}</div>
      <div class="sec-hint">Ставка:</div>
      <div class="bet-row" id="mineBets">${[50, 100, 250, 500].map(v => `<button class="bet-chip ${v===bet?'active':''}" data-v="${v}">${v}</button>`).join("")}</div>
      <div class="mines-grid" id="minesGrid"></div>
      <button class="btn-3d btn-green" style="width:100%" id="mineMainBtn">Начать игру (${bet})</button>
    </div>
  `;
  const gridEl = document.getElementById("minesGrid");
  const mainBtn = document.getElementById("mineMainBtn");
  const renderGrid = (revealAll = false) => {
    gridEl.innerHTML = "";
    for (let i = 0; i < 25; i++) {
      const cell = document.createElement("div");
      const isOpen = opened[i] || revealAll;
      cell.className = "mine-cell" + (isOpen ? " open" : "");
      if (isOpen) cell.innerHTML = board[i] === 1 ? BOMB_SVG : CRYSTAL_SVG;
      cell.onclick = () => {
        if (!active || opened[i]) return;
        opened[i] = true;
        if (board[i] === 1) {
          active = false; renderGrid(true);
          mainBtn.className = "btn-3d btn-green"; mainBtn.textContent = `Начать игру (${bet})`;
          showToast("Бум! Вы попали на бомбу");
        } else {
          safeOpened++; renderGrid(false);
          const curWin = Math.floor(bet * calcMult(safeOpened, bombsCount));
          mainBtn.className = "btn-3d btn-gold"; mainBtn.textContent = `Забрать выигрыш: ${curWin}`;
          if (safeOpened === 25 - bombsCount) {
            active = false; addTickets(curWin); renderGrid(true);
            mainBtn.className = "btn-3d btn-green"; mainBtn.textContent = `Начать игру (${bet})`;
            showToast(`Поле зачищено! +${curWin} билетов`);
          }
        }
      };
      gridEl.appendChild(cell);
    }
  };
  renderGrid(false);
  document.querySelectorAll("#mineBombs .bet-chip").forEach(ch => {
    ch.onclick = () => { if (!active) { bombsCount = Number(ch.dataset.b); document.querySelectorAll("#mineBombs .bet-chip").forEach(x => x.classList.remove("active")); ch.classList.add("active"); } };
  });
  document.querySelectorAll("#mineBets .bet-chip").forEach(ch => {
    ch.onclick = () => { if (!active) { bet = Number(ch.dataset.v); document.querySelectorAll("#mineBets .bet-chip").forEach(x => x.classList.remove("active")); ch.classList.add("active"); mainBtn.textContent = `Начать игру (${bet})`; } };
  });
  mainBtn.onclick = () => {
    if (!active) {
      if (!spendTickets(bet)) return;
      active = true; safeOpened = 0; opened = Array(25).fill(false); board = Array(25).fill(0);
      let placed = 0;
      while (placed < bombsCount) { const idx = Math.floor(Math.random() * 25); if (board[idx] === 0) { board[idx] = 1; placed++; } }
      renderGrid(false); mainBtn.className = "btn-3d btn-cyan"; mainBtn.textContent = "Выберите клетку...";
    } else if (safeOpened > 0) {
      const win = Math.floor(bet * calcMult(safeOpened, bombsCount));
      active = false; addTickets(win); renderGrid(true);
      mainBtn.className = "btn-3d btn-green"; mainBtn.textContent = `Начать игру (${bet})`;
      showToast(`Выигрыш +${win} билетов!`);
    }
  };
}

function renderWheelGame(stage) {
  const sectors = [
    { val: 0, color: "#334155", w: 0.35 },
    { val: 50, color: "#0284c7", w: 0.30 },
    { val: 100, color: "#7c3aed", w: 0.18 },
    { val: 150, color: "#059669", w: 0.09 },
    { val: 300, color: "#d97706", w: 0.066 },
    { val: 1000, color: "#e11d48", w: 0.014 }
  ];
  let spinning = false, angle = 0;
  stage.innerHTML = `
    <div class="game-header">
      <button class="btn-3d btn-cyan btn-xs" onclick="initGamesLobby()">← В лобби</button>
      <div class="sec-title">Рулетка (RTP 80%)</div>
    </div>
    <div class="card" style="text-align:center">
      <div class="wheel-wrap"><div class="wheel-ptr"></div><canvas id="wheelCanvas" width="220" height="220"></canvas></div>
      <button class="btn-3d btn-gold" style="width:100%" id="spinBtn">Крутить за 100 билетов</button>
    </div>
  `;
  const canvas = document.getElementById("wheelCanvas");
  const ctx = canvas.getContext("2d");
  const drawWheel = (rot) => {
    ctx.clearRect(0, 0, 220, 220);
    const arc = (Math.PI * 2) / sectors.length;
    sectors.forEach((s, i) => {
      const a0 = rot + i * arc - Math.PI / 2 - arc / 2;
      ctx.beginPath(); ctx.moveTo(110, 110); ctx.arc(110, 110, 102, a0, a0 + arc);
      ctx.fillStyle = s.color; ctx.fill(); ctx.strokeStyle = "#0a0c10"; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(110, 110); ctx.rotate(a0 + arc / 2);
      ctx.fillStyle = "#fff"; ctx.font = "800 14px sans-serif"; ctx.textAlign = "right";
      ctx.fillText(String(s.val), 88, 5); ctx.restore();
    });
    ctx.beginPath(); ctx.arc(110, 110, 18, 0, Math.PI * 2); ctx.fillStyle = "#131720"; ctx.fill();
  };
  drawWheel(0);
  document.getElementById("spinBtn").onclick = () => {
    if (spinning || !spendTickets(100)) return;
    spinning = true;
    const r = Math.random();
    let acc = 0, pick = 0;
    for (let i = 0; i < sectors.length; i++) { acc += sectors[i].w; if (r <= acc) { pick = i; break; } }
    const arc = (Math.PI * 2) / sectors.length;
    const target = Math.PI * 10 - pick * arc;
    const start = angle, t0 = performance.now();
    const anim = (now) => {
      const p = Math.min((now - t0) / 2600, 1);
      angle = start + (target - (start % (Math.PI * 2))) * (1 - Math.pow(1 - p, 3));
      drawWheel(angle);
      if (p < 1) requestAnimationFrame(anim);
      else {
        spinning = false;
        const prize = sectors[pick].val;
        if (prize > 0) { addTickets(prize); showToast(`Выпал сектор ${prize} билетов!`); }
        else showToast("Выпал сектор 0. Попробуйте ещё!");
      }
    };
    requestAnimationFrame(anim);
  };
}

function renderPvpGame(stage) {
  let busy = false;
  stage.innerHTML = `
    <div class="game-header">
      <button class="btn-3d btn-cyan btn-xs" onclick="initGamesLobby()">← В лобби</button>
      <div class="sec-title">PvP Дуэль</div>
    </div>
    <div class="card" style="text-align:center">
      <div style="margin:10px auto">${GAME_ICONS.pvp}</div>
      <div class="sec-title">Банк дуэли: 180 билетов</div>
      <div class="sec-hint" style="margin:6px 0 14px">Ваша ставка: 100 • Соперник: 100 • Комиссия дома: 10%</div>
      <div id="pvpStatus" style="font-weight:800;color:var(--cyan);min-height:24px;margin-bottom:12px">Готовы к бою</div>
      <button class="btn-3d btn-purple" style="width:100%" id="pvpBtn">Найти соперника (100 билетов)</button>
    </div>
  `;
  document.getElementById("pvpBtn").onclick = () => {
    if (busy || !spendTickets(100)) return;
    busy = true;
    const st = document.getElementById("pvpStatus");
    st.textContent = "Поиск соперника...";
    setTimeout(() => {
      st.textContent = "Идёт дуэль...";
      setTimeout(() => {
        busy = false;
        if (Math.random() < 0.42) {
          addTickets(180); st.style.color = "var(--green)"; st.textContent = "Победа! +180 билетов";
          showToast("Вы победили в дуэли! +180 билетов");
        } else {
          st.style.color = "var(--red)"; st.textContent = "Соперник оказался сильнее";
          showToast("Поражение в PvP дуэли");
        }
      }, 900);
    }, 800);
  };
}
