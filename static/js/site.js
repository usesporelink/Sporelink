/* Sporelink — interactions and animation */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const ROOT = document.body.dataset.root || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
  };
  const safe = (name, fn) => { try { fn(); } catch (e) { console.warn('[sporelink]', name, e); } };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const onVisible = (el, cb, opts = { threshold: 0.2 }) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting, e)), opts);
    io.observe(el); return io;
  };

  // ---------- toast ----------
  let toastT;
  const toast = (msg) => {
    const t = $('[data-toast]'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
  };
  window.slToast = toast;

  // ---------- theme ----------
  safe('theme', () => {
    const apply = (t) => { root.dataset.theme = t; store.set('sl-theme', t); document.dispatchEvent(new CustomEvent('sl-theme', { detail: t })); };
    if (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches) root.dataset.theme = 'dark';
    $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => apply(isDark() ? 'light' : 'dark')));
    $$('[data-set-theme]').forEach((b) => b.addEventListener('click', () => apply(b.dataset.setTheme)));
  });

  // ---------- banner ----------
  safe('banner', () => {
    const b = $('[data-banner]'); if (!b) return;
    if (store.get('sl-banner') === '1') b.classList.add('gone');
    $('.banner-x', b).addEventListener('click', () => { b.classList.add('gone'); store.set('sl-banner', '1'); });
  });

  // ---------- nav ----------
  safe('nav', () => {
    const nav = $('[data-nav]'); if (!nav) return;
    const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    $$('.dd', nav).forEach((dd) => {
      const btn = $('.dd-btn', dd);
      let t;
      const open = (v) => { dd.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); };
      btn.addEventListener('click', (e) => { e.stopPropagation(); open(!dd.classList.contains('open')); });
      dd.addEventListener('mouseenter', () => { clearTimeout(t); if (matchMedia('(hover:hover)').matches) open(true); });
      dd.addEventListener('mouseleave', () => { t = setTimeout(() => open(false), 160); });
      document.addEventListener('click', (e) => { if (!dd.contains(e.target)) open(false); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
    });
    // mark current page
    const here = document.body.dataset.path;
    $$('.nl[href], .foot-col a').forEach((a) => { if (here && a.getAttribute('href').endsWith(here)) a.setAttribute('aria-current', 'page'); });
  });

  // ---------- mobile sheet ----------
  safe('sheet', () => {
    const sheet = $('[data-sheet]'); if (!sheet) return;
    const openBtn = $('[data-sheet-open]');
    const open = () => { sheet.hidden = false; sheet.classList.remove('closing'); document.body.style.overflow = 'hidden'; openBtn.setAttribute('aria-expanded', 'true'); $$('.row', sheet).forEach((r, i) => (r.style.animationDelay = `${40 + i * 35}ms`)); };
    const close = () => { sheet.classList.add('closing'); openBtn.setAttribute('aria-expanded', 'false'); setTimeout(() => { sheet.hidden = true; document.body.style.overflow = ''; }, 140); };
    openBtn.addEventListener('click', open);
    $('[data-sheet-close]', sheet).addEventListener('click', close);
    $$('a', sheet).forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) close(); });
  });

  // ---------- reveal on scroll ----------
  safe('reveal', () => {
    const auto = '.sec .title, .sec .lead, .sec .eyebrow, .feats li, .sec .btns, .cardx, .pcard, .post, .split-t .title, .split-t .lead, .split-t .eyebrow, .split-t .btns, .faq .qa, .band .fig, .kpi, .numsteps li, .points div, .priv-head > *';
    $$(auto).forEach((el) => { if (!el.closest('.hero') && !el.hasAttribute('data-rv')) el.setAttribute('data-rv', ''); });
    if (reduce || !('IntersectionObserver' in window)) { $$('[data-rv]').forEach((e) => e.classList.add('in')); return; }
    // Stagger only among elements that come into view together (not by position in the parent), and start
    // slightly before they reach the screen, so fast scrolling on a phone never shows blank, half-faded areas.
    const io = new IntersectionObserver((es) => {
      let n = 0;
      es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top).forEach((e) => {
        if (!e.target.style.getPropertyValue('--rv-i')) e.target.style.setProperty('--rv-i', Math.min(n++, 3));
        e.target.classList.add('in'); io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('[data-rv]').forEach((e) => io.observe(e));
  });

  // ---------- copy ----------
  safe('copy', () => {
    document.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-copy]'); if (!b) return;
      const text = b.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (err) {
        try { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { ok = false; }
      }
      b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 1400);
      toast(ok ? 'Copied to clipboard' : 'Select the text to copy it');
    });
  });

  // ---------- segmented tabs with sliding indicator (hero install) ----------
  safe('install', () => {
    $$('[data-install]').forEach((box) => {
      const tabs = $$('.itabs button', box), wrap = $('.itabs', box);
      const ind = document.createElement('span'); ind.className = 'ind'; wrap.appendChild(ind);
      const place = (b) => { ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px'; };
      const pick = (b) => {
        tabs.forEach((t) => t.setAttribute('aria-selected', t === b));
        $$('[data-ip]', box).forEach((p) => (p.hidden = p.dataset.ip !== b.dataset.i));
        place(b);
      };
      tabs.forEach((b) => b.addEventListener('click', () => pick(b)));
      requestAnimationFrame(() => place(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]));
      addEventListener('resize', () => place(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
      document.fonts && document.fonts.ready.then(() => place(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
    });
  });

  // ---------- model tabs + marquee ----------
  safe('models', () => {
    $$('[data-tabs]').forEach((sec) => {
      const tabs = $$('[data-tab]', sec), bar = $('.mtabs-bar', sec);
      let visible = false;
      const place = (b) => { if (!bar) return; bar.style.left = b.offsetLeft + 'px'; bar.style.width = b.offsetWidth + 'px'; };
      const pick = (b) => {
        tabs.forEach((t) => t.setAttribute('aria-selected', t === b));
        $$('[data-panel]', sec).forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.tab; p.classList.toggle('on', visible && !p.hidden); });
        place(b);
      };
      tabs.forEach((b) => b.addEventListener('click', () => pick(b)));
      requestAnimationFrame(() => place(tabs[0]));
      addEventListener('resize', () => place(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
      if (!reduce) onVisible(sec, (v) => { visible = v; $$('[data-panel]', sec).forEach((p) => p.classList.toggle('on', v && !p.hidden)); }, { threshold: 0 });
    });
  });

  // ---------- tallies ----------
  const fmt = (v, f) => f === 'T' ? v.toFixed(1) + 'T' : f === 'plus' ? Math.round(v) + '+' : f === 'usdK' ? '$' + (v / 1000).toFixed(1) + 'K' : f === 'M' ? (v / 1e6).toFixed(1) + 'M' : f === 'usdM' ? '$' + (v / 1e6).toFixed(1) + 'M' : f === 'usdB' ? '$' + +(v / 1e9).toFixed(2) + 'B' : f === 'usd' ? '$' + Math.round(v).toLocaleString('en-US') : f === 'pct' ? Math.round(v) + '%' : Math.round(v).toLocaleString('en-US');
  safe('tally', () => {
    $$('[data-tally]').forEach((band) => {
      const vals = $$('.val', band);
      let done = false;
      onVisible(band, (v) => {
        if (!v || done) return; done = true;
        vals.forEach((el) => {
          const to = +el.dataset.v, f = el.dataset.f, from = to * 0.7, t0 = performance.now(), dur = reduce ? 1 : 1700;
          const step = (t) => { const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(from + (to - from) * e, f); if (k < 1) requestAnimationFrame(step); };
          requestAnimationFrame(step);
        });
      }, { threshold: 0.3 });
    });
  });

  // ---------- accordions: smooth height ----------
  safe('faq', () => {
    $$('details.qa').forEach((d) => {
      const s = $('summary', d), a = $('.ans', d);
      s.addEventListener('click', (e) => {
        if (reduce || !a.animate) return;
        e.preventDefault();
        if (d.open) {
          const h = a.offsetHeight;
          a.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => { d.open = false; };
        } else {
          d.open = true; const h = a.offsetHeight;
          a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
        }
      });
    });
  });

  // ---------- dot canvases (CTA, privacy section, card edges) ----------
  safe('dots', () => {
    $$('[data-dots]').forEach((cv) => {
      const kind = cv.dataset.dots;
      const ctx = cv.getContext('2d');
      let W, H, dots = [], raf, vis = false, last = 0;
      const gap = kind === 'dark' ? 16 : 9;
      const build = () => {
        const r = cv.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return;
        if (dots.length && Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return; // size unchanged: nothing to do
        // keep the pixel buffer bounded (max ~6 MP) whatever the screen density
        const dpr = Math.max(1, Math.min(2, devicePixelRatio || 1, Math.sqrt(6e6 / (r.width * r.height))));
        W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        dots = []; base = null;
        for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
          let p;
          if (kind === 'cta') { const dx = Math.min(x, W - x) / (W * 0.5), dy = Math.min(y, H - y) / (H * 0.5); const edge = 1 - Math.min(dx * 1.6, dy * 1.4, 1); p = Math.pow(edge, 1.4) * 1.1 + (Math.random() < 0.012 ? 1 : 0); }
          else if (kind === 'dark') { const dy = y / H; const dx = Math.min(x, W - x) / (W * 0.5); p = (dy < 0.14 ? 0.85 - dy * 4 : 0) + (dy > 0.9 ? (dy - 0.9) * 8 : 0) + (dx < 0.18 ? (0.18 - dx) * 3.8 : 0); p *= 0.8 + Math.random() * 0.4; }
          else if (kind === 'edge') { const dx = Math.min(x, W - x), dy = Math.min(y, H - y); const d = Math.min(dx, dy); p = d < 46 ? 1 - d / 46 : 0; p *= 0.6 + Math.random() * 0.6; }
          if (Math.random() < p) {
            const hot = Math.random();
            dots.push({ x, y, s: kind === 'dark' ? 2 : 1.6 + Math.random() * 1.2, a: 0.25 + Math.random() * 0.6, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 1.4, c: kind === 'dark' ? (hot < 0.04 ? 'lime' : 'g') : kind === 'edge' ? (hot < 0.5 ? 'paper' : 'sage') : (hot < 0.03 ? 'green' : hot < 0.05 ? 'orange' : 'g') });
          }
        }
        hot = dots.filter(isHot); draw(0);
        if (vis && hot.length && !raf) raf = requestAnimationFrame(loop);
      };
      const cols = () => ({ g: isDark() ? '#3d5753' : '#a9c6c0', green: '#1f6158', orange: '#d39a5b', lime: '#7ce8cf', paper: '#d3ebe5', sage: '#9fcbbf', gd: '#2e4541' });
      // perf: the many plain dots are painted once into an offscreen layer; only the few coloured ones twinkle
      const isHot = (d) => d.c === 'lime' || d.c === 'green' || d.c === 'orange';
      let base = null, hot = [];
      const paintDot = (c, d, C) => {
        c.fillStyle = kind === 'dark' && d.c === 'g' ? C.gd : C[d.c];
        if (kind === 'edge' || kind === 'dark') c.fillRect(d.x - d.s / 2, d.y - d.s / 2, d.s, d.s);
        else { c.beginPath(); c.arc(d.x, d.y, d.s, 0, 6.283); c.fill(); }
      };
      const makeBase = () => {
        const C = cols(), dpr = cv.width / Math.max(1, W);
        base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
        const b = base.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (const d of dots) { if (isHot(d)) continue; b.globalAlpha = d.a * 0.92; paintDot(b, d, C); }
        hot = dots.filter(isHot);
      };
      const draw = (t) => {
        if (!base) makeBase();
        const C = cols();
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(base, 0, 0);
        const dpr = cv.width / Math.max(1, W); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (const d of hot) {
          const tw = 0.5 + 0.5 * Math.sin(t / 1000 * d.sp + d.ph);
          if (d.c === 'lime') { ctx.globalAlpha = 0.18 * tw; ctx.fillStyle = C.lime; ctx.fillRect(d.x - 4, d.y - 4, 8, 8); }
          ctx.globalAlpha = d.a * tw + (d.c === 'lime' ? 0.3 : 0); paintDot(ctx, d, C);
        }
        ctx.globalAlpha = 1;
      };
      const loop = (t) => { if (!vis) { raf = 0; return; } if (t - last > 90) { draw(t); last = t; } raf = requestAnimationFrame(loop); };
      new ResizeObserver(build).observe(cv);
      onVisible(cv, (v) => { vis = v && !reduce; cancelAnimationFrame(raf); raf = 0; if (vis && hot.length) raf = requestAnimationFrame(loop); }, { threshold: 0 });
      document.addEventListener('sl-theme', () => { base = null; draw(performance.now()); });
    });
  });

  // ---------- HERO ----------
  safe('hero', () => {
    const hero = $('[data-hero]'); if (!hero) return;
    // pixel-dissolve reveal
    const cv = $('.reveal', hero);
    if (cv && !reduce) {
      hero.setAttribute('data-arriving', '');
      const ctx = cv.getContext('2d');
      const r = hero.getBoundingClientRect(); const dpr = 1;
      cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr);
      const cell = 10, cols = Math.ceil(r.width / cell), rows = Math.ceil(r.height / cell);
      const cx = r.width / 2, cy = r.height * 0.42, maxD = Math.hypot(cx, cy) * 1.15;
      const th = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const d = Math.hypot((i + 0.5) * cell - cx, ((j + 0.5) * cell - cy) * 1.5) / maxD;
        th[j * cols + i] = Math.min(1, d * 0.82 + Math.random() * 0.22);
      }
      const bg = getComputedStyle(document.body).backgroundColor;
      const paint = isDark() ? '#0c1a18' : '#d9efea';
      const t0 = performance.now(), dur = 1500;
      const frame = (t) => {
        const k = Math.min(1, (t - t0) / dur); const p = -0.08 + k * 1.2;
        ctx.clearRect(0, 0, r.width, r.height);
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const v = th[j * cols + i] - p;
          if (v <= 0) continue;
          ctx.fillStyle = paint;
          if (v > 0.12) { ctx.fillRect(i * cell, j * cell, cell + 0.5, cell + 0.5); continue; }
          const s = cell * (1 - (0.12 - v) / 0.12);
          ctx.fillRect(i * cell + (cell - s) / 2, j * cell + (cell - s) / 2, s + 0.5, s + 0.5);
          ctx.fillStyle = (i + j) % 3 ? '#9fcbbf' : '#b9d9cf'; ctx.globalAlpha = 0.5;
          ctx.fillRect(i * cell + cell / 2 - 1.5, j * cell + cell / 2 - 1.5, 3, 3); ctx.globalAlpha = 1;
        }
        if (k < 1) requestAnimationFrame(frame); else { cv.remove(); hero.removeAttribute('data-arriving'); }
      };
      void bg; requestAnimationFrame(frame);
    } else if (cv) cv.remove();

    // mascot
    const m = $('[data-mascot]', hero);
    if (m) {
      setTimeout(() => m.classList.add('up'), reduce ? 0 : 950);
      const pupils = $$('.pupil', m);
      const base = pupils.map((p) => ({ x: +p.getAttribute('cx'), y: +p.getAttribute('cy') }));
      let idleT, pend = null, rq = 0;
      const svgEl = $('svg', m);
      const look = (px, py) => {
        const sr = svgEl.getBoundingClientRect(), k0 = sr.width / 204;
        pupils.forEach((p, i) => {
          const ex = sr.left + (i ? 128 : 74) * k0, ey = sr.top + 128 * k0;
          const a = Math.atan2(py - ey, px - ex); const d = Math.min(1, Math.hypot(px - ex, py - ey) / 260);
          const k = 13 * d;
          p.style.transform = `translate(${Math.cos(a) * k - (base[i].x - (i ? 128 : 74))}px, ${Math.sin(a) * k * 1.1 - (base[i].y - 128)}px)`;
        });
      };
      const rest = () => pupils.forEach((p) => (p.style.transform = ''));
      const want = (x, y) => {
        if (!m.classList.contains('up')) return;
        pend = [x, y]; clearTimeout(idleT); idleT = setTimeout(rest, 3500);
        if (!rq) rq = requestAnimationFrame(() => { rq = 0; if (pend) look(pend[0], pend[1]); pend = null; });
      };
      addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') want(e.clientX, e.clientY); }, { passive: true });
      addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') want(e.clientX, e.clientY); }, { passive: true });
      const blink = () => { m.classList.add('blink'); setTimeout(() => m.classList.remove('blink'), 200); setTimeout(blink, 2500 + Math.random() * 4000); };
      if (!reduce) setTimeout(blink, 3000);
      m.addEventListener('click', () => { m.classList.remove('happy'); void m.offsetWidth; m.classList.add('happy'); });
    }

    // the spore: click it and the mascot eats it
    const sp = $('[data-spore]', hero);
    if (sp && m) {
      let fed = +(store.get('sl-fed') || 0);
      const spots = [[12, 28], [22, 62], [80, 24], [8, 50], [30, 18], [70, 12]];
      sp.addEventListener('click', () => {
        const hr = hero.getBoundingClientRect(), mr = m.getBoundingClientRect();
        sp.classList.add('fly');
        sp.style.left = ((mr.left + mr.width * 0.5 - hr.left) / hr.width * 100) + '%';
        sp.style.top = ((mr.top + mr.height * 0.7 - hr.top) / hr.height * 100) + '%';
        setTimeout(() => {
          m.classList.remove('happy'); void m.offsetWidth; m.classList.add('happy');
          fed++; store.set('sl-fed', fed);
          toast(fed === 1 ? 'Nom. The mushroom liked that spore.' : `Nom. ${fed} spores eaten so far.`);
        }, 700);
        setTimeout(() => { const s = spots[fed % spots.length]; sp.classList.remove('fly'); sp.style.left = s[0] + '%'; sp.style.top = s[1] + '%'; }, 4200);
      });
    }

    // glowing spores drifting up through the night forest
    const ff = $('.flies', hero);
    if (ff && !reduce) {
      const ctx = ff.getContext('2d'); let W, H, bugs = [], raf, vis = true;
      const size = () => { const r = ff.getBoundingClientRect(); W = r.width; H = r.height; ff.width = W; ff.height = H; bugs = Array.from({ length: Math.round(W / 40) }, () => ({ x: Math.random() * W, y: H * (0.2 + Math.random() * 0.8), vx: (Math.random() - 0.5) * 0.3, vy: -0.1 - Math.random() * 0.2, ph: Math.random() * 6.28, r: 1.2 + Math.random() * 1.8 })); };
      let lastF = 0;
      const loop = (t) => {
        if (!(vis && isDark())) { ctx.clearRect(0, 0, W, H); raf = 0; return; }
        raf = requestAnimationFrame(loop);
        if (t - lastF < 33) return; lastF = t;
        ctx.clearRect(0, 0, W, H);
        {
          for (const b of bugs) {
            b.vx += (Math.random() - 0.5) * 0.04; b.vy += (Math.random() - 0.5) * 0.02 - 0.004; b.vx *= 0.98; b.vy = Math.max(-0.45, b.vy * 0.98);
            b.x = (b.x + b.vx + W) % W; b.y += b.vy;
            if (b.y < H * 0.04) { b.y = H * (0.85 + Math.random() * 0.15); b.x = Math.random() * W; b.vy = -0.1; }
            const a = Math.min(1, (b.y / H - 0.04) * 4) * (0.35 + 0.65 * Math.max(0, Math.sin(t / 700 + b.ph)));
            const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 6);
            g.addColorStop(0, `rgba(170,255,232,${a})`); g.addColorStop(1, 'rgba(124,232,207,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 6, 0, 6.283); ctx.fill();
            ctx.fillStyle = `rgba(230,255,248,${a})`; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.7, 0, 6.283); ctx.fill();
          }
        }
      };
      const kick = () => { if (!raf && vis && isDark()) raf = requestAnimationFrame(loop); };
      new ResizeObserver(size).observe(ff);
      onVisible(hero, (v) => { vis = v; kick(); }, { threshold: 0 });
      document.addEventListener('sl-theme', kick);
      new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
  });

  // ---------- auto-cycling product mocks ----------
  const typeInto = async (el, text, speed = 38, alive = () => true) => {
    el.textContent = '';
    for (const ch of text) { if (!alive()) return; el.textContent += ch; await sleep(speed + Math.random() * 30); }
  };
  safe('mock', () => {
    $$('[data-mock]').forEach((win) => {
      const tabs = $$('.win-tabs button', win), scrs = $$('.scr', win);
      if (!tabs.length) return;
      let i = 0, t0 = performance.now(), vis = false, run = 0;
      const DUR = 7000;
      const scripts = {
        chain: async (s) => { $$('.chartm i', s).forEach((b) => b.style.setProperty('--g', 0)); await sleep(80); $$('.chartm i', s).forEach((b, k) => setTimeout(() => b.style.setProperty('--g', 1), k * 40)); },
        usdc: async (s) => { $$('.chartm i', s).forEach((b) => b.style.setProperty('--g', 0)); await sleep(80); $$('.chartm i', s).forEach((b, k) => setTimeout(() => b.style.setProperty('--g', 1), k * 60)); },
        models: async (s, alive) => { const rows = $$('tbody tr', s); for (const r of rows) { if (!alive()) return; r.style.background = '#dcf1ec'; await sleep(500); r.style.background = ''; } },
        providers: async (s) => { $$('.bar i', s).forEach((b) => { const w = b.dataset.w; b.style.width = '0'; setTimeout(() => (b.style.width = w), 120); b.style.transition = 'width .9s cubic-bezier(.2,.7,.2,1)'; }); },
      };
      const show = (k) => {
        i = k; t0 = performance.now(); run++;
        const my = run;
        tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === k); t.style.setProperty('--p', 0); });
        scrs.forEach((s, j) => s.classList.toggle('on', j === k));
        const fn = scripts[scrs[k].dataset.s]; if (fn && !reduce) fn(scrs[k], () => my === run);
      };
      tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
      let rq = 0, lastP = 0;
      const tick = (t) => {
        rq = 0; if (!vis || reduce) return;
        if (t - lastP > 66) { lastP = t; const p = (t - t0) / DUR; tabs[i].style.setProperty('--p', Math.min(1, p).toFixed(3)); if (p >= 1) show((i + 1) % tabs.length); }
        rq = requestAnimationFrame(tick);
      };
      onVisible(win, (v) => { const was = vis; vis = v; if (v && !was) { show(i); if (!rq) rq = requestAnimationFrame(tick); } }, { threshold: 0.35 });
      show(0);
    });
  });

  // ---------- privacy steps ----------
  safe('steps', () => {
    $$('[data-steps]').forEach((sec) => {
      const btns = $$('.slist button', sec), panes = $$('.gl', sec), washes = $$('.sview .wash', sec);
      let cur = -1;
      const set = (k) => {
        if (k === cur) return; cur = k;
        btns.forEach((b, j) => b.classList.toggle('on', j === k));
        panes.forEach((p, j) => p.classList.toggle('on', j === k));
        washes.forEach((w, j) => w.classList.toggle('on', j === k));
        const fp = panes[k] && $('.bars.dim', panes[k]);
        if (fp) { const bs = $$('i', fp); bs.forEach((b) => b.classList.remove('m')); bs.forEach((b, j) => setTimeout(() => b.classList.add('m'), 300 + j * 140)); }
      };
      const scrolly = sec.hasAttribute('data-scrolly');
      const wide = () => matchMedia('(min-width: 981px)').matches;
      btns.forEach((b, k) => b.addEventListener('click', () => {
        if (scrolly && wide()) { const r = sec.getBoundingClientRect(); const span = sec.offsetHeight - innerHeight; scrollTo({ top: scrollY + r.top + (span * (k + 0.5)) / btns.length, behavior: reduce ? 'auto' : 'smooth' }); }
        else { set(k); auto = Date.now() + 9000; }
      }));
      set(0);
      const onScroll = () => {
        if (!(scrolly && wide())) return;
        const r = sec.getBoundingClientRect(); const span = sec.offsetHeight - innerHeight;
        const p = Math.min(0.999, Math.max(0, -r.top / Math.max(1, span)));
        set(Math.floor(p * btns.length));
      };
      addEventListener('scroll', onScroll, { passive: true }); onScroll();
      let auto = 0, vis = false;
      onVisible(sec, (v) => (vis = v), { threshold: 0.2 });
      setInterval(() => { if (vis && !(scrolly && wide()) && Date.now() > auto && !reduce) set((cur + 1) % btns.length); }, 5200);
    });
  });

  // ---------- provider card flow ----------
  safe('flow', () => {
    $$('[data-flow]').forEach((f) => {
      const bs = $$('b', f); let k = 0;
      setInterval(() => { bs.forEach((b, j) => b.classList.toggle('on', j === k)); k = (k + 1) % bs.length; }, 1100);
    });
  });

  // ---------- simple tab groups ----------
  safe('tabgroups', () => {
    $$('[data-tg]').forEach((g) => {
      const bs = $$('[data-tgb]', g);
      bs.forEach((b) => b.addEventListener('click', () => { bs.forEach((x) => x.classList.toggle('on', x === b)); $$('[data-tgp]', g).forEach((p) => (p.hidden = p.dataset.tgp !== b.dataset.tgb)); }));
    });
  });

  // ---------- chip filters (blog, ecosystem, integrations) ----------
  safe('filters', () => {
    $$('[data-filters]').forEach((bar) => {
      const target = $(bar.dataset.filters);
      const chips = $$('.chipb', bar);
      const search = $('input[type=search]', bar);
      const apply = () => {
        const cat = (chips.find((c) => c.classList.contains('on')) || {}).dataset?.f || 'all';
        const q = search ? search.value.trim().toLowerCase() : '';
        $$('[data-cat]', target).forEach((it) => {
          const okc = cat === 'all' || it.dataset.cat.split(' ').includes(cat);
          const okq = !q || it.textContent.toLowerCase().includes(q);
          it.hidden = !(okc && okq);
        });
        $$('[data-group]', target).forEach((g) => { g.hidden = !$$('[data-cat]', g).some((x) => !x.hidden); });
      };
      chips.forEach((c) => c.addEventListener('click', () => { chips.forEach((x) => x.classList.toggle('on', x === c)); apply(); }));
      if (search) search.addEventListener('input', apply);
    });
  });

  // ---------- docs ----------
  safe('docs', () => {
    const side = $('.dside'); if (!side) return;
    $$('.dgroup > button', side).forEach((b) => b.addEventListener('click', () => b.parentElement.classList.toggle('open')));
    const mb = $('.dmenu-btn');
    if (mb) { mb.addEventListener('click', () => side.classList.toggle('open')); document.addEventListener('click', (e) => { if (!side.contains(e.target) && !mb.contains(e.target)) side.classList.remove('open'); }); }
    const q = $('.dsearch input', side);
    if (q) {
      q.addEventListener('input', () => {
        const v = q.value.trim().toLowerCase();
        $$('.dgroup', side).forEach((g) => {
          let any = false;
          $$('li', g).forEach((li) => { const ok = !v || li.textContent.toLowerCase().includes(v) || (li.dataset.k || '').includes(v); li.hidden = !ok; any = any || ok; });
          g.hidden = !any; if (v) g.classList.add('open');
        });
      });
      addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); side.classList.add('open'); q.focus(); } });
    }
    const toc = $('.dtoc');
    const hs = $$('.prose h2, .prose h3');
    if (toc && hs.length) {
      hs.forEach((h) => { if (!h.id) h.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); });
      toc.innerHTML = '<b>On this page</b>' + hs.map((h) => `<a href="#${h.id}" style="padding-left:${h.tagName === 'H3' ? 20 : 10}px">${h.textContent}</a>`).join('');
      const links = $$('a', toc);
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((l) => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-80px 0px -70% 0px' });
      hs.forEach((h) => io.observe(h));
    } else if (toc) toc.remove();
  });

  // ---------- get-started wizard ----------
  safe('gs', () => {
    const gs = $('[data-gs]'); if (!gs) return;
    const views = $$('[data-v]', gs); const bar = $('.prog i', gs);
    const go = (n) => { views.forEach((v) => (v.hidden = v.dataset.v !== String(n))); if (bar) bar.style.width = (n / (views.length - 1)) * 100 + '%'; scrollTo({ top: 0, behavior: 'smooth' }); store.set('sl-gs', n); };
    $$('[data-go]', gs).forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
    const tok = $('#bot-token', gs), chk = $('[data-check]', gs), res = $('[data-check-res]', gs);
    if (chk) chk.addEventListener('click', () => {
      const v = (tok.value || '').trim();
      const ok = /^\d{6,12}:[A-Za-z0-9_-]{30,}$/.test(v);
      res.hidden = false; res.className = ok ? 'ok-box' : 'callout';
      res.innerHTML = ok ? '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" d="m5 12 5 5 9-10"/></svg><p><b>Token looks right.</b> Keep it somewhere safe and paste it into Sporelink Desktop after installing. It never leaves your device.</p>' : '<p>That does not look like a bot token yet. It should look like <code>1234567891:AAHam9q…</code> (numbers, a colon, then about 35 characters).</p>';
    });
    go(+(new URLSearchParams(location.search).get('step') || 0));
  });

  // ---------- generic count-up for [data-count] ----------
  safe('count', () => {
    $$('[data-count]').forEach((el) => {
      onVisible(el, (v) => {
        if (!v || el.dataset.done) return; el.dataset.done = 1;
        const to = +el.dataset.count, f = el.dataset.f || 'int', t0 = performance.now();
        const st = (t) => { const k = Math.min(1, (t - t0) / 1400); el.textContent = fmt(to * (0.6 + 0.4 * (1 - Math.pow(1 - k, 3))), f); if (k < 1) requestAnimationFrame(st); };
        requestAnimationFrame(st);
      });
    });
    $$('.hbars').forEach((h) => onVisible(h, (v) => { if (v) $$('i', h).forEach((i) => (i.style.width = i.dataset.w)); }));
  });

  // ---------- chart tooltips and column growth ----------
  safe('charts', () => {
    $$('[data-chart]').forEach((c) => { if (reduce) c.classList.add('on'); else onVisible(c, (v) => { if (v) c.classList.add('on'); }); });
    let tip = null, cur = null;
    const show = (el, x, y) => {
      if (!tip) { tip = document.createElement('div'); tip.className = 'ctip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
      tip.textContent = el.dataset.tip; tip.classList.add('on');
      const r = tip.getBoundingClientRect();
      tip.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px';
      tip.style.top = Math.max(8, y - r.height - 12) + 'px';
    };
    const hide = () => { cur = null; if (tip) tip.classList.remove('on'); };
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('[data-tip]');
      if (!el) { if (cur) hide(); return; }
      cur = el; show(el, e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('focusin', (e) => { const el = e.target.closest('[data-tip]'); if (el) { const r = el.getBoundingClientRect(); cur = el; show(el, r.left + r.width / 2, r.top); } });
    document.addEventListener('focusout', hide);
    addEventListener('scroll', () => { if (cur) hide(); }, { passive: true });
  });

  // ---------- app-window mocks: keep the desktop layout, scale it down on narrow screens ----------
  safe('fitwin', () => {
    const DESIGN = 400;
    $$('.win:not([data-chat])').forEach((w) => {
      const host = w.parentElement;
      let last = -1;
      const fit = () => {
        const cs = getComputedStyle(host);
        const avail = Math.floor(host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
        if (avail === last) return;
        last = avail;
        if (avail > 0 && avail < DESIGN) { w.style.width = DESIGN + 'px'; w.style.maxWidth = 'none'; w.style.zoom = (avail / DESIGN).toFixed(4); }
        else { w.style.width = ''; w.style.maxWidth = ''; w.style.zoom = ''; }
      };
      new ResizeObserver(fit).observe(host);
      fit();
    });
  });

  // ---------- small generic handlers ----------
  safe('generic', () => {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-toast-msg]'); if (t) toast(t.dataset.toastMsg);
      const cu = e.target.closest('[data-copy-url]');
      if (cu) { const done = () => toast('Link copied'); try { navigator.clipboard.writeText(location.href).then(done, () => toast(location.href)); } catch (err) { toast(location.href); } }
      const c = e.target.closest('[data-choice] button[data-val]');
      if (c) { const box = c.closest('[data-choice]'); $$('button[data-val]', box).forEach((b) => { b.classList.toggle('on', b === c); b.setAttribute('aria-checked', b === c); }); const h = $('input[type=hidden]', box); if (h) h.value = c.dataset.val; }
    });
  });

  // page-specific modules registered by pages
  (window.slPage || []).forEach((fn) => safe('page', () => fn({ $, $$, store, toast, sleep, onVisible, isDark, reduce, fmt })));
})();
