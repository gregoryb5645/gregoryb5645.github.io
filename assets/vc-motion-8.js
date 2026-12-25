(() => {
  const video = document.getElementById('vc-intro');
  const logo = document.getElementById('vc-logo');
  const image = logo.querySelector('img');
  const sound = document.getElementById('vc-audio');
  const pause = document.getElementById('vc-skip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const animation = '/assets/hummingbird-motion-8.webp';
  const still = '/assets/vitracell-mark-14507.webp';
  let visible = !('IntersectionObserver' in window), stopped = false, started = false, serial = 0;
  let timer;
  function showImage(src) {
    clearTimeout(timer);
    video.style.opacity = '0';
    video.hidden = true;
    video.pause();
    if (image.getAttribute('src') !== src) image.src = src;
  }
  function stop() {
    ++serial;
    started = false;
    showImage(still);
    pause.hidden = sound.hidden = true;
  }
  function fallback() {
    if (!started) return;
    showImage(animation);
    sound.textContent = 'Sound on';
  }
  async function start() {
    const id = ++serial;
    started = true;
    stopped = false;
    pause.textContent = 'Pause animation';
    pause.hidden = sound.hidden = false;
    sound.textContent = 'Sound on';
    showImage(animation);
    if (video.error) return;
    video.hidden = false;
    video.currentTime = 0;
    video.muted = false;
    try { await video.play(); }
    catch {
      if (id !== serial) return;
      video.muted = true;
      try { await video.play(); } catch { if (id === serial) fallback(); }
    }
  }
  video.onplaying = () => {
    if (!started) return;
    clearTimeout(timer);
    video.hidden = false;
    video.style.opacity = '1';
    image.src = still;
    sound.textContent = video.muted ? 'Sound on' : 'Mute';
  };
  video.onwaiting = () => {
    clearTimeout(timer);
    timer = setTimeout(fallback, 1200);
  };
  video.onerror = fallback;
  video.onended = () => {
    if (!started || motion.matches) { stop(); return; }
    video.muted = true;
    video.currentTime = 0;
    const id = serial;
    video.play().catch(() => { if (id === serial) fallback(); });
  };
  sound.onclick = () => {
    if (video.hidden || video.muted) start();
    else { video.muted = true; sound.textContent = 'Sound on'; }
  };
  logo.onclick = start;
  pause.onclick = () => {
    if (stopped) { start(); return; }
    stopped = true;
    stop();
    pause.textContent = 'Resume animation';
    pause.hidden = false;
  };
  function update() {
    if (!visible || document.hidden) { if (!stopped) stop(); return; }
    if (!started && !stopped && !motion.matches) start();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      for (const e of entries) {
        visible = e.isIntersecting;
        update();
      }
    }).observe(logo);
  }
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',e => { if (e.persisted) { stopped = false; update(); } });
  document.addEventListener('visibilitychange',update);
  motion.addEventListener?.('change', () => { stop(); stopped = false; update(); });
  update();
})();