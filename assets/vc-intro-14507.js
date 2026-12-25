(() => {
  const film = document.getElementById('vc-intro');
  if (!film) return;
  const sound = document.getElementById('vc-audio');
  const skip = document.getElementById('vc-skip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'vitracell.intro.14507';
  const finish = () => {
    film.pause();
    film.hidden = skip.hidden = sound.hidden = true;
  };
  const label = () => { sound.textContent = film.muted ? 'Sound on' : 'Mute'; };
  const play = async () => {
    try { await film.play(); }
    catch (err) {
      if (film.hidden || err.name === 'AbortError') return;
      if (film.muted || err.name !== 'NotAllowedError') { finish(); return; }
      film.muted = true;
      label();
      try { await film.play(); } catch { finish(); }
    }
  };
  film.onplaying = () => {
    try { sessionStorage.setItem(key,'1'); } catch {}
    label();
    sound.hidden = skip.hidden = false;
  };
  film.onended = () => {
    skip.hidden = true;
    if (!film.muted) sound.hidden = true;
  };
  film.onerror = skip.onclick = finish;
  sound.onclick = () => {
    if (film.muted) {
      film.muted = false;
      film.currentTime = 0;
      play();
    } else film.muted = true;
    label();
  };
  window.addEventListener('pagehide',finish);
  motion.addEventListener?.('change', () => { if (motion.matches) finish(); });
  function start() {
    if (motion.matches || film.error) return;
    try { if (sessionStorage.getItem(key)) return; } catch {}
    film.hidden = false;
    film.src = '/assets/vitracell-intro-14507.mp4';
    play();
  }
  if (document.hidden) document.addEventListener('visibilitychange',start,{once:true});
  else start();
})();