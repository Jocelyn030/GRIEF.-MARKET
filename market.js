// ── activity logger ──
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

const folders    = [...document.querySelectorAll('.folder-item')];
const dots       = [...document.querySelectorAll('.dot')];
const TOTAL      = folders.length; // 12
const MAX_SHOWN  = 4;
const STACK_Y    = -31;

const COLOR_START = { friendship: 0, love: 3, family: 6, work: 9 };

let current = 0;

function circOffset(i) {
  return (i - current + TOTAL) % TOTAL;
}

function applyState(el, offset) {
  const lift = el._hovered ? ' translateY(-10px) scale(1.018)' : '';
  if (offset === 0) {
    el.style.transform  = `rotateX(0deg) translateY(0px) scale(1)${lift}`;
    el.style.opacity    = '1';
    el.style.zIndex     = '60';
  } else if (offset <= MAX_SHOWN) {
    const scale = 1 - offset * 0.012;
    el.style.transform  = `translateY(${offset * STACK_Y}px) scale(${scale})${lift}`;
    el.style.opacity    = String(Math.max(0, 1 - offset * 0.06));
    el.style.zIndex     = String(60 - offset);
  } else {
    const scale = 1 - MAX_SHOWN * 0.012;
    el.style.transform  = `translateY(${MAX_SHOWN * STACK_Y}px) scale(${scale})`;
    el.style.opacity    = '0';
    el.style.zIndex     = '1';
  }
}

function updateDots() {
  const col = folders[current].dataset.color;
  dots.forEach(d => d.classList.toggle('dot-active', d.dataset.target === col));
}

function render() {
  folders.forEach((el, i) => applyState(el, circOffset(i)));
  updateDots();
}

function goTo(newIndex) {
  const prev = current;
  current = ((newIndex % TOTAL) + TOTAL) % TOTAL;
  if (prev === current) return;

  const forward = ((current - prev + TOTAL) % TOTAL) <= TOTAL / 2;

  if (forward) {
    const exitEl = folders[prev];
    exitEl.style.transform = 'rotateX(-80deg) translateY(-60px) scale(0.94)';
    exitEl.style.opacity   = '0';
    exitEl.style.zIndex    = '65';

    folders.forEach((el, i) => { if (i !== prev) applyState(el, circOffset(i)); });

    setTimeout(() => {
      exitEl.style.transition = 'none';
      applyState(exitEl, circOffset(prev));
      requestAnimationFrame(() => requestAnimationFrame(() => {
        exitEl.style.transition = '';
      }));
    }, 520);
  } else {
    render();
  }

  updateDots();
}

