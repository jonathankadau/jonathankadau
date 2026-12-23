const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Home: a room made of the grid ----------
   The walls are one continuous sheet folded at the corners. Scrolling rolls the
   sheet up from the floor, over the back wall and onto the ceiling, without end.
   Dragging pushes it any way you like, and the view leans after the pointer. */
function home() {
  const room = document.querySelector('.room');
  const walls = Object.fromEntries(['back', 'ceiling', 'floor', 'left', 'right']
    .map((name) => [name, room.querySelector(`.${name}`)]));
  const lap = room.querySelector('.lap');
  const lapsOn = ['back', 'ceiling', 'floor'];
  const tile = 300;               /* the grid pattern repeats every 300px */
  let w, h, d, lapHeight;
  let x = 0, y = 0;               /* where the sheet is */
  let toY = 0;                    /* where scrolling wants it to be */
  let throwX = 0, throwY = 0;
  let lookX = 0.5, lookY = 0.5, toLookX = 0.5, toLookY = 0.5;
  let from = null, dragged = false;
  let mouse = null;               /* the pointer, while it is over the room */
  let lit;                        /* the project it points at */

  const wrap = (n, size) => ((n % size) + size) % size;

  function measure() {
    w = innerWidth;
    h = innerHeight;
    /* Shallow, but on phones deep enough that the side walls hold the side text. */
    d = Math.round(Math.max(Math.min(w, h) * 0.22, 52800 / (w - 48)));
    const pad = Math.round(Math.max(18, w * 0.08));
    const set = (name, value) => document.body.style.setProperty(name, `${value}px`);
    set('--w', w);
    set('--h', h);
    set('--d', d);
    set('--pad', pad);
    set('--strip', (w - (w * 1100) / (1100 + d)) / 2);
    set('--big', Math.min(Math.max(22, Math.min(36, w * 0.019)), (w - 2 * pad) / 16.5));   /* the longest name has 15 letters */
    set('--huge', Math.min(68, w * 0.034 + 18, h * 0.09));   /* the name */
    set('--small', w < 760 ? 15 : Math.max(17, Math.min(22, w * 0.0125)));
    set('--air', Math.max(88, Math.min(190, h * 0.17)));   /* empty space between things */
    lapHeight = lap.offsetHeight;

    /* Enough copies of the list to cover ceiling, back wall and floor at once. */
    const copies = Math.ceil((h + 2 * d) / lapHeight) + 1;
    lapsOn.forEach((name) => {
      const roll = walls[name].querySelector('.roll');
      while (roll.children.length > copies) roll.lastChild.remove();
      while (roll.children.length < copies) {
        const copy = lap.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('a').forEach((a) => { a.tabIndex = -1; });
        roll.append(copy);
      }
    });
    place();
  }

  function place() {
    /* Each wall shows the part of the sheet that continues from its neighbour. */
    const offset = { back: [0, 0], ceiling: [0, d], floor: [0, -h], left: [d, 0], right: [-w, 0] };
    Object.entries(offset).forEach(([name, [ox, oy]]) => {
      walls[name].querySelector('.grid').style.transform =
        `translate3d(${wrap(x + ox, tile)}px, ${wrap(y + oy, tile)}px, 0)`;
    });
    const top = wrap(y + d, lapHeight) - lapHeight;   /* first copy, measured from the front of the ceiling */
    walls.ceiling.querySelector('.roll').style.transform = `translate3d(0, ${top}px, 0)`;
    walls.back.querySelector('.roll').style.transform = `translate3d(0, ${top - d}px, 0)`;
    walls.floor.querySelector('.roll').style.transform = `translate3d(0, ${top - d - h}px, 0)`;
    room.style.perspectiveOrigin = `${lookX * 100}% ${lookY * 100}%`;
  }

  /* ---- Moving ---- */
  addEventListener('wheel', (e) => {
    const step = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? h : 1;
    toY -= e.deltaY * step;
    x -= e.deltaX * step;
  }, { passive: true });

  addEventListener('keydown', (e) => {
    const step = { ArrowDown: -140, ArrowUp: 140, PageDown: -h * 0.8, PageUp: h * 0.8, ' ': -h * 0.8 }[e.key];
    if (!step || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    toY += step;
  });

  room.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    from = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY };
    dragged = false;
    throwX = throwY = 0;
    toY = y;
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      mouse = { x: e.clientX, y: e.clientY };
      toLookX = 0.5 + (e.clientX / w - 0.5) * 0.5;
      toLookY = 0.5 + (e.clientY / h - 0.5) * 0.5;
    }
    if (!from) return;
    if (!dragged && Math.hypot(e.clientX - from.startX, e.clientY - from.startY) < 6) return;
    dragged = true;
    room.classList.add('dragging');
    throwX = e.clientX - from.x;
    throwY = e.clientY - from.y;
    from.x = e.clientX;
    from.y = e.clientY;
    x += throwX;
    y += throwY;
    toY = y;
  });
  const release = () => {
    if (from && dragged && !still) toY = y + throwY * 14;
    from = null;
    room.classList.remove('dragging');
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  room.addEventListener('dragstart', (e) => e.preventDefault());
  room.addEventListener('click', (e) => {
    /* Letting go of a drag is not a click. Enter on a link has no detail, so it still works. */
    if (dragged && e.detail) e.preventDefault();
  }, true);

  let last = performance.now();
  function tick(now) {
    const step = Math.min(now - last, 50) / 16.7;
    last = now;
    const ease = still ? 1 : 1 - 0.9 ** step;
    if (!from) {
      y += (toY - y) * ease;
      if (!still) {
        x += (0.25 + throwX * 0.6) * step;
        throwX *= 0.94 ** step;
      }
    }
    if (!still) {
      lookX += (toLookX - lookX) * ease * 0.6;
      lookY += (toLookY - lookY) * ease * 0.6;
    }
    place();
    /* The room moves under a resting pointer, so look again on every frame. */
    if (mouse && !from) {
      const link = document.elementFromPoint(mouse.x, mouse.y)?.closest('.room a') || null;
      if (link?.getAttribute('href') !== lit) light(link);
    }
    requestAnimationFrame(tick);
  }

  /* ---- Pointing at a project turns the whole room its colour ---- */
  const light = (link) => {
    room.querySelectorAll('a.on').forEach((a) => a.classList.remove('on'));
    lit = link?.getAttribute('href');
    if (!link) {
      delete document.body.dataset.hover;
      document.body.style.removeProperty('--bg');
      return;
    }
    room.querySelectorAll(`a[href="${link.getAttribute('href')}"]`).forEach((a) => a.classList.add('on'));
    document.body.dataset.hover = '';
    document.body.style.setProperty('--bg', getComputedStyle(link).getPropertyValue('--accent'));
  };
  document.documentElement.addEventListener('pointerleave', () => { mouse = null; light(null); });
  lap.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    mouse = null;
    light(e.target);
    /* The browser may scroll the wall to reach the link, so put it back and roll the sheet instead. */
    walls.back.scrollTop = 0;
    toY = h * 0.35 - e.target.offsetTop;
  });
  lap.addEventListener('focusout', () => light(null));
  walls.back.addEventListener('scroll', () => { walls.back.scrollTop = 0; });

  measure();
  addEventListener('resize', measure);
  document.fonts.ready.then(measure);
  if (!still) y = -h;            /* the sheet rolls into place when the page opens */
  requestAnimationFrame(tick);
}

