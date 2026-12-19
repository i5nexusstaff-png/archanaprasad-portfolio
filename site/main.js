// Archana Prasad: portfolio.
// Intro, studio light, scroll-linked sections, services, menu and the quick overview slideshow.
(() => {
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = motion.matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const setVar = (el, k, v) => el.style.setProperty(k, v);

  const header = $('[data-header]');
  const main = $('#main');
  const hero = $('[data-hero]');

  /* ═══ Text prepared for motion ═══ */
  const splitWords = (el, build) => {
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    const line = document.createElement('span');
    line.setAttribute('aria-hidden', 'true');
    text.split(' ').forEach((word, i) => {
      if (i) line.append(' ');
      line.append(build(word, i));
    });
    const spoken = document.createElement('span');
    spoken.className = 'spoken';
    spoken.textContent = text;
    el.replaceChildren(spoken, line);
    return line;
  };
  const span = (text, cls) => {
    const s = document.createElement('span');
    if (cls) s.className = cls;
    if (text) s.textContent = text;
    return s;
  };
  // headings rise word by word
  $$('[data-words]').forEach((el) =>
    splitWords(el, (word, i) => {
      const w = span('', 'w');
      const s = span(word);
      setVar(s, '--i', i);
      w.append(s);
      return w;
    }),
  );
  // the introduction lights up as it is read
  const readers = $$('[data-read]').map((el) => ({ el, words: [...splitWords(el, (word) => span(word)).children] }));

  /* ═══ One-time reveals ═══ */
  const once = (selector, cls, options) => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add(cls);
        io.unobserve(e.target);
      });
    }, options);
    $$(selector).forEach((el) => io.observe(el));
  };
  once('[data-words], [data-in]', 'in', { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  once('.lit', 'on', { threshold: 0.25 });
  once('.zari', 'in');
  once('.section-head', 'drawn', { threshold: 0.5 });
  $$('[data-in] .tags, .ways').forEach((g) => [...g.children].forEach((c, i) => setVar(c, '--i', i)));

  /* ═══ Intro ═══ */
  const intro = $('[data-intro]');
  let introTimers = [];
  const lightUp = () => {
    hero.classList.remove('lit-up');
    void hero.offsetWidth;
    hero.classList.add('lit-up');
  };
  const endIntro = () => {
    if (intro.hidden || intro.classList.contains('lift')) return;
    introTimers.forEach(clearTimeout);
    intro.classList.add('lift');
    root.classList.remove('locked');
    introTimers = [setTimeout(lightUp, 250), setTimeout(() => (intro.hidden = true), 900)];
    try {
      sessionStorage.setItem('ap-opening', '1');
    } catch (e) {}
  };
  const playIntro = () => {
    introTimers.forEach(clearTimeout);
    window.scrollTo({ top: 0, behavior: 'instant' });
    hero.classList.remove('lit-up');
    intro.classList.remove('lift');
    intro.hidden = false;
    root.classList.add('locked');
    introTimers = [setTimeout(endIntro, 1650)];
  };
  // links straight to a section skip the intro
  if (reduced || root.classList.contains('intro-seen') || location.hash.length > 1) lightUp();
  else {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    playIntro();
  }
  intro.addEventListener('click', endIntro);
  document.addEventListener('keydown', endIntro);
  $('[data-replay]').addEventListener('click', () => {
    if (reduced) window.scrollTo(0, 0);
    else playIntro();
  });

  /* ═══ The studio light follows the pointer ═══ */
  if (fine && !reduced) {
    $$('[data-light]').forEach((room) => {
      let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
      const step = () => {
        x += (tx - x) * 0.06;
        y += (ty - y) * 0.06;
        setVar(room, '--lx', x.toFixed(3));
        setVar(room, '--ly', y.toFixed(3));
        raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.004 ? requestAnimationFrame(step) : 0;
      };
      const aim = (nx, ny) => {
        tx = nx;
        ty = ny;
        if (!raf) raf = requestAnimationFrame(step);
      };
      room.addEventListener('pointermove', (e) => aim((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
      room.addEventListener('pointerleave', () => aim(0, 0));
    });
  }

  /* ═══ Scroll-linked motion: read every position first, then write ═══ */
  const heroPortrait = $('[data-hero-portrait]');
  const heroCopy = $('[data-hero-copy]');
  const page = $('[data-page]');
  const card = $('[data-depth]');
  const aboutSide = $('.about-side');
  if (!reduced) {
    const ring = span('', 'about-ring');
    ring.setAttribute('aria-hidden', 'true');
    ring.append($('.contact .halo').cloneNode(true));
    aboutSide.append(ring);
  }
  const promises = $('.value-list');
  const values = $$('.value', promises);
  const bigName = $('[data-big-name]');
  const walk = $('[data-walk]');
  const track = $('[data-walk-track]');
  const walkBar = $('[data-walk-bar]');
  const walkWord = $('[data-walk-word]');
  const occs = $$('.occ', track);
  const wideLines = $$('[data-widen] > span');
  const contact = $('[data-contact]');
  const contactTitle = $('[data-contact-title]');
  const progress = $('[data-progress]');
  const waFloat = $('[data-float]');
  const zaris = $$('[data-zari]');
  /* ═══ The SASA Group: three archways rise from the floor, then open one at a time ═══ */
  const arches = (() => {
    const scene = $('[data-arches]');
    const list = $$('.arch', scene);
    const floor = $('.arch-floor', scene);
    const LAST = list.length - 1;
    // the scroll runs from -1 (all closed) to the last arch, then rests on it
    const RUN = LAST + 1.35;
    let on = false;
    let at = -1;
    let raf = 0;

    list.forEach((a, i) => {
      // company name, letter by letter
      const title = $('h3', a);
      const name = title.textContent;
      const line = span();
      line.setAttribute('aria-hidden', 'true');
      let n = 0;
      name.split(' ').forEach((word, w) => {
        if (w) line.append(' ');
        const box = span('', 'wd');
        [...word].forEach((ch) => {
          const l = document.createElement('i');
          l.textContent = ch;
          setVar(l, '--c', n++);
          box.append(l);
        });
        line.append(box);
      });
      title.replaceChildren(span(name, 'spoken'), line);
      $('.arch-open', a).addEventListener('click', () => {
        const start = scene.getBoundingClientRect().top + scrollY;
        window.scrollTo({ top: start + ((i + 1) / RUN) * (scene.offsetHeight - innerHeight), behavior: 'smooth' });
      });
    });

    const smooth = (t) => t * t * (3 - 2 * t);
    const step = () => {
      raf = 0;
      if (!on) return;
      const vh = innerHeight;
      const r = scene.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) return;
      const want = Math.min(LAST, -1 + clamp(-r.top / (r.height - vh)) * RUN);
      at += (want - at) * 0.13;
      if (Math.abs(want - at) < 0.0008) at = want;
      const come = (vh - r.top) / vh;
      setVar(floor, '--floor', smooth(clamp(come * 1.9 - 0.75)).toFixed(3));
      list.forEach((a, i) => {
        setVar(a, '--rise', smooth(clamp(come * 1.9 - 0.95 - i * 0.2)).toFixed(3));
        // each arch holds wide for a while, and trades width with its neighbour in between
        const w = smooth(clamp((1 - Math.abs(at - i)) * 1.6 - 0.3));
        setVar(a, '--w', w.toFixed(3));
        setVar(a, '--s', clamp(i - at, -1.5, 1.5).toFixed(3));
        a.classList.toggle('open', w > 0.62);
      });
      if (at !== want) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (on && !raf) raf = requestAnimationFrame(step);
    };
    addEventListener('scroll', wake, { passive: true });
    return {
      fit() {
        on = !reduced && innerHeight >= 540;
        scene.classList.toggle('arches-on', on);
        list.forEach((a) => ($('.arch-open', a).hidden = !on));
        wake();
      },
    };
  })();

  const archScene = $('[data-arches]');
  let walkLength = 0;
  const measure = () => {
    // a hero taller than the screen scrolls to its end before the page covers it
    setVar(root, '--hero-top', `${Math.min(0, innerHeight - hero.offsetHeight)}px`);
    const on = !reduced && innerWidth >= 900 && innerHeight >= 520;
    book.fit();
    arches.fit();
    walk.classList.toggle('walking', on);
    if (on) {
      track.scrollLeft = 0;
      walkLength = Math.max(0, track.scrollWidth - innerWidth);
      walk.style.height = `${innerHeight + walkLength}px`;
    } else {
      walkLength = 0;
      walk.style.height = '';
      track.style.transform = '';
      occs.forEach((o) => setVar(o, '--drift', 0));
    }
  };

  let lastY = scrollY;
  let greeted = false;
  const paint = () => {
    const vh = innerHeight;
    const vw = innerWidth;
    const y = scrollY;
    const top = (el) => el.getBoundingClientRect();
    const pageTop = top(page).top;
    const boxes = {
      card: top(card),
      walk: top(walk),
      arches: top(archScene),
      lines: wideLines.map(top),
      contact: top(contact),
      title: top(contactTitle),
      zaris: zaris.map(top),
      promises: top(promises),
      values: values.map(top),
      big: top(bigName),
      readers: readers.map((r) => top(r.el)),
    };
    const max = root.scrollHeight - vh;

    // header
    header.classList.toggle('solid', y > 40);
    if (!root.classList.contains('menu-open')) {
      if (y > 240 && y > lastY + 4) header.classList.add('away');
      else if (y < lastY - 4 || y <= 240) header.classList.remove('away');
    }
    lastY = y;
    progress.style.transform = `scaleX(${max > 0 ? clamp(y / max).toFixed(4) : 0})`;
    // out of the way while an archway, which has its own button, fills the screen
    const inArches = boxes.arches.top < vh * 0.4 && boxes.arches.bottom > vh * 0.8;
    const floating = pageTop < vh * 0.5 && boxes.contact.top > vh * 0.6 && !inArches;
    if (floating && !greeted) {
      // the first time, it introduces itself and then folds away
      greeted = true;
      setTimeout(() => waFloat.classList.add('open'), 500);
      setTimeout(() => waFloat.classList.remove('open'), 3600);
    }
    waFloat.classList.toggle('show', floating);

    if (reduced) return;

    // hero: she steps forward slightly while the page covers her
    if (pageTop > 0) {
      const p = clamp(1 - pageTop / vh);
      heroPortrait.style.transform = `scale(${(1 + p * 0.08).toFixed(4)})`;
      heroCopy.style.transform = `translate3d(0, ${(-p * 90).toFixed(1)}px, 0)`;
      heroCopy.style.opacity = clamp(1 - p * 1.25).toFixed(3);
      setVar(heroCopy, '--part', p.toFixed(3));
    }
    // about: the lens opens
    if (boxes.card.bottom > 0 && boxes.card.top < vh) {
      const p = clamp((vh * 0.96 - boxes.card.top) / (vh * 0.62));
      setVar(aboutSide, '--open', (p * p * (3 - 2 * p)).toFixed(3));
    }
    // about: portrait depth, words light as they are read
    if (boxes.card.bottom > 0 && boxes.card.top < vh) setVar(card, '--d', clamp((vh - boxes.card.top) / (vh + boxes.card.height)).toFixed(3));
    readers.forEach((r, n) => {
      const b = boxes.readers[n];
      if (b.bottom < 0 || b.top > vh * 1.1) return;
      const p = clamp((vh * 0.9 - b.top) / (vh * 0.36 + b.height)) * (r.words.length + 3);
      r.words.forEach((w, i) => setVar(w, '--lit', clamp((p - i) / 3).toFixed(2)));
    });
    // the woven border slides past
    boxes.zaris.forEach((b, i) => {
      if (b.bottom > 0 && b.top < vh) setVar(zaris[i], '--slide', (b.top * 0.35).toFixed(1));
    });
    // occasions: scrolling down walks along the hall
    if (walkLength && boxes.walk.top < vh && boxes.walk.bottom > 0) {
      const p = clamp(-boxes.walk.top / walkLength);
      track.style.transform = `translate3d(${(-p * walkLength).toFixed(1)}px, 0, 0)`;
      setVar(walkBar, '--walk', p.toFixed(4));
      setVar(walkWord, '--walk', p.toFixed(4));
      setVar(track, '--scrolled', `${(p * walkLength).toFixed(0)}px`);
      occs.forEach((o) => {
        const centre = o.offsetLeft + o.offsetWidth / 2 - p * walkLength;
        setVar(o, '--drift', (-clamp(centre / vw)).toFixed(3));
        setVar(o, '--turn', clamp(centre / vw - 0.5, -0.9, 0.9).toFixed(3));
      });
    }
    // the gold thread runs down, and the promise nearest the middle lights up
    if (boxes.promises.top < vh && boxes.promises.bottom > 0) {
      setVar(promises, '--run', clamp((vh * 0.58 - boxes.promises.top) / boxes.promises.height).toFixed(3));
      values.forEach((v, i) => {
        const b = boxes.values[i];
        v.classList.toggle('now', b.top <= vh * 0.56 && b.bottom > vh * 0.56);
      });
    }
    if (boxes.big.top < vh && boxes.big.bottom > 0) setVar(bigName, '--c', ease(clamp((vh - boxes.big.top) / (boxes.big.height + 130))).toFixed(3));
    // the closing words open to full width
    wideLines.forEach((l, i) => {
      const b = boxes.lines[i];
      if (b.bottom > -50 && b.top < vh + 50) setVar(l, '--wide', ease(clamp((vh * 1.02 - b.top) / (vh * 0.55))).toFixed(3));
    });
    if (boxes.contact.top < vh) {
      const p = ease(clamp((vh - boxes.title.top) / (vh * 0.62)));
      setVar(contactTitle, '--wide', p.toFixed(3));
      setVar(contact, '--on', (0.12 + p * 0.88).toFixed(3));
    }
  };
  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      paint();
    });
  };
  addEventListener('scroll', queue, { passive: true });

  /* ═══ The menu marks the section being read ═══ */
  const links = $$('.nav a');
  links.forEach((l, i) => setVar(l, '--i', i));
  const spy = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const a = links.find((l) => l.hash === `#${e.target.id}`);
        if (e.isIntersecting) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }),
    { rootMargin: '-45% 0px -54% 0px' },
  );
  links.forEach((l) => spy.observe($(l.hash)));

  const menuBtn = $('[data-menu]');
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    header.classList.remove('away');
    root.classList.toggle('locked', open);
    main.inert = open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  links.forEach((l) => l.addEventListener('click', () => setMenu(false)));

  /* ═══ Numbers roll like a meter: each digit is a column that travels two turns ═══ */
  if (!reduced) {
    $$('[data-count]').forEach((el) => {
      const text = el.textContent;
      const meter = span('', 'odo');
      meter.setAttribute('aria-hidden', 'true');
      let k = 0;
      [...text].forEach((ch) => {
        if (!/\d/.test(ch)) {
          meter.append(span(ch));
          return;
        }
        const column = document.createElement('i');
        for (let d = 0; d < 20; d++) column.append(span(String(d % 10)));
        setVar(column, '--to', 10 + Number(ch));
        setVar(column, '--k', k++);
        meter.append(column);
      });
      el.replaceChildren(span(text, 'spoken'), meter);
    });
  }

  /* ═══ Services: company tabs, one open service at a time ═══ */
  const tabs = $$('.tab');
  const panels = $$('.venture');
  const pill = $('.tab-pill');
  const movePill = () => {
    const t = $('.tab[aria-selected="true"]');
    setVar(pill, '--pw', `${t.offsetWidth}px`);
    setVar(pill, '--px', `${t.offsetLeft}px`);
  };
  const selectTab = (i, focus) => {
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', String(i === j));
      t.tabIndex = i === j ? 0 : -1;
      panels[j].hidden = i !== j;
      panels[j].classList.toggle('swap', i === j);
    });
    if (focus) tabs[i].focus();
    if (!reduced) pill.animate([{ scale: '1 1' }, { scale: '1.08 0.8' }, { scale: '1 1' }], { duration: 520, easing: 'ease-out' });
    movePill();
    queue();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') selectTab((i + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') selectTab((i + tabs.length - 1) % tabs.length, true);
    });
  });
  $$('.svcs').forEach((list) => {
    const items = $$('.svc', list);
    items.forEach((item) => {
      $('.svc-btn', item).addEventListener('click', () => {
        // on a wide screen the photo beside the list always shows one service
        const wide = innerWidth >= 960;
        const open = item.classList.contains('is-open');
        if (open && wide) return;
        items.forEach((other) => {
          const isOpen = other === item && !open;
          other.classList.toggle('was', other.classList.contains('is-open') && !isOpen);
          other.classList.toggle('is-open', isOpen);
          $('.svc-btn', other).setAttribute('aria-expanded', String(isOpen));
        });
      });
    });
  });

  /* ═══ The book: on large screens the services become a page-turning book.
     Its pages are filled from the service lists in the HTML, so edit the text there. ═══ */
  const services = $('#seasons');
  const el = (tag, cls, ...kids) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    n.append(...kids);
    return n;
  };
  const book = (() => {
    const halo = () => $('.halo').cloneNode(true);
    const face = (side, ...kids) => el('div', `face ${side}`, ...kids);
    const names = $$('.tab').map((t) => t.textContent.trim());
    const chapter = (i) => {
      const list = el('div', 'pg-list');
      const photos = el('div', 'pg-photo');
      const rows = $$('.svc', $(`#season-${i}`)).map((s) => {
        const row = el('span', 'pg-row', el('b', '', $('.svc-title', s).textContent), el('i'), el('span', '', $('.svc-cat', s).textContent));
        const b = el('button', 'pg-item', row, el('span', '', $('.svc-inner > p', s).textContent));
        b.type = 'button';
        list.append(b);
        photos.append($('.svc-photo img', s).cloneNode());
        return b;
      });
      const imgs = [...photos.children];
      const cap = el('p', 'pg-cap', names[i], el('b'));
      let on = -1;
      const pick = (k) => {
        if (k === on) return;
        on = k;
        rows.forEach((r, j) => r.classList.toggle('on', j === k));
        imgs.forEach((m, j) => m.classList.toggle('on', j === k));
        cap.lastChild.textContent = $('.pg-row b', rows[k]).textContent;
      };
      rows.forEach((r, k) => {
        r.addEventListener('pointerenter', () => pick(k));
        r.addEventListener('focus', () => pick(k));
        r.addEventListener('click', () => pick(k));
      });
      pick(0);
      return {
        photo: face('back', photos, cap),
        list: face('front', el('div', 'face-in', el('h3', 'pg-title', names[i]), el('p', 'pg-sub', i ? 'The venue and its facilities' : 'Six core services'), list)),
        next: () => !list.matches(':hover, :focus-within') && pick((on + 1) % rows.length),
      };
    };
    const digital = chapter(0);
    const hall = chapter(1);

    const cover = face('front cover', halo(), el('p', 'cover-name', 'SASA'), el('p', 'cover-by', 'Archana Prasad'), el('p', 'cover-hint', 'Scroll to open'));
    const her = el('img');
    her.src = $('.about-card img').getAttribute('src');
    her.alt = '';
    const portrait = face('back', el('div', 'pg-photo pg-her', her), el('p', 'pg-cap', 'Managing Director', el('b', '', 'Archana Prasad')));
    const toc = el('div', 'pg-list');
    const contents = face('front', el('div', 'face-in', el('h3', 'pg-title', 'Inside the SASA Group'), el('p', 'pg-sub', 'Select a company to turn to its pages'), toc));
    const events = el('div', 'pg-photo');
    const eventsImg = $('.arch:nth-child(3) .arch-photo img').cloneNode();
    eventsImg.className = 'on';
    events.append(eventsImg);
    const eventsPhoto = face('back', events, el('p', 'pg-cap', 'Coming soon', el('b', '', names[2])));
    const soon = $('#season-2 .soon');
    const cta = $('.btn', soon).cloneNode(true);
    cta.classList.add('pg-btn');
    const end = el('div', 'book-end', face('front', el('div', 'face-in', el('h3', 'pg-title', $('.soon-title', soon).textContent), el('p', 'pg-sub', 'The next chapter'), el('p', '', $('p:not(.soon-title)', soon).textContent), cta)));
    end.style.visibility = 'hidden';

    const leaves = [
      [cover, portrait],
      [contents, digital.photo],
      [digital.list, hall.photo],
      [hall.list, eventsPhoto],
    ].map((faces) => el('div', 'leaf', ...faces));
    const COUNT = leaves.length;
    const left = el('div', 'book-left');
    const body = el('div', 'book', left, end, ...leaves);
    const chips = el('div', 'book-chips');
    const goBtn = (icon, label) => {
      const b = el('button', 'book-go swap-ic');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.append($(`[data-reel-${icon}] svg`).cloneNode(true));
      return b;
    };
    const prev = goBtn('prev', 'Previous page');
    const next = goBtn('next', 'Next page');
    const title = el('p', 'book-title', $('#seasons-title .spoken').textContent);
    title.setAttribute('role', 'heading');
    title.setAttribute('aria-level', '2');
    const pin = el('div', 'book-pin', title, el('div', 'book-stage', body), el('div', 'book-nav', prev, chips, next));
    services.append(pin);

    let on = false;
    let at = 0;
    let shown = -1;
    let raf = 0;
    const jump = (k) => {
      const span = services.offsetHeight - innerHeight;
      const y = services.getBoundingClientRect().top + scrollY;
      window.scrollTo({ top: y + (clamp(k, 0, COUNT) / COUNT) * span + 1, behavior: 'smooth' });
    };
    const labels = ['Cover', 'Contents', ...names];
    const chipBtns = labels.map((text, k) => {
      const b = el('button', '', text);
      b.type = 'button';
      b.addEventListener('click', () => jump(k));
      chips.append(b);
      return b;
    });
    names.forEach((n, i) => {
      const note = $(`.arch:nth-child(${i + 1}) .arch-text > p`).textContent;
      const b = el('button', 'pg-item', el('span', 'pg-row', el('b', '', n), el('i'), el('span', '', i === 2 ? 'Coming soon' : 'Open')), el('span', '', note));
      b.type = 'button';
      b.addEventListener('click', () => jump(i + 2));
      b.addEventListener('pointerenter', () => $$('.pg-item', toc).forEach((o) => o.classList.toggle('on', o === b)));
      toc.append(b);
    });
    prev.addEventListener('click', () => jump(shown - 1));
    next.addEventListener('click', () => jump(shown + 1));

    const smooth = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const draw = () => {
      const turns = leaves.map((_, i) => smooth(clamp((at - i - 0.12) / 0.76)));
      const right = turns.findIndex((t) => t === 0);
      const done = turns.lastIndexOf(1);
      leaves.forEach((l, i) => {
        const t = turns[i];
        const flat = t === 0 || t === 1;
        const lift = Math.sin(Math.PI * t);
        // a page lying flat has no depth, which keeps its text sharp
        l.style.transform = flat ? (t ? 'rotateY(-180deg)' : 'none') : `translateZ(${(lift * 40 + 1).toFixed(2)}px) rotateY(${(-180 * t).toFixed(2)}deg) skewY(${(lift * (t < 0.5 ? -1.2 : 1.2)).toFixed(2)}deg)`;
        l.style.visibility = !flat || i === right || i === done ? 'visible' : 'hidden';
        l.style.zIndex = flat ? (t ? i + 1 : COUNT - i + 1) : 50;
        setVar(l, '--shade', flat ? 0 : (lift * 0.32).toFixed(3));
      });
      end.style.visibility = turns[COUNT - 1] > 0 ? 'visible' : 'hidden';
      const open = clamp(at);
      setVar(body, '--shift', `${((1 - open) * -25).toFixed(2)}%`);
      left.style.opacity = clamp((turns[0] - 0.9) * 10);
      const k = Math.round(at);
      if (k !== shown) {
        shown = k;
        chipBtns.forEach((b, j) => (j === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
        prev.disabled = k === 0;
        next.disabled = k === COUNT;
      }
    };
    const step = () => {
      raf = 0;
      if (!on) return;
      const r = services.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const want = clamp(-r.top / (r.height - innerHeight)) * COUNT;
      at += (want - at) * 0.11;
      if (Math.abs(want - at) < 0.001) at = want;
      draw();
      if (at !== want) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (on && !raf) raf = requestAnimationFrame(step);
    };
    addEventListener('scroll', wake, { passive: true });
    // photos change by themselves until someone points at a service
    setInterval(() => {
      if (!on || document.hidden || at !== shown) return;
      if (shown === 2) digital.next();
      if (shown === 3) hall.next();
    }, 2800);
    return {
      fit() {
        on = !reduced && innerWidth >= 960 && innerHeight >= 700;
        services.classList.toggle('book-on', on);
        services.style.height = on ? `${100 + COUNT * 95}vh` : '';
        if (on) draw();
        wake();
      },
    };
  })();

  /* ═══ Wavy ribbon: the words of the hall's occasions on a moving wave ═══ */
  const ribbon = $('[data-ribbon]');
  {
    const path = $('path', ribbon);
    const words = $('textPath', ribbon);
    const NS = 'http://www.w3.org/2000/svg';
    const REPEAT = 4;
    for (let r = 0; r < REPEAT; r++) {
      $$('.occ-name').forEach((n) => {
        const t = document.createElementNS(NS, 'tspan');
        t.textContent = n.textContent;
        const gem = document.createElementNS(NS, 'tspan');
        gem.setAttribute('class', 'gem');
        gem.textContent = '\u00a0\u00a0\u00a0◆\u00a0\u00a0\u00a0';
        words.append(t, gem);
      });
    }
    let off = 0;
    let time = 0;
    let cycle = 0;
    let raf = 0;
    let near = false;
    let mx = -999;
    let pull = 0;
    const shape = () => {
      const w = innerWidth;
      let d = '';
      for (let x = -80; x <= w + 80; x += 40) {
        const bump = pull * 20 * Math.exp(-((x - mx) ** 2) / 26000);
        const y = 92 + Math.sin(x / (w * 0.17) + time) * 15 + Math.sin(x / (w * 0.4) - time * 0.6) * 11 - bump;
        d += `${d ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
      }
      path.setAttribute('d', d);
    };
    const step = () => {
      raf = 0;
      if (!near || document.hidden) return;
      time += 0.013;
      off += 0.9;
      pull += ((mx > -999 ? 1 : 0) - pull) * 0.07;
      if (!cycle) cycle = words.getComputedTextLength() / REPEAT;
      shape();
      if (cycle) words.setAttribute('startOffset', (-(off % cycle)).toFixed(1));
      raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(step);
    };
    shape();
    document.fonts?.ready.then(() => (cycle = 0));
    new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      wake();
    }).observe(ribbon);
    document.addEventListener('visibilitychange', wake);
    if (fine) {
      addEventListener(
        'pointermove',
        (e) => {
          if (!near) return;
          const r = ribbon.getBoundingClientRect();
          mx = e.clientY > r.top - 40 && e.clientY < r.bottom + 40 ? e.clientX : -999;
        },
        { passive: true },
      );
    }
  }

  /* ═══ Ticker: the second half repeats the first, so the loop has no seam ═══ */
  $('.ticker-run').append(...[...$('.ticker-run').children].map((n) => n.cloneNode(true)));

  /* ═══ Buttons ═══ */
  // which way an icon flies when its button wakes
  const FLIGHT = { out: [1, -1], play: [1, 0], right: [1, 0], left: [-1, 0], down: [0, 1], whatsapp: [0, -1] };
  const twin = (svg, host) => {
    const [dx, dy] = FLIGHT[$('use', svg).getAttribute('href').slice(3)] || [1, 0];
    setVar(host, '--dx', dx);
    setVar(host, '--dy', dy);
    svg.after(svg.cloneNode(true));
  };
  const arrive = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('here');
        arrive.unobserve(e.target);
      }),
    { threshold: 0.6 },
  );
  const dress = (btn) => {
    const label = $(':scope > span', btn);
    const text = label.textContent;
    const roll = span('', 'lb');
    roll.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch, i) => {
      const l = document.createElement('i');
      l.textContent = ch;
      l.dataset.l = ch;
      setVar(l, '--c', i);
      roll.append(l);
    });
    label.replaceWith(span(text, 'spoken'), roll);
    const svg = $(':scope > .ic', btn);
    if (svg && !btn.classList.contains('btn-small')) {
      const disc = span('', 'disc');
      const win = span('', 'disc-in');
      win.append(svg);
      disc.append(win);
      btn.append(disc);
      btn.classList.add('has-disc');
      twin(svg, disc);
    }
    arrive.observe(btn);
  };
  $$('.btn').forEach(dress);
  $$('[data-reel-prev], [data-reel-next], .book-go').forEach((b) => {
    b.classList.add('swap-ic');
    twin($('svg', b), b);
  });

  // photos and panels catch the light where the pointer is
  if (fine && !reduced) {
    $$('.about-card, .occ-photo').forEach((el) => {
      el.classList.add('has-gleam');
      const g = span('', 'gleam');
      g.setAttribute('aria-hidden', 'true');
      el.append(g);
    });
    $$('.about-card, .occ-photo').forEach((el) => el.classList.add('tilt'));
  }
  const HOT = '.btn, .wa-float';
  const at = (el, e) => {
    const r = el.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r];
  };
  const target = (e, sel) => (e.target instanceof Element ? e.target.closest(sel) : null);
  if (fine) {
    document.addEventListener(
      'pointermove',
      (e) => {
        const el = target(e, '.btn, .has-gleam');
        if (!el) return;
        const [x, y, r] = at(el, e);
        setVar(el, '--hx', `${x.toFixed(0)}px`);
        setVar(el, '--hy', `${y.toFixed(0)}px`);
        if (reduced) return;
        const nx = x / r.width - 0.5;
        const ny = y / r.height - 0.5;
        if (el.matches('.btn')) {
          // the button leans a few pixels towards the pointer
          setVar(el, '--mx', `${(nx * 12).toFixed(1)}px`);
          setVar(el, '--my', `${(ny * 9).toFixed(1)}px`);
        } else if (el.matches('.tilt')) {
          setVar(el, '--tx', (nx * 2).toFixed(2));
          setVar(el, '--ty', (ny * 2).toFixed(2));
        }
      },
      { passive: true },
    );
    const cross = (e, entering) => {
      const b = target(e, HOT);
      if (b && !b.contains(e.relatedTarget)) {
        const [x, y] = at(b, e);
        setVar(b, '--x', `${x}px`);
        setVar(b, '--y', `${y}px`);
        b.classList.toggle('hot', entering);
        if (!entering) ['--mx', '--my'].forEach((k) => setVar(b, k, '0px'));
      }
      const t = target(e, '.tilt');
      if (t && !entering && !t.contains(e.relatedTarget)) ['--tx', '--ty'].forEach((k) => setVar(t, k, 0));
    };
    document.addEventListener('pointerover', (e) => e.pointerType !== 'touch' && cross(e, true), { passive: true });
    document.addEventListener('pointerout', (e) => e.pointerType !== 'touch' && cross(e, false), { passive: true });
  }
  // keyboard and touch get the same animation
  document.addEventListener('focusin', (e) => e.target.matches(HOT) && e.target.matches(':focus-visible') && e.target.classList.add('hot'));
  document.addEventListener('focusout', (e) => e.target.matches(HOT) && e.target.classList.remove('hot'));
  document.addEventListener(
    'pointerdown',
    (e) => {
      const b = target(e, HOT);
      if (!b) return;
      const [x, y] = at(b, e);
      if (e.pointerType === 'touch') {
        setVar(b, '--x', `${x}px`);
        setVar(b, '--y', `${y}px`);
        b.classList.add('hot');
        setTimeout(() => b.classList.remove('hot'), 900);
      }
      if (reduced || !b.matches('.btn')) return;
      const ring = span('', 'ping');
      setVar(ring, '--at-x', `${x}px`);
      setVar(ring, '--at-y', `${y}px`);
      ring.addEventListener('animationend', () => ring.remove());
      b.append(ring);
    },
    { passive: true },
  );

  /* ═══ Dust in the studio light ═══ */
  if (!reduced) {
    $$('[data-light]').forEach((room) => {
      const cv = document.createElement('canvas');
      cv.className = 'dust';
      cv.setAttribute('aria-hidden', 'true');
      $('.light', room).after(cv);
      const ctx = cv.getContext('2d');
      let W = 0;
      let H = 0;
      let raf = 0;
      let near = false;
      const motes = Array.from({ length: innerWidth < 700 ? 26 : 54 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 2 + Math.random() ** 3 * 13,
        c: Math.random() < 0.45 ? '#ffffff' : '#d0b67e',
        vx: (Math.random() - 0.5) * 0.00022,
        vy: -0.00008 - Math.random() * 0.0002,
        t: Math.random() * 6.28,
      }));
      const fit = () => {
        W = cv.width = room.clientWidth;
        H = cv.height = room.clientHeight;
      };
      const step = () => {
        // the hero stays pinned under the page, so stop once it is covered
        const hidden = document.hidden || !near || (room === hero && $('[data-page]').getBoundingClientRect().top <= 0);
        if (hidden) {
          raf = 0;
          return;
        }
        ctx.clearRect(0, 0, W, H);
        motes.forEach((m) => {
          m.x = (m.x + m.vx + 1) % 1;
          m.y = (m.y + m.vy + 1) % 1;
          m.t += 0.012;
          ctx.fillStyle = m.c;
          ctx.globalAlpha = (m.c === '#ffffff' ? 0.75 : 0.42) * Math.pow(Math.sin(m.t) * 0.5 + 0.5, 2);
          ctx.beginPath();
          ctx.arc(m.x * W, m.y * H, m.r, 0, 6.283);
          ctx.fill();
        });
        raf = requestAnimationFrame(step);
      };
      const wake = () => {
        if (!raf) raf = requestAnimationFrame(step);
      };
      new ResizeObserver(() => {
        fit();
        wake();
      }).observe(room);
      new IntersectionObserver(([e]) => {
        near = e.isIntersecting;
        wake();
      }).observe(room);
      addEventListener('scroll', wake, { passive: true });
      document.addEventListener('visibilitychange', wake);
    });
  }

  /* ═══ Gold leaf falls through the occasions; a faster scroll stirs it ═══ */
  if (!reduced) {
    const cv = $('[data-petals]');
    const ctx = cv.getContext('2d');
    const SHADES = ['#b59658', '#d9c48f', '#eadfc4', '#c8ab6c'];
    const leaves = Array.from({ length: innerWidth < 700 ? 16 : 40 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      s: 5 + Math.random() * 8,
      v: 0.0007 + Math.random() * 0.0011,
      a: Math.random() * 6.28,
      spin: 0.012 + Math.random() * 0.025,
      c: SHADES[i % SHADES.length],
    }));
    let W = 0;
    let H = 0;
    let raf = 0;
    let near = false;
    let stir = 0;
    let y0 = scrollY;
    const step = () => {
      raf = 0;
      if (!near || document.hidden) return;
      stir = stir * 0.93 + clamp((scrollY - y0) / 60, -1, 1) * 0.07;
      y0 = scrollY;
      ctx.clearRect(0, 0, W, H);
      leaves.forEach((l) => {
        l.a += l.spin;
        l.y += l.v;
        l.x += Math.sin(l.a * 0.6) * 0.0007 - stir * 0.006;
        if (l.y > 1.04) {
          l.y = -0.04;
          l.x = Math.random();
        }
        l.x = (l.x + 1) % 1;
        // a leaf turning over: its width closes and opens
        ctx.setTransform(Math.cos(l.a) * 0.9, Math.sin(l.a * 0.5) * 0.5, -0.4, 1, l.x * W, l.y * H);
        ctx.fillStyle = l.c;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(0, -l.s);
        ctx.quadraticCurveTo(l.s * 0.9, 0, 0, l.s);
        ctx.quadraticCurveTo(-l.s * 0.9, 0, 0, -l.s);
        ctx.fill();
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    new ResizeObserver(() => {
      W = cv.width = cv.clientWidth;
      H = cv.height = cv.clientHeight;
    }).observe(cv);
    new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      y0 = scrollY;
      wake();
    }).observe(cv);
    document.addEventListener('visibilitychange', wake);
  }

  /* ═══ The gold ring that follows the pointer ═══ */
  if (fine && !reduced) {
    const ring = span('', 'cursor');
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(ring);
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    const step = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      ring.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        tx = e.clientX;
        ty = e.clientY;
        if (!ring.classList.contains('on')) {
          x = tx;
          y = ty;
          ring.classList.add('on');
        }
        ring.classList.toggle('over', !!target(e, 'a, button'));
        if (!raf) raf = requestAnimationFrame(step);
      },
      { passive: true },
    );
    addEventListener('pointerdown', () => ring.classList.add('press'));
    addEventListener('pointerup', () => ring.classList.remove('press'));
    root.addEventListener('pointerleave', () => ring.classList.remove('on'));
  }

  /* ═══ Quick overview ═══ */
  const WA = 'https://wa.me/916382647949?text=Hello%20Archana%20ma%E2%80%99am%2C%20I%20would%20like%20to%20connect%20with%20you.';
  const SLIDES = [
    { kicker: 'Managing Director', title: 'Archana Prasad', lines: ['Leading SASA Digitals and SASA Party Hall, with SASA Events coming soon.'], chips: ['Valasaravakkam, Chennai'] },
    {
      kicker: 'Digital agency',
      title: 'SASA Digitals',
      lines: ['Websites, social media and advertising under one roof, with monthly reports.'],
      chips: ['Branding', 'Social media', 'Meta Ads', 'Google Ads', 'Free website audit'],
    },
    {
      kicker: 'Event venue',
      title: 'SASA Party Hall',
      lines: ['3,800 sq. ft. in Valasaravakkam: a 2,000 sq. ft. banquet hall, an 800 sq. ft. open balcony and a 1,000 sq. ft. dining hall.'],
      chips: ['Fully air-conditioned', 'Themed stage', 'Catering support'],
    },
    {
      kicker: 'Occasions',
      title: 'Every celebration',
      lines: ['Weddings, receptions, engagements, birthdays, baby showers, naming ceremonies, anniversaries and corporate meetings.'],
    },
    { kicker: 'Coming soon', title: 'SASA Events', lines: ['The next venture from the SASA family is on its way.'] },
    { kicker: 'Contact', title: 'Get in touch', lines: ['Call or WhatsApp 63826 47949.', 'sasapartyhallofficial@gmail.com'], cta: { label: 'Message on WhatsApp', href: WA } },
  ];
  const reel = $('.reel');
  const stage = $('.reel-stage');
  const pauseBtn = $('[data-reel-pause]');
  const bars = SLIDES.map(() => {
    const b = span();
    b.append(document.createElement('i'));
    return b;
  });
  $('.reel-bars').append(...bars);
  let slide = 0;
  let reelOpen = false;
  let lastFocus = null;

  const node = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const renderSlide = () => {
    const s = SLIDES[slide];
    bars.forEach((b) => (b.className = ''));
    void reel.offsetWidth;
    bars.forEach((b, j) => (b.className = j < slide ? 'done' : j === slide ? 'active' : ''));
    setVar(reel, '--step', slide % 2 ? -4 : 2);
    const wrap = node('div', 'reel-slide');
    const lines = node('div', 'reel-lines');
    s.lines.forEach((l) => lines.append(node('p', '', l)));
    wrap.append(node('p', 'reel-kicker', s.kicker), node('h2', 'reel-title', s.title), lines);
    if (s.chips) {
      const list = node('ul', 'tags');
      s.chips.forEach((c) => list.append(node('li', '', c)));
      wrap.append(list);
    }
    if (s.cta) {
      const a = node('a', 'btn btn-gold');
      a.append(span(s.cta.label), $('.contact .btn .ic').cloneNode(true));
      a.href = s.cta.href;
      a.target = '_blank';
      a.rel = 'noopener';
      wrap.append(a);
      dress(a);
    }
    stage.replaceChildren(wrap);
  };
  const setPaused = (on) => {
    reel.classList.toggle('paused', on);
    $('use', pauseBtn).setAttribute('href', on ? '#i-play' : '#i-pause');
    pauseBtn.setAttribute('aria-label', on ? 'Play' : 'Pause');
  };
  const closeReel = () => {
    if (!reelOpen) return;
    reelOpen = false;
    reel.classList.remove('open');
    root.classList.remove('locked');
    main.inert = false;
    header.inert = false;
    setTimeout(() => {
      if (!reelOpen) reel.hidden = true;
    }, 750);
    lastFocus?.focus({ preventScroll: true });
  };
  const go = (dir) => {
    if (slide + dir >= SLIDES.length) return closeReel();
    slide = Math.max(0, slide + dir);
    renderSlide();
  };
  const openReel = () => {
    reelOpen = true;
    lastFocus = document.activeElement;
    slide = 0;
    setPaused(false);
    reel.hidden = false;
    root.classList.add('locked');
    main.inert = true;
    header.inert = true;
    renderSlide();
    void reel.offsetWidth;
    reel.classList.add('open');
    $('[data-reel-close]').focus({ preventScroll: true });
  };
  bars.forEach((b) => b.firstChild.addEventListener('animationend', () => reelOpen && b.classList.contains('active') && go(1)));
  $$('[data-play-intro]').forEach((b) => b.addEventListener('click', openReel));
  $('[data-reel-next]').addEventListener('click', () => go(1));
  $('[data-reel-prev]').addEventListener('click', () => go(-1));
  $('[data-reel-close]').addEventListener('click', closeReel);
  pauseBtn.addEventListener('click', () => setPaused(!reel.classList.contains('paused')));
  // swipe between slides on a phone
  let downX = null;
  reel.addEventListener('touchstart', (e) => (downX = e.touches[0].clientX), { passive: true });
  reel.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - downX;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) {
      setMenu(false);
      menuBtn.focus();
    }
    if (!reelOpen) return;
    if (e.key === 'Escape') closeReel();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  });

  /* ═══ Start ═══ */
  const refresh = () => {
    if (innerWidth > 1080 && root.classList.contains('menu-open')) setMenu(false);
    measure();
    movePill();
    paint();
  };
  addEventListener('resize', refresh);
  document.fonts?.ready.then(refresh);
  refresh();
  // once the page is settled, get the photos below ready one at a time, so the first scroll stays smooth
  if (fine) {
    addEventListener('load', () => {
      const queue = $$('img[loading="lazy"]');
      const readyNext = () => {
        const img = queue.shift();
        if (!img) return;
        img.loading = 'eager';
        img.decode().catch(() => {}).then(() => setTimeout(readyNext, 60));
      };
      setTimeout(readyNext, 2500);
    });
  }
  $('[data-year]').textContent = String(new Date().getFullYear());
})();
