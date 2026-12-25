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
  const panel = logo.parentElement;
  const experiment = document.getElementById('vc-experiment');
  const trial = document.getElementById('vc-trial');
  const question = document.getElementById('vc-question');
  let count = 0, timer, requested = false;
  experiment.hidden = false;
  function displaySound(on) {
    sound.hidden = !on;
    panel.toggleAttribute('data-active', on);
    if (on && requested) {
      requested = false;
      count++;
      trial.textContent = 'n = ' + count;
      question.textContent = count === 1 ? 'Promising. Can you reproduce it?' :
        count === 2 ? 'Replicated. Now we’re doing science.' :
        count === 3 ? 'Three trials. One very patient bird.' :
        count === 4 ? 'The bird would like co-authorship.' :
        'Still humming. The data holds up.';
    }
  }
  function pauseState(paused) {
    panel.toggleAttribute('data-paused',paused);
    pause.title = paused ? 'Resume animation' : 'Pause animation';
    pause.setAttribute('aria-label',pause.title);
    pause.querySelector('path').setAttribute('d',paused ? 'M3 1L15 8L3 15Z' : 'M3 2h3v12H3zm7 0h3v12h-3z');
  }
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
    requested = false;
    displaySound(false);
    showImage(still);
    pause.hidden = sound.hidden = true;
  }
  function fallback() {
    if (!started) return;
    requested = false;
    showImage(animation);
    displaySound(false);
  }
  async function start() {
    const id = ++serial;
    started = true;
    stopped = false;
    pauseState(false);
    pause.hidden = false;
    displaySound(false);
    showImage(animation);
    if (video.error) { requested = false; return; }
    video.hidden = false;
    video.currentTime = 0;
    video.muted = false;
    try { await video.play(); }
    catch {
      if (id !== serial) return;
      requested = false;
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
    displaySound(!video.muted);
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
    else { video.muted = true; displaySound(false); }
  };
  logo.onclick = experiment.onclick = () => { requested = true; start(); };
  pause.onclick = () => {
    if (stopped) { start(); return; }
    stopped = true;
    stop();
    pauseState(true);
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