// ── stories ──
const stories = {
  'Replaced Too Soon': [
    `We never had that clean breakup conversation. No "we're done," no closure, nothing official. But somehow, it still ended. I realized it on a random afternoon, just casually scrolling. He posted a story—him and another girl, sitting close, laughing. The kind of soft smile he used to have with me. He even tagged her. I remember just staring at it, like my brain couldn't catch up. Because the night before, we were still texting. Not great, but not over either.`,
    `What really messed with me wasn't just that he moved on. It was how easy it looked. Like I was something temporary, something he could just switch out. Meanwhile, I was still here, replaying everything, thinking maybe I should've been more patient, less emotional, more chill. I kept asking myself what I did wrong.`,
    `But the truth is, he didn't wait for it to end. He just quietly replaced me while I was still trying to hold it together.`
  ],
  'You\'re Overthinking': [
    `I had this dream where he was with someone else. It felt way too real—like I could actually see it happening. I woke up with that heavy feeling in my chest, like something was already wrong before I even checked my phone. I texted him right away. I wasn't even accusing him of anything, I just said I felt weird, like something was off, and I needed a little reassurance.`,
    `He took a long time to reply. I kept checking my phone, like every two minutes. When he finally responded, it was just: "you're overthinking." Lowercase. No punctuation. No emotion.`,
    `I read that message over and over, trying to convince myself it was fine. But it wasn't. It felt like I had reached out for something small—just a little comfort—and got shut down immediately. After that, I stopped telling him when I felt bad. Not because I was okay, but because I knew he wouldn't show up for it.`
  ],
  'Empty Promises': [
    `He used to talk about the future like it was already planned. He'd say things like, "I'll take you to meet my parents," or "we should travel together this summer," or even "we could get a place someday." And the way he said it felt so casual, so natural, like it wasn't a big deal—it was just what was going to happen.`,
    `So I believed him. I let myself imagine it. I pictured meeting his family, what I would wear, how I would act. I pictured trips, small routines, shared spaces. It became real in my head before it ever existed in reality.`,
    `But none of it ever happened. Not even close. Looking back, those conversations were always in the "someday" category—never specific, never planned. I don't even think he meant to lie. It's more like… he said whatever felt good in the moment, without thinking about what it meant for me later.`,
    `And I was the one left holding onto things that were never actually there.`
  ],
  'The Slow Fade': [
    `We didn't fight. Nothing dramatic happened. It just… faded.`,
    `We used to send each other everything—screenshots, random thoughts, voice notes, dumb jokes. It was constant. Then slowly, things shifted. Her replies got shorter. Then slower. Then sometimes she'd just like my message instead of answering.`,
    `At first, I told myself she was just busy. I tried to keep things going, sending more, asking more, filling the silence. But it started to feel one-sided. Like I was the only one trying to keep something alive that was already dying.`,
    `One day, I stopped texting first. Just to see what would happen.`,
    `Nothing happened.`,
    `Days passed, then weeks. No message, no check-in. That silence said more than anything she could've said.`
  ],
  'Only When Needed': [
    `Looking back, I can literally track our conversations—they only happen when she needs something. "Hey, can you help me with this?" "Do you know how to do that?" "Can I borrow something?"`,
    `And I always said yes. I didn't even think about it. I thought that's what friends do.`,
    `But the one time I texted her saying I was having a really bad day, like actually struggling, she replied hours later with "omg I've been so busy sorry." And then changed the subject.`,
    `That's when it clicked.`,
    `She didn't ignore me because she couldn't be there. She ignored me because she didn't need anything from me at that moment.`,
    `It's a weird feeling—realizing someone doesn't value you as a person, just as a resource.`
  ],
  'Behind My Back': [
    `I wasn't supposed to find out. That's what made it worse.`,
    `A mutual friend mentioned it casually, like it wasn't a big deal—"oh yeah, she told people about that situation." And I just froze. Because that "situation" was something I told her in private. Something personal.`,
    `Apparently, she didn't just repeat it. She added her own version, made it sound more dramatic, almost like a story to entertain people.`,
    `I didn't confront her. I didn't even know how. I just went back through all our conversations in my head, trying to figure out when I became someone she could talk about like that.`,
    `Trust doesn't break loudly. Sometimes it just quietly disappears, and you're left questioning everything.`
  ],
  'They Don\'t Get It': [
    `There was a moment where I really tried to explain how I felt. I sat there and told them I was stressed, overwhelmed, not doing okay mentally. I thought if I explained it clearly enough, they'd understand.`,
    `But their reaction was just confusion. "Why are you stressed?" "This is normal." "You're thinking too much."`,
    `I could feel myself shutting down mid-conversation. Like halfway through explaining, I already knew they weren't going to get it.`,
    `So I just nodded, said "yeah, maybe," and changed the topic.`,
    `After that, I stopped bringing things up. Not because I was fine, but because it felt pointless.`
  ],
  'Never Enough': [
    `I don't remember a time when I felt fully "good enough" at home. There was always someone to compare me to. A cousin, a classmate, someone's friend's kid.`,
    `Even when I did well, it came with a "but."`,
    `"You did good, but look at them."`,
    `"You improved, but you could do more."`,
    `It doesn't sound that harsh when you say it out loud, but over time, it builds. It becomes this constant background noise in your head.`,
    `Now, even when no one is comparing me anymore, I still do it to myself automatically.`
  ],
  'Distant Care': [
    `I know my family cares about me. Logically, I know that. But sometimes it doesn't feel like it.`,
    `Like that one time I was really sick, alone, just lying in bed feeling awful. I called home, not because I needed help, but because I needed comfort.`,
    `The conversation was practical. "Did you take medicine?" "Drink more water." "You'll be fine."`,
    `And then it ended.`,
    `It wasn't wrong. It just wasn't what I needed.`,
    `Sometimes care is there, but it doesn't reach you in the way you need it to.`
  ],
  'Invisible Effort': [
    `I worked on that project for days. Fixing details, redoing parts, making sure everything actually made sense. I stayed up late for it, skipped other things for it.`,
    `Then came the presentation.`,
    `Someone else talked through everything like it was theirs. My name wasn't mentioned once. Not even as a "thanks to."`,
    `I remember sitting there, feeling this mix of confusion and anger, but also… hesitation. Like, do I speak up? Or do I just let it go?`,
    `I let it go.`,
    `But after that, it became harder to care the same way again.`
  ],
  'Always Overlooked': [
    `No one ever said it directly, but I could feel it. I was always the one doing the background work. Organizing, fixing, supporting.`,
    `The visible, important tasks—the ones that actually get recognized—went to other people.`,
    `At first I thought it was temporary, like I just needed to prove myself. But even after I did, nothing changed.`,
    `It's frustrating, because you start questioning yourself. Like, is this how they see me? Or is this just where I got stuck?`
  ],
  'Quiet Burnout': [
    `It didn't happen all at once. It was gradual.`,
    `At first, I was motivated. Then just tired. Then numb.`,
    `I'd wake up and immediately feel this weight, like I didn't want to start the day. Work became this endless loop—do something, get vague feedback, redo it, repeat. No clear direction, no real recognition.`,
    `At some point, I stopped feeling anything about it. Not stress, not excitement, just… nothing.`,
    `And honestly, that scared me more than being overwhelmed. Because it felt like I was losing interest in things I used to care about.`
  ]
};

