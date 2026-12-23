const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Home: a room made of the grid ----------
   The walls are one continuous sheet folded at the corners. Scrolling rolls the
   sheet up from the floor, over the back wall and onto the ceiling, without end.
   Dragging pushes it any way you like. */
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
     { film: "file", poster: "file" }   a film with a play button
     { zoom: "folder", size: [w, h], still: "file" }   a very large drawing to look around in */
async function fill(plate, entry) {
  const caption = plate.querySelector('figcaption').textContent.trim();
  const slot = plate.querySelector('.slot');
  let media;
  try {
    media = await Promise.all([].concat(entry.film || entry.still || entry).map((file) => load(file, caption)));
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

  if (entry.zoom) {
    explore(slot, entry, first, caption);
    return;
  }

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

/* A window onto a very large drawing. It opens zoomed in; drag or scroll to look around.
   The drawing is cut into tiles at three sizes (images/<folder>/<level>/<column>-<row>.webp),
   and only the ones in view are fetched. */
function explore(slot, entry, small, caption) {
  const [fullW, fullH] = entry.size;
  const tileW = 1050, tileH = 900;
  const view = document.createElement('div');
  view.className = 'slot filled view';
  view.innerHTML = `
    <div class="pan" tabindex="0" role="group"><div class="sheet"></div></div>
    <div class="map"><i></i></div>
    <div class="tools">
      <button type="button" data-do="out" aria-label="Zoom out">−</button>
      <button type="button" data-do="in" aria-label="Zoom in">+</button>
      <button type="button" data-do="all">Whole drawing</button>
      <button type="button" data-do="full">Full screen</button>
    </div>`;
  const [pan, sheet, map, box] = ['.pan', '.sheet', '.map', '.map i'].map((s) => view.querySelector(s));
  pan.setAttribute('aria-label', `${caption}. Drag, scroll or use the arrow keys to look around.`);
  sheet.append(small);
  map.prepend(small.cloneNode());
  map.style.aspectRatio = fullW / fullH;
  slot.replaceWith(view);

  let scale = 0;                       /* screen pixels for one pixel of the drawing */
  let level = 0;
  const tiles = new Map();
  const least = () => Math.min(pan.clientWidth / fullW, pan.clientHeight / fullH);
  const center = () => [
    (pan.scrollLeft + pan.clientWidth / 2 - sheet.offsetLeft) / scale,
    (pan.scrollTop + pan.clientHeight / 2 - sheet.offsetTop) / scale,
  ];
  const goTo = (x, y) => {
    pan.scrollLeft = x * scale + sheet.offsetLeft - pan.clientWidth / 2;
    pan.scrollTop = y * scale + sheet.offsetTop - pan.clientHeight / 2;
  };

  /* Rounding both edges keeps hairline gaps from showing between tiles. */
  function lay(tile) {
    const w = tileW * tile.level * scale, h = tileH * tile.level * scale;
    const left = Math.round(tile.x * w), top = Math.round(tile.y * h);
    const right = Math.min(Math.round((tile.x + 1) * w), Math.round(fullW * scale));
    const bottom = Math.min(Math.round((tile.y + 1) * h), Math.round(fullH * scale));
    tile.img.style.cssText = `left:${left}px;top:${top}px;width:${right - left}px;height:${bottom - top}px;z-index:${5 - tile.level}`;
  }

  function draw() {
    const need = 1 / (scale * devicePixelRatio);
    level = need >= 4 ? 4 : need >= 2 ? 2 : 1;
    const w = tileW * level * scale, h = tileH * level * scale;
    const left = pan.scrollLeft - sheet.offsetLeft, top = pan.scrollTop - sheet.offsetTop;
    const spare = 200;                 /* fetch a little beyond the edge */
    const from = [left - spare, top - spare], to = [left + pan.clientWidth + spare, top + pan.clientHeight + spare];
    const wanted = new Set();
    for (let x = Math.max(0, Math.floor(from[0] / w)); x * w < to[0] && x * tileW * level < fullW; x++) {
      for (let y = Math.max(0, Math.floor(from[1] / h)); y * h < to[1] && y * tileH * level < fullH; y++) {
        const key = `${level}/${x}-${y}`;
        wanted.add(key);
        if (tiles.has(key)) continue;
        const img = new Image();
        const tile = { img, level, x, y, ready: false };
        img.alt = '';
        img.draggable = false;
        img.onload = () => { tile.ready = true; tidy(); };
        img.src = pathTo(`${entry.zoom}/${key}.webp`);
        tiles.set(key, tile);
        lay(tile);
        sheet.append(img);
      }
    }
    tidy(wanted);
    box.style.cssText = `left:${(100 * left) / (fullW * scale)}%;top:${(100 * top) / (fullH * scale)}%;`
      + `width:${(100 * pan.clientWidth) / (fullW * scale)}%;height:${(100 * pan.clientHeight) / (fullH * scale)}%`;
  }

  /* Tiles from another zoom level stay until the sharper ones have arrived. */
  let inView = new Set();
  function tidy(wanted) {
    if (wanted) inView = wanted;
    const settled = [...inView].every((key) => tiles.get(key)?.ready);
    tiles.forEach((tile, key) => {
      if (inView.has(key) || (tile.level !== level && !settled)) return;
      tile.img.remove();
      tiles.delete(key);
    });
  }

  function zoom(to, at = center()) {
    scale = Math.max(least(), Math.min(1, to));
    sheet.style.width = `${Math.round(fullW * scale)}px`;
    sheet.style.height = `${Math.round(fullH * scale)}px`;
    tiles.forEach(lay);
    goTo(...at);
    draw();
    view.querySelector('[data-do="out"]').disabled = scale <= least();
    view.querySelector('[data-do="in"]').disabled = scale >= 1;
  }

  pan.addEventListener('scroll', draw, { passive: true });
  pan.addEventListener('dblclick', () => zoom(scale * 1.6));
  pan.addEventListener('wheel', (e) => {
    if (!e.ctrlKey) return;            /* pinching a trackpad arrives as ctrl + wheel */
    e.preventDefault();
    zoom(scale * Math.exp(-e.deltaY / 200));
  }, { passive: false });

  /* Touch already pans on its own; this is for a mouse. */
  let held = null;
  pan.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    held = [e.clientX + pan.scrollLeft, e.clientY + pan.scrollTop];
    pan.setPointerCapture(e.pointerId);
    pan.classList.add('held');
  });
  pan.addEventListener('pointermove', (e) => {
    if (held) pan.scrollTo(held[0] - e.clientX, held[1] - e.clientY);
  });
  pan.addEventListener('lostpointercapture', () => { held = null; pan.classList.remove('held'); });

  const jump = (e) => {
    const area = map.getBoundingClientRect();
    goTo(((e.clientX - area.left) / area.width) * fullW, ((e.clientY - area.top) / area.height) * fullH);
  };
  map.addEventListener('pointerdown', (e) => { map.setPointerCapture(e.pointerId); jump(e); });
  map.addEventListener('pointermove', (e) => { if (map.hasPointerCapture(e.pointerId)) jump(e); });

  const full = view.querySelector('[data-do="full"]');
  full.hidden = !document.fullscreenEnabled;
  document.addEventListener('fullscreenchange', () => {
    full.textContent = document.fullscreenElement === view ? 'Close' : 'Full screen';
  });
  view.querySelector('.tools').addEventListener('click', (e) => {
    const action = e.target.dataset.do;
    if (action === 'in') zoom(scale * 1.6);
    if (action === 'out') zoom(scale / 1.6);
    if (action === 'all') zoom(0);
    if (action === 'full') document.fullscreenElement ? document.exitFullscreen() : view.requestFullscreen();
  });

  zoom(0.3, [fullW * 0.47, fullH * 0.4]);
  let size = [pan.clientWidth, pan.clientHeight];
  new ResizeObserver(() => {
    /* Keep looking at the same spot when the window changes size. */
    const middle = [(pan.scrollLeft + size[0] / 2 - sheet.offsetLeft) / scale, (pan.scrollTop + size[1] / 2 - sheet.offsetTop) / scale];
    size = [pan.clientWidth, pan.clientHeight];
    zoom(scale, middle);
  }).observe(pan);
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
