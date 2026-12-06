(() => {
  const titles = { fr: 'Timouni — histoires illustrées pour enfants', en: 'Timouni — illustrated stories for children' };
  function setLanguage(language) {
    const key = language === 'fr' ? 'Fr' : 'En';
    document.documentElement.lang = language;
    document.title = document.body.dataset['title' + key] || titles[language];
    document.querySelectorAll('[data-fr][data-en]').forEach(el => { el.textContent = el.dataset[language]; });
    for (const [attr, name] of [['src', 'src'], ['alt', 'alt'], ['href', 'href'], ['action', 'action'], ['value', 'value']]) {
      document.querySelectorAll(`[data-${name}-fr]`).forEach(el => el.setAttribute(attr, el.dataset[name + key]));
    }
    document.querySelectorAll('[data-aria-label-fr]').forEach(el => el.setAttribute('aria-label', el.dataset['ariaLabel' + key]));
    document.querySelectorAll('[data-language]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.language === language)));
  }
  document.querySelectorAll('[data-language]').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.language)));
  if (new URLSearchParams(location.search).get('lang') === 'en') setLanguage('en');

  // Habitants : deux pages de cinq, points en bas, glisser du doigt.
  const crew = document.querySelector('.crew .pages');
  if (crew) {
    const pages = [...crew.children], dots = [...document.querySelectorAll('.crew .dots button')];
    const show = n => {
      pages.forEach((p, i) => { p.classList.toggle('on', i === n); p.inert = i !== n; });
      dots.forEach((d, i) => { d.classList.toggle('on', i === n); d.setAttribute('aria-pressed', String(i === n)); });
    };
    dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
    let x0 = null;
    crew.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    crew.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(dx < 0 ? 1 : 0);
    }, { passive: true });
    show(0);
  }

  // Parallaxe du haut de page : le paysage descend un peu, les enfants montent.
  const hero = document.querySelector('.hero');
  if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('scroll', () => {
      if (scrollY < innerHeight * 1.5) hero.style.setProperty('--p', Math.min(scrollY, 600));
    }, { passive: true });
  }

  // Inscription : on reste sur notre page pour remercier. Sans JavaScript, l'envoi classique vers Brevo reste possible.
  const form = document.querySelector('.card form');
  if (form) form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button'), error = form.querySelector('.error');
    button.disabled = true; error.hidden = true;
    try {
      const reply = await fetch(form.action + '?isAjax=1', { method: 'POST', body: new FormData(form) });
      if (!reply.ok || !(await reply.json()).success) throw new Error('refus');
      document.querySelectorAll('.card > :not(img):not(.thanks)').forEach(el => { el.hidden = true; });
      const thanks = document.querySelector('.thanks');
      thanks.hidden = false; thanks.focus();
    } catch { error.hidden = false; button.disabled = false; }
  });
})();