// ── folder click → show light canvas overlay ──
const overlay        = document.getElementById('canvas-overlay');
const colorClasses   = ['color-family', 'color-friendship', 'color-love', 'color-work'];
const canvasCategory = overlay.querySelector('.canvas-category');
const canvasTitle    = overlay.querySelector('.canvas-title');
const canvasStory    = overlay.querySelector('.canvas-story');

let freeUsed = false;
let currentItem = null;

function openOverlay(color, item) {
  overlay.classList.remove(...colorClasses, 'state-coin', 'state-reading');
  overlay.classList.add(`color-${color}`, 'visible');
  canvasCategory.textContent = color.toUpperCase();
  canvasTitle.textContent    = item;
  canvasStory.innerHTML      = '';
  currentItem = item;
  if (freeUsed) overlay.classList.add('state-coin');
  freeUsed = true;
}

function closeOverlay() {
  overlay.classList.remove('visible', 'state-reading', ...colorClasses);
  canvasStory.innerHTML = '';
  closePayPanel();
  document.getElementById('comment-panel').classList.remove('visible');
  document.getElementById('comment-panel-input').value = '';
}

overlay.querySelector('.cta-free').addEventListener('click', e => {
  e.preventDefault();
  const paras = stories[currentItem];
  if (!paras) return;
  canvasStory.innerHTML = paras.map(p => `<p>${p}</p>`).join('');
  overlay.classList.add('state-reading');
});

// ── payment panel ──
const payPanel      = document.getElementById('pay-panel');
const payStoryName  = document.getElementById('pay-story-name');
const payBalanceEl  = document.getElementById('pay-balance');
const payConfirm    = document.getElementById('pay-confirm');

function openPayPanel(item) {
  const coins = parseInt(localStorage.getItem('grief_coins') || '0');
  payStoryName.textContent = item;
  payBalanceEl.textContent = `◎ ${coins}`;
  payPanel.classList.remove('broke');
  payConfirm.disabled = false;
  if (coins < 1) payPanel.classList.add('broke');
  payPanel.classList.add('visible');
}

function closePayPanel() {
  payPanel.classList.remove('visible', 'broke');
}

overlay.querySelector('.cta-coin').addEventListener('click', () => {
  openPayPanel(currentItem);
});

payConfirm.addEventListener('click', () => {
  const coins = parseInt(localStorage.getItem('grief_coins') || '0');
  if (coins < 1) return;
  localStorage.setItem('grief_coins', coins - 1);
  if (window._log) window._log('unlocked a story', `${currentItem}`, -1);
  closePayPanel();
  // reveal story exactly like the free flow
  const paras = stories[currentItem];
  if (!paras) return;
  canvasStory.innerHTML = paras.map(p => `<p>${p}</p>`).join('');
  overlay.classList.add('state-reading');
});

document.getElementById('pay-cancel').addEventListener('click', closePayPanel);

