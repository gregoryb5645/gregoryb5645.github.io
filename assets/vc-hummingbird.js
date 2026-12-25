(() => {
  const hero = document.querySelector('.av-hero-visual');
  const label = document.querySelector('.article-hero .eyebrow');
  if (!hero && !label) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let video, observer;
  function reset() {
    observer?.disconnect();
    if (!hero && label && video) ['display','align-items','justify-content','gap'].forEach(k => label.style.removeProperty(k));
    if (video) {
      video.pause();
      video.remove();
      video = null;
    }
  }
  function visit() {
    reset();
    try {
      const key = 'vc.nextLogo';
      const show = sessionStorage.getItem(key) !== 'skip';
      sessionStorage.setItem(key, show ? 'skip' : 'show');
      if (!show) return;
    } catch { return; }
    if (motion.matches || navigator.connection?.saveData) return;
    const target = hero || label;
    const play = () => {
      if (document.hidden || motion.matches) return;
      observer?.disconnect();
      const clip = document.createElement('video');
      if (!clip.canPlayType('video/mp4')) return;
      video = clip;
      clip.muted = clip.defaultMuted = clip.playsInline = clip.autoplay = true;
      clip.setAttribute('aria-hidden','true');
      clip.disablePictureInPicture = true;
      clip.style.cssText = hero
        ? 'position:absolute;inset:0;width:100%;height:100%;z-index:3;object-fit:contain;background:#041a2a;pointer-events:none'
        : 'display:block;flex:0 0 auto;width:clamp(80px,10vw,132px);height:auto;aspect-ratio:1;object-fit:contain;border-radius:12px;pointer-events:none';
      const clear = () => { if (clip === video) reset(); };
      clip.onerror = clear;
      if (hero) clip.onended = clear;
      else {
        label.style.display = 'flex';
        label.style.alignItems = 'center';
        label.style.justifyContent = 'space-between';
        label.style.gap = '16px';
      }
      clip.src = '/assets/hummingbird.mp4?v=14506';
      target.appendChild(clip);
      clip.play().catch(clear);
    };
    const observe = () => {
      if (!('IntersectionObserver' in window)) { play(); return; }
      observer = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) play();
      }, {threshold:0});
      observer.observe(target);
    };
    if (document.hidden) document.addEventListener('visibilitychange',observe,{once:true});
    else observe();
  }
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', e => { if (e.persisted) visit(); });
  motion.addEventListener?.('change', () => { if (motion.matches) reset(); });
  visit();
})();