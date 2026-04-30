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

// ── scroll down → signin first ──
window.addEventListener('wheel', e => {
  if (e.deltaY > 0) window.location.href = 'signin.html';
}, { once: true });

// ── hero text: font-weight follows cursor proximity ──
const h1 = document.querySelector('.hero h1');

function wrapChars(el) {
  [...el.childNodes].forEach(node => {
    if (node.nodeType !== Node.TEXT_NODE) return;
    const frag = document.createDocumentFragment();
    [...node.textContent].forEach(char => {
      if (char === ' ') {
        frag.appendChild(document.createTextNode(' '));
      } else {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = char;
        frag.appendChild(span);
      }
    });
    node.replaceWith(frag);
  });
}

wrapChars(h1);
const chars = [...document.querySelectorAll('.char')];

document.addEventListener('mousemove', e => {
  chars.forEach(char => {
    const r = char.getBoundingClientRect();
    const dist = Math.hypot(
      e.clientX - (r.left + r.width  / 2),
      e.clientY - (r.top  + r.height / 2)
    );
    const weight = dist < 220
      ? Math.round(900 - (dist / 220) * 500)
      : 400;
    char.style.fontWeight = weight;
  });
});
