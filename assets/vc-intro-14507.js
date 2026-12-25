(() => {
  const film = document.getElementById('vc-intro');
  const sound = document.getElementById('vc-audio');
  const skip = document.getElementById('vc-skip');
  const logo = document.getElementById('vc-logo');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = true, visible = !('IntersectionObserver' in window), attempt = 0;
  function finish() {
    ++attempt;
    pending = false;
    film.pause();
    film.hidden = skip.hidden = sound.hidden = true;
  }
  function label() { sound.textContent = film.muted ? 'Sound on' : 'Mute'; }
  async function start() {
    const id = ++attempt;
    pending = false;
    film.hidden = false;
    film.muted = false;
    film.currentTime = 0;
    label();
    try { await film.play(); }
    catch {
      if (id !== attempt) return;
      film.muted = true;
      label();
      try { await film.play(); }
      catch { if (id === attempt) finish(); }
    }
  }
  function check() {
    if (pending && visible && !document.hidden && !motion.matches) start();
  }
  film.onplaying = () => {
    if (film.hidden) return;
    label();
    sound.hidden = skip.hidden = false;
  };
  film.onended = () => {
    skip.hidden = true;
    if (!film.muted) sound.hidden = true;
  };
  film.onerror = skip.onclick = finish;
  sound.onclick = () => {
    if (film.muted) start();
    else { film.muted = true; label(); }
  };
  logo.onclick = start;
  window.addEventListener('pagehide', finish);
  window.addEventListener('pageshow', e => {
    if (e.persisted) { pending = true; check(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { finish(); pending = true; }
    else check();
  });
  motion.addEventListener?.('change', () => { if (motion.matches) finish(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) { finish(); pending = true; visible = false; }
        else if (entry.intersectionRatio >= .25) visible = true;
      }
      check();
    }, {threshold:[0,.25]}).observe(logo);
  }
  check();
})();