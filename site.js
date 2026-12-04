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
    document.querySelectorAll('[data-language]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.language === language)));
  }
  document.querySelectorAll('[data-language]').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.language)));
  if (new URLSearchParams(location.search).get('lang') === 'en') setLanguage('en');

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
