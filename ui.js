// Classic script: copy, chips, toast. Works even if the 3D module fails to load.
(function () {
  const toast = document.getElementById('toast'); let tid;
  function say(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(tid); tid = setTimeout(() => toast.classList.remove('on'), 1600); }
  async function copy(text, label) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) {} ta.remove(); }
    say('已複製：' + label);
  }
  document.addEventListener('click', function (e) {
    const b = e.target.closest('.cp,.cpall,[data-all]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.term) { const card = b.closest('.card'); const d = card ? card.dataset.desc : (document.querySelector('.ddesc') || {}).textContent; copy(d ? b.dataset.term + '(' + d + ')' : b.dataset.term, b.dataset.term); }
    else if (b.dataset.cat) copy(b.dataset.cat, b.dataset.label);
    else copy(document.getElementById('alltext').textContent, '全部術語');
  }, true);
  const links = [...document.querySelectorAll('.topnav .chips a')], tabs = [...document.querySelectorAll('.gtab')], grps = [...document.querySelectorAll('.cgrp')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  const nav = document.querySelector('.topnav .chips');
  const obs = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      const i = secs.indexOf(e.target), g = e.target.dataset.g; links.forEach((a, j) => a.classList.toggle('on', i === j));
      tabs.forEach(t => t.classList.toggle('on', t.dataset.g === g)); grps.forEach(c => c.classList.toggle('cur', c.dataset.g === g));
      const a = links[i]; if (a) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
    }
  }, { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => s && obs.observe(s));
  try { const c = document.createElement('canvas'); if (!c.getContext('webgl2')) document.documentElement.classList.add('nogl'); } catch (e) { document.documentElement.classList.add('nogl'); }
  // Reference image = draggable overlay window; stage stays the hero (PT 21:11)
  const detail = document.getElementById('detail'), dref = detail && detail.querySelector('.dref');
  if (detail && dref) {
    detail.appendChild(dref);
    const min = document.createElement('button'); min.type = 'button'; min.className = 'refmin'; min.textContent = '–'; min.setAttribute('aria-label', '縮小參考圖');
    min.addEventListener('click', e => { e.stopPropagation(); dref.classList.toggle('min'); min.textContent = dref.classList.contains('min') ? '+' : '–'; });
    dref.appendChild(min);
    new MutationObserver(() => { if (!dref.querySelector('.refmin')) dref.appendChild(min); }).observe(dref, { childList: true });
    function place() { const w = dref.offsetWidth || 300; dref.style.left = Math.max(10, detail.clientWidth - w - 14) + 'px'; dref.style.top = '76px'; dref.style.right = 'auto'; }
    new MutationObserver(() => { if (!detail.hidden && !dref.hidden) requestAnimationFrame(place); }).observe(detail, { attributes: true, attributeFilter: ['hidden'] });
    let drag = null;
    dref.addEventListener('pointerdown', e => {
      if (e.target.closest('.refmin')) return;
      drag = { x: e.clientX - dref.offsetLeft, y: e.clientY - dref.offsetTop, moved: false };
      dref.setPointerCapture(e.pointerId);
    });
    dref.addEventListener('pointermove', e => {
      if (!drag) return;
      const nx = e.clientX - drag.x, ny = e.clientY - drag.y;
      if (Math.abs(nx - dref.offsetLeft) + Math.abs(ny - dref.offsetTop) > 4) drag.moved = true;
      dref.style.left = Math.min(Math.max(4, nx), detail.clientWidth - 60) + 'px';
      dref.style.top = Math.min(Math.max(30, ny), detail.clientHeight - 60) + 'px';
    });
    dref.addEventListener('pointerup', () => { setTimeout(() => drag = null, 0); });
    dref.addEventListener('click', e => { if (drag && drag.moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
})();