// ── comment panel ──
const commentPanel = document.getElementById('comment-panel');
const commentInput = document.getElementById('comment-panel-input');
const commentDone  = document.getElementById('comment-done');
const walletNav    = document.getElementById('wallet-nav');

overlay.querySelector('.comment-trigger').addEventListener('click', () => {
  commentPanel.classList.add('visible');
  commentInput.focus();
});

function animateCoin(fromX, fromY, toX, toY) {
  const coin = document.createElement('div');
  coin.className = 'flying-coin';
  coin.textContent = '◎';
  document.body.appendChild(coin);

  const POP   = 180;   // ms: pop up
  const HOLD  = 100;   // ms: hold
  const FLY   = 600;   // ms: fly to wallet
  const BURST = 150;   // ms: burst on arrival
  const start = performance.now();

  function ease(t) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t; }

  // translate(x,y) moves top-left; translate(-50%,-50%) re-centers on that point
  const c = 'translate(-50%,-50%)';

  function frame(now) {
    const e = now - start;

    if (e < POP) {
      const t = e / POP;
      coin.style.transform = `translate(${fromX}px,${fromY}px) ${c} scale(${t * 1.3})`;
      coin.style.opacity   = String(t);
    } else if (e < POP + HOLD) {
      coin.style.transform = `translate(${fromX}px,${fromY}px) ${c} scale(1.3)`;
      coin.style.opacity   = '1';
    } else if (e < POP + HOLD + FLY) {
      const t = ease((e - POP - HOLD) / FLY);
      const x = fromX + (toX - fromX) * t;
      const y = fromY + (toY - fromY) * t;
      const s = t < 0.8 ? 1.1 : 1.1 * (1 - (t - 0.8) / 0.2 * 0.7);
      coin.style.transform = `translate(${x}px,${y}px) ${c} scale(${s})`;
      coin.style.opacity   = '1';
    } else if (e < POP + HOLD + FLY + BURST) {
      const t = (e - POP - HOLD - FLY) / BURST;
      coin.style.transform = `translate(${toX}px,${toY}px) ${c} scale(${1.1 + t * 0.8})`;
      coin.style.opacity   = String(1 - t);
    } else {
      coin.remove();
      return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function launchCoins() {
  const btnRect    = commentDone.getBoundingClientRect();
  const walletRect = walletNav.getBoundingClientRect();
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

commentDone.addEventListener('click', () => {
  if (!commentInput.value.trim()) return;
  launchCoins();
  commentInput.value = '';
  commentPanel.classList.remove('visible');
  const coins = parseInt(localStorage.getItem('grief_coins') || '0');
  localStorage.setItem('grief_coins', coins + 1);
  if (window._log) window._log('left a comment', `replied to ${currentItem}`, 1);
});

document.querySelector('.folder-scroll').addEventListener('click', e => {
  const folder = e.target.closest('.folder-item');
  if (!folder) return;
  if (folder === folders[current]) {
    openOverlay(folder.dataset.color, folder.dataset.item);
  } else {
    goTo(folders.indexOf(folder));
  }
});

document.getElementById('canvas-close').addEventListener('click', e => {
  e.stopPropagation();
  closeOverlay();
});

// dot click → jump to first folder of that colour
dots.forEach(dot => {
  dot.addEventListener('click', () => {
    current = COLOR_START[dot.dataset.target];
    render();
  });
});

// wheel → one folder at a time (disabled while overlay is open so canvas can scroll)
let wheeling = false;
window.addEventListener('wheel', e => {
  if (overlay.classList.contains('visible')) return;
  e.preventDefault();
  if (wheeling) return;
  wheeling = true;
  setTimeout(() => { wheeling = false; }, 620);
  goTo(current + (e.deltaY > 0 ? 1 : -1));
}, { passive: false });

render();

// ── hover lift ──
folders.forEach((el, i) => {
  el.addEventListener('mouseenter', () => {
    el._hovered = true;
    el.style.transition = 'transform 0.18s cubic-bezier(0.34,1.4,0.64,1), opacity 0.4s ease, box-shadow 0.18s ease';
    applyState(el, circOffset(i));
  });
  el.addEventListener('mouseleave', () => {
    el._hovered = false;
    el.style.transition = 'transform 0.22s ease, opacity 0.4s ease, box-shadow 0.22s ease';
    applyState(el, circOffset(i));
    setTimeout(() => { el.style.transition = ''; }, 240);
  });
});