/* ---------- Plates: fill each slot from js/media.js ---------- */
function fitRow(row) {
  const plates = [...row.querySelectorAll('.plate')];
  const sum = plates.reduce((total, p) => total + parseFloat(p.style.getPropertyValue('--r')), 0);
  row.style.setProperty('--sum', sum);
}

/* Loads one file and answers with its element once its size is known. */
function load(file, caption) {
  const video = /\.(mp4|webm)$/i.test(file);
  const media = document.createElement(video ? 'video' : 'img');
  return new Promise((resolve, reject) => {
    media.addEventListener(video ? 'loadedmetadata' : 'load', () => resolve(media), { once: true });
    media.addEventListener('error', () => reject(new Error(`Could not load images/${file}`)), { once: true });
    if (video) {
      media.playsInline = true;
      media.setAttribute('aria-label', caption);
    } else {
      media.alt = caption;
    }
    media.src = pathTo(file);
  });
}

function pathTo(file) {
  return `../images/${file.split('/').map(encodeURIComponent).join('/')}`;
}

/* An entry in js/media.js is one of:
     "file"                        an image, or a silent looping clip
     ["file", "file"]              two versions of a drawing that fade into each other
     { film: "file", poster: "file" }   a film with a play button */
async function fill(plate, entry) {
  const caption = plate.querySelector('figcaption').textContent.trim();
  const slot = plate.querySelector('.slot');
  let media;
  try {
    media = await Promise.all([].concat(entry.film || entry).map((file) => load(file, caption)));
  } catch (error) {
    plate.querySelector('.kind').textContent = 'File not found';
    console.warn(`${error.message} for ${plate.id}`);
    return;
  }

  const [first] = media;
  const video = first.tagName === 'VIDEO';
  plate.style.setProperty('--r', video ? first.videoWidth / first.videoHeight : first.naturalWidth / first.naturalHeight);
  const row = plate.closest('.row');
  if (row) fitRow(row);

  if (video) {
    /* A player cannot sit inside a button, so the slot becomes a plain box. */
    const frame = document.createElement('div');
    frame.className = 'slot filled';
    frame.append(first);
    slot.replaceWith(frame);
    if (entry.film) {
      first.controls = true;
      if (entry.poster) first.poster = pathTo(entry.poster);
    } else {
      Object.assign(first, { muted: true, loop: true, controls: still });
      playWhenSeen.observe(first);
    }
    return;
  }

  slot.classList.remove('empty', 'grid', 'live');
  slot.classList.add('filled');
  slot.append(...media);
  slot.disabled = false;
  slot.setAttribute('aria-label', `Enlarge: ${caption}`);
  if (media.length > 1) fade(slot, media);
  slot.addEventListener('click', () => enlarge(slot.querySelector('.on') || first));
}

