(() => {
  'use strict';
  const find = q => document.querySelector(q);
  const menu = find('#site-menu'), toggle = find('.hamburger');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => {
    setMenu(!menu.classList.contains('open'));
    if (menu.classList.contains('open')) menu.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width:960px)').addEventListener('change', () => setMenu(false));

  const track = find('.showcase'), prev = find('[data-prev]'), next = find('[data-next]');
  function updateControls() {
    prev.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  function slide(direction) {
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    track.scrollBy({left:step * direction, behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
  prev.onclick = () => slide(-1);
  next.onclick = () => slide(1);
  track.addEventListener('scroll', updateControls, {passive:true});
  window.addEventListener('resize', updateControls);
  updateControls();

  for (const link of document.querySelectorAll('[data-service]')) {
    const title = link.closest('details').querySelector('summary').textContent.replace(/^\s*\d+\s*/, '').trim();
    const url = new URL(link.href);
    url.searchParams.set('text', 'Hi Pixel3D Studio, I’d like to discuss ' + title + ' for my business.');
    link.href = url.href;
  }
  // Move floating support out of the way of actionable controls.
  const launcher = find('.ask-pixel');
  const controls = document.querySelectorAll('.carousel-controls,.nav2,.stack,#referral-consent,.sculpture figcaption,.reel,.project-info>svg,.feedback .btn,#refer button,#refer a');
  let scheduled;
  function avoidOverlap() {
    if (scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      const bubble = launcher.getBoundingClientRect();
      const overlap = Array.from(controls).some(el => {
        const r = el.getBoundingClientRect();
        return r.height && r.top < bubble.bottom + 4 && r.bottom > bubble.top - 4 && r.left < bubble.right && r.right > bubble.left - 4;
      });
      launcher.classList.toggle('out-of-way', overlap);
    });
  }
  addEventListener('scroll', avoidOverlap, {passive:true});
  addEventListener('resize', avoidOverlap);
  new ResizeObserver(avoidOverlap).observe(document.body);
  avoidOverlap();

  const dialog = find('#player'), video = dialog.querySelector('video');
  if (!dialog.showModal) return;
  for (const link of document.querySelectorAll('[data-reel]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.setAttribute('aria-label', link.querySelector('h3').textContent);
      video.poster = link.querySelector('img').src;
      video.src = link.href;
      dialog.showModal();
      video.play().catch(() => { /* Native controls remain available. */ });
    });
  }
  dialog.addEventListener('click', e => {
    if (e.target === dialog || e.target.closest('.close-player')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
})();
