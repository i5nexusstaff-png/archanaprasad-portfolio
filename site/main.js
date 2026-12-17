// Archana Prasad: portfolio.
// Welcome screen, hero parallax, card rails, venture tabs and the quick overview slideshow.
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
  $$('[data-stagger], [data-fx="deal"]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));

  /* ── the name, letter by letter: the font's weight is the animation ── */
  const heroName = $('.hero-name');
  let letters = [];
  $$(':scope > span', heroName).forEach((line) => {
    const chars = [...line.textContent.trim()];
    line.textContent = '';
    chars.forEach((c) => {
      const s = document.createElement('span');
      s.className = 'lt';
      s.textContent = c;
      s.style.setProperty('--i', letters.length);
      line.appendChild(s);
      letters.push(s);
    });
  });
  // once settled, letters near the pointer grow heavier; each keeps its own width, so nothing shifts
  const wakeName = () => {
    if (!fine || reduced || heroName.classList.contains('live')) return;
    const em = parseFloat(getComputedStyle(heroName).fontSize);
    const widths = letters.map((l) => l.getBoundingClientRect().width / em);
    letters.forEach((l, i) => {
      l.style.width = `${widths[i].toFixed(4)}em`;
    });
    heroName.classList.add('live');
    let raf = 0;
    let mx = 0;
    let my = 0;
    const weigh = () => {
      raf = 0;
      const boxes = letters.map((l) => l.getBoundingClientRect());
      const reach = boxes[0].height * 1.5;
      letters.forEach((l, i) => {
        const b = boxes[i];
        const d = Math.hypot(mx - (b.left + b.width / 2), my - (b.top + b.height / 2));
        l.style.setProperty('--w', Math.round(500 + 220 * Math.pow(clamp(1 - d / reach), 1.5)));
      });
    };
    $('[data-hero]').addEventListener(
      'pointermove',
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!raf) raf = requestAnimationFrame(weigh);
      },
      { passive: true },
    );
    $('[data-hero]').addEventListener('pointerleave', () => letters.forEach((l) => l.style.setProperty('--w', 500)));
  };

  /* ── headings, word by word ── */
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
      } else if (node.nodeName === 'BR') {
        el.appendChild(node);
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

  /* ── looping effects run only while their section is on screen ── */
  const live = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)));
  $$('[data-live]').forEach((el) => live.observe(el));

  /* ── the menu marks the section being read ── */
  const navLinks = $$('.nav a');
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const a = navLinks.find((l) => l.hash === `#${e.target.id}`);
        if (!a) return;
        if (e.isIntersecting) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    },
    { rootMargin: '-45% 0px -54% 0px' },
  );
  navLinks.forEach((l) => {
    const t = document.getElementById(l.hash.slice(1));
    if (t) spy.observe(t);
  });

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
    [100, 1], // studio card
    [800, 2], // Archana
    [1300, 3], // Prasad
    [1500, 4], // portrait
    [2100, 5], // role
    [2400, 6], // Enter
  ];
  let beatTimers = [];
  let lastFocus = null;

  const enter = () =>
    requestAnimationFrame(() => {
      root.classList.add('entered');
      window.setTimeout(() => document.fonts.ready.then(wakeName), 2300);
    });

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
  const heroCopy = $('[data-hero-copy]');
  const whiteout = $('[data-hero-whiteout]');
  let heroVisible = true;
  let heroRaf = 0;
  let lastHeroKey = '';

  const heroFrame = () => {
    heroRaf = 0;
    if (reduced) return;
    const p = clamp(window.scrollY / hero.offsetHeight);
    const key = p.toFixed(4);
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
    if (heroVisible) heroRaf = requestAnimationFrame(heroFrame);
  };
  new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
    if (heroVisible && !heroRaf) heroRaf = requestAnimationFrame(heroFrame);
  }).observe(hero);

  // arch and portrait drift apart slightly with the pointer, for depth
  if (fine && !reduced) {
    const inner = $('.hero-portrait-inner');
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const ease = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      inner.style.setProperty('--px', x.toFixed(3));
      inner.style.setProperty('--py', y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.004 ? requestAnimationFrame(ease) : 0;
    };
    hero.addEventListener(
      'pointermove',
      (e) => {
        tx = (e.clientX / window.innerWidth) * 2 - 1;
        ty = (e.clientY / window.innerHeight) * 2 - 1;
        if (!raf) raf = requestAnimationFrame(ease);
      },
      { passive: true },
    );
    // light follows the pointer across the SASA Way cards
    $$('.value').forEach((v) =>
      v.addEventListener(
        'pointermove',
        (e) => {
          const b = v.getBoundingClientRect();
          v.style.setProperty('--mx', `${e.clientX - b.left}px`);
          v.style.setProperty('--my', `${e.clientY - b.top}px`);
        },
        { passive: true },
      ),
    );
  }

  /* ═══ Explore cards ═══ */
  const epCards = $$('.ep-card');
  if (fine) {
    const rail = $('[data-continue]');
    const setHover = (h) => {
      epCards.forEach((c, i) => {
        c.style.setProperty('--shift', h === null || i === h ? '0px' : i < h ? '-5px' : '5px');
        c.style.setProperty('--sc', i === h && !reduced ? 1.03 : 1);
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

  /* ═══ Scroll-linked type ═══ */
  const finaleTitle = $('[data-finale-title]');
  const statement = $('.statement');
  const words = $$('.statement .rw > span');
  const paintType = () => {
    if (reduced) return;
    const vh = window.innerHeight;
    // the statement lights up one word at a time
    const s = statement.getBoundingClientRect();
    if (s.top < vh && s.bottom > 0) {
      const p = clamp((vh * 0.88 - s.top) / (vh * 0.42 + s.height)) * (words.length + 1);
      words.forEach((w, i) => w.style.setProperty('--lit', clamp(p - i).toFixed(2)));
    }
    // the closing title gains weight as it arrives
    const f = finaleTitle.getBoundingClientRect();
    if (f.top < vh && f.bottom > 0) finaleTitle.style.fontWeight = Math.round(100 + 400 * clamp((vh - f.top) / (vh * 0.5)));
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
    const r = { rb, anim, rate: 1, visible: false };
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
      r.rb.style.setProperty('--lean', `${(-ribbonDir * ribbonBoost * 2.6).toFixed(2)}deg`);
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

  // photos open upward once as their rail arrives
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
          if (e.isIntersecting) {
            img.classList.add('in');
            wio.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    wipes.forEach((w) => wio.observe(w.parentElement));
  } else wipes.forEach((w) => w.classList.add('in'));

  /* ═══ Buttons: the fill starts where the pointer enters, and drains where it leaves ═══ */
  if (fine) {
    const mark = (e) => {
      const b = e.target instanceof Element && e.target.closest('.btn, .pill, .nav-play, .op-play, .btn-round');
      if (!b || b.contains(e.relatedTarget)) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', `${e.clientX - r.left}px`);
      b.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointerover', mark, { passive: true });
    document.addEventListener('pointerout', mark, { passive: true });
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
    paintType();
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

  /* ═══ ▶ Play Intro: highlight reel ═══ */
  const WA = 'https://wa.me/916382647949?text=Hello%20Archana%20ma%E2%80%99am%2C%20I%20would%20like%20to%20connect%20with%20you.';
  const SLIDES = [
    { kicker: 'About', title: 'Archana Prasad', lines: ['Managing Director', 'SASA Digitals · SASA Party Hall · SASA Events, coming soon'], chips: ['Valasaravakkam, Chennai'] },
    {
      kicker: 'Digital agency',
      title: 'SASA Digitals',
      lines: ['Websites, social media and advertising under one roof.', 'Meta Ads · Google Ads · Lead generation · Monthly reports'],
      chips: ['Branding', 'Social media', 'Ads', 'Free website audit'],
    },
    {
      kicker: 'Event venue',
      title: 'SASA Party Hall',
      lines: ['3,800 sq. ft. of celebration space in Valasaravakkam.', '2,000 sq. ft. banquet hall · 800 sq. ft. open balcony · 1,000 sq. ft. dining hall'],
      chips: ['Fully air-conditioned', 'Themed stage', 'Catering support'],
    },
    {
      kicker: 'Occasions',
      title: 'Every Celebration',
      lines: ['Weddings, receptions and engagements.', 'Birthdays, baby showers, naming ceremonies, anniversaries and corporate meetings.'],
    },
    { kicker: 'Coming soon', title: 'SASA Events', lines: ['The next venture from the SASA family is on its way.'] },
    { kicker: 'Contact', title: 'Get in Touch', lines: ['Call or WhatsApp 63826 47949.', 'sasapartyhallofficial@gmail.com'], cta: { label: 'Message on WhatsApp', href: WA } },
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
      const a = el('a', 'btn btn-ink', s.cta.label);
      a.href = s.cta.href;
      a.target = '_blank';
      a.rel = 'noopener';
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
