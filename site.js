// A Pack to Recovery — site behavior (works without JS; this only enhances)
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

// Keep sticky directory tools just under the header
const head = document.querySelector('.site-head');
const setHead = () => head && document.documentElement.style.setProperty('--headh', head.offsetHeight + 'px');
setHead(); addEventListener('resize', setHead);

// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('#nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
}

// Larger text toggle (remembered per visitor)
const sizeBtn = document.querySelector('#textsize');
const applySize = on => {
  document.documentElement.classList.toggle('big', on);
  if (sizeBtn) { sizeBtn.setAttribute('aria-pressed', on); sizeBtn.textContent = on ? 'A− Normal text' : 'A+ Larger text'; }
};
applySize(store.get('apr-big', false));
sizeBtn?.addEventListener('click', () => { const on = !document.documentElement.classList.contains('big'); store.set('apr-big', on); applySize(on); });

// Progress bars
document.querySelectorAll('.progress').forEach(p => {
  const goal = +p.dataset.goal || 1, packed = +p.dataset.packed || 0;
  const fill = p.querySelector('.fill');
  const go = () => { fill.style.width = Math.max(2, Math.min(100, packed / goal * 100)) + '%'; };
  if (!('IntersectionObserver' in window)) return go();
  // Fill the bar when it scrolls into view, so people actually see it move
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setTimeout(go, 300); } }, { threshold: 0.5 });
  io.observe(p);
});

// Directory
const q = document.querySelector('#q');
if (q) {
  const cards = [...document.querySelectorAll('.res')];
  const groups = [...document.querySelectorAll('.group')];
  const townSel = document.querySelector('#town');
  const chips = [...document.querySelectorAll('.chip[data-cat]')];
  const flags = [...document.querySelectorAll('.chip[data-flag]')];
  const count = document.querySelector('#count');
  const empty = document.querySelector('#empty');
  const savedCount = document.querySelector('#savedcount');
  let saved = new Set(store.get('apr-saved', []));
  let cat = 'all';

  // Index text once
  cards.forEach(c => { c._text = (c.closest('.group').querySelector('h2').textContent + ' ' + c.textContent).toLowerCase(); });

  const syncSaved = () => {
    cards.forEach(c => c.querySelector('.save').setAttribute('aria-pressed', saved.has(c.dataset.id)));
    savedCount.textContent = saved.size;
    store.set('apr-saved', [...saved]);
  };

  const update = () => {
    const terms = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const town = townSel.value;
    const on = flags.filter(f => f.getAttribute('aria-pressed') === 'true').map(f => f.dataset.flag);
    let total = 0;
    for (const g of groups) {
      let vis = 0;
      const catOk = cat === 'all' || g.dataset.cat === cat;
      for (const c of g.querySelectorAll('.res')) {
        const tags = c.dataset.tags.split(',');
        const ok = catOk
          && terms.every(t => c._text.includes(t))
          && (!town || c.dataset.town === town)
          && on.every(f => f === 'saved' ? saved.has(c.dataset.id) : tags.includes(f));
        c.hidden = !ok;
        if (ok) vis++;
      }
      g.hidden = vis === 0;
      g.querySelector('.gcount').textContent = vis;
      total += vis;
    }
    count.textContent = `${total} resource${total === 1 ? '' : 's'} shown`;
    empty.hidden = total > 0;
    const params = new URLSearchParams();
    if (q.value) params.set('q', q.value);
    if (town) params.set('town', town);
    if (cat !== 'all') params.set('cat', cat);
    history.replaceState(null, '', params.toString() ? '?' + params : location.pathname + location.hash);
  };

  // Restore from URL (so volunteers can share a filtered link)
  const p = new URLSearchParams(location.search);
  if (p.get('q')) q.value = p.get('q');
  if (p.get('town')) townSel.value = p.get('town');
  if (p.get('cat')) cat = p.get('cat');
  chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.cat === cat));
  if (location.hash === '#saved') document.querySelector('#savedchip').setAttribute('aria-pressed', 'true');

  let t;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(update, 120); });
  townSel.addEventListener('change', update);
  chips.forEach(c => c.addEventListener('click', () => {
    cat = c.dataset.cat;
    chips.forEach(x => x.setAttribute('aria-pressed', x === c));
    update();
  }));
  flags.forEach(f => f.addEventListener('click', () => {
    f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true');
    update();
  }));
  document.querySelector('#reset').addEventListener('click', () => {
    q.value = ''; townSel.value = ''; cat = 'all';
    chips.forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === 'all'));
    flags.forEach(f => f.setAttribute('aria-pressed', 'false'));
    update();
  });
  document.querySelector('#print').addEventListener('click', () => window.print());
  document.addEventListener('click', e => {
    const b = e.target.closest('.save');
    if (!b) return;
    const id = b.closest('.res').dataset.id;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    syncSaved();
    if (document.querySelector('#savedchip').getAttribute('aria-pressed') === 'true') update();
  });

  syncSaved();
  update();
}

