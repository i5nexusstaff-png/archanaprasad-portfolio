// Archana Prasad: "The SASA Story".
// Opening titles, billboard parallax, episode rails, seasons, highlight reel, cursor, magnetic buttons and tilt.
(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const store = {
    get(k) {
      try {
        return sessionStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        sessionStorage.setItem(k, v);
      } catch (e) {}
    },
  };

  /* ── stagger indexes ── */
  $$('.hero .hi').forEach((el, i) => el.style.setProperty('--i', i));
  $$('[data-stagger]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));

  /* ── word-by-word blur-to-focus headings ── */
  $$('[data-reveal-text]').forEach((el) => {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const nodes = [...el.childNodes];
    el.textContent = '';
    let i = 0;
    const wrap = (content) => {
      const w = document.createElement('span');
      w.className = 'rw';
      w.setAttribute('aria-hidden', 'true');
      const s = document.createElement('span');
      if (typeof content === 'string') s.textContent = content;
      else s.appendChild(content);
      s.style.setProperty('--i', i++);
      w.appendChild(s);
      el.appendChild(w);
    };
    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) el.appendChild(document.createTextNode(' '));
          else wrap(part);
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        // keep an <em> together, but let each of its words rise on its own
        const words = node.textContent.split(/(\s+)/);
        if (words.length === 1) wrap(node);
        else
          words.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) el.appendChild(document.createTextNode(' '));
            else {
              const clone = node.cloneNode(false);
              clone.textContent = part;
              wrap(clone);
            }
          });
      }
    });
    el.setAttribute('aria-label', label);
  });

  /* ── reveal on scroll ── */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.12 },
  );
  $$('[data-fx], [data-reveal-text], [data-stagger]').forEach((el) => io.observe(el));

  /* ── counters ── */
  const format = (n) => Math.round(n).toLocaleString('en-IN');
  const co = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        const el = e.target;
        const target = Number(el.dataset.count);
        if (reduced || !target) return;
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / 1600);
          el.textContent = format(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    },
    { threshold: 0.6 },
  );
  $$('[data-count]').forEach((el) => co.observe(el));

  /* ═══ Opening titles ═══ */
  const opening = $('.opening');
  const BEATS = [
    [300, 1], // studio card
    [1900, 2], // ARCHANA
    [2700, 3], // PRASAD
    [3400, 4], // portrait
    [4300, 5], // role
    [5000, 6], // ▶ Enter
  ];
  let beatTimers = [];
  let lastFocus = null;

  const enter = () => requestAnimationFrame(() => root.classList.add('entered'));

  const runOpening = () => {
    beatTimers.forEach(clearTimeout);
    beatTimers = [];
    opening.hidden = false;
    opening.className = 'opening';
    root.classList.remove('intro-seen', 'entered');
    root.classList.add('op-lock');
    // the opening always hands over to the top of the billboard
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    void opening.offsetWidth;
    if (reduced) {
      opening.classList.add('b1', 'b2', 'b3', 'b4', 'b5', 'b6');
      $('.op-play').focus({ preventScroll: true });
      return;
    }
    BEATS.forEach(([at, beat]) =>
      beatTimers.push(
        window.setTimeout(() => {
          opening.classList.add(`b${beat}`);
          if (beat === 6) $('.op-play').focus({ preventScroll: true });
        }, at),
      ),
    );
  };

  const closeOpening = () => {
    if (!root.classList.contains('op-lock')) return;
    beatTimers.forEach(clearTimeout);
    beatTimers = [];
    opening.classList.add('op-exit');
    root.classList.remove('op-lock');
    store.set('ap-opening', '1');
    window.setTimeout(() => {
      opening.hidden = true;
    }, 900);
    enter();
  };

  $$('[data-op-enter]').forEach((b) => b.addEventListener('click', closeOpening));
  $('[data-replay-opening]')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    runOpening();
  });

  if (root.classList.contains('intro-seen')) {
    opening.hidden = true;
    enter();
  } else {
    runOpening();
  }

  /* ═══ Header: hide on scroll down, show on scroll up ═══ */
  const header = $('[data-header]');
  let lastY = window.scrollY;

  /* ═══ Billboard: scroll parallax + pointer parallax ═══ */
  const hero = $('[data-hero]');
  const heroPortrait = $('[data-hero-portrait]');
  const heroTilt = $('[data-hero-tilt]');
  const heroCopy = $('[data-hero-copy]');
  const whiteout = $('[data-hero-whiteout]');
  const heroGlow = $('[data-hero-glow]');
  const chips = $$('.chip');
  let mx = 0;
  let my = 0;
  let px = 0;
  let py = 0;
  let heroVisible = true;
  let heroRaf = 0;
  let lastHeroKey = '';

  if (fine && !reduced) {
    hero.addEventListener('pointermove', (e) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      if (!heroRaf) heroRaf = requestAnimationFrame(heroFrame);
    });
  }

  const heroFrame = () => {
    heroRaf = 0;
    if (reduced) return;
    const p = clamp(window.scrollY / hero.offsetHeight);
    px += (mx - px) * 0.06;
    py += (my - py) * 0.06;
    if (Math.abs(mx - px) < 0.001) px = mx;
    if (Math.abs(my - py) < 0.001) py = my;
    const key = `${p.toFixed(4)}|${px.toFixed(4)}|${py.toFixed(4)}`;
    if (key === lastHeroKey) {
      heroRaf = 0;
      return;
    }
    lastHeroKey = key;
    const fade = clamp(1 - p / 0.75);
    heroPortrait.style.transform = `translate3d(0, ${p * 18}%, 0) scale(${1 + 0.12 * p})`;
    heroPortrait.style.opacity = fade;
    heroCopy.style.transform = `translate3d(0, ${-30 * p}%, 0)`;
    heroCopy.style.opacity = fade;
    whiteout.style.opacity = clamp((p - 0.35) / 0.65);
    heroTilt.style.transform = `perspective(1200px) translateX(${px * 10}px) rotateY(${px * 4}deg) rotateX(${-py * 3}deg)`;
    chips.forEach((c) => {
      const d = Number(c.dataset.depth);
      c.style.transform = `translate3d(${-px * 18 * d}px, ${-py * 12 * d}px, 0)`;
    });
    heroGlow.style.transform = `translateX(${px * 6}%)`;
    if (heroVisible) heroRaf = requestAnimationFrame(heroFrame);
  };
  new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
    if (heroVisible && !heroRaf) heroRaf = requestAnimationFrame(heroFrame);
  }).observe(hero);

  /* ═══ Continue exploring: watch progress per section ═══ */
  const tracked = ['about', 'seasons', 'occasions', 'values', 'contact'];
  let watched = {};
  try {
    watched = JSON.parse(store.get('ap-watch') || '{}');
  } catch (e) {}
  const epCards = $$('.ep-card');
  const paintProgress = () => {
    epCards.forEach((card) => {
      const p = watched[card.dataset.track] || 0;
      card.querySelector('.ep-bar > span').style.setProperty('--p', Math.max(0.04, p).toFixed(3));
    });
  };
  const measureProgress = () => {
    let changed = false;
    const vh = window.innerHeight;
    tracked.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.6 - r.top) / r.height);
      if (p > (watched[id] || 0) + 0.01) {
        watched[id] = p > 0.97 ? 1 : p;
        changed = true;
      }
    });
    if (changed) {
      paintProgress();
      store.set('ap-watch', JSON.stringify(watched));
    }
  };
  paintProgress();

  if (fine) {
    const rail = $('[data-continue]');
    const setHover = (h) => {
      epCards.forEach((c, i) => {
        c.style.setProperty('--shift', h === null || i === h ? '0px' : i < h ? '-14px' : '14px');
        c.style.setProperty('--sc', i === h && !reduced ? 1.08 : 1);
        c.classList.toggle('is-hover', i === h);
      });
    };
    epCards.forEach((c, i) => {
      c.addEventListener('mouseenter', () => setHover(i));
      c.addEventListener('focus', () => setHover(i));
      c.addEventListener('blur', () => setHover(null));
    });
    rail.addEventListener('mouseleave', () => setHover(null));
  }

  /* ═══ Seasons ═══ */
  const tabs = $$('.season-tab');
  const panels = $$('.season');
  const pill = $('.season-pill');
  let active = 0;
  let visible = 0;
  let swapTimer = 0;

  const movePill = () => {
    const t = tabs[active];
    if (!t || !pill) return;
    pill.style.width = `${t.offsetWidth}px`;
    pill.style.height = `${t.offsetHeight}px`;
    pill.style.transform = `translate(${t.offsetLeft}px, ${t.offsetTop}px)`;
  };

  const show = (i) => {
    panels.forEach((p, j) => {
      p.hidden = j !== i;
      p.classList.remove('leaving', 'entering', 'is-active');
    });
    const nu = panels[i];
    void nu.offsetWidth;
    nu.classList.add('is-active');
    if (!reduced) nu.classList.add('entering');
    visible = i;
    updateRails();
  };

  const selectSeason = (i, focus) => {
    if (i < 0 || i >= tabs.length) return;
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', String(j === i));
      t.tabIndex = j === i ? 0 : -1;
    });
    if (focus) tabs[i].focus();
    tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    active = i;
    movePill();
    clearTimeout(swapTimer);
    if (i === visible && !panels[i].classList.contains('leaving')) return;
    if (reduced) {
      show(i);
      return;
    }
    panels.forEach((p, j) => {
      if (j !== visible) {
        p.hidden = true;
        p.classList.remove('leaving', 'entering');
      }
    });
    panels[visible].classList.remove('entering');
    panels[visible].classList.add('leaving');
    swapTimer = window.setTimeout(() => show(i), 280);
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectSeason(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') selectSeason((i + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') selectSeason((i - 1 + tabs.length) % tabs.length, true);
    });
  });

  // play the first season's episodes in as it scrolls into view
  const firstSeason = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      firstSeason.disconnect();
      if (reduced) return;
      const p = panels[visible];
      p.classList.remove('entering');
      void p.offsetWidth;
      p.classList.add('entering');
    },
    { threshold: 0.2 },
  );
  if (panels[0]) firstSeason.observe(panels[0].querySelector('.episodes') || panels[0]);

  // Continue cards that point at a season select it on the way
  $$('.ep-card[data-season]').forEach((c) => c.addEventListener('click', () => selectSeason(Number(c.dataset.season))));

  /* ═══ Rails: arrow buttons ═══ */
  const railWraps = $$('.rail-wrap');
  function updateRails() {
    railWraps.forEach((w) => {
      const r = w.querySelector('[data-rail]');
      if (!r) return;
      w.classList.toggle('can-prev', r.scrollLeft > 4);
      w.classList.toggle('can-next', r.scrollLeft < r.scrollWidth - r.clientWidth - 4);
    });
  }
  railWraps.forEach((w) => {
    const r = w.querySelector('[data-rail]');
    if (!r) return;
    const by = (dir) => r.scrollBy({ left: dir * r.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
    w.querySelector('[data-rail-prev]')?.addEventListener('click', () => by(-1));
    w.querySelector('[data-rail-next]')?.addEventListener('click', () => by(1));
    r.addEventListener('scroll', updateRails, { passive: true });
  });

  /* ═══ Finale: TO BE CONTINUED… comes into focus ═══ */
  const finale = $('[data-finale]');
  const finaleTitle = $('[data-finale-title]');
  const paintFinale = () => {
    if (reduced || !finale) return;
    const r = finale.getBoundingClientRect();
    const vh = window.innerHeight;
    if (r.top > vh || r.bottom < 0) return;
    const p = clamp((vh - r.top) / (vh * 0.8));
    finaleTitle.style.letterSpacing = `${(0.6 - 0.58 * p).toFixed(3)}em`;
    finaleTitle.style.filter = `blur(${(16 * (1 - p)).toFixed(1)}px)`;
    finaleTitle.style.opacity = clamp((p - 0.1) / 0.8).toFixed(3);
  };

  /* ═══ Extra motion ═══ */

  // scroll progress bar
  const progressBar = $('[data-progress]');
  const paintScrollBar = () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? clamp(window.scrollY / max).toFixed(4) : 0})`;
  };

  // ribbons: an endless loop whose speed and direction follow the scroll
  const ribbons = [];
  $$('[data-ribbon]').forEach((rb) => {
    const track = $('.ribbon-track', rb);
    const group = $('.ribbon-group', rb);
    if (!track || !group) return;
    const items = [...group.children].map((n) => n.cloneNode(true));
    let guard = 0;
    while (group.scrollWidth < window.innerWidth * 1.2 && guard++ < 6) items.forEach((n) => group.appendChild(n.cloneNode(true)));
    track.appendChild(group.cloneNode(true));
    if (reduced) return;
    const dir = rb.hasAttribute('data-reverse') ? -1 : 1;
    const anim = track.animate(
      dir > 0
        ? [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }]
        : [{ transform: 'translateX(-50%)' }, { transform: 'translateX(0)' }],
      // a very long finite loop started in the middle, so it can also run backwards
      { duration: (group.scrollWidth / 70) * 1000, iterations: 200000 },
    );
    anim.pause();
    anim.currentTime = ((group.scrollWidth / 70) * 1000) * 100000;
    const r = { anim, rate: 1, visible: false };
    ribbons.push(r);
    new IntersectionObserver(([e]) => {
      r.visible = e.isIntersecting;
      rb.classList.toggle('live', r.visible);
      if (r.visible) anim.play();
      else anim.pause();
    }).observe(rb);
  });
  let ribbonY = window.scrollY;
  let ribbonBoost = 0;
  let ribbonDir = 1;
  let ribbonRaf = 0;
  const ribbonFrame = () => {
    ribbonBoost *= 0.92;
    const target = ribbonDir * (1 + ribbonBoost);
    let moving = false;
    ribbons.forEach((r) => {
      if (!r.visible) return;
      r.rate += (target - r.rate) * 0.12;
      if (Math.abs(target - r.rate) > 0.01 || ribbonBoost > 0.02) moving = true;
      r.anim.playbackRate = r.rate;
    });
    ribbonRaf = moving ? requestAnimationFrame(ribbonFrame) : 0;
  };
  const kickRibbons = () => {
    const y = window.scrollY;
    const dy = y - ribbonY;
    ribbonY = y;
    if (!ribbons.length || !dy) return;
    ribbonDir = dy > 0 ? 1 : -1;
    ribbonBoost = Math.min(5, ribbonBoost + Math.abs(dy) / 30);
    if (!ribbonRaf) ribbonRaf = requestAnimationFrame(ribbonFrame);
  };

  // photos open like a curtain, then drift slowly while on screen
  const wipeGroups = [
    ['.top-rail', '.top-poster > img'],
    ['.episodes', '.episode-poster > .poster.photo > img'],
    ['[data-continue]', '.ep-frame > .poster > img:not(.poster-cutout):not(.poster-brand)'],
  ];
  const wipes = [];
  wipeGroups.forEach(([rail, sel]) => {
    $$(rail).forEach((r) => {
      $$(sel, r).forEach((img, i) => {
        img.classList.add('wipe');
        if (!img.closest('.soft')) img.classList.add('drift');
        img.style.setProperty('--wd', `${Math.min(i, 6) * 0.09}s`);
        wipes.push(img);
      });
    });
  });
  if (!reduced) {
    const wio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          // watch the frame: a fully clipped photo never counts as visible
          const img = e.target.querySelector(':scope > img.wipe');
          if (!img) return;
          if (e.isIntersecting) img.classList.add('in', 'on-screen');
          else img.classList.remove('on-screen');
        });
      },
      { threshold: 0.2 },
    );
    wipes.forEach((w) => wio.observe(w.parentElement));
  } else wipes.forEach((w) => w.classList.add('in'));

  // continue cards catch the light one after another
  $$('.ep-frame > .poster').forEach((p, i) => p.style.setProperty('--sd', `${i * 0.9}s`));

  // Top 8 numbers fill with gold in turn
  const nio = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        nio.unobserve(e.target);
      });
    },
    { threshold: 0.4 },
  );
  $$('.top-num').forEach((n, i) => {
    n.style.setProperty('--nd', `${(i % 4) * 0.12 + 0.2}s`);
    nio.observe(n);
  });

  // a trail of gold sparkles behind the pointer
  if (fine && !reduced) {
    const pool = Array.from({ length: 22 }, () => {
      const sp = document.createElement('span');
      sp.className = 'spark';
      sp.setAttribute('aria-hidden', 'true');
      document.body.appendChild(sp);
      return sp;
    });
    let next = 0;
    let lastT = 0;
    let lx = 0;
    let ly = 0;
    window.addEventListener(
      'pointermove',
      (e) => {
        const now = performance.now();
        if (now - lastT < 32 || Math.hypot(e.clientX - lx, e.clientY - ly) < 12) return;
        if (root.classList.contains('op-lock') || root.classList.contains('reel-lock')) return;
        lastT = now;
        lx = e.clientX;
        ly = e.clientY;
        const sp = pool[next];
        next = (next + 1) % pool.length;
        const dx = (Math.random() - 0.5) * 40;
        const dy = 18 + Math.random() * 30;
        const sc = 0.6 + Math.random() * 0.9;
        sp.animate(
          [
            { transform: `translate(${lx}px, ${ly}px) scale(${sc}) rotate(0deg)`, opacity: 1 },
            { transform: `translate(${lx + dx}px, ${ly + dy}px) scale(0) rotate(160deg)`, opacity: 0 },
          ],
          { duration: 650 + Math.random() * 450, easing: 'cubic-bezier(.2,.7,.3,1)' },
        );
      },
      { passive: true },
    );
  }

  /* ═══ One scroll loop ═══ */
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 20);
    if (y > 160 && y > lastY + 4) header.classList.add('hidden-up');
    else if (y < lastY - 4 || y <= 160) header.classList.remove('hidden-up');
    lastY = y;
    measureProgress();
    paintFinale();
    paintScrollBar();
    kickRibbons();
    if (heroVisible && !heroRaf) heroRaf = requestAnimationFrame(heroFrame);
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
  window.addEventListener('resize', () => {
    movePill();
    updateRails();
  });
  onScroll();
  movePill();
  updateRails();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    movePill();
    updateRails();
  });

  /* ═══ Tilt with glare ═══ */
  if (fine && !reduced) {
    $$('[data-tilt]').forEach((el) => {
      const max = Number(el.dataset.tilt) || 6;
      const glare = document.createElement('span');
      glare.className = 'tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      el.appendChild(glare);
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.transition = 'transform 0.12s linear';
        el.style.transitionDelay = '0s';
        el.style.transform = `perspective(1000px) rotateX(${((0.5 - y) * 2 * max).toFixed(2)}deg) rotateY(${((x - 0.5) * 2 * max).toFixed(2)}deg)`;
        glare.style.opacity = '1';
        glare.style.background = `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255,255,255,0.7), transparent 55%)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = '';
        glare.style.opacity = '0';
      });
    });
  }

  /* ═══ Magnetic buttons ═══ */
  if (fine && !reduced) {
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.35;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ═══ Custom cursor ═══ */
  if (fine && !reduced) {
    const cursor = $('.cursor');
    const label = $('.cursor-label');
    const LABELS = { view: 'VIEW', play: '▶', link: '↗', drag: '↔', close: '✕' };
    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let raf = 0;
    root.classList.add('has-cursor');
    const loop = () => {
      cx += (tx - cx) * 0.35;
      cy += (ty - cy) * 0.35;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX;
        ty = e.clientY;
        cursor.classList.add('is-visible');
        const t = e.target instanceof Element ? e.target : null;
        const tagged = t && t.closest('[data-cursor]');
        const mode = tagged ? tagged.dataset.cursor : null;
        cursor.classList.toggle('is-label', !!mode);
        cursor.classList.toggle('is-link', !mode && !!(t && t.closest('a, button, [role="tab"]')));
        if (mode) label.textContent = LABELS[mode] || '';
        if (!raf) raf = requestAnimationFrame(loop);
      },
      { passive: true },
    );
    document.documentElement.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  }

  /* ═══ Gold dust particles ═══ */
  if (!reduced) {
    $$('canvas[data-particles]').forEach((canvas) => {
      const ctx = canvas.getContext && canvas.getContext('2d');
      if (!ctx) return;
      const count = Number(canvas.dataset.particles) || 40;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = 0;
      let h = 0;
      const resize = () => {
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
      const dots = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 1.7 + 0.4,
        vx: (Math.random() - 0.5) * 0.00012,
        vy: -Math.random() * 0.00028 - 0.00006,
        a: Math.random() * 0.55 + 0.25,
        tw: Math.random() * Math.PI * 2,
        rose: Math.random() < 0.22,
      }));
      let raf = 0;
      let running = false;
      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min(50, now - last);
        last = now;
        ctx.clearRect(0, 0, w, h);
        for (const d of dots) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.tw += dt * 0.002;
          if (d.y < -0.02) {
            d.y = 1.02;
            d.x = Math.random();
          }
          if (d.x < -0.02) d.x = 1.02;
          if (d.x > 1.02) d.x = -0.02;
          const alpha = d.a * (0.6 + 0.4 * Math.sin(d.tw));
          ctx.beginPath();
          ctx.fillStyle = d.rose ? `rgba(196,110,140,${alpha.toFixed(3)})` : `rgba(176,138,69,${alpha.toFixed(3)})`;
          ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
        raf = requestAnimationFrame(tick);
      };
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !running) {
          running = true;
          last = performance.now();
          raf = requestAnimationFrame(tick);
        } else if (!e.isIntersecting && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      }).observe(canvas);
    });
  }

  /* ═══ ▶ Play Intro: highlight reel ═══ */
  const WA = 'https://wa.me/916382647949?text=Hello%20Archana%20ma%E2%80%99am%2C%20I%20would%20like%20to%20connect%20with%20you.';
  const SLIDES = [
    { kicker: 'Starring', title: 'Archana Prasad', lines: ['Managing Director', 'SASA Digitals · SASA Party Hall · SASA Events, coming soon'], chips: ['Valasaravakkam, Chennai'] },
    {
      kicker: 'Season 01',
      title: 'SASA Digitals',
      lines: ['Websites, social media and advertising under one roof.', 'Meta Ads · Google Ads · Lead generation · Monthly reports'],
      chips: ['Branding', 'Social media', 'Ads', 'Free website audit'],
    },
    {
      kicker: 'Season 02',
      title: 'SASA Party Hall',
      lines: ['3,800 sq. ft. of celebration space in Valasaravakkam.', '2,000 sq. ft. banquet hall · 800 sq. ft. open balcony · 1,000 sq. ft. dining hall'],
      chips: ['Fully air-conditioned', 'Themed stage', 'Catering support'],
    },
    {
      kicker: 'Top Occasions',
      title: 'Every Celebration',
      lines: ['Weddings, receptions and engagements.', 'Birthdays, baby showers, naming ceremonies, anniversaries and corporate meetings.'],
    },
    { kicker: 'Coming Soon', title: 'SASA Events', lines: ['The next chapter of the SASA family is in production.'] },
    { kicker: 'The Next Episode', title: 'Let’s Talk', lines: ['Call or WhatsApp 63826 47949.', 'sasapartyhallofficial@gmail.com'], cta: { label: 'Message on WhatsApp', href: WA } },
  ];
  const reel = $('.reel');
  const stage = $('.reel-stage');
  const bars = $('.reel-bars');
  const pauseBtn = $('[data-reel-pause]');
  const DUR = 5200;
  let slide = 0;
  let reelOpen = false;
  bars.innerHTML = SLIDES.map(() => '<span><i></i></span>').join('');
  bars.style.setProperty('--dur', `${DUR}ms`);
  const barEls = [...bars.children];

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  const renderSlide = () => {
    const s = SLIDES[slide];
    barEls.forEach((b, j) => {
      b.className = j < slide ? 'done' : '';
      const i = b.firstChild;
      i.style.animation = 'none';
      void i.offsetWidth;
      i.style.animation = '';
    });
    barEls[slide].className = 'active';
    const wrap = el('div', 'reel-slide');
    const k = el('p', 'kicker');
    k.appendChild(el('span'));
    k.appendChild(document.createTextNode(s.kicker));
    wrap.appendChild(k);
    wrap.appendChild(el('h2', 'reel-title', s.title));
    const lines = el('div', 'reel-lines');
    s.lines.forEach((l) => lines.appendChild(el('p', '', l)));
    wrap.appendChild(lines);
    if (s.chips) {
      const c = el('div', 'reel-chips');
      s.chips.forEach((t) => c.appendChild(el('span', '', t)));
      wrap.appendChild(c);
    }
    if (s.cta) {
      const a = el('a', 'btn btn-ink', `▶  ${s.cta.label}`);
      a.href = s.cta.href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.dataset.cursor = 'play';
      wrap.appendChild(a);
    }
    stage.replaceChildren(wrap);
  };

  const next = () => {
    if (slide < SLIDES.length - 1) {
      slide += 1;
      renderSlide();
    } else closeReel();
  };
  const prev = () => {
    slide = Math.max(0, slide - 1);
    renderSlide();
  };
  const setPaused = (on) => {
    reel.classList.toggle('paused', on);
    pauseBtn.textContent = on ? '▶' : '❚❚';
    pauseBtn.setAttribute('aria-label', on ? 'Play' : 'Pause');
  };

  barEls.forEach((b) =>
    b.firstChild.addEventListener('animationend', () => {
      if (reelOpen && b.classList.contains('active')) next();
    }),
  );

  const openReel = () => {
    if (reelOpen) return;
    reelOpen = true;
    lastFocus = document.activeElement;
    slide = 0;
    setPaused(false);
    reel.hidden = false;
    root.classList.add('reel-lock');
    renderSlide();
    requestAnimationFrame(() => reel.classList.add('open'));
    $('[data-reel-close]').focus({ preventScroll: true });
  };
  function closeReel() {
    if (!reelOpen) return;
    reelOpen = false;
    reel.classList.remove('open');
    root.classList.remove('reel-lock');
    window.setTimeout(() => {
      if (!reelOpen) reel.hidden = true;
    }, 400);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  $$('[data-play-intro]').forEach((b) => b.addEventListener('click', openReel));
  $$('[data-reel-next]').forEach((b) => b.addEventListener('click', next));
  $$('[data-reel-prev]').forEach((b) => b.addEventListener('click', prev));
  $('[data-reel-close]').addEventListener('click', closeReel);
  pauseBtn.addEventListener('click', () => setPaused(!reel.classList.contains('paused')));

  /* ═══ Keys ═══ */
  document.addEventListener('keydown', (e) => {
    if (root.classList.contains('op-lock')) {
      if (e.key === 'Escape' || (e.key === 'Enter' && !e.target.closest?.('button'))) closeOpening();
      return;
    }
    if (!reelOpen) return;
    if (e.key === 'Escape') closeReel();
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key === ' ') {
      e.preventDefault();
      setPaused(!reel.classList.contains('paused'));
    }
  });

  const year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
