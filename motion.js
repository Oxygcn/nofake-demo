(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const receiver = hero.querySelector('.receiver');
  const canvas = receiver.querySelector('.turn');
  const ctx = canvas.getContext('2d');
  const rays = hero.querySelector('.rays');
  const signal = document.querySelector('.signal');
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));

  // A graphic echo of the phone call, driven by the visitor's scroll speed.
  for (let i = 0; i < 36; i++) {
    const bar = document.createElementNS(signal.namespaceURI, 'rect');
    const height = 12 + 132 * Math.sin(i / 35 * Math.PI) ** 2 * (.23 + .77 * Math.cos(i * .49) ** 2);
    bar.setAttribute('x', 2 + i * 10);
    bar.setAttribute('y', 80 - height / 2);
    bar.setAttribute('width', 6);
    bar.setAttribute('height', height);
    bar.setAttribute('rx', 3);
    bar.style.setProperty('--phase', (Math.sin(i * .33) * 55 - 10) + '%');
    signal.append(bar);
  }

  const targets = document.querySelectorAll('section h2,.visual,article button>span:last-child,article p,#about p,.thread,.steps details,footer>button');
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      reveal.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -3% 0px'});
  for (const el of targets) {
    el.classList.add('watch');
    reveal.observe(el);
  }
  for (const photo of document.querySelectorAll('.visual')) {
    photo.addEventListener('pointermove', e => {
      if (reduce.matches || e.pointerType !== 'mouse') return;
      const rect = photo.getBoundingClientRect();
      photo.style.setProperty('--x', e.clientX - rect.left + 'px');
      photo.style.setProperty('--y', e.clientY - rect.top + 'px');
    });
  }

  // The hand and lead are one render per angle. The poster covers loading,
  // decode errors and reduced motion. Two decoders bound the transient memory.
  const source = i => 'assets/turn/' + String(i).padStart(2, '0') + '.webp';
  const frames = [];
  let loaded = false, loading = false;
  async function prepare() {
    if (!ctx || reduce.matches || loading || loaded) return;
    loading = true;
    const width = Math.min(1280, Math.round(receiver.offsetWidth * Math.min(1.5, devicePixelRatio)));
    canvas.width = width;
    canvas.height = Math.round(width * 5 / 9);
    const queue = Array.from({length:17}, (_,i) => i + 16);
    async function worker() {
      while (queue.length) {
        const index = queue.shift();
        const img = new Image();
        img.src = source(index);
        await img.decode();
        frames[index] = await createImageBitmap(img, {resizeWidth:width,resizeHeight:canvas.height,resizeQuality:'medium'});
      }
    }
    try {
      await Promise.all([worker(), worker()]);
      loaded = true;
      request();
    } catch {
      queue.length = 0;
      receiver.classList.remove('playing');
    } finally { loading = false; }
  }

  let visible = false, id = 0, last = 0, previous = -1;
  let angle = 0, pitch = 0, lift = 0;
  const canPlay = () => visible && !reduce.matches && !document.hidden && !document.querySelector('dialog[open]');
  function request() {
    if (!id && canPlay()) id = requestAnimationFrame(update);
  }
  function update(now) {
    id = 0;
    if (!canPlay()) return;
    const dt = clamp(now - last, 1, 45);
    last = now;
    const scroll = clamp(scrollY / hero.offsetHeight, 0, 1);
    // Only scrolling changes the viewing angle.
    const targetAngle = clamp(2.25 * scroll, 0, 1);
    const targetPitch = scroll * 5;
    const targetLift = 13 * scroll;
    const blend = 1 - Math.exp(-dt / 145);
    angle += (targetAngle - angle) * blend;
    pitch += (targetPitch - pitch) * blend;
    lift += (targetLift - lift) * blend;
    receiver.style.rotate = pitch + 'deg';
    receiver.style.translate = '0 ' + lift + '%';
    rays.style.translate = '0 ' + (angle * 27 + pitch * 14 + lift * 8) + '%';
    if (loaded) {
      const current = clamp(Math.round(16 + angle * 16), 16, 32);
      if (current !== previous) {
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(frames[current],0,0);
        previous = current;
      }
      receiver.classList.add('playing');
    }
    const error = Math.abs(targetAngle-angle) + Math.abs(targetPitch-pitch) + Math.abs(targetLift-lift);
    if (error > .003) request();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) { prepare(); request(); }
  }).observe(hero);
  window.addEventListener('scroll', request, {passive:true});
  window.addEventListener('resize', request);
  document.addEventListener('visibilitychange', request);
  document.addEventListener('close', request, true);
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      receiver.removeAttribute('style');
      rays.removeAttribute('style');
      receiver.classList.remove('playing');
    } else {
      if (visible) prepare();
      request();
    }
  });
})();
