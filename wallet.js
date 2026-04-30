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

// ── wallet cards ──
const currentCoins = parseInt(localStorage.getItem('grief_coins') || '0');
const receivedCoins = parseInt(localStorage.getItem('grief_received') || String(currentCoins + 4));
const spentCoins = Math.max(0, receivedCoins - currentCoins);

const walletData = {
  balance: {
    label: 'remaining coins',
    amount: currentCoins,
    copy: 'coins you can still use to unlock stories in the market.',
    items: [
      ['available now', 'ready for the next story', `◎ ${currentCoins}`],
      ['next unlock', 'one coin opens one private story', '◎ 1'],
      ['status', currentCoins > 0 ? 'you can keep reading' : 'leave a reply to earn more', currentCoins > 0 ? 'open' : 'empty']
    ]
  },
  spent: {
    label: 'coins spent',
    amount: spentCoins,
    copy: 'coins you used to read stories other people left behind.',
    items: [
      ['Replaced Too Soon', 'LOVE · unlocked in market', '-◎ 1'],
      ['Quiet Burnout', 'WORK · unlocked in market', '-◎ 1'],
      ['They Don\'t Get It', 'FAMILY · unlocked in market', '-◎ 1']
    ]
  },
  received: {
    label: 'coins received',
    amount: receivedCoins,
    copy: 'coins earned when you shared a story or replied to someone else.',
    items: [
      ['left a reply', 'commented on The Slow Fade', '+◎ 1'],
      ['shared a story', 'submitted to sell', '+◎ 2'],
      ['received a reply', 'someone answered your story', '+◎ 1']
    ]
  }
};

document.getElementById('coin-count').textContent = currentCoins;
document.getElementById('coin-spent').textContent = spentCoins;
document.getElementById('coin-received').textContent = receivedCoins;

const cards = [...document.querySelectorAll('[data-wallet-card]')];
const detailLabel = document.getElementById('detail-label');
const detailAmount = document.getElementById('detail-amount');
const detailCopy = document.getElementById('detail-copy');
const detailList = document.getElementById('detail-list');

function showWalletDetail(type, setActive = true) {
  const data = walletData[type];
  if (!data) return;

  if (setActive) {
    cards.forEach(card => card.classList.toggle('active', card.dataset.walletCard === type));
  }
  detailLabel.textContent = data.label;
  detailAmount.textContent = `◎ ${data.amount}`;
  detailCopy.textContent = data.copy;
  detailList.innerHTML = data.items.map(([title, meta, value]) => `
    <div class="detail-item">
      <div>
        <span class="detail-item-title">${title}</span>
        <span class="detail-item-meta">${meta}</span>
      </div>
      <span class="detail-item-value">${value}</span>
    </div>
  `).join('');
}

cards.forEach(card => {
  card.addEventListener('click', () => showWalletDetail(card.dataset.walletCard));
});

showWalletDetail('balance', false);
