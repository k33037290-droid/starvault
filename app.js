const ADMIN_ID = 8426837997;
const RATE = 250;

const SVGS = {
  bear: `<svg viewBox="0 0 64 64" width="58" height="58"><defs><radialGradient id="b1" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="60%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></radialGradient></defs><circle cx="18" cy="18" r="9" fill="url(#b1)"/><circle cx="46" cy="18" r="9" fill="url(#b1)"/><circle cx="32" cy="34" r="21" fill="url(#b1)"/><ellipse cx="32" cy="39" rx="9" ry="7" fill="#fef3c7"/><circle cx="25" cy="30" r="2.5" fill="#1e1b18"/><circle cx="39" cy="30" r="2.5" fill="#1e1b18"/><ellipse cx="32" cy="36" rx="3.5" ry="2.5" fill="#451a03"/></svg>`,
  heart: `<svg viewBox="0 0 64 64" width="58" height="58"><defs><radialGradient id="h1" cx="30%" cy="25%" r="75%"><stop offset="0%" stop-color="#fda4af"/><stop offset="50%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#881337"/></radialGradient></defs><path d="M32 54 C12 40 6 28 6 20 A14 14 0 0 1 32 14 A14 14 0 0 1 58 20 C58 28 52 40 32 54 Z" fill="url(#h1)"/><ellipse cx="20" cy="18" rx="5" ry="3" transform="rotate(-30 20 18)" fill="rgba(255,255,255,0.45)"/></svg>`,
  rose: `<svg viewBox="0 0 64 64" width="58" height="58"><defs><radialGradient id="r1" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fb7185"/><stop offset="65%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/></radialGradient></defs><rect x="30" y="32" width="4" height="26" rx="2" fill="#10b981"/><path d="M32 44 Q44 38 46 46 Q38 50 32 46" fill="#059669"/><circle cx="32" cy="22" r="14" fill="url(#r1)"/><path d="M24 20 Q32 12 40 20 Q32 28 24 20" fill="#be123c"/></svg>`,
  cake: `<svg viewBox="0 0 64 64" width="58" height="58"><defs><linearGradient id="c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><rect x="12" y="28" width="40" height="24" rx="6" fill="url(#c1)"/><path d="M12 32 Q20 38 26 32 Q32 38 38 32 Q44 38 52 32 L52 28 Q52 24 46 24 L18 24 Q12 24 12 28 Z" fill="#f472b6"/><rect x="30" y="13" width="4" height="11" fill="#60a5fa"/><circle cx="32" cy="10" r="3.5" fill="#fbbf24"/></svg>`,
  ring: `<svg viewBox="0 0 64 64" width="58" height="58"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><circle cx="32" cy="38" r="16" fill="none" stroke="url(#g1)" stroke-width="6"/><polygon points="32,8 22,18 32,26 42,18" fill="#38bdf8"/><polygon points="32,8 26,18 32,26 38,18" fill="#bae6fd"/></svg>`,
  cup: `<svg viewBox="0 0 64 64" width="58" height="58"><defs><linearGradient id="t1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><path d="M18 14 H46 V28 C46 38 38 44 32 44 C26 44 18 38 18 28 Z" fill="url(#t1)"/><rect x="29" y="44" width="6" height="8" fill="#d97706"/><rect x="22" y="52" width="20" height="5" rx="2" fill="#b45309"/></svg>`
};

let state = JSON.parse(localStorage.getItem('sv_v3')) || {
  tickets: 150,
  adsToday: 0,
  totalAds: 0,
  lastDate: new Date().toDateString(),
  lastCase: 0,
  days: [],
  joined: [],
  sponsors: [
    { id: 's1', title: 'StarVault Official', url: 'https://t.me/telegram', reward: 30 },
    { id: 's2', title: 'Gift Market News', url: 'https://t.me/durov', reward: 30 }
  ],
  gifts: [
    { id: 1, name: 'Плюшевый мишка', stars: 15, market: false, icon: 'bear' },
    { id: 2, name: 'Сердечко', stars: 15, market: false, icon: 'heart' },
    { id: 3, name: 'Вечная роза', stars: 25, market: false, icon: 'rose' },
    { id: 4, name: 'Праздничный торт', stars: 50, market: false, icon: 'cake' },
    { id: 5, name: 'Кольцо с алмазом', stars: 100, market: true, icon: 'ring' },
    { id: 6, name: 'Золотой кубок', stars: 100, market: true, icon: 'cup' }
  ]
};

