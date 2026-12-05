(() => {
  'use strict';

  const SELECTOR = '.r-1rnoaur';
  const BOTTOM_THRESHOLD = 24;
  const INPUT_WINDOW = 900;
  const isSession = () => /^\/session\/[^/]+\/?$/.test(location.pathname);
  let active = null;
  let route = '';
  let discoveryFrame = 0;

  // Happy inverts the outer list, so its visual bottom is scrollTop = 0.
  function findChat() {
    for (const element of document.querySelectorAll(SELECTOR)) {
      const wrapper = element.parentElement;
      if (!wrapper || !element.getClientRects().length) continue;
      const transform = getComputedStyle(wrapper).transform;
      if (transform === 'none') continue;
      const matrix = new DOMMatrixReadOnly(transform);
      if (matrix.d < 0 && /^(auto|scroll)$/.test(getComputedStyle(element).overflowY)) {
        return element;
      }
    }
    return null;
  }

  function attach(element) {
    let follow = true;
    let frame = 0;
    let inputUntil = 0;
    let pointerHeld = false;
    let previousTop = element.scrollTop;
    let content = null;
    const listeners = new AbortController();
    const passive = { passive: true, signal: listeners.signal };
    const nearBottom = () => element.scrollTop <= BOTTOM_THRESHOLD;
    const inputActive = () => pointerHeld || performance.now() < inputUntil;
    const noteInput = () => { inputUntil = performance.now() + INPUT_WINDOW; };

    function schedule() {
      if (!follow || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!element.isConnected || !isSession() || location.pathname !== route) {
          reconcile();
          return;
        }
        if (!follow || (inputActive() && !nearBottom())) return;
        if (element.scrollTop > 0) {
          element.scrollTo({ top: 0, behavior: 'instant' });
          previousTop = element.scrollTop;
        }
      });
    }

    // Only actual manual movement pauses following; layout-induced scrolls do not.
    function onScroll() {
      const top = element.scrollTop;
      if (nearBottom()) {
        if (!follow) follow = true;
      } else if (inputActive() && top !== previousTop) {
        follow = false;
      }
      previousTop = top;
      if (follow && !inputActive()) schedule();
    }

    function onPointerDown(event) {
      const rect = element.getBoundingClientRect();
      const gutter = Math.max(14, rect.width - element.clientWidth + 4);
      const onScrollbar = event.clientX <= rect.left + gutter || event.clientX >= rect.right - gutter;
      if (event.pointerType === 'touch' || event.button === 1 || onScrollbar) {
        pointerHeld = true;
        noteInput();
      }
    }

    function onPointerEnd() {
      if (pointerHeld) noteInput();
      pointerHeld = false;
    }

    function onKeyDown(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, button, [contenteditable]:not([contenteditable="false"]), [role="textbox"]')) return;
      noteInput();
    }

    element.addEventListener('scroll', onScroll, passive);
    element.addEventListener('wheel', noteInput, passive);
    element.addEventListener('pointerdown', onPointerDown, passive);
    element.addEventListener('touchmove', noteInput, passive);
    window.addEventListener('pointerup', onPointerEnd, passive);
    window.addEventListener('pointercancel', onPointerEnd, passive);
    window.addEventListener('blur', onPointerEnd, passive);
    element.addEventListener('keydown', onKeyDown, { signal: listeners.signal });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) schedule();
    }, { signal: listeners.signal });

    // Observe the viewport and its content, including streamed text and virtual-list resizing.
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    function updateContent() {
      const next = element.firstElementChild;
      if (next === content) return;
      if (content) resize.unobserve(content);
      content = next;
      if (content) resize.observe(content);
    }
    updateContent();
    const changes = new MutationObserver(() => {
      updateContent();
      schedule();
    });
    changes.observe(element, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style']
    });
    schedule();

    return {
      element,
      stop() {
        listeners.abort();
        changes.disconnect();
        resize.disconnect();
        if (frame) cancelAnimationFrame(frame);
      }
    };
  }

  function reconcile() {
    if (discoveryFrame) cancelAnimationFrame(discoveryFrame);
    discoveryFrame = 0;
    const nextRoute = isSession() ? location.pathname : '';
    if (active && (nextRoute !== route || !active.element.isConnected)) {
      active.stop();
      active = null;
    }
    route = nextRoute;
    if (!route || active) return;
    const element = findChat();
    if (element) active = attach(element);
  }

  function requestDiscovery() {
    const nextRoute = isSession() ? location.pathname : '';
    if (nextRoute === route && (active?.element.isConnected || !nextRoute)) return;
    if (!discoveryFrame) discoveryFrame = requestAnimationFrame(reconcile);
  }

  // The host is a single-page app. Watch only structural changes globally.
  const lifecycle = new MutationObserver(requestDiscovery);
  lifecycle.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', requestDiscovery);
  window.addEventListener('pageshow', requestDiscovery);
  reconcile();
})();
