// Preserve the space under the fixed menu when larger text wraps its links.
(() => {
  const bar = document.querySelector('.site-with-pinned-nav > .top');
  if (!bar) return;
  let previous;
  const sync = () => {
    const height = Math.ceil(bar.getBoundingClientRect().height);
    if (height && height !== previous) {
      previous = height;
      document.documentElement.style.setProperty('--shiba-nav-rendered', height + 'px');
    }
  };
  if ('ResizeObserver' in window) new ResizeObserver(sync).observe(bar);
  else addEventListener('resize', sync, {passive:true});
  sync();
})();