if (state.lastDate !== new Date().toDateString()) {
  state.adsToday = 0;
  state.lastDate = new Date().toDateString();
}

function save() {
  localStorage.setItem('sv_v3', JSON.stringify(state));
  render();
}

const tg = window.Telegram && window.Telegram.WebApp;
if (tg) { tg.expand(); tg.ready(); }
const user = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || { id: ADMIN_ID, first_name: 'Игрок' };

document.getElementById('userName').innerText = user.first_name;
document.getElementById('statId').innerText = user.id;
document.getElementById('refLink').value = 'https://t.me/StarVaultBot?start=ref_' + user.id;
if (user.photo_url) document.getElementById('userAvatar').innerHTML = '<img src="' + user.photo_url + '">';
if (user.id === ADMIN_ID) document.getElementById('adminBtn').style.display = 'inline-flex';

let taps = 0;
function tapAdmin() {
  taps++;
  if (taps >= 5) { openModal('adminModal'); taps = 0; }
}

setInterval(() => {
  document.getElementById('onlineCount').innerText = 'Онлайн: ' + (134 + Math.floor(Math.random() * 24));
}, 4000);

function render() {
  document.getElementById('ticketBal').innerText = Math.floor(state.tickets);
  document.getElementById('starEquiv').innerText = '(' + Math.floor(state.tickets / RATE) + ' ⭐)';
  document.getElementById('adLimit').innerText = state.adsToday + '/25 сегодня';
  document.getElementById('statAds').innerText = state.totalAds;
  document.getElementById('calDayNum').innerText = new Date().getDate();

  const canCase = (Date.now() - state.lastCase) > 86400000;
  const cb = document.getElementById('caseBadge');
  cb.innerText = canCase ? 'ЗАБРАТЬ' : 'ЖДИ 24Ч';
  cb.style.background = canCase ? '#10b981' : '#64748b';

  const gg = document.getElementById('giftsGrid');
  gg.innerHTML = '';
  state.gifts.forEach(g => {
    const svg = SVGS[g.icon] || SVGS.cup;
    gg.innerHTML += `
      <div class="gift-card" onclick="buyGift(${g.id})">
        ${g.market ? '<div class="ribbon">МАРКЕТ</div>' : ''}
        <div class="gift-svg">${svg}</div>
        <div class="gift-name">${g.name}</div>
        <div class="gift-price">⭐ ${g.stars}</div>
      </div>`;
  });

  const sl = document.getElementById('sponsorsList');
  sl.innerHTML = '';
  state.sponsors.forEach(s => {
    const done = state.joined.includes(s.id);
    sl.innerHTML += `
      <div class="task-card">
        <div><h4>${s.title}</h4><p>Награда: +${s.reward} 🎟</p></div>
        <button class="btn-3d ${done ? 'btn-green' : 'btn-blue'}" onclick="joinSp('${s.id}','${s.url}',${s.reward})">${done ? 'Готово' : 'Подписаться'}</button>
      </div>`;
  });
}

function buyGift(id) {
  const g = state.gifts.find(x => x.id === id);
  const need = g.stars * RATE;
  if (state.tickets < need) return alert('Нужно ' + need + ' 🎟 (' + g.stars + ' ⭐). Смотри рекламу или играй!');
  if (confirm('Обменять ' + need + ' 🎟 на «' + g.name + '»?')) {
    state.tickets -= need;
    save();
    if (tg && tg.sendData) {
      tg.sendData(JSON.stringify({ action: 'withdraw', gift: g.name, stars: g.stars, user_id: user.id }));
    }
    alert('✅ Заявка на вывод «' + g.name + '» отправлена!');
  }
}

