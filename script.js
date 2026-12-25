(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panels = document.querySelectorAll('.panel');

  // Unfold each panel of the note as it scrolls into view.
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-open');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    panels.forEach((p) => io.observe(p));
  } else {
    panels.forEach((p) => p.classList.add('is-open'));
  }

  // Tapping the folded note: a quick unfold, then glide down to the letter.
  const folded = document.getElementById('open-note');
  const sheet = document.getElementById('note');
  const openNote = (e) => {
    e.preventDefault();
    const go = () => {
      sheet.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      sheet.focus({ preventScroll: true });
    };
    if (reduceMotion) return go();
    folded.classList.add('is-opening');
    setTimeout(go, 380);
    setTimeout(() => folded.classList.remove('is-opening'), 1200);
  };
  folded.addEventListener('click', openNote);
  document.getElementById('open-note-btn').addEventListener('click', openNote);

  // "yes" / "yes": either box says yes.
  const ask = document.querySelector('.panel--ask');
  const boxes = ask.querySelectorAll('.box input');
  const layer = ask.querySelector('.stickers');
  const yay = ask.querySelector('.yay__inner');
  const status = document.getElementById('yay-status');
  yay.inert = true;
  yay.setAttribute('aria-hidden', 'true');
  const kinds = [
    ['d-gold', ''], ['d-super', ''], ['d-smile', '#ffc928'],
    ['d-star', '#7a49c9'], ['d-gold', ''], ['d-star', '#1f8a43'],
  ];

  function burst(from) {
    if (reduceMotion) return;
    const a = layer.getBoundingClientRect();
    const b = from.getBoundingClientRect();
    const x = b.left - a.left + b.width / 2;
    const y = b.top - a.top + b.height / 2;
    for (let i = 0; i < 16; i++) {
      const [id, color] = kinds[i % kinds.length];
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('class', 'sticker');
      s.style.color = color;
      s.style.left = `${x - 20}px`;
      s.style.top = `${y - 20}px`;
      const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.4;
      const dist = 90 + Math.random() * 110;
      s.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      s.style.setProperty('--dy', `${Math.sin(angle) * dist - 40}px`);
      s.style.setProperty('--rot', `${Math.round(Math.random() * 120 - 60)}deg`);
      s.style.animationDelay = `${Math.random() * 90}ms`;
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', `#${id}`);
      s.appendChild(use);
      layer.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  }

  boxes.forEach((input) => {
    input.addEventListener('change', () => {
      const anyYes = [...boxes].some((b) => b.checked);
      ask.classList.toggle('is-yes', anyYes);
      yay.inert = !anyYes;
      if (anyYes) yay.removeAttribute('aria-hidden'); else yay.setAttribute('aria-hidden', 'true');
      status.textContent = anyYes ? "Yay! It's a date. Screenshot this and send it to Blake." : '';
      if (input.checked) burst(input.closest('.box'));
    });
  });
})();
