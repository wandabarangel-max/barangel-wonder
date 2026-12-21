/* barAngel navigation: hide on downward movement and restore on upward movement. */
(function () {
  'use strict';
  const header = document.getElementById('topbar');
  if (!header) return;

  const nestedPositions = new WeakMap();
  let lastWindowY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
  let framePending = false;
  const threshold = 6;
  const revealAtTop = 18;

  function reveal() {
    document.body.classList.remove('ba-topbar-hidden');
  }

  function update(current, previous, save) {
    const delta = current - previous;
    if (current <= revealAtTop) reveal();
    else if (delta > threshold) document.body.classList.add('ba-topbar-hidden');
    else if (delta < -threshold) reveal();
    save(current);
  }

  function onWindowScroll() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(() => {
      const y = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
      update(y, lastWindowY, value => { lastWindowY = value; });
      framePending = false;
    });
  }

  function onNestedScroll(event) {
    const target = event.target;
    if (!target || target === document || target === document.documentElement ||
        target === document.body || target === header || header.contains(target)) return;
    if (typeof target.scrollTop !== 'number' || target.scrollHeight <= target.clientHeight + 2) return;
    const current = Math.max(0, target.scrollTop);
    const previous = nestedPositions.has(target) ? nestedPositions.get(target) : current;
    update(current, previous, value => nestedPositions.set(target, value));
  }

  window.addEventListener('scroll', onWindowScroll, { passive: true });
  document.addEventListener('scroll', onNestedScroll, { passive: true, capture: true });
  window.addEventListener('pageshow', () => {
    lastWindowY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
    reveal();
  });
  window.addEventListener('hashchange', () => {
    lastWindowY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
    if (lastWindowY <= revealAtTop) reveal();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') reveal();
  });
  // A selected destination must never inherit a hidden navigation state.
  document.addEventListener('click', event => {
    if (event.target.closest('#ba-nav-drawer .ba-nav-link, #nav [data-v]:not([data-v="more"]), [data-go]')) {
      reveal();
    }
  }, true);
})();
