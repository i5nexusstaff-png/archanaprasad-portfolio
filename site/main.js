// Archana Prasad portfolio: opening curtain, letter and word reveals, counters, parallax and gold dust.
(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── split the hero name into letters ── */
  let letterIndex = 0;
  document.querySelectorAll('[data-letters]').forEach((line) => {
    const text = line.textContent.trim();
    line.textContent = '';
    line.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch) => {
      const outer = document.createElement('span');
      outer.className = 'letter';
      const inner = document.createElement('span');
      inner.textContent = ch;
      outer.style.setProperty('--ld', `${0.15 + letterIndex * 0.055}s`);
      outer.appendChild(inner);
      line.appendChild(outer);
      letterIndex += 1;
    });
    letterIndex += 2; // a short pause between first and last name
  });

  /* ── split headings into words that rise into place ── */
  document.querySelectorAll('[data-split]').forEach((el) => {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const nodes = [...el.childNodes];
    el.textContent = '';
    let i = 0;
    const wrap = (content) => {
      const w = document.createElement('span');
      w.className = 'w';
      const s = document.createElement('span');
      if (typeof content === 'string') s.textContent = content;
      else s.appendChild(content);
      s.style.setProperty('--wd', `${i * 0.07}s`);
      w.style.setProperty('--wd', `${i * 0.07}s`);
      s.style.transitionDelay = `${i * 0.07}s`;
      w.appendChild(s);
      el.appendChild(w);
      i += 1;
    };
    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) el.appendChild(document.createTextNode(' '));
          else wrap(part);
        });
      } else {
        wrap(node);
      }
    });
    el.setAttribute('aria-label', label);
    [...el.children].forEach((c) => c.setAttribute('aria-hidden', 'true'));
  });

  /* ── opening curtain, then the hero entrance ── */
  const start = () => root.classList.add('ready');
  let seen = root.classList.contains('intro-seen');
  if (reduced || seen) {
    requestAnimationFrame(start);
  } else {
    window.setTimeout(() => {
      root.classList.add('intro-done');
      try {
        sessionStorage.setItem('ap-intro', '1');
      } catch (e) {}
      window.setTimeout(start, 350);
    }, 1900);
  }

  /* ── reveal on scroll ── */
  const revealables = document.querySelectorAll('.reveal, [data-split]');
  const counters = document.querySelectorAll('[data-count]');
  const format = (n) => Math.round(n).toLocaleString('en-IN');
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    if (reduced || !target) return;
    const t0 = performance.now();
    const dur = 1800;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = format(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    );
    revealables.forEach((el) => io.observe(el));

    const co = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          co.unobserve(entry.target);
        });
      },
      { threshold: 0.6 },
    );
    counters.forEach((el) => co.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add('in'));
  }

  /* ── header, progress bar and portrait parallax on scroll ── */
  const header = document.querySelector('[data-header]');
  const bar = document.querySelector('.progress span');
  const layers = reduced ? [] : [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 16);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (y < window.innerHeight * 1.2) {
      layers.forEach((el) => {
        el.style.transform = `translate3d(0, ${y * Number(el.dataset.parallax)}px, 0)`;
      });
    }
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true },
  );
  onScroll();

  /* ── gold dust drifting through the hero ── */
  const canvas = document.querySelector('.gold-dust');
  if (canvas && !reduced && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    let w = 0;
    let h = 0;
    let dots = [];
    let running = false;
    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, (w * h) / 18000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.4,
        vy: Math.random() * 0.25 + 0.06,
        vx: (Math.random() - 0.5) * 0.12,
        a: Math.random() * Math.PI * 2,
        s: Math.random() * 0.02 + 0.006,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.y -= d.vy;
        d.x += d.vx;
        d.a += d.s;
        if (d.y < -6) {
          d.y = h + 6;
          d.x = Math.random() * w;
        }
        const alpha = 0.25 + Math.sin(d.a) * 0.25 + 0.2;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(176, 138, 69, ${alpha.toFixed(3)})`;
        ctx.shadowColor = 'rgba(217, 179, 106, 0.7)';
        ctx.shadowBlur = d.r * 4;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    const setRunning = (on) => {
      if (on && !running && !document.hidden) {
        running = true;
        raf = requestAnimationFrame(draw);
      } else if (!on && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    let visible = true;
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      setRunning(visible);
    }).observe(hero);
    document.addEventListener('visibilitychange', () => setRunning(visible && !document.hidden));
  }

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
