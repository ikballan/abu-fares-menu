(() => {
  const cats = [...document.querySelectorAll('.cat')];
  const chips = [...document.querySelectorAll('.chip')];
  const strip = document.querySelector('.chips-in');

  /* ---------- language: Arabic, English, Turkish ---------- */
  const TITLES = { ar: 'أبو فارس | المنيو', en: 'Abu Fares | Menu', tr: 'Abu Fares | Menü' };
  const prices = [...document.querySelectorAll('.price')];
  const rateLine = document.querySelector('.rate-line');

  /* ---------- prices: kept in dollars, shown in Syrian pounds at today's rate ---------- */
  // rate.json is refreshed once a day on the server; "manual_rate", when filled in, wins over the automatic one
  const FALLBACK = { usd_syp: 121.83, updated: '2026-12-16' };
  let rate = FALLBACK;
  try { const saved = JSON.parse(localStorage.getItem('menu-rate')); if (saved && saved.usd_syp) rate = saved; } catch (e) {}
  const LOCALE = { ar: 'ar-SY', en: 'en-US', tr: 'tr-TR' };
  const roundUp = x => { const step = x < 100 ? 1 : x < 1000 ? 5 : x < 10000 ? 50 : 100; return Math.ceil(x / step) * step; };
  const RATE_TXT = {
    ar: (r, d) => `سعر الدولار اليوم: ١ $ = ${r} ل.س · ${d}`,
    en: (r, d) => `Today's rate: $1 = ${r} SYP · ${d}`,
    tr: (r, d) => `Bugünkü kur: 1 $ = ${r} SYP · ${d}`,
  };
  const showPrices = () => {
    const lang = document.documentElement.lang, loc = LOCALE[lang] || 'ar-SY';
    const per = rate.manual_rate || rate.usd_syp;
    // the old pound (before two zeros were dropped) is the new price x 100, shown small underneath
    const OLD = { ar: 'ل.س قديمة', en: 'old SYP', tr: 'eski SYP' }[lang] || 'ل.س قديمة';
    prices.forEach(p => {
      const n = roundUp(parseFloat(p.dataset.usd) * per);
      p.innerHTML = `<span class="p-new">${n.toLocaleString(loc)}</span><span class="p-old">${(n * 100).toLocaleString(loc)} ${OLD}</span>`;
    });
    const d = new Date(rate.updated + 'T12:00:00').toLocaleDateString(loc, { day: 'numeric', month: 'short' });
    rateLine.textContent = RATE_TXT[lang](per.toLocaleString(loc, { maximumFractionDigits: 2 }), d);
  };
  fetch('rate.json?d=' + new Date().toISOString().slice(0, 10), { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(r => { if (r && (r.manual_rate || r.usd_syp)) { rate = r; try { localStorage.setItem('menu-rate', JSON.stringify(r)); } catch (e) {} showPrices(); } })
    .catch(() => {});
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
    showPrices();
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