// ---------------------------------------------------------------------------
// Motion: AOS scroll reveals, count-up numbers, header shrink, scroll progress
// ---------------------------------------------------------------------------
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// Tag elements for AOS here (not in the HTML), so if a script fails to load nothing stays hidden.
function setupReveals() {
  if (reduceMotion || !window.AOS) return;
  const tag = (el, anim, delay = 0) => {
    if (el.hasAttribute('data-aos')) return;
    el.setAttribute('data-aos', anim);
    if (delay) el.setAttribute('data-aos-delay', String(delay));
  };
  // Headings and intros
  document.querySelectorAll('main .section .center > :is(.kicker, h2, .lead), main .section .wrap > .center > *').forEach(el => tag(el, 'fade-up'));
  // Grids reveal one after another
  document.querySelectorAll('main :is(.grid, .tiles, .stats, .numbers, .give-grid, .steps)').forEach(grid => {
    [...grid.children].forEach((el, i) => tag(el, grid.classList.contains('tiles') ? 'zoom-in-up' : 'fade-up', Math.min(i, 5) * 90));
  });
  // Two-column features slide in from their sides
  document.querySelectorAll('main .split').forEach(split => {
    const [a, b] = split.children;
    const rev = split.classList.contains('rev');
    if (a) tag(a, rev ? 'fade-left' : 'fade-right');
    if (b) tag(b, b.matches('.photo, .qr-card') ? 'zoom-in' : (rev ? 'fade-right' : 'fade-left'), 120);
  });
  document.querySelectorAll('main :is(.verse, .alert, .note, .progress)').forEach(el => tag(el, 'fade-up', 100));
  document.querySelectorAll('main details.faq').forEach((el, i) => tag(el, 'fade-up', Math.min(i, 6) * 60));
  document.querySelectorAll('main .actions').forEach(el => tag(el, 'fade-up', 150));
  document.querySelectorAll('.site-foot .top > *').forEach((el, i) => tag(el, 'fade-up', i * 80));
  // Once an element has finished revealing, hand it back to the page's own hover animations
  // (AOS's transform rule would otherwise outrank :hover lifts on cards and tiles).
  // (AOS 2.3.4 has no events, so watch for the "aos-animate" class it adds.)
  const settle = el => {
    if (el._settling) return;
    el._settling = true;
    setTimeout(() => {
      el.removeAttribute('data-aos'); el.removeAttribute('data-aos-delay');
      el.classList.remove('aos-init', 'aos-animate');
    }, 750 + (+el.getAttribute('data-aos-delay') || 0) + 80);
  };
  new MutationObserver(list => list.forEach(m => {
    if (m.target.classList.contains('aos-animate')) settle(m.target);
  })).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  AOS.init({ once: true, duration: 750, easing: 'ease-out-cubic', offset: 40, anchorPlacement: 'top-bottom' });
  addEventListener('load', () => AOS.refresh());
}
setupReveals();
// Fail-safe: if AOS never marks something as shown (old browser, blocked script), reveal it anyway.
setTimeout(() => document.querySelectorAll('[data-aos]:not(.aos-animate)').forEach(el => {
  const r = el.getBoundingClientRect();
  if (r.top < innerHeight && r.bottom > 0) el.classList.add('aos-animate');
}), 2500);

// Count up the big numbers (50, 131+, 14) when they scroll into view
const countEls = [...document.querySelectorAll('.stat b')].filter(b => /^\d+\+?$/.test(b.textContent.trim()));
if (countEls.length && 'IntersectionObserver' in window && !reduceMotion) {
  countEls.forEach(b => { b.dataset.final = b.textContent.trim(); b.style.minWidth = b.offsetWidth + 'px'; });
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, final = el.dataset.final, n = parseInt(final, 10), plus = final.endsWith('+');
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(n * eased) + (plus && k === 1 ? '+' : '');
      if (k < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  countEls.forEach(b => { b.textContent = '0'; io.observe(b); });
}

// Header shrink, scroll progress bar, back-to-top
const bar = document.querySelector('.scroll-progress');
let ticking = false, wasScrolled = null;
const onScroll = () => {
  const y = scrollY, max = root.scrollHeight - innerHeight;
  const scrolled = y > 40;
  root.classList.toggle('scrolled', scrolled);
  root.classList.toggle('scrolled-far', y > 700);
  if (bar) bar.style.setProperty('--sp', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
  if (scrolled !== wasScrolled) { wasScrolled = scrolled; setTimeout(setHead, 280); }
  ticking = false;
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
document.querySelector('.to-top')?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

// ---------------------------------------------------------------------------
// Giving: copy a link / handle, share the page
// ---------------------------------------------------------------------------
let toastEl;
const toast = msg => {
  if (!toastEl) { toastEl = Object.assign(document.createElement('div'), { className: 'toast', role: 'status' }); document.body.append(toastEl); }
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
};
const copyText = async text => {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); return ok;
  }
};
document.addEventListener('click', async e => {
  const c = e.target.closest('.copy');
  if (c) {
    const ok = await copyText(c.dataset.copy);
    toast(ok ? 'Copied: ' + c.dataset.copy : 'Press and hold to copy');
    if (ok) { c.classList.add('done'); setTimeout(() => c.classList.remove('done'), 1800); }
    return;
  }
  const s = e.target.closest('.share');
  if (s) {
    const data = { title: s.dataset.title, url: s.dataset.share };
    if (navigator.share) { try { await navigator.share(data); } catch {} }
    else toast(await copyText(data.url) ? 'Link copied. Paste it anywhere to share.' : data.url);
  }
});
