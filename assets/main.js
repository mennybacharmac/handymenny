{
  const WA = '972542171852';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const waLink = msg => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

  /* before / after sliders */
  $$('.ba').forEach(box => {
    const range = box.querySelector('.ba-range');
    const set = v => { range.value = v; box.style.setProperty('--p', v + '%'); };
    range.addEventListener('input', () => set(range.value));
    set(range.value);
    /* one small nudge the first time a slider comes into view, so people see it moves */
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        let t0 = null;
        const run = t => {
          if (t0 === null) t0 = t;
          const k = Math.min((t - t0) / 1400, 1);
          set(Math.round(50 + Math.sin(k * Math.PI * 2) * 18));
          if (k < 1) requestAnimationFrame(run); else set(50);
        };
        requestAnimationFrame(run);
      }, { threshold: 0.6 });
      io.observe(box);
    }
  });

  /* services: the photo frame follows the row you point at */
  const frame = $('#svc-photo');
  const rows = $$('.svc');
  const show = li => {
    if (li.classList.contains('is-on')) return;
    rows.forEach(r => r.classList.remove('is-on'));
    li.classList.add('is-on');
    if (!frame) return;
    const src = `assets/img/${li.dataset.img}-1200.webp`;
    frame.classList.add('fading');
    setTimeout(() => { frame.src = src; frame.alt = li.dataset.alt || ''; frame.classList.remove('fading'); }, reduce ? 0 : 180);
  };
  rows.forEach(li => {
    li.addEventListener('pointerenter', () => show(li));
    li.addEventListener('focusin', () => show(li));
    if (matchMedia('(hover: hover)').matches) li.addEventListener('click', e => { if (e.target.tagName !== 'A') li.querySelector('a').click(); });
  });

  /* gallery buttons and arrow keys (RTL: "next" moves left) */
  const gal = $('.gallery');
  const step = dir => {
    const fig = gal.querySelector('figure');
    const w = fig ? fig.getBoundingClientRect().width + 18 : 300;
    gal.scrollBy({ left: dir === 'next' ? -w : w, behavior: reduce ? 'auto' : 'smooth' });
  };
  $$('.gal-nav button').forEach(b => b.addEventListener('click', () => step(b.dataset.dir)));
  gal.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step('next'); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step('prev'); }
  });

  /* open now? (Israel time) Sun–Thu 06:00–24:00, Fri 06:00–14:00 */
  const openNow = $('#open-now');
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const day = get('weekday');
    const mins = (+get('hour') % 24) * 60 + +get('minute');
    const close = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'].includes(day) ? 24 * 60 : day === 'Fri' ? 14 * 60 : 0;
    openNow.textContent = mins >= 6 * 60 && mins < close ? 'עכשיו זמין. אפשר לשלוח הודעה.' : 'עכשיו סגור. הודעה בוואטסאפ תיענה כשנפתח.';
  } catch (e) { /* leave empty */ }

  /* work ticket -> WhatsApp */
  const service = $('#q-service');
  const city = $('#q-city');
  const notes = $('#q-notes');
  const preview = $('#q-preview');
  const send = $('#q-send');
  const build = () => {
    const s = service.value, c = city.value, n = notes.value.trim();
    let msg = 'היי מני, הגעתי מהאתר.';
    msg += s && s !== 'משהו אחר' ? ` אשמח להצעת מחיר על ${s}` : ' אשמח להצעת מחיר';
    if (c && c !== 'עיר אחרת') msg += ` ב${c}`;
    msg += '.';
    if (n) msg += `\nפרטים: ${n}`;
    preview.textContent = msg;
    send.href = waLink(msg);
  };
  [service, city, notes].forEach(el => { el.addEventListener('input', build); el.addEventListener('change', build); });
  build();
  $('#ticket-form').addEventListener('submit', e => e.preventDefault());

  /* service names jump to the ticket with that service filled in */
  $$('[data-service]').forEach(a => a.addEventListener('click', () => {
    const opt = [...service.options].find(o => o.text === a.dataset.service);
    if (opt) { service.value = opt.text; build(); }
  }));

  /* floating WhatsApp button: always visible, opens a short quote request */
  $('#float-wa').href = waLink('היי מני, הגעתי מהאתר. אשמח להצעת מחיר.');
}
