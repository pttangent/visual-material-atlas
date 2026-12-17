(() => {
  const sections = [...document.querySelectorAll('.chapter')];
  const picker = document.querySelector('#picker');
  const plain = document.querySelector('#plain');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches;
  function motion() {
    document.body.classList.toggle('play', playing);
    document.querySelectorAll('[data-motion]').forEach(b => {
      b.textContent = playing ? '暫停動效' : '播放動效';
    });
  }
  reduced.addEventListener('change', () => { playing = !reduced.matches; motion(); });
  motion();
  const chapterId = i => sections[i].id;
  let active = 0;
  function show(i) {
    active = i;
    sections.forEach((s, n) => { s.hidden = n !== i; });
    picker.value = chapterId(i);
    document.querySelectorAll('.counter').forEach(el => {
      el.textContent = String(i + 1).padStart(2,'0') + ' / 12';
    });
    document.querySelectorAll('[data-step]').forEach(link => {
      const other = i + Number(link.dataset.step);
      const valid = other >= 0 && other < sections.length;
      if (valid) link.setAttribute('href', '#' + chapterId(other));
      else link.removeAttribute('href');
      link.setAttribute('aria-disabled', String(!valid));
    });
  }
  function route(scroll) {
    const hash = location.hash.slice(1);
    const i = sections.findIndex(s => s.id === hash);
    if (hash === 'plain') {
      plain.open = true;
      if (scroll) plain.scrollIntoView();
    } else if (i >= 0 || !hash) {
      show(i < 0 ? 0 : i);
      if (scroll && i >= 0) document.querySelector('.toolbar').scrollIntoView();
      if (scroll && !hash) window.scrollTo(0,0);
    }
  }
  function navigate(i) {
    history.pushState(null, '', '#' + chapterId(i));
    show(i);
    document.querySelector('.toolbar').scrollIntoView();
  }
  picker.addEventListener('change', () => navigate(picker.selectedIndex));
  window.addEventListener('popstate', () => route(true));
  window.addEventListener('hashchange', () => route(true));
  show(0);
  route(Boolean(location.hash));
  let timer;
  const status = document.querySelector('#status');
  function message(s) {
    status.textContent = s;
    status.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => status.classList.remove('on'), 1600);
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); return; } catch {}
    const field = document.createElement('textarea');
    field.value = value;
    field.style.cssText = 'position:fixed;left:-10000px;top:0';
    const previous = document.activeElement;
    document.body.append(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    previous?.focus({preventScroll:true});
    if (!ok) throw new Error('clipboard');
  }
  document.addEventListener('click', async event => {
    const step = event.target.closest('[data-step]');
    if (step && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      if (step.getAttribute('aria-disabled') !== 'true') navigate(active + Number(step.dataset.step));
      return;
    }
    if (event.target.closest('[data-motion]')) { playing = !playing; motion(); return; }
    if (event.target.closest('a[href="#plain"]')) plain.open = true;
    const b = event.target.closest('[data-term],[data-category],[data-all]');
    if (!b) return;
    const value = b.dataset.term ?? b.dataset.category ?? document.querySelector('.all').textContent;
    try {
      await copy(value);
      message(b.dataset.term ? '已複製「' + value + '」' : b.hasAttribute('data-all') ? '已複製全部 120 詞' : '已複製本類 10 詞');
    } catch { message('複製未成功，可在頁尾選取純文字。'); }
  });
})();
