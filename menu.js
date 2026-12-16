(() => {
  const cats = [...document.querySelectorAll('.cat')];
  const chips = [...document.querySelectorAll('.chip')];
  const strip = document.querySelector('.chips-in');

  /* ---------- language: Arabic, English, Turkish ---------- */
  const TITLES = { ar: 'أبو فارس | المنيو', en: 'Abu Fares | Menu', tr: 'Abu Fares | Menü' };
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const prices = [...document.querySelectorAll('.price')];
  prices.forEach(p => { p.dataset.ar = p.textContent; p.dataset.n = [...p.textContent].map(ch => AR_DIGITS.indexOf(ch)).join(''); });
  const texts = [...document.querySelectorAll('[data-en]')];
  const buttons = [...document.querySelectorAll('.lang button')];

  const setLang = lang => {
    if (!TITLES[lang]) lang = 'ar';
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = TITLES[lang];
    texts.forEach(el => { el.textContent = el.dataset[lang]; });
    // the small line under each name shows the other language, so staff and guests can both point at it
    document.querySelectorAll('.item-sub,.cat-sub,.tile-sub').forEach(el => { el.lang = lang === 'ar' ? 'en' : 'ar'; });
    prices.forEach(p => { p.textContent = lang === 'ar' ? p.dataset.ar : p.dataset.n; });
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    try { localStorage.setItem('menu-lang', lang); } catch (e) {}
    current = null; onScroll();
  };
  buttons.forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  // stagger the items inside each section
  cats.forEach(c => c.querySelectorAll('.item').forEach((it, k) => it.style.setProperty('--k', Math.min(k, 8))));

  // reveal a section once it arrives
  const reveal = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  cats.forEach(c => reveal.observe(c));

  // light up the chip for the section being read, and keep it in view
  let current = null;
  const setOn = id => {
    if (id === current) return;
    current = id;
    chips.forEach(ch => {
      const on = ch.getAttribute('href') === '#' + id;
      ch.classList.toggle('on', on);
      if (on) {
        const r = ch.getBoundingClientRect(), s = strip.getBoundingClientRect();
        if (r.left < s.left || r.right > s.right) strip.scrollBy({ left: r.left - s.left - (s.width - r.width) / 2, behavior: 'smooth' });
      }
    });
  };
  function onScroll() {
    const line = innerHeight * 0.3;
    let id = null;
    for (const c of cats) if (c.getBoundingClientRect().top <= line) id = c.id;
    setOn(id);
  }
  addEventListener('scroll', onScroll, { passive: true });

  // start in ?lang=, then the last choice, then Arabic
  let start = new URLSearchParams(location.search).get('lang');
  if (!start) { try { start = localStorage.getItem('menu-lang'); } catch (e) {} }
  setLang(start || 'ar');
})();