function fade(slot, images) {
  let at = 0;
  slot.classList.add('fade');
  images[0].classList.add('on');
  if (still) return;
  setInterval(() => {
    at = (at + 1) % images.length;
    images.forEach((img, i) => img.classList.toggle('on', i === at));
  }, 4500);
}

const playWhenSeen = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting && !still) target.play().catch(() => {});
    else target.pause();
  });
}, { threshold: 0.25 });

function enlarge(img) {
  const box = document.createElement('dialog');
  const close = document.createElement('button');
  const big = img.cloneNode();
  big.removeAttribute('class');
  close.textContent = 'Close';
  close.addEventListener('click', () => box.close());
  big.addEventListener('click', () => box.classList.toggle('large'));
  box.addEventListener('close', () => box.remove());
  box.append(close, big);
  document.body.append(box);
  box.showModal();
}

/* ---------- Flipbook sequences ---------- */
function sequence(el) {
  const frames = [...el.querySelectorAll('.plate')];
  const play = el.querySelector('.play');
  const steps = [...el.querySelectorAll('[data-step]')];
  let at = 0, timer = null;

  const show = (n) => {
    at = (n + frames.length) % frames.length;
    frames.forEach((f, i) => f.classList.toggle('on', i === at));
    steps.forEach((s, i) => i === at ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'));
  };
  const stop = () => { clearInterval(timer); timer = null; play.textContent = 'Play'; };
  const start = () => { timer = setInterval(() => show(at + 1), 900); play.textContent = 'Pause'; };

  play.addEventListener('click', () => (timer ? stop() : start()));
  steps.forEach((s, i) => s.addEventListener('click', () => { stop(); show(i); }));
  show(0);

  if (!still) {
    new IntersectionObserver(([entry], watcher) => {
      if (!entry.isIntersecting) return;
      start();
      watcher.disconnect();
    }, { threshold: 0.5 }).observe(el);
  }
}

function plates() {
  const all = [...document.querySelectorAll('.plate')];
  document.querySelectorAll('.row').forEach(fitRow);
  /* Files are fetched only as their slot comes near the screen. */
  const near = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      near.unobserve(target);
      fill(target, window.MEDIA[target.id]);
    });
  }, { rootMargin: '1200px 0px' });
  all.forEach((plate) => {
    if (!(window.MEDIA || {})[plate.id]) return;
    plate.querySelector('.kind').textContent = 'Loading';
    near.observe(plate);
  });
  document.querySelectorAll('.sequence').forEach(sequence);

  if (still) return;
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      const slot = target.querySelector('.slot');
      if (isIntersecting) target.classList.remove('wait');
      slot.classList.toggle('live', isIntersecting && slot.classList.contains('empty'));
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  all.forEach((plate) => {
    if (!plate.closest('.sequence')) plate.classList.add('wait');
    reveal.observe(plate);
  });
}

if (document.body.classList.contains('home')) home();
else plates();
