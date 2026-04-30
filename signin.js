// ── giant cursor ──
const cursor = document.createElement('div');
cursor.id = 'cursor';
cursor.innerHTML = `<svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M2 1 L2 16 L6 12 L9 19 L12 18 L9 11 L14 11 Z"
        fill="#ffedb7" stroke="#5a4a46" stroke-width="0.8"
        stroke-linejoin="round" stroke-linecap="round"/>
</svg>`;
document.body.appendChild(cursor);
document.addEventListener('mousemove', e => {
  cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

// ── activity log helpers ──
function getLog() {
  try { return JSON.parse(localStorage.getItem('grief_log') || '[]'); } catch { return []; }
}

function addLog(action, meta, coinDelta) {
  const log = getLog();
  log.unshift({ action, meta, coinDelta, time: Date.now() });
  localStorage.setItem('grief_log', JSON.stringify(log.slice(0, 60)));
}

window._log = addLog;

// ── show correct view ──
const signedIn = localStorage.getItem('grief_signed_in') === 'true';
const userName = localStorage.getItem('grief_user_name') || '';

const viewSignin  = document.getElementById('view-signin');
const viewAccount = document.getElementById('view-account');

if (signedIn && userName) {
  viewSignin.style.display  = 'none';
  viewAccount.style.display = 'block';
  renderAccount();
} else {
  viewSignin.style.display  = 'block';
  viewAccount.style.display = 'none';
}

// ── sign-in form ──
const form      = document.getElementById('signin-form');
const nameInput = document.getElementById('anon-name');
const note      = document.querySelector('.signin-note');
const saved     = localStorage.getItem('grief_user_name');
if (saved) nameInput.value = saved;

form.addEventListener('submit', e => {
  e.preventDefault();
  const name = nameInput.value.trim() || 'anonymous holder';
  localStorage.setItem('grief_user_name', name);
  localStorage.setItem('grief_signed_in', 'true');
  addLog('signed in', 'entered grief.market', 0);
  note.textContent = 'entering the market...';
  setTimeout(() => { window.location.href = 'market.html'; }, 600);
});

// ── render account dashboard ──
function renderAccount() {
  document.getElementById('account-name').textContent = userName;
  const coins = parseInt(localStorage.getItem('grief_coins') || '0');
  document.getElementById('account-coins').textContent = `◎ ${coins}`;

  const log  = getLog();
  const list = document.getElementById('activity-list');

  if (log.length === 0) {
    list.innerHTML = `<li class="activity-item">
      <div class="activity-left">
        <span class="activity-action">no activity yet</span>
        <span class="activity-meta">start by reading a story in the market</span>
      </div>
    </li>`;
    return;
  }

  list.innerHTML = log.map(entry => {
    const coinHtml = entry.coinDelta > 0
      ? `<span class="activity-coin earn">+◎${entry.coinDelta}</span>`
      : entry.coinDelta < 0
      ? `<span class="activity-coin spend">-◎${Math.abs(entry.coinDelta)}</span>`
      : '';
    return `<li class="activity-item">
      <div class="activity-left">
        <span class="activity-action">${entry.action}</span>
        <span class="activity-meta">${entry.meta}</span>
      </div>
      ${coinHtml}
    </li>`;
  }).join('');
}

// ── sign out ──
document.getElementById('signout-btn').addEventListener('click', () => {
  localStorage.removeItem('grief_signed_in');
  localStorage.removeItem('grief_user_name');
  localStorage.removeItem('grief_log');
  window.location.reload();
});