function goTab(name, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  el.classList.add('active');
  backLobby();
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function watchAd() {
  if (state.adsToday >= 25) return alert('Лимит 25 реклам на сегодня исчерпан!');
  openModal('adModal');
  let sec = 5;
  document.getElementById('adTimer').innerText = sec;
  const iv = setInterval(() => {
    sec--;
    document.getElementById('adTimer').innerText = sec;
    if (sec <= 0) {
      clearInterval(iv);
      closeModal('adModal');
      state.tickets += 10;
      state.adsToday++;
      state.totalAds++;
      save();
      alert('🎉 +10 🎟 зачислено!');
    }
  }, 1000);
}

function joinSp(id, url, rew) {
  if (state.joined.includes(id)) return;
  window.open(url, '_blank');
  setTimeout(() => {
    if (confirm('Подписались на канал? (За отписку раньше 7 дней штраф -60 🎟)')) {
      state.joined.push(id);
      state.tickets += rew;
      save();
    }
  }, 1200);
}

function claimCase() {
  if ((Date.now() - state.lastCase) < 86400000) return alert('Кейс доступен раз в 24 часа!');
  const prizes = [20, 35, 50, 75, 100, 200];
  const win = prizes[Math.floor(Math.random() * prizes.length)];
  state.tickets += win;
  state.lastCase = Date.now();
  document.getElementById('caseRes').innerText = '+' + win + ' 🎟';
  save();
}

function openCal() {
  const cg = document.getElementById('calGrid');
  cg.innerHTML = '';
  const today = new Date().getDate();
  for (let d = 1; d <= 30; d++) {
    const cl = state.days.includes(d);
    const td = d === today;
    cg.innerHTML += `<div class="cal-day ${cl?'claimed':''} ${td?'today':''}" onclick="takeDay(${d})"><div>День ${d}</div><b>${cl?'✔':'+'+(d*5)}</b></div>`;
  }
  openModal('calModal');
}

function takeDay(d) {
  if (d !== new Date().getDate() || state.days.includes(d)) return;
  state.days.push(d);
  state.tickets += d * 5;
  save();
  openCal();
}

function openGame(name) {
  document.getElementById('lobbyBox').style.display = 'none';
  document.querySelectorAll('.arena').forEach(a => a.classList.remove('active'));
  document.getElementById('arena-' + name).classList.add('active');
  if (name === 'mines') drawMines();
}
function backLobby() {
  document.getElementById('lobbyBox').style.display = 'block';
  document.querySelectorAll('.arena').forEach(a => a.classList.remove('active'));
}

let cRun = false, cVal = 1, cTarget = 1, cBet = 0, cTimer;
function toggleCrash() {
  const btn = document.getElementById('crashBtn');
  if (!cRun) {
    cBet = parseInt(document.getElementById('crashBet').value);
    if (!cBet || cBet > state.tickets) return alert('Недостаточно билетов!');
    state.tickets -= cBet;
    save();
    cRun = true; cVal = 1.00;
    cTarget = +(1.1 + Math.random() * 3.2).toFixed(2);
    btn.innerText = 'Забрать'; btn.className = 'btn-3d btn-green';
    const ctx = document.getElementById('crashCanvas').getContext('2d');
    cTimer = setInterval(() => {
      cVal += 0.03;
      document.getElementById('crashMult').innerText = cVal.toFixed(2) + 'x';
      ctx.clearRect(0, 0, 300, 140);
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(10, 130);
      const x = Math.min(280, (cVal - 1) * 90 + 10);
      const y = Math.max(15, 130 - (cVal - 1) * 40);
      ctx.quadraticCurveTo(x / 2, 130, x, y); ctx.stroke();
      ctx.font = '20px Arial'; ctx.fillText('🚀', x - 10, y + 5);
      if (cVal >= cTarget) {
        clearInterval(cTimer); cRun = false;
        document.getElementById('crashMult').innerText = '💥 ' + cTarget + 'x';
        btn.innerText = 'Поставить'; btn.className = 'btn-3d btn-blue';
      }
    }, 60);
  } else {
    clearInterval(cTimer); cRun = false;
    const win = Math.floor(cBet * cVal);
    state.tickets += win; save();
    alert('🚀 Выигрыш: ' + win + ' 🎟!');
    btn.innerText = 'Поставить'; btn.className = 'btn-3d btn-blue';
  }
}

let mRun = false, mBombs = [], mWin = 0;
function drawMines() {
  const g = document.getElementById('minesGrid');
  g.innerHTML = '';
  for (let i = 0; i < 25; i++) g.innerHTML += `<div class="mine-cell" id="mc${i}" onclick="hitMine(${i})"></div>`;
}
function toggleMines() {
  const btn = document.getElementById('minesBtn');
  if (!mRun) {
    const bet = parseInt(document.getElementById('minesBet').value);
    if (!bet || bet > state.tickets) return alert('Недостаточно билетов!');
    state.tickets -= bet; save();
    mRun = true; mWin = bet; mBombs = [];
    while (mBombs.length < 5) { let r = Math.floor(Math.random() * 25); if (!mBombs.includes(r)) mBombs.push(r); }
    drawMines();
    document.getElementById('minesWin').innerText = mWin + ' 🎟';
    btn.innerText = 'Забрать'; btn.className = 'btn-3d btn-green';
  } else {
    mRun = false; state.tickets += mWin; save();
    alert('💎 Выигрыш: ' + mWin + ' 🎟!');
    btn.innerText = 'Начать игру'; btn.className = 'btn-3d btn-blue';
  }
}
function hitMine(i) {
  if (!mRun) return;
  const c = document.getElementById('mc' + i);
  if (c.innerText) return;
  if (mBombs.includes(i)) {
    c.className = 'mine-cell bomb'; c.innerText = '💣'; mRun = false;
    document.getElementById('minesBtn').innerText = 'Начать игру';
    document.getElementById('minesBtn').className = 'btn-3d btn-blue';
    alert('💥 Вы попали на мину!');
  } else {
    c.className = 'mine-cell gem'; c.innerText = '💎';
    mWin = Math.floor(mWin * 1.25);
    document.getElementById('minesWin').innerText = mWin + ' 🎟';
  }
}

function spinWheel() {
  const bet = parseInt(document.getElementById('wheelBet').value);
  if (!bet || bet > state.tickets) return alert('Недостаточно билетов!');
  state.tickets -= bet; save();
  const mults = [0, 0.5, 1.5, 2, 0, 5, 1.5, 10];
  let t = 0;
  const iv = setInterval(() => {
    document.getElementById('wheelVal').innerText = 'x' + mults[t % mults.length];
    t++;
    if (t > 18) {
      clearInterval(iv);
      const res = mults[Math.floor(Math.random() * mults.length)];
      document.getElementById('wheelVal').innerText = 'x' + res;
      const win = Math.floor(bet * res);
      state.tickets += win; save();
      alert(win > 0 ? '🎡 Выпало x' + res + '! +' + win + ' 🎟' : '🎡 Выпало x0!');
    }
  }, 75);
}

function playPvP() {
  const bet = parseInt(document.getElementById('pvpBet').value);
  if (!bet || bet > state.tickets) return alert('Недостаточно билетов!');
  state.tickets -= bet; save();
  document.getElementById('pvpStat').innerText = '⏳ Идёт бой...';
  setTimeout(() => {
    if (Math.random() > 0.52) {
      const win = Math.floor(bet * 1.9);
      state.tickets += win; save();
      document.getElementById('pvpStat').innerText = '🏆 Победа! +' + win + ' 🎟';
    } else {
      document.getElementById('pvpStat').innerText = '💀 Поражение';
    }
  }, 1000);
}

function sendOrder() {
  const ch = document.getElementById('exChan').value;
  const subs = document.getElementById('exSubs').value;
  if (!ch || !subs) return alert('Заполни поля!');
  if (tg && tg.sendData) tg.sendData(JSON.stringify({ action: 'exchange', channel: ch, subs: subs, user_id: user.id }));
  closeModal('exModal');
  alert('✅ Заявка отправлена администратору!');
}

function copyRef() {
  const inp = document.getElementById('refLink');
  inp.select();
  navigator.clipboard && navigator.clipboard.writeText(inp.value);
  alert('Ссылка скопирована!');
}

function admAddBal() { state.tickets += 10000; save(); alert('+10 000 🎟 добавлено!'); }
function admAddSp() {
  const t = document.getElementById('admSpTitle').value;
  const u = document.getElementById('admSpUrl').value;
  if (!t || !u) return;
  state.sponsors.push({ id: 's' + Date.now(), title: t, url: u, reward: 30 });
  save(); alert('Спонсор добавлен!');
}
function admAddGift() {
  const n = document.getElementById('admGName').value;
  const s = parseInt(document.getElementById('admGStars').value);
  if (!n || !s) return;
  state.gifts.push({ id: Date.now(), name: n, stars: s, market: true, icon: 'cup' });
  save(); alert('Подарок добавлен!');
}

render();
