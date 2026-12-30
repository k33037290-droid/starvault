let gTimer = null, crashHist = [1.84, 1.03, 4.12, 1.45, 2.30];

function openFullGame(t) {
  const ov = document.getElementById('fullscreen-game-overlay');
  ov.classList.add('open');
  const head = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
    <button class="gb-btn btn-dark" onclick="closeFullGame()">← Назад</button>
    <div class="balance-capsule">🎟️ <span id="fg-bal">${state.tickets}</span></div>
  </div>`;

  if (t === 'crash') {
    ov.innerHTML = head + `
      <div id="cr-hist" style="display:flex;gap:6px;overflow-x:auto;margin-bottom:8px">${crashHist.map(x => `<span style="background:var(--card2);padding:3px 8px;border-radius:8px;font-size:11px;font-weight:800;color:${x>=2?'var(--green)':'#7cc0ff'}">${x.toFixed(2)}x</span>`).join('')}</div>
      <div class="fg-stage" style="position:relative;overflow:hidden">
        <canvas id="cr-canvas" width="320" height="170" style="position:absolute;inset:0;width:100%;height:100%"></canvas>
        <div id="cr-x" style="font-size:48px;font-weight:900;z-index:2;text-shadow:0 4px 16px rgba(0,0,0,0.6)">1.00x</div>
        <div id="cr-ship" style="font-size:52px;z-index:2;transition:transform 0.15s">🚀</div>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:8px">
        <input type="number" id="cr-bet" value="50" style="margin:0;flex:1" />
        <button class="gb-btn btn-dark" onclick="document.getElementById('cr-bet').value=Math.max(50,Math.floor(document.getElementById('cr-bet').value/2))">½</button>
        <button class="gb-btn btn-dark" onclick="document.getElementById('cr-bet').value*=2">x2</button>
      </div>
      <button class="full-btn btn-purple" id="cr-btn" onclick="playCrash()">Сделать ставку (от 50 🎟️)</button>
      <div class="snow-box" style="margin-top:8px;padding:10px;font-size:11px">
        <div style="display:flex;justify-content:space-between;padding:3px 0"><span>👤 lovewerts</span><b style="color:var(--gold)">1 200 🎟️</b></div>
        <div style="display:flex;justify-content:space-between;padding:3px 0"><span>👤 alex_star</span><b style="color:var(--gold)">450 🎟️</b></div>
      </div>`;
  } else if (t === 'mines') {
    ov.innerHTML = head + `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px">
        <span>Бомб на поле:</span>
        <select id="m-bombs" style="width:auto;margin:0;padding:6px 10px">
          <option value="3">3 бомбы (x1.12+)</option>
          <option value="5" selected>5 бомб (x1.24+)</option>
          <option value="10">10 бомб (x1.65+)</option>
        </select>
      </div>
      <div class="fg-stage"><div class="mines-grid" id="m-grid"></div></div>
      <input type="number" id="m-bet" value="100" />
      <button class="full-btn btn-blue" id="m-btn" onclick="playMines()">Начать игру (от 100 🎟️)</button>`;
  } else if (t === 'roulette') {
    ov.innerHTML = head + `
      <div class="fg-stage">
        <div class="case-roller-wrap" style="width:100%"><div class="case-pointer"></div><div class="case-strip" id="roul-strip"></div></div>
        <div id="r-res" style="font-size:14px;font-weight:800;color:var(--gold);margin-top:6px">Выбери цвет и крути</div>
      </div>
      <input type="number" id="r-bet" value="10" />
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
        <button class="full-btn btn-coral" onclick="playRoul('red',2)">Красное x2</button>
        <button class="full-btn" style="background:var(--green)" onclick="playRoul('green',14)">Зеро x14</button>
        <button class="full-btn btn-slate" onclick="playRoul('black',2)">Чёрное x2</button>
      </div>`;
  } else if (t === 'pvp') {
    ov.innerHTML = head + `
      <div class="fg-stage">
        <div style="font-size:12px;color:var(--gold);font-weight:800;margin-bottom:8px">ОБЩИЙ БАНК: <span id="pvp-bank">340</span> 🎟️</div>
        <div class="pvp-ring" id="pvp-w"><b id="pvp-s" style="font-size:18px">15 сек</b><span id="pvp-chance" style="font-size:11px;color:var(--muted)">Твой шанс: 0%</span></div>
      </div>
      <input type="number" id="pvp-bet" value="50" />
      <button class="full-btn btn-coral" id="pvp-btn" onclick="playPvp()">Войти в банк (от 10 🎟️)</button>`;
  }
}

function closeFullGame() { clearInterval(gTimer); document.getElementById('fullscreen-game-overlay').classList.remove('open'); }let crOn = false, crM = 1, crB = 0;
function playCrash() {
  const btn = document.getElementById('cr-btn');
  if (crOn) {
    crOn = false; clearInterval(gTimer);
    const w = Math.floor(crB * crM); state.tickets += w;
    addHistory(`🚀 Краш: +${w} 🎟️ (x${crM.toFixed(2)})`); saveState();
    document.getElementById('fg-bal').textContent = state.tickets;
    btn.textContent = 'Сделать ставку (от 50 🎟️)';
    return showToast(`Забрал +${w} 🎟️!`);
  }
  const b = +document.getElementById('cr-bet').value;
  if (b < 50 || state.tickets < b) return showToast('Минимум 50 🎟️!');
  state.tickets -= b; crB = b; crM = 1; crOn = true; saveState();
  document.getElementById('fg-bal').textContent = state.tickets;
  btn.textContent = 'Забрать выигрыш';
  const bust = Math.random() < 0.48 ? 1.04 : +(1.1 + Math.random() * 1.4).toFixed(2);
  const cvs = document.getElementById('cr-canvas'), ctx = cvs.getContext('2d');
  let step = 0;
  gTimer = setInterval(() => {
    crM += 0.04; step += 4;
    document.getElementById('cr-x').textContent = crM.toFixed(2) + 'x';
    ctx.clearRect(0, 0, 320, 170);
    ctx.strokeStyle = '#7c5dfa'; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(10, 160); ctx.quadraticCurveTo(step * 0.6, 150, Math.min(300, 10 + step), Math.max(20, 160 - step * 0.7));
    ctx.stroke();
    if (crM >= bust) {
      crOn = false; clearInterval(gTimer);
      crashHist.unshift(bust); crashHist.pop();
      document.getElementById('cr-x').textContent = '💥 ' + bust.toFixed(2) + 'x';
      btn.textContent = 'Сделать ставку (от 50 🎟️)';
      showToast('Ракета взорвалась!');
    }
  }, 110);
}

let mOn = false, mB = 0, mM = 1;
function playMines() {
  const btn = document.getElementById('m-btn');
  if (mOn) {
    mOn = false; const w = Math.floor(mB * mM); state.tickets += w;
    addHistory(`💎 Мины: +${w} 🎟️`); saveState();
    document.getElementById('fg-bal').textContent = state.tickets;
    btn.textContent = 'Начать игру (от 100 🎟️)';
    return showToast(`Забрал +${w} 🎟️!`);
  }
  const b = +document.getElementById('m-bet').value;
  if (b < 100 || state.tickets < b) return showToast('От 100 🎟️!');
  const bombs = +document.getElementById('m-bombs').value;
  state.tickets -= b; mB = b; mM = 1; mOn = true; saveState();
  document.getElementById('fg-bal').textContent = state.tickets;
  btn.textContent = 'Забрать (x1.00)';
  const g = document.getElementById('m-grid'); g.innerHTML = '';
  for (let i = 0; i < 25; i++) {
    const c = document.createElement('div'); c.className = 'mine-cell'; c.textContent = '?';
    c.onclick = () => {
      if (!mOn || c.classList.contains('safe')) return;
      if (Math.random() < (bombs / 22) + 0.08) {
        mOn = false; c.classList.add('boom'); c.textContent = '💣';
        btn.textContent = 'Начать игру (от 100 🎟️)'; showToast('Бум! Попалась бомба.');
      } else {
        c.classList.add('safe'); c.textContent = '💎';
        mM += bombs === 3 ? 0.14 : bombs === 5 ? 0.25 : 0.55;
        btn.textContent = `Забрать (x${mM.toFixed(2)})`;
      }
    };
    g.appendChild(c);
  }
}

function playRoul(col, mult) {
  const b = +document.getElementById('r-bet').value;
  if (b < 10 || state.tickets < b) return showToast('От 10 🎟️!');
  state.tickets -= b; saveState();
  document.getElementById('fg-bal').textContent = state.tickets;
  const r = Math.random(), res = r < 0.04 ? 'green' : r < 0.52 ? 'red' : 'black';
  const strip = document.getElementById('roul-strip');
  const map = { red: '🔴 x2', black: '⚫ x2', green: '🟢 x14' };
  let h = '';
  for (let i = 0; i < 30; i++) {
    const k = i === 24 ? res : ['red', 'black', 'red', 'black', 'green'][Math.floor(Math.random() * 5)];
    h += `<div class="case-drop-item">${map[k].split(' ')[0]}<span style="font-size:10px">${map[k].split(' ')[1]}</span></div>`;
  }
  strip.style.transition = 'none'; strip.style.transform = 'translateX(0)'; strip.innerHTML = h;
  setTimeout(() => { strip.style.transition = 'transform 3.2s cubic-bezier(0.12,0.82,0.2,1)'; strip.style.transform = 'translateX(-1920px)'; }, 40);
  setTimeout(() => {
    document.getElementById('r-res').textContent = 'Выпало: ' + map[res];
    if (res === col) { state.tickets += b * mult; saveState(); document.getElementById('fg-bal').textContent = state.tickets; showToast(`Победа +${b * mult} 🎟️!`); }
    else showToast('Не повезло, крути ещё!');
  }, 3300);
}

function playPvp() {
  const b = +document.getElementById('pvp-bet').value;
  if (b < 10 || state.tickets < b) return showToast('От 10 🎟️!');
  state.tickets -= b; saveState();
  document.getElementById('fg-bal').textContent = state.tickets;
  const bank = 340 + b, chance = Math.min(85, Math.round((b / bank) * 100));
  document.getElementById('pvp-bank').textContent = bank;
  document.getElementById('pvp-chance').textContent = `Твой шанс: ${chance}%`;
  let sec = 5;
  document.getElementById('pvp-w').style.transform = `rotate(${1080 + Math.floor(Math.random() * 360)}deg)`;
  gTimer = setInterval(() => {
    sec--; document.getElementById('pvp-s').textContent = sec > 0 ? sec + ' сек' : 'СТОП';
    if (sec <= 0) {
      clearInterval(gTimer);
      if (Math.random() < (chance / 120)) {
        const win = Math.floor(bank * 0.9); state.tickets += win; saveState();
        document.getElementById('fg-bal').textContent = state.tickets;
        showToast(`Ты забрал банк +${win} 🎟️!`);
      } else showToast('Банк забрал другой игрок!');
    }
  }, 600);
}

// РАЗНООБРАЗНЫЙ КАЛЕНДАРЬ НАГРАД (переопределяет базовый из app.js)
function getCalReward(d) {
  if (d === 30) return { ico: '🧸', lbl: 'Мишка', fn: () => { state.tickets += 15 * state.rate; showToast('Супер-приз: Мишка (4500 🎟️)!'); } };
  if (d % 7 === 0) return { ico: '🔑', lbl: '+1 Ключ', fn: () => { state.promoKeys += 1; showToast('Получен ключ Promo Box!'); } };
  if (d % 3 === 0) return { ico: '⚡', lbl: 'x2 Рекл', fn: () => { state.tickets += 50; showToast('Буст-бонус +50 🎟️!'); } };
  return { ico: '🎟️', lbl: `+${d * 15}`, fn: () => { state.tickets += d * 15; showToast(`+${d * 15} 🎟️!`); } };
}
function renderCalendar() {
  let h = '';
  for (let d = 1; d <= 30; d++) {
    const r = getCalReward(d);
    h += `<div class="cal-cell ${d < state.calDay ? 'claimed' : d === state.calDay ? 'today' : ''}"><b>Д${d}</b><br>${r.ico}<br><span style="font-size:9px;color:var(--gold)">${r.lbl}</span></div>`;
  }
  document.getElementById('calendar-days-grid').innerHTML = h;
}
function claimCalendarDay() {
  const t = new Date().toDateString();
  if (state.lastCalClaim === t) return showToast('Награда за сегодня уже забрана!');
  const r = getCalReward(state.calDay);
  r.fn(); state.lastCalClaim = t;
  addHistory(`📅 Календарь Д${state.calDay}: ${r.lbl}`);
  state.calDay = state.calDay >= 30 ? 1 : state.calDay + 1;
  saveState(); renderCalendar();
}
