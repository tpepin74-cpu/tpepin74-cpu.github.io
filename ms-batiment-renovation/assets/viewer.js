// Native fullscreen dialog for the material and interiors galleries.
(() => {
  'use strict';
  const selector = 'button[data-view]';
  const bounds = (value, min, max) => Math.min(max, Math.max(min, value));
  const symbols = {
    close: 'M6 6 18 18M6 18 18 6',
    prev: 'm15 4-8 8 8 8',
    next: 'm9 4 8 8-8 8',
    minus: 'M5 12h14',
    plus: 'M5 12h14M12 5v14'
  };
  const control = (key, label) =>
    `<button class="msv-btn msv-${key}" type="button" aria-label="${label}" title="${label}">
      <svg aria-hidden="true" focusable="false" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="${symbols[key]}"/></svg>
    </button>`;

  const viewer = document.createElement('dialog');
  viewer.className = 'msv';
  viewer.setAttribute('aria-label', 'Visionneuse plein écran');
  viewer.setAttribute('aria-describedby', 'msv-instructions');
  viewer.innerHTML = `
    <div class="msv-cap">
      <div class="msv-name" aria-live="polite" aria-atomic="true">
        <h2 class="msv-heading"></h2>
        <span class="msv-index"></span>
      </div>
      ${control('close', 'Fermer la visionneuse')}
    </div>
    <div class="msv-stage">
      <div class="msv-canvas"></div>
      <span class="msv-message" role="status"></span>
    </div>
    <div class="msv-bottom">
      ${control('prev', 'Image précédente')}
      <div class="msv-zoom" role="group" aria-label="Agrandissement">
        ${control('minus', 'Réduire')}
        <button type="button" class="msv-btn msv-level" aria-label="Réinitialiser le zoom" title="Réinitialiser le zoom">100 %</button>
        ${control('plus', 'Agrandir')}
      </div>
      ${control('next', 'Image suivante')}
    </div>
    <span class="msv-sr" id="msv-instructions"></span>`;

  const part = name => viewer.querySelector('.msv-' + name);
  const stage = part('stage');
  const canvas = part('canvas');
  const level = part('level');
  const pointers = new Map();
  const maxScale = 4;
  let trigger, slides, index, image, gesture;
  let scale = 1, x = 0, y = 0;
  let imageWidth = 0, imageHeight = 0;
  let lockOwned = false;
  let lastTap = null;
  let loaded = false;

  function draw() {
    const mx = Math.max(0, (imageWidth * scale - stage.clientWidth) / 2);
    const my = Math.max(0, (imageHeight * scale - stage.clientHeight) / 2);
    x = bounds(x, -mx, mx);
    y = bounds(y, -my, my);
    canvas.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    viewer.classList.toggle('msv-enlarged', scale > 1);
    level.textContent = Math.round(scale * 100) + ' %';
    level.setAttribute('aria-label', 'Zoom à ' + level.textContent + '. Réinitialiser le zoom');
    level.disabled = part('minus').disabled = !loaded || scale <= 1;
    part('plus').disabled = !loaded || scale >= maxScale;
  }
  function resize() {
    if (!viewer.open || !loaded) return;
    const fit = Math.min(stage.clientWidth / image.naturalWidth, stage.clientHeight / image.naturalHeight);
    imageWidth = image.naturalWidth * fit;
    imageHeight = image.naturalHeight * fit;
    draw();
  }
  function zoom(target, point = {x: 0, y: 0}) {
    if (!loaded) return;
    const next = bounds(target, 1, maxScale);
    x = point.x - (point.x - x) * next / scale;
    y = point.y - (point.y - y) * next / scale;
    scale = next;
    draw();
  }
  function clearGesture() {
    pointers.clear();
    gesture = null;
    lastTap = null;
    viewer.classList.remove('msv-drag');
  }
  function show(n) {
    clearGesture();
    index = (n + slides.length) % slides.length;
    const slide = slides[index];
    part('heading').textContent = slide.caption;
    part('index').textContent = slides.length > 1 ? (index + 1) + ' / ' + slides.length : '';
    part('prev').hidden = part('next').hidden = slides.length < 2;
    part('sr').textContent = (slides.length > 1 ? 'Flèches gauche et droite pour défiler. ' : '') +
      'Touches plus et moins pour zoomer, 0 pour réinitialiser. Utilisez les flèches pour déplacer une image agrandie. Échap pour fermer.';
    scale = 1;
    x = y = 0;
    loaded = false;
    draw();
    const img = new Image();
    image = img;
    img.draggable = false;
    img.alt = slide.caption;
    img.className = 'msv-image';
    canvas.replaceChildren(img);
    part('message').textContent = 'Chargement…';
    img.onload = () => {
      if (img !== image) return;
      loaded = true;
      part('message').textContent = '';
      img.classList.add('msv-loaded');
      resize();
    };
    img.onerror = () => {
      if (img === image) part('message').textContent = 'Image indisponible.';
    };
    img.src = slide.src;
  }
  const step = n => { if (slides.length > 1) show(index + n); };

  document.addEventListener('click', event => {
    const source = event.target.closest(selector);
    if (!source || viewer.open || source.disabled || event.defaultPrevented) return;
    const items = new Map();
    const selected = new URL(source.dataset.view, document.baseURI).href;
    for (const button of document.querySelectorAll(selector)) {
      if (button.dataset.set !== source.dataset.set || !button.dataset.view || button.disabled || button.closest('[hidden]')) continue;
      const src = new URL(button.dataset.view, document.baseURI).href;
      if (!items.has(src)) items.set(src, {
        src, caption: button.dataset.caption || button.querySelector('img')?.alt || 'Vue détaillée'
      });
    }
    if (!items.has(selected)) return;
    trigger = source;
    slides = [...items.values()];
    if (!viewer.isConnected) document.body.append(viewer);
    lockOwned = !document.documentElement.classList.contains('msv-lock');
    document.documentElement.classList.add('msv-lock');
    viewer.showModal();
    show(slides.findIndex(s => s.src === selected));
    part('close').focus({preventScroll: true});
  });
  viewer.addEventListener('close', () => {
    clearGesture();
    if (lockOwned) document.documentElement.classList.remove('msv-lock');
    canvas.replaceChildren();
    image = null;
    if (trigger?.isConnected) trigger.focus({preventScroll: true});
  });
  part('close').onclick = () => viewer.close();
  part('next').onclick = () => step(1);
  part('prev').onclick = () => step(-1);
  part('minus').onclick = () => zoom(scale - 0.5);
  part('plus').onclick = () => zoom(scale + 0.5);
  level.onclick = () => zoom(1);
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key;
    const arrow = {ArrowLeft:[1, 0], ArrowRight:[-1, 0], ArrowDown:[0, -1], ArrowUp:[0, 1]}[key];
    if (key === '+' || key === '=') zoom(scale + 0.5);
    else if (key === '-' || key === '_') zoom(scale - 0.5);
    else if (key === '0') zoom(1);
    else if (arrow && scale > 1 && !event.shiftKey) {
      x += arrow[0] * 65;
      y += arrow[1] * 65;
      draw();
    } else if (key === 'ArrowLeft' || key === 'PageUp') step(-1);
    else if (key === 'ArrowRight' || key === 'PageDown') step(1);
    else return;
    event.preventDefault();
  });

  function coords(event) {
    const b = stage.getBoundingClientRect();
    return {x:event.clientX - b.left - b.width / 2, y:event.clientY - b.top - b.height / 2};
  }
  function span() {
    const [a, b] = pointers.values();
    return {
      distance:Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      cx:(a.x + b.x) / 2, cy:(a.y + b.y) / 2
    };
  }
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !loaded || pointers.size >= 2) return;
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, coords(event));
    viewer.classList.add('msv-drag');
    gesture = pointers.size === 1
      ? {start:coords(event), x, y, swipe:scale === 1}
      : {...span(), x, y, scale};
  });
  stage.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    const p = coords(event);
    pointers.set(event.pointerId, p);
    if (pointers.size === 2) {
      const current = span();
      scale = bounds(gesture.scale * current.distance / gesture.distance, 1, maxScale);
      x = current.cx - (gesture.cx - gesture.x) * scale / gesture.scale;
      y = current.cy - (gesture.cy - gesture.y) * scale / gesture.scale;
    } else if (scale > 1) {
      x = gesture.x + p.x - gesture.start.x;
      y = gesture.y + p.y - gesture.start.y;
    }
    draw();
  });
  function endPointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) {
      gesture = {start:[...pointers.values()][0], x, y, swipe:false, pinched:true};
      return;
    }
    viewer.classList.remove('msv-drag');
    if (event.type !== 'pointerup' || gesture.pinched) return;
    const p = coords(event);
    const dx = p.x - gesture.start.x, dy = p.y - gesture.start.y;
    if (gesture.swipe && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      step(dx < 0 ? 1 : -1);
    } else if (Math.hypot(dx, dy) < 7) {
      const now = performance.now();
      if (lastTap && now - lastTap.time < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 25) {
        zoom(scale > 1 ? 1 : 2, p);
        lastTap = null;
      } else lastTap = {...p, time: now};
    }
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => stage.addEventListener(name, endPointer));
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);
})();
