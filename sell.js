window._log = (action, meta, coinDelta) => {
  try {
    const log = JSON.parse(localStorage.getItem('grief_log') || '[]');
    log.unshift({ action, meta, coinDelta, time: Date.now() });
    localStorage.setItem('grief_log', JSON.stringify(log.slice(0, 60)));
  } catch {}
};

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

// ── refs ──
const paper    = document.getElementById('sell-paper');
const textarea = document.getElementById('sell-textarea');
const doneBtn  = document.getElementById('sell-done');

const canvasTints = {
  friendship: '#fef8e0',
  love:       '#fde8ea',
  family:     '#e2f2f7',
  work:       '#ece0f5'
};

// ── color swatches ──
document.querySelectorAll('.paper-color').forEach(sw => {
  sw.addEventListener('click', () => {
    document.querySelectorAll('.paper-color').forEach(s => s.classList.remove('selected'));
    sw.classList.add('selected');
    paper.style.background = canvasTints[sw.dataset.color];
    textarea.focus();
  });
});

// ── coin animation ──
function animateCoin(fromX, fromY, toX, toY) {
  const coin = document.createElement('div');
  coin.className = 'flying-coin';
  coin.textContent = '◎';
  document.body.appendChild(coin);

  const POP = 180, HOLD = 100, FLY = 600, BURST = 150;
  const start = performance.now();
  const c = 'translate(-50%,-50%)';
  function ease(t) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t; }

  function frame(now) {
    const e = now - start;
    if (e < POP) {
      const t = e / POP;
      coin.style.transform = `translate(${fromX}px,${fromY}px) ${c} scale(${t * 1.3})`;
      coin.style.opacity = String(t);
    } else if (e < POP + HOLD) {
      coin.style.transform = `translate(${fromX}px,${fromY}px) ${c} scale(1.3)`;
      coin.style.opacity = '1';
    } else if (e < POP + HOLD + FLY) {
      const t = ease((e - POP - HOLD) / FLY);
      const x = fromX + (toX - fromX) * t;
      const y = fromY + (toY - fromY) * t;
      const s = t < 0.8 ? 1.1 : 1.1 * (1 - (t - 0.8) / 0.2 * 0.7);
      coin.style.transform = `translate(${x}px,${y}px) ${c} scale(${s})`;
      coin.style.opacity = '1';
    } else if (e < POP + HOLD + FLY + BURST) {
      const t = (e - POP - HOLD - FLY) / BURST;
      coin.style.transform = `translate(${toX}px,${toY}px) ${c} scale(${1.1 + t * 0.8})`;
      coin.style.opacity = String(1 - t);
    } else {
      coin.remove(); return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function launchCoins() {
  const btnRect    = doneBtn.getBoundingClientRect();
  const walletRect = document.getElementById('wallet-nav').getBoundingClientRect();
  const toX = walletRect.left + walletRect.width  / 2;
  const toY = walletRect.top  + walletRect.height / 2;
  for (let i = 0; i < 7; i++) {
    setTimeout(() => {
      const fromX = btnRect.left + btnRect.width  / 2 + (Math.random() - 0.5) * 60;
      const fromY = btnRect.top  + btnRect.height / 2 + (Math.random() - 0.5) * 40;
      animateCoin(fromX, fromY, toX, toY);
    }, i * 70);
  }
}

// ── shatter disintegrate ──
function shatter() {
  const rect = paper.getBoundingClientRect();
  const bg   = window.getComputedStyle(paper).backgroundColor;
  const cx   = rect.left + rect.width  / 2;
  const cy   = rect.top  + rect.height / 2;

  const FRAG     = 180;
  const DURATION = 900; // ms
  const GRAVITY  = 380; // px/s²
  const particles = [];

  for (let i = 0; i < FRAG; i++) {
    const size = 5 + Math.random() * 16;
    const x0   = rect.left + Math.random() * rect.width;
    const y0   = rect.top  + Math.random() * rect.height;
    const angle = Math.atan2(y0 - cy, x0 - cx) + (Math.random() - 0.5) * 1.4;
    const speed = 60 + Math.random() * 280;

    const el = document.createElement('div');
    el.className = 'shard';
    el.style.cssText = [
      `left:${x0}px`,
      `top:${y0}px`,
      `width:${size}px`,
      `height:${size}px`,
      `background:${bg}`,
      `border-radius:${Math.random() > 0.4 ? '2px' : '50%'}`
    ].join(';');
    document.body.appendChild(el);

    particles.push({
      el, x0, y0,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 80,
      rot0:  Math.random() * 360,
      rotSpd: (Math.random() - 0.5) * 800,
      delay: Math.random() * 0.1
    });
  }

  // hide original
  paper.style.opacity = '0';

  const t0 = performance.now();

  function frame(now) {
    const elapsed = (now - t0) / 1000;

    particles.forEach(p => {
      const t = Math.max(0, elapsed - p.delay);
      if (t <= 0) return;
      const x   = p.x0 + p.vx * t;
      const y   = p.y0 + p.vy * t + 0.5 * GRAVITY * t * t;
      const rot = p.rot0 + p.rotSpd * t;
      const alpha = Math.max(0, 1 - t / 0.65);
      p.el.style.transform = `translate(${x - p.x0}px,${y - p.y0}px) rotate(${rot}deg)`;
      p.el.style.opacity   = String(alpha);
    });

    if (now - t0 < DURATION) {
      requestAnimationFrame(frame);
    } else {
      particles.forEach(p => p.el.remove());
      paper.style.opacity    = '1';
      paper.style.background = '#ffffff';
      textarea.value         = '';
      document.querySelectorAll('.paper-color').forEach(s => s.classList.remove('selected'));
    }
  }

  requestAnimationFrame(frame);
}

// ── done ──
doneBtn.addEventListener('click', () => {
  if (!textarea.value.trim()) return;
  launchCoins();
  const coins = parseInt(localStorage.getItem('grief_coins') || '0');
  localStorage.setItem('grief_coins', coins + 1);
  const cat = document.querySelector('.paper-color.selected')?.dataset.color || 'story';
  if (window._log) window._log('shared a story', `posted to sell · ${cat}`, 1);
  shatter();
});
