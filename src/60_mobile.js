// ---------- 60 手機 UI：mctrl 控件 / mmotion 動效 / mstyle 風格（真 HTML/CSS，無圖片） ----------
const mu_ic = {
  home: 'M4 11l8-7 8 7v9H4z', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4', heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6', bell: 'M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4',
  wifi: 'M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5v.01', plane: 'M3 13l8-2 4-8 2 1-2 8 6 2v2l-7-1-2 5-2-1 1-5-8 2z',
  moon: 'M20 14A8 8 0 1110 4a6 6 0 0010 10z', sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6', chev: 'M9 6l6 6-6 6', back: 'M15 6l-6 6 6 6',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12l5 5 9-10', close: 'M6 6l12 12M18 6L6 18', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 00-4-10z',
  snow: 'M12 3v18M4.5 7.5l15 9M4.5 16.5l15-9', curtain: 'M4 4h16M6 4v16M18 4v16M6 8c4 0 4 12 0 12M18 8c-4 0-4 12 0 12', speaker: 'M7 3h10v18H7zM12 8v.01M12 17a3 3 0 100-6 3 3 0 000 6z',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', compass: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z', share: 'M12 15V4M8 8l4-4 4 4M5 12v8h14v-8',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', vol: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6', sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2', play: 'M8 5l11 7-11 7z', mail: 'M3 6h18v12H3zM3 7l9 7 9-7', link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', cam: 'M3 8h4l2-3h6l2 3h4v11H3zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z', note: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2', dots: 'M5 12v.01M12 12v.01M19 12v.01', fire: 'M12 21c-4 0-6-3-6-6 0-4 4-6 4-11 3 2 6 5 6 9 1-1 1-2 1-3 1 2 1 3 1 4 0 4-2 7-6 7z',
};
const mu_i = (n, s = 22) => `<svg class="mu-i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${mu_ic[n]}"/></svg>`;
const mu_cl = (v, a, b) => Math.min(b, Math.max(a, v));
const mu_red = () => reduced; // reduced-motion flag (const in 99_app.js, initialised before any mk() call)
const mu_q = (r, s) => r.querySelector(s), mu_qa = (r, s) => [...r.querySelectorAll(s)];
const mu_k = (el) => { const r = el.getBoundingClientRect(); return (r.width / (el.offsetWidth || 1)) || 1; };
function mu_T() {
  const s = new Set();
  return { to(f, ms) { const id = setTimeout(() => { s.delete(id); f(); }, ms); s.add(id); return id; }, iv(f, ms) { const id = setInterval(f, ms); s.add(id); return id; }, off(id) { clearTimeout(id); s.delete(id); }, clear() { s.forEach((id) => { clearTimeout(id); clearInterval(id); }); s.clear(); } };
}
// 指標拖動（滑鼠＋觸控，座標已除以畫面縮放）
function mu_drag(el, h) {
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const k = mu_k(el); try { el.setPointerCapture(e.pointerId); } catch (_) {}
    const s = { x: e.clientX, y: e.clientY, k }; let lx = e.clientX, ly = e.clientY, lt = e.timeStamp, vx = 0, vy = 0, moved = false;
    const inf = (ev) => ({ dx: (ev.clientX - s.x) / k, dy: (ev.clientY - s.y) / k, vx, vy, k, ev, moved });
    h.down && h.down(e, inf(e));
    const mv = (ev) => {
      const dt = Math.max(1, ev.timeStamp - lt);
      vx = vx * 0.4 + 0.6 * ((ev.clientX - lx) / k / dt * 1000); vy = vy * 0.4 + 0.6 * ((ev.clientY - ly) / k / dt * 1000);
      lx = ev.clientX; ly = ev.clientY; lt = ev.timeStamp;
      if (Math.abs(ev.clientX - s.x) + Math.abs(ev.clientY - s.y) > 4 * k) moved = true;
      h.move && h.move(ev, inf(ev));
    };
    const up = (ev) => {
      el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      if (ev.timeStamp - lt > 90) { vx = 0; vy = 0; }
      h.up && h.up(ev, inf(ev));
    };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
}
const mu_grp = (rows) => `<div class="mu-grp">${rows.join('')}</div>`;
const mu_sw = (on, dis, n = '') => `<button class="mu-sw${on ? ' on' : ''}" role="switch" aria-checked="${!!on}"${dis ? ' disabled' : ''} data-n="${n}"><i></i></button>`;
const mu_li = (ic, col, t, sub, tail) => `<div class="mu-li"><b class="mu-ib" style="background:${col}">${mu_i(ic, 17)}</b><div class="mu-lt"><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div>${tail || ''}</div>`;
const mu_chev = '<span class="mu-ch">' + mu_i('chev', 16) + '</span>';
const mu_nav = (act, ids = ['home', 'compass', 'heart', 'user'], lab = ['首頁', '探索', '收藏', '我的']) => `<nav class="mu-nav" style="--i:${act};--n:${ids.length}"><i class="mu-nind"></i>${ids.map((d, i) => `<button class="${i === act ? 'on' : ''}" data-i="${i}">${mu_i(d, 23)}<span>${lab[i]}</span></button>`).join('')}</nav>`;
function mu_ctrl(o) {
  return {
    cls: 'mu-c', p: [['設計語言', '主色 #2F6BFF · 圓角 14px · 系統字'], ...(o.p || [])],
    mk(root, mode) {
      const card = mode === 'card';
      root.innerHTML = card ? `<div class="mu-bg"><div class="mu-scr"><div class="mu-sx ${o.cx || ''}">${o.card ? o.card() : o.det()}</div></div></div>`
        : `<div class="mu-app"><div class="mu-nv"><b>${o.t}</b></div><div class="mu-ct ${o.cx || ''}">${o.det()}</div></div>`;
      const T = mu_T(); const api = (o.wire && o.wire(root, mode, T)) || {}; const st = api.stop;
      api.stop = () => { T.clear(); st && st(); }; return api;
    },
  };
}
const mu_say = (r, t) => { const s = mu_q(r, '.mu-st'); if (s) { s.textContent = t; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); } };

// ===== 20 控件 =====
const MU_CTRL = [
  // 0 按鈕
  mu_ctrl({ t: '商品', p: [['層級', '主 / 次 / 幽靈，另有停用'], ['按下', '縮 3% + 加深']],
    det: () => `<div class="mu-hero2"><i></i></div><h3 class="mu-h">北歐木質檯燈</h3><p class="mu-pr">NT$ 1,280 <s>1,580</s></p><p class="mu-tx">橡木燈座與亞麻燈罩，暖白光 2700K，可調亮度。</p>
      <div class="mu-stack"><button class="mu-btn p">立即購買</button><button class="mu-btn s">加入購物車</button><button class="mu-btn g">稍後再說</button><button class="mu-btn p" disabled>已售完</button></div><p class="mu-st">按一下按鈕，看按下回饋</p>`,
    card: () => `<div class="mu-prod"><i class="mu-pimg"></i><div><b>北歐木質檯燈</b><span>NT$ 1,280</span></div></div><div class="mu-stack"><button class="mu-btn p">立即購買</button><button class="mu-btn s">加入購物車</button><button class="mu-btn g">稍後再說</button></div>`,
    wire: (r) => { mu_qa(r, '.mu-btn').forEach((b) => b.addEventListener('click', () => mu_say(r, `已按下：${b.textContent}`))); } }),
  // 1 底部導航
  mu_ctrl({ t: '首頁', cx: 'navx', p: [['項目', '4 個一級入口'], ['當前頁', '藍色圖示 + 頂部指示條']],
    det: () => `<div class="mu-pg"><div class="mu-pgh">首頁</div><div class="mu-pgc"></div></div>${mu_nav(0)}`,
    card: () => `<div class="mu-lines"><i></i><i></i><i style="width:60%"></i><i class="b"></i></div>${mu_nav(0)}`,
    wire: (r, mode) => { if (mode === 'card') return; const names = ['首頁', '探索', '收藏', '我的'], cols = ['#dce6ff', '#d9f2e6', '#ffe0e6', '#fff0d1'];
      const nv = mu_q(r, '.mu-nav'), pc = mu_q(r, '.mu-pgc'), ph = mu_q(r, '.mu-pgh'), tt = mu_q(r, '.mu-nv b');
      const set = (i) => { nv.style.setProperty('--i', i); mu_qa(nv, 'button').forEach((b, j) => b.classList.toggle('on', i === j)); ph.textContent = tt.textContent = names[i];
        pc.innerHTML = [0, 1, 2].map((n) => `<div class="mu-blk" style="background:${cols[i]};height:${[120, 84, 96][n]}px"></div>`).join(''); pc.classList.remove('fd'); void pc.offsetWidth; pc.classList.add('fd'); };
      mu_qa(nv, 'button').forEach((b) => b.addEventListener('click', () => set(+b.dataset.i))); set(0); } }),
  // 2 Tabs
  mu_ctrl({ t: '社群', cx: 'tabx', p: [['指示條', '底線滑動 .25s'], ['手勢', '點擊或左右滑動']],
    det: () => mu_tabsHtml(true), card: () => mu_tabsHtml(false),
    wire: (r, mode) => { const tb = mu_q(r, '.mu-tabs'), pn = mu_q(r, '.mu-tpn'); let cur = 0;
      const set = (i) => { cur = mu_cl(i, 0, 3); tb.style.setProperty('--i', cur); mu_qa(tb, 'button').forEach((b, j) => b.classList.toggle('on', j === cur)); pn.style.transform = `translateX(${-cur * 25}%)`; };
      mu_qa(tb, 'button').forEach((b, j) => b.addEventListener('click', () => set(j)));
      if (mode === 'detail') mu_drag(mu_q(r, '.mu-tclip'), { up: (e, i) => { if (Math.abs(i.dx) > 50) set(cur + (i.dx < 0 ? 1 : -1)); } });
      set(mode === 'card' ? 1 : 0); } }),
  // 3 分段控件
  mu_ctrl({ t: '活動', p: [['選項', '日 / 週 / 月（互斥）'], ['滑塊', '位移 .25s']],
    det: () => `<div class="mu-seg" style="--n:3;--i:1"><i class="mu-th"></i><button>日</button><button class="on">週</button><button>月</button></div><div class="mu-chart"></div><p class="mu-tx c">平均步數 <b class="mu-big">8,420</b></p>`,
    card: () => `<div class="mu-seg" style="--n:3;--i:1"><i class="mu-th"></i><button>日</button><button class="on">週</button><button>月</button></div><div class="mu-chart"></div><p class="mu-tx c">平均步數 <b class="mu-big">8,420</b></p>`,
    wire: (r) => { const sg = mu_q(r, '.mu-seg'), ch = mu_q(r, '.mu-chart'), big = mu_q(r, '.mu-big');
      const D = [[30, 55, 80, 45, 90, 65, 40, 70, 50, 60, 85, 35], [60, 82, 48, 90, 70, 38, 66], [55, 70, 62, 84, 76, 58, 92, 68, 74, 81]], V = ['3,260', '8,420', '7,915'];
      const set = (i) => { sg.style.setProperty('--i', i); mu_qa(sg, 'button').forEach((b, j) => b.classList.toggle('on', i === j)); const old = ch.children.length;
        if (old !== D[i].length) ch.innerHTML = D[i].map(() => '<i></i>').join(''); [...ch.children].forEach((b, n) => { b.style.height = D[i][n] + '%'; b.classList.toggle('hi', D[i][n] === Math.max(...D[i])); }); big.textContent = V[i]; };
      ch.innerHTML = D[1].map(() => '<i style="height:0"></i>').join(''); requestAnimationFrame(() => set(1));
      mu_qa(sg, 'button').forEach((b, j) => b.addEventListener('click', () => set(j))); set(1); } }),
  // 4 開關
  mu_ctrl({ t: '設定', p: [['狀態', '開 / 關 / 停用'], ['手勢', '點擊或拖動圓鈕']],
    det: () => mu_grp([mu_li('plane', '#ff9f0a', '飛航模式', '', mu_sw(0)), mu_li('wifi', '#2F6BFF', 'Wi-Fi', 'Home-5G', mu_sw(1)), mu_li('bell', '#ff453a', '通知', '', mu_sw(1)), mu_li('moon', '#6e5bd6', '勿擾模式', '', mu_sw(0)), mu_li('sliders', '#8e8e93', '省電模式', '電量足夠時無法開啟', mu_sw(0, 1))]) + '<p class="mu-st">切換開關，或拖動圓鈕</p>',
    card: () => mu_grp([mu_li('plane', '#ff9f0a', '飛航模式', '', mu_sw(0)), mu_li('wifi', '#2F6BFF', 'Wi-Fi', 'Home-5G', mu_sw(1)), mu_li('moon', '#6e5bd6', '勿擾模式', '', mu_sw(0, 1))]),
    wire: (r) => { mu_qa(r, '.mu-sw').forEach((s) => { const set = (v) => { s.classList.toggle('on', v); s.setAttribute('aria-checked', v); const n = mu_q(s.closest('.mu-li'), '.mu-lt b'); if (n) mu_say(r, `${n.textContent}：${v ? '開' : '關'}`); };
      s.addEventListener('click', () => { if (!s._d) set(!s.classList.contains('on')); s._d = 0; });
      mu_drag(s, { down: () => s.classList.add('dn'), move: (e, i) => { if (i.moved) { s._d = 1; s.style.setProperty('--dx', mu_cl(i.dx, -22, 22) + 'px'); } }, up: (e, i) => { s.classList.remove('dn'); s.style.removeProperty('--dx'); if (s._d) set(i.dx > 0); } }); }); } }),
  // 5 滑桿
  mu_ctrl({ t: '顯示與聲音', p: [['取值', '0–100，即時氣泡'], ['操作', '拖動或方向鍵']],
    det: () => `<h4 class="mu-sec">亮度</h4><div class="mu-sr">${mu_i('sun', 18)}${mu_slHtml(62)}${mu_i('sun', 24)}</div><h4 class="mu-sec">音量</h4><div class="mu-sr">${mu_i('vol', 18)}${mu_slHtml(35)}${mu_i('vol', 24)}</div><h4 class="mu-sec">鎖定中</h4><div class="mu-sr dis">${mu_i('moon', 18)}${mu_slHtml(50)}${mu_i('moon', 24)}</div>`,
    card: () => `<h4 class="mu-sec">音量</h4><div class="mu-sr big">${mu_i('vol', 18)}${mu_slHtml(68, 1)}${mu_i('vol', 24)}</div><p class="mu-tx c">拖動時氣泡跟著圓鈕，顯示目前數值</p>`,
    wire: (r, mode) => { mu_qa(r, '.mu-sl').forEach((s) => { if (s.closest('.dis')) return; const trk = mu_q(s, '.mu-trk'), bub = mu_q(s, '.mu-bub'); let v = +s.dataset.v;
      const set = (n) => { v = mu_cl(Math.round(n), 0, 100); s.style.setProperty('--v', v / 100); bub.textContent = v; s.setAttribute('aria-valuenow', v); };
      const at = (e) => { const b = trk.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); };
      if (mode === 'detail') { mu_drag(s, { down: (e) => { s.classList.add('act'); at(e); }, move: (e) => at(e), up: () => s.classList.remove('act') });
        s.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') set(v - 5); else if (e.key === 'ArrowRight') set(v + 5); }); s.addEventListener('focus', () => s.classList.add('act')); s.addEventListener('blur', () => s.classList.remove('act')); } }); } }),
  // 6 步進器
  mu_ctrl({ t: '點餐', p: [['範圍', '0–5，步長 1'], ['極值', '到限時該側按鈕變灰']],
    det: () => mu_grp([mu_stRow('美式咖啡', 60, 0), mu_stRow('拿鐵', 90, 2), mu_stRow('手沖單品', 150, 5)]) + '<p class="mu-tx c">合計 <b class="mu-big mu-tot">NT$ 180</b></p>',
    card: () => mu_grp([mu_stRow('美式咖啡', 60, 0), mu_stRow('拿鐵', 90, 2), mu_stRow('手沖單品', 150, 5)]),
    wire: (r, mode) => { const rows = mu_qa(r, '.mu-sr2'); const sum = () => { const t = mu_q(r, '.mu-tot'); if (t) t.textContent = 'NT$ ' + rows.reduce((a, w) => a + w.dataset.p * +mu_q(w, 'output').textContent, 0); };
      rows.forEach((w) => { const o = mu_q(w, 'output'), m = mu_q(w, '.m'), p = mu_q(w, '.p'); const upd = () => { const n = +o.textContent; m.disabled = n <= 0; p.disabled = n >= 5; sum(); };
        const step = (d) => { o.textContent = mu_cl(+o.textContent + d, 0, 5); o.classList.remove('bp'); void o.offsetWidth; o.classList.add('bp'); upd(); };
        [[m, -1], [p, 1]].forEach(([b, d]) => { let t1, t2; const stop = () => { clearTimeout(t1); clearInterval(t2); }; b.addEventListener('click', (e) => { if (e.detail === 0) step(d); });
          b.addEventListener('pointerdown', (e) => { if (b.disabled) return; step(d); t1 = setTimeout(() => { t2 = setInterval(() => { step(d); if (b.disabled) stop(); }, 130); }, 420); });
          ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stop)); });
        upd(); }); sum(); } }),
  // 7 搜尋欄
  mu_ctrl({ t: '搜尋', p: [['狀態', '輸入 → 清除鈕 + 建議'], ['建議', '關鍵字高亮']],
    det: () => mu_sbHtml('') + '<div class="mu-sg"></div>', card: () => mu_sbHtml('植') + '<div class="mu-sg"></div>',
    wire: (r, mode) => { const inp = mu_q(r, 'input'), clr = mu_q(r, '.mu-x'), sg = mu_q(r, '.mu-sg'), W = ['多肉植物', '多肉盆栽', '多肉澆水頻率', '龜背芋養護', '琴葉榕葉片發黃', '虎尾蘭擺放', '黃金葛水培', '蕨類濕度', '薰衣草修剪', '盆栽土配方', '植物燈選購', '陽台綠植', '室內植物推薦', '澆水提醒'];
      const rend = () => { const q = inp.value.trim(); clr.hidden = !inp.value; const hit = (q ? W.filter((w) => w.includes(q)) : W.slice(0, 5)).slice(0, 6);
        sg.innerHTML = (q ? '' : '<h4 class="mu-sec">熱門搜尋</h4>') + hit.map((w) => `<div class="mu-sgi">${mu_i(q ? 'search' : 'fire', 16)}<span>${q ? w.split(q).join(`<em>${q}</em>`) : w}</span></div>`).join('') || '<p class="mu-tx c">沒有符合的結果</p>'; };
      inp.addEventListener('input', rend); clr.addEventListener('click', () => { inp.value = ''; rend(); inp.focus(); }); sg.addEventListener('click', (e) => { const it = e.target.closest('.mu-sgi'); if (it) { inp.value = it.textContent.trim(); rend(); } });
      if (mode === 'card') { inp.readOnly = true; inp.value = '植'; } rend(); } }),
  // 8 卡片
  mu_ctrl({ t: '精選', p: [['結構', '圖片 / 標籤 / 標題 / 摘要 / 操作'], ['回饋', '按下縮 2% + 陰影收斂']],
    det: () => mu_cardHtml(0) + mu_cardHtml(1) + '<p class="mu-st">點整張卡片、或點右上愛心</p>', card: () => mu_cardHtml(0),
    wire: (r) => { mu_qa(r, '.mu-cd').forEach((c) => { c.addEventListener('click', () => mu_say(r, `開啟：${mu_q(c, 'h4').textContent}`)); const h = mu_q(c, '.mu-hb'); h.addEventListener('click', (e) => { e.stopPropagation(); h.classList.toggle('on'); mu_say(r, h.classList.contains('on') ? '已收藏' : '已取消收藏'); }); }); } }),
  // 9 列表項
  mu_ctrl({ t: '帳號', p: [['結構', '左圖示 / 主副標 / 右側'], ['回饋', '按下整列變灰']],
    det: () => mu_grp(mu_listRows()) + '<p class="mu-st">點任一列看按下回饋</p>', card: () => mu_grp(mu_listRows().slice(0, 4)),
    wire: (r) => { mu_qa(r, '.mu-li').forEach((l) => l.addEventListener('click', (e) => { if (!e.target.closest('.mu-sw')) mu_say(r, `點選：${mu_q(l, '.mu-lt b').textContent}`); })); mu_qa(r, '.mu-sw').forEach((s) => s.addEventListener('click', () => { s.classList.toggle('on'); })); } }),
  // 10 頭像徽章
  mu_ctrl({ t: '聯絡人', p: [['群組', '疊放 -10px，白色描邊'], ['徽章', '紅色數字 / 綠色在線點']],
    det: () => `<div class="mu-avg">${mu_avs(5)}</div>` + mu_grp([['安', 0, 3, 1, '小安', '在線'], ['宇', 1, 12, 0, '小宇', '10 分鐘前'], ['晴', 2, 0, 1, '小晴', '在線'], ['林', 3, 128, 0, '小林', '昨天']].map((a) => mu_li2(a))) + '<p class="mu-st">點頭像，清除未讀徽章</p>',
    card: () => `<div class="mu-avg">${mu_avs(5)}</div><div class="mu-avr">${[['安', 0, 3, 1], ['宇', 1, 128, 0], ['晴', 2, 0, 1], ['林', 3, 7, 0]].map((a) => mu_av(...a)).join('')}</div>`,
    wire: (r) => { mu_qa(r, '.mu-li .mu-av').forEach((a) => a.addEventListener('click', () => { const b = mu_q(a, '.mu-bd'); if (b) { b.classList.add('go'); setTimeout(() => b.remove(), 220); mu_say(r, '已讀'); } })); } }),
  // 11 進度條
  mu_ctrl({ t: '下載', p: [['形式', '橫條 + 圓環'], ['數值', '填色長度對應百分比']],
    det: () => `<div class="mu-dl"><div class="mu-ring">${mu_ring(0)}<b>0%</b></div><div class="mu-dlt"><b>植物圖鑑離線包</b><span class="mu-dls">下載中…</span></div></div><div class="mu-pbw"><div class="mu-pb"><i style="width:0"></i></div></div>
      <div class="mu-stack r"><button class="mu-btn s mu-pa">暫停</button><button class="mu-btn g mu-rs">重新開始</button></div>`,
    card: () => `<div class="mu-dl"><div class="mu-ring">${mu_ring(78)}<b>78%</b></div><div class="mu-dlt"><b>植物圖鑑離線包</b><span>下載中 · 46.8 / 60 MB</span></div></div><div class="mu-pbw"><div class="mu-pb"><i style="width:64%"></i></div><span class="mu-pl">64%</span></div><div class="mu-pbw"><div class="mu-pb"><i style="width:100%"></i></div><span class="mu-pl ok">${mu_i('check', 14)}完成</span></div>`,
    wire: (r, mode, T) => { if (mode === 'card') return; let v = 0, run = true; const bar = mu_q(r, '.mu-pb i'), rg = mu_q(r, '.mu-ring'), sub = mu_q(r, '.mu-dls');
      const set = (n) => { v = mu_cl(n, 0, 100); bar.style.width = v + '%'; rg.innerHTML = mu_ring(v) + `<b>${Math.round(v)}%</b>`; sub.textContent = v >= 100 ? '已完成' : run ? `下載中… ${(v * 0.6).toFixed(1)} / 60 MB` : '已暫停'; mu_q(r, '.mu-pa').textContent = v >= 100 ? '完成' : run ? '暫停' : '繼續'; };
      T.iv(() => { if (run && v < 100) set(v + 0.6 + Math.random() * 1.6); }, 100);
      mu_q(r, '.mu-pa').addEventListener('click', () => { if (v < 100) { run = !run; set(v); } }); mu_q(r, '.mu-rs').addEventListener('click', () => { run = true; set(0); }); set(0); } }),
  // 12 骨架屏
  mu_ctrl({ t: '動態', p: [['佔位', '灰塊對應真實版面'], ['亮帶', '1.4s 循環掃過']],
    det: () => `<div class="mu-skw"></div><div class="mu-stack r"><button class="mu-btn s mu-rl">重新載入</button></div>`, card: () => mu_sk(),
    wire: (r, mode, T) => { if (mode === 'card') return; const w = mu_q(r, '.mu-skw'); const load = () => { w.innerHTML = mu_sk(); w.className = 'mu-skw'; T.to(() => { w.className = 'mu-skw real'; w.innerHTML = mu_real(); }, 2200); };
      mu_q(r, '.mu-rl').addEventListener('click', load); load(); } }),
  // 13 底部彈層
  mu_ctrl({ t: '照片', cx: 'ovl', p: [['高度', '半屏，頂端把手'], ['關閉', '下拉 / 點遮罩']],
    det: () => mu_ovlBg() + '<div class="mu-scrim"></div><div class="mu-sheet"><i class="mu-hd"></i><h4>分享照片</h4>' + mu_sheetOpts() + '</div>',
    card: () => mu_ovlBg() + '<div class="mu-scrim on"></div><div class="mu-sheet on"><i class="mu-hd"></i><h4>分享照片</h4>' + mu_sheetOpts() + '</div>',
    wire: (r, mode) => { if (mode === 'card') return; const sh = mu_q(r, '.mu-sheet'), sc = mu_q(r, '.mu-scrim'), ct = mu_q(r, '.mu-ct'); const bt = document.createElement('button'); bt.className = 'mu-btn p mu-fl'; bt.textContent = '分享'; ct.append(bt);
      const open = (v) => { sh.classList.toggle('on', v); sc.classList.toggle('on', v); sh.style.transform = ''; }; open(true);
      bt.onclick = () => open(true); sc.onclick = () => open(false); mu_qa(sh, '.mu-so').forEach((b) => b.addEventListener('click', () => open(false)));
      mu_drag(sh, { down: () => { sh.style.transition = 'none'; }, move: (e, i) => { sh.style.transform = `translateY(${Math.max(0, i.dy)}px)`; }, up: (e, i) => { sh.style.transition = ''; open(!(i.dy > 90 || i.vy > 700)); } }); } }),
  // 14 對話框
  mu_ctrl({ t: '相簿', cx: 'ovl', p: [['遮罩', '黑 40%'], ['按鈕', '取消 / 破壞性操作（紅）']],
    det: () => mu_ovlBg() + '<div class="mu-scrim"></div><div class="mu-dlg"><h4>刪除這張照片？</h4><p>刪除後會移到「最近刪除」，30 天後永久移除。</p><div><button>取消</button><button class="r">刪除</button></div></div>',
    card: () => mu_ovlBg() + '<div class="mu-scrim on"></div><div class="mu-dlg on"><h4>刪除這張照片？</h4><p>刪除後會移到「最近刪除」，30 天後永久移除。</p><div><button>取消</button><button class="r">刪除</button></div></div>',
    wire: (r, mode) => { if (mode === 'card') return; const d = mu_q(r, '.mu-dlg'), sc = mu_q(r, '.mu-scrim'), ct = mu_q(r, '.mu-ct'); const bt = document.createElement('button'); bt.className = 'mu-btn s mu-fl'; bt.textContent = '刪除照片'; ct.append(bt);
      const st = document.createElement('p'); st.className = 'mu-st top'; ct.append(st); const open = (v) => { d.classList.toggle('on', v); sc.classList.toggle('on', v); }; open(true); bt.onclick = () => open(true);
      mu_qa(d, 'button').forEach((b) => b.addEventListener('click', () => { open(false); mu_say(r, b.textContent === '刪除' ? '已刪除（示範）' : '已取消'); })); } }),
  // 15 Toast
  mu_ctrl({ t: '收藏', cx: 'ovl', p: [['停留', '2.6 秒自動消失'], ['位置', '底部，不擋操作']],
    det: () => mu_ovlBg() + '<div class="mu-toast"><span>' + mu_i('check', 16) + '已加入收藏</span><button>復原</button></div><button class="mu-btn p mu-fl">加入收藏</button>',
    card: () => mu_ovlBg() + '<div class="mu-toast on"><span>' + mu_i('check', 16) + '已加入收藏</span><button>復原</button></div>',
    wire: (r, mode, T) => { if (mode === 'card') return; const t = mu_q(r, '.mu-toast'); let id; const show = (m) => { mu_q(t, 'span').innerHTML = mu_i('check', 16) + m; t.classList.add('on'); T.off(id); id = T.to(() => t.classList.remove('on'), 2600); };
      mu_q(r, '.mu-fl').addEventListener('click', () => show('已加入收藏')); mu_q(t, 'button').addEventListener('click', () => { show('已復原'); }); show('已加入收藏'); } }),
  // 16 FAB
  mu_ctrl({ t: '筆記', cx: 'ovl', p: [['展開', '一串次要操作，主鈕旋轉 45°'], ['遮罩', '白 70%']],
    det: () => mu_ovlBg() + mu_fab(false), card: () => mu_ovlBg() + mu_fab(true),
    wire: (r, mode) => { if (mode === 'card') return; const f = mu_q(r, '.mu-fab'); const set = (v) => f.classList.toggle('on', v); mu_q(f, '.mu-fm').addEventListener('click', () => set(!f.classList.contains('on'))); mu_q(r, '.mu-fsc').addEventListener('click', () => set(false));
      mu_qa(f, '.mu-fi').forEach((b) => b.addEventListener('click', () => { set(false); })); set(true); } }),
  // 17 Accordion
  mu_ctrl({ t: '常見問題', p: [['展開', '一次一段，高度過渡 .3s'], ['箭頭', '旋轉 180°']],
    det: () => mu_acc(0), card: () => mu_acc(0),
    wire: (r) => { const its = mu_qa(r, '.mu-ac'); its.forEach((a) => mu_q(a, 'button').addEventListener('click', () => { const o = a.classList.contains('open'); its.forEach((x) => x.classList.remove('open')); a.classList.toggle('open', !o); })); } }),
  // 18 輪播
  mu_ctrl({ t: '推薦', p: [['手勢', '左右拖動，吸附整張'], ['指示', '圓點對應頁碼']],
    det: () => mu_car(), card: () => mu_car(),
    wire: (r, mode) => { const tr = mu_q(r, '.mu-ctr'), vp = mu_q(r, '.mu-cvp'), dots = mu_qa(r, '.mu-dts i'), sl = mu_qa(r, '.mu-cs'); let i = 0, x0 = 0, base = 0;
      const step = () => sl[0].offsetWidth + 12, go = (n, anim = true) => { i = mu_cl(n, 0, sl.length - 1); tr.style.transition = anim ? '' : 'none'; tr.style.transform = `translateX(${-i * step()}px)`; dots.forEach((d, j) => d.classList.toggle('on', j === i)); sl.forEach((s, j) => s.classList.toggle('cur', j === i)); };
      go(0, false); if (mode === 'detail') mu_drag(vp, { down: () => { tr.style.transition = 'none'; base = -i * step(); }, move: (e, d) => { let x = base + d.dx; const mn = -(sl.length - 1) * step(); if (x > 0) x *= 0.35; if (x < mn) x = mn + (x - mn) * 0.35; tr.style.transform = `translateX(${x}px)`; },
        up: (e, d) => { tr.style.transition = ''; go(i + (Math.abs(d.dx) > step() * 0.25 || Math.abs(d.vx) > 400 ? (d.dx < 0 ? 1 : -1) : 0)); } }); } }),
  // 19 評分
  mu_ctrl({ t: '評價', p: [['範圍', '1–5 顆整星'], ['操作', '點選或在星上滑動']],
    det: () => `<h3 class="mu-h c">這杯咖啡怎麼樣？</h3><div class="mu-stars">${[1, 2, 3, 4, 5].map((n) => `<button data-n="${n}" aria-label="${n} 星">${mu_star()}</button>`).join('')}</div><p class="mu-rt c"></p><div class="mu-stack"><button class="mu-btn p" disabled>送出評價</button></div>`,
    card: () => `<h3 class="mu-h c">這杯咖啡怎麼樣？</h3><div class="mu-stars">${[1, 2, 3, 4, 5].map((n) => `<button data-n="${n}">${mu_star()}</button>`).join('')}</div><p class="mu-rt c"></p>`,
    wire: (r, mode) => { const st = mu_q(r, '.mu-stars'), bs = mu_qa(st, 'button'), rt = mu_q(r, '.mu-rt'), L = ['', '很差', '不太好', '普通', '很棒', '太驚艷了'], sb = mu_q(r, '.mu-btn');
      const set = (n) => { bs.forEach((b, j) => { b.classList.toggle('on', j < n); }); rt.textContent = n ? `${n}.0 · ${L[n]}` : '點星星評分'; if (sb) sb.disabled = !n; };
      const at = (e) => { const b = st.getBoundingClientRect(); set(mu_cl(Math.floor((e.clientX - b.left) / b.width * 5) + 1, 1, 5)); };
      if (mode === 'detail') mu_drag(st, { down: at, move: at }); set(mode === 'card' ? 4 : 0); } }),
];
function mu_tabsHtml(det) { const P = ['推薦', '關注', '熱門', '附近']; return `<div class="mu-tabs" style="--i:0">${P.map((p, i) => `<button${i ? '' : ' class="on"'}>${p}</button>`).join('')}<i class="mu-tind"></i></div><div class="mu-tclip"><div class="mu-tpn">${P.map((p, i) => `<div class="mu-tp">${[0, 1, det ? 3 : 2].map((n) => `<div class="mu-post"><b style="background:hsl(${215 + i * 38 + n * 14} 70% 88%)"></b><div><h5>${p}・第 ${n + 1} 則</h5><span>${['剛剛', '12 分鐘前', '昨天'][n]} · ${(n + 2) * 31} 人讚</span></div></div>`).join('')}</div>`).join('')}</div></div>`; }
function mu_slHtml(v, show) { return `<div class="mu-sl${show ? ' act' : ''}" style="--v:${v / 100}" data-v="${v}" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}"><div class="mu-trk"><i class="mu-fill"></i><b class="mu-knob"><em class="mu-bub">${v}</em></b></div></div>`; }
function mu_stRow(n, p, v) { return `<div class="mu-li mu-sr2" data-p="${p}"><div class="mu-lt"><b>${n}</b><span>NT$ ${p}</span></div><div class="mu-stp"><button class="m" aria-label="減少">${mu_i('minus', 16)}</button><output>${v}</output><button class="p" aria-label="增加">${mu_i('plus', 16)}</button></div></div>`; }
function mu_sbHtml(v) { return `<div class="mu-sb">${mu_i('search', 18)}<input type="text" placeholder="搜尋植物、養護、用品" value="${v}" autocomplete="off"><button class="mu-x" hidden aria-label="清除">${mu_i('close', 12)}</button></div>`; }
function mu_cardHtml(n) { const C = [['hsl(150 55% 80%)', 'hsl(190 60% 70%)', '養護', '新手也養得活的 5 種植物', '耐陰、少澆水，放在客廳角落也能長得漂亮。', '5 分鐘'], ['hsl(32 90% 80%)', 'hsl(12 80% 74%)', '空間', '把窗台變成小型溫室', '一盞植物燈、兩層架子，冬天也能保持翠綠。', '8 分鐘']][n];
  return `<article class="mu-cd"><div class="mu-ci" style="background:linear-gradient(135deg,${C[0]},${C[1]})"><span>${C[2]}</span><button class="mu-hb" aria-label="收藏">${mu_i('heart', 17)}</button></div><div class="mu-cb"><h4>${C[3]}</h4><p>${C[4]}</p><div class="mu-cf"><span>${mu_i('clock', 14)}${C[5]}</span><span>閱讀 ${mu_i('chev', 14)}</span></div></div></article>`; }
function mu_listRows() { return [mu_li('user', '#2F6BFF', '個人資料', '姓名、頭像、簡介', mu_chev), mu_li('bell', '#ff453a', '通知', '', '<span class="mu-val">已開啟</span>' + mu_chev), mu_li('moon', '#6e5bd6', '深色模式', '', mu_sw(0)), mu_li('mail', '#34c759', '電子郵件', 'hello@example.com', mu_chev), mu_li('sliders', '#8e8e93', '一般', '', mu_chev)]; }
const mu_AC = ['#5b8cff', '#34c4a0', '#ff8aa0', '#ffb347', '#a78bfa'];
function mu_av(ch, c, n, on) { return `<span class="mu-av" style="background:${mu_AC[c]}">${ch}${n ? `<i class="mu-bd">${n > 99 ? '99+' : n}</i>` : ''}${on ? '<i class="mu-on"></i>' : ''}</span>`; }
const mu_avs = (n) => ['安', '宇', '晴', '林'].map((c, i) => `<span class="mu-av g" style="background:${mu_AC[i]};z-index:${9 - i}">${c}</span>`).join('') + '<span class="mu-av g more">+3</span>';
const mu_li2 = (a) => `<div class="mu-li">${mu_av(a[0], a[1], a[2], a[3])}<div class="mu-lt"><b>${a[4]}</b><span>${a[5]}</span></div></div>`;
function mu_ring(v) { const c = 2 * Math.PI * 26; return `<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="26" fill="none" stroke="#e3e8f5" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="#2F6BFF" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(c * v / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`; }
const mu_sk = () => `<div class="mu-sk"><div class="mu-sk1"><i class="c"></i><div><i style="width:48%"></i><i style="width:30%"></i></div></div><i class="img"></i><i style="width:92%"></i><i style="width:70%"></i><div class="mu-sk1"><i class="c"></i><div><i style="width:55%"></i><i style="width:36%"></i></div></div></div>`;
const mu_real = () => `<div class="mu-sk1"><span class="mu-av" style="background:#5b8cff">安</span><div><b>小安</b><span>2 小時前</span></div></div><div class="mu-rimg"></div><p class="mu-tx">龜背芋終於長出第三片裂葉，附上窗邊的照片。</p>`;
const mu_ovlBg = () => `<div class="mu-bgc"><h3 class="mu-h">我的相簿</h3><div class="mu-ph">${[0, 1, 2, 3, 4, 5].map((i) => `<i style="background:hsl(${150 + i * 28} 55% ${78 - (i % 3) * 5}%)"></i>`).join('')}</div></div>`;
const mu_sheetOpts = () => `<div class="mu-sos">${[['share', '分享'], ['link', '拷貝連結'], ['heart', '收藏'], ['trash', '刪除']].map((o) => `<button class="mu-so">${mu_i(o[0], 22)}<span>${o[1]}</span></button>`).join('')}</div>`;
const mu_fab = (on) => `<div class="mu-fab${on ? ' on' : ''}"><div class="mu-fsc${on ? ' on' : ''}"></div>${[['cam', '拍照'], ['note', '筆記'], ['clock', '提醒']].map((o, i) => `<button class="mu-fi" style="--n:${i + 1}"><span>${o[1]}</span><b>${mu_i(o[0], 18)}</b></button>`).join('')}<button class="mu-fm" aria-label="新增">${mu_i('plus', 26)}</button></div>`;
const mu_acc = (o) => `<div class="mu-acs">${[['如何澆水才不會爛根？', '等表土乾透再澆，澆到盆底流出水為止，並倒掉底盤積水。'], ['可以放在沒有窗的房間嗎？', '多數植物需要光線；缺光時可加裝全光譜植物燈，每天 8 到 10 小時。'], ['葉子發黃是怎麼回事？', '常見原因是澆水過多或光線不足，先檢查盆土是否長時間潮濕。']].map((q, i) => `<div class="mu-ac${i === o ? ' open' : ''}"><button><span>${q[0]}</span>${mu_i('chev', 16)}</button><div class="mu-ab"><div><p>${q[1]}</p></div></div></div>`).join('')}</div>`;
const mu_car = () => `<div class="mu-cvp"><div class="mu-ctr">${[['hsl(150 55% 76%)', 'hsl(190 60% 66%)', '龜背芋'], ['hsl(32 90% 78%)', 'hsl(12 80% 70%)', '琴葉榕'], ['hsl(262 70% 82%)', 'hsl(220 70% 72%)', '薰衣草'], ['hsl(95 50% 74%)', 'hsl(150 50% 62%)', '虎尾蘭']].map((c) => `<div class="mu-cs"><div style="background:linear-gradient(135deg,${c[0]},${c[1]})"><b>${c[2]}</b><span>本週精選</span></div></div>`).join('')}</div></div><div class="mu-dts"><i class="on"></i><i></i><i></i><i></i></div>`;
const mu_star = () => `<svg viewBox="0 0 24 24" width="40" height="40"><path d="${mu_ic.star}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
DEF.push(...MU_CTRL);
REG.mctrl = DEF.splice(0);

// ===== mmotion：同一個「植物圖鑑」清單，只換動效 =====
const MM_R = [['龜背芋', '天南星科 · 耐陰', 150, 168], ['琴葉榕', '桑科 · 喜明亮', 110, 135], ['虎尾蘭', '天門冬科 · 好養', 95, 120], ['黃金葛', '天南星科 · 水培', 72, 140], ['石蓮花', '景天科 · 多肉', 200, 170], ['鳥巢蕨', '鐵角蕨科 · 喜濕', 125, 150], ['薰衣草', '唇形科 · 香草', 262, 235], ['龍舌蘭', '天門冬科 · 耐旱', 170, 190]];
const mm_bez = (a, b, c, d) => (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 8; i++) { const cx = 3 * a * t * (1 - t) * (1 - t) + 3 * c * t * t * (1 - t) + t * t * t, dx = 3 * a * (1 - t) * (1 - t) + 6 * (c - a) * (1 - t) * t + 3 * (1 - c) * t * t; if (Math.abs(dx) < 1e-6) break; t -= (cx - x) / dx; t = mu_cl(t, 0, 1); } return 3 * b * t * (1 - t) * (1 - t) + 3 * d * t * t * (1 - t) + t * t * t; };
const mm_e = { o3: (t) => 1 - Math.pow(1 - mu_cl(t, 0, 1), 3), io: (t) => { t = mu_cl(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, ios: mm_bez(0.32, 0.72, 0, 1), l: (t) => mu_cl(t, 0, 1) };
const mm_seg = (t, a, b) => mu_cl((t - a) / (b - a), 0, 1);
const mm_spr = (t, x0, v0, z = 0.28, w = 15) => { const wd = w * Math.sqrt(1 - z * z); return Math.exp(-z * w * t) * (x0 * Math.cos(wd * t) + (v0 + z * w * x0) / wd * Math.sin(wd * t)); };
function mm_kf(k, t) {
  if (t <= k[0][0]) return { x: k[0][1], y: k[0][2], d: !!k[0][3] };
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const a = k[i - 1], b = k[i], u = ({ io: mm_e.io, l: mm_e.l, o: mm_e.o3 })[b[4] || 'io']((t - a[0]) / (b[0] - a[0])); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, d: u < 1 ? !!a[3] : !!b[3] }; }
  const l = k[k.length - 1]; return { x: l[1], y: l[2], d: !!l[3] };
}
function mm_app(root, mode, o) {
  const card = mode === 'card', tall = !!o.tall;
  const hh = card ? (o.hhC || 84) : (tall ? 220 : 150), rh = card ? 56 : (tall ? 86 : 70);
  root.style.setProperty('--hh', hh + 'px'); root.style.setProperty('--rh', rh + 'px');
  const rows = MM_R.map((r, i) => `<div class="mm-rw" data-i="${i}"><div class="mm-del">${mu_i('trash', 18)}<span>刪除</span></div><div class="mm-row"><i class="th" style="background:linear-gradient(135deg,hsl(${r[2]} 55% 70%),hsl(${r[3]} 50% 45%))"></i><div class="mm-rt"><b>${r[0]}</b><span>${r[1]}</span></div><em>${mu_i('chev', 16)}</em><u class="mm-rp"></u></div></div>`).join('');
  const nw = o.newRow ? `<div class="mm-rw mm-nw" style="height:0"><div class="mm-row"><i class="th" style="background:linear-gradient(135deg,hsl(320 55% 78%),hsl(300 45% 55%))"></i><div class="mm-rt"><b>蝴蝶蘭</b><span>蘭科 · 剛剛新增</span></div><em>${mu_i('chev', 16)}</em></div></div>` : '';
  root.innerHTML = `<div class="mm-bg"><div class="mm-scr"><div class="mm-spn"><svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="9" fill="none" stroke="#9aa3b5" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="40 60"/></svg></div><div class="mm-sc"><div class="mm-hero"><i class="mm-h1"></i><i class="mm-h2"></i><i class="mm-h3"></i><div class="mm-ht"><h2>植物圖鑑</h2><p>8 種室內植物，慢慢長大</p></div></div><div class="mm-rows">${nw}${rows}</div>${tall ? '<div class="mm-foot">共 8 種</div>' : ''}</div>${o.extra || ''}<div class="mm-fg"></div></div></div>`;
  const scr = mu_q(root, '.mm-scr'), W = scr.offsetWidth || (card ? 360 : 390), H = scr.offsetHeight || (card ? 286 : 732);
  const A = { root, scr, W, H, hh, rh, card, sc: mu_q(root, '.mm-sc'), fg: mu_q(root, '.mm-fg'), rowsEl: mu_q(root, '.mm-rows'), hero: mu_q(root, '.mm-hero'), rw: mu_qa(root, '.mm-rw:not(.mm-nw)'), sy: 0, tws: new Set() };
  A.max = Math.max(0, hh + 8 * rh + (tall ? 44 : 0) - H);
  A.ry = (i, y = A.sy) => hh + (i + 0.5) * rh + y;
  A.setSY = (y) => { A.sy = y; A.sc.style.transform = `translateY(${y}px)`; A.onSY && A.onSY(y); };
  A.fing = (p) => { A.fg.style.transform = `translate(${p.x - 18}px,${p.y - 18}px) scale(${p.d ? 0.78 : 1})`; A.fg.classList.toggle('dn', !!p.d); };
  A.kill = () => { A.tws.forEach((c) => c()); A.tws.clear(); };
  A.tw = (a, b, ms, ease, fn, done) => { const t0 = performance.now(); let id; const c = () => cancelAnimationFrame(id); const st = (n) => { const u = mu_cl((n - t0) / ms, 0, 1); fn(a + (b - a) * ease(u)); if (u < 1) id = requestAnimationFrame(st); else { A.tws.delete(c); done && done(); } }; A.tws.add(c); id = requestAnimationFrame(st); return c; };
  A.loop = (ms, fn, done) => A.tw(0, ms / 1000, ms, mm_e.l, fn, done);
  A.spring = (x0, v0, fn, z = 0.28, w = 15, dur = 1.8) => A.loop(dur * 1000, (t) => fn(t >= dur ? 0 : mm_spr(t, x0, v0, z, w)), () => fn(0));
  A.glide = (y0, v, k, done) => { const f = (t) => { const y = y0 + v / k * (1 - Math.exp(-k * t)), cl = mu_cl(y, -A.max, 0); A.setSY(cl); return cl !== y; }; let stop = false; const c = A.loop(2600, (t) => { if (!stop && f(t)) stop = true; }, done); return c; };
  if (o.bar) { const b = document.createElement('i'); b.className = 'mm-sbar'; scr.append(b); const f = A.onSY; A.onSY = (y) => { const bh = Math.max(24, H * H / (A.max + H)); b.style.height = bh + 'px'; b.style.transform = `translateY(${(A.max ? -y / A.max : 0) * (H - bh - 8) + 4}px)`; f && f(y); }; A.onSY(0); }
  return A;
}
function mm_def(name, o, setup) {
  return {
    cls: 'mu-m', anim: true, P: o.P || 5, p: [['App', '植物圖鑑 · 8 列清單'], ['白點', '手指軌跡（半透明）'], ...(o.p || [])],
    mk(root, mode) {
      const A = mm_app(root, mode, o), S = setup(A, mode); let raf = 0, t0 = 0;
      const stopRaf = () => { cancelAnimationFrame(raf); raf = 0; };
      const reset = () => { A.kill(); S.reset(); A.fing({ x: -40, y: -40 }); };
      const play = () => { stopRaf(); reset(); A.fg.classList.add('on'); t0 = performance.now();
        const tick = (n) => { const t = (n - t0) / 1000; if (t >= S.dur) { S.frame(S.dur); raf = 0; A.fg.classList.remove('on'); if (mode === 'detail') S.reset(); return; } S.frame(t); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); };
      if (mode === 'detail') { A.scr.addEventListener('pointerdown', () => { if (raf) { stopRaf(); reset(); A.fg.classList.remove('on'); } }, true); S.live && S.live(); }
      reset(); if (mu_red() && mode === 'card') { A.fg.classList.add('on'); S.frame(o.still || 1.5); }
      return { play, pause: stopRaf, stop() { stopRaf(); A.kill(); } };
    },
  };
}
const mm_dragRows = (A, h) => { mu_drag(A.scr, h); };
const MM_DEFS = [
  // 0 頁面轉場
  mm_def('trans', { P: 5, still: 1.4, extra: `<div class="mm-dim"></div><div class="mm-pg"><div class="mm-pn"><button class="mm-bk">${mu_i('back', 20)}植物圖鑑</button></div><i class="mm-pi"></i><h3>琴葉榕</h3><p>桑科 · 喜明亮</p><div class="mm-pl"><i></i><i></i><i style="width:64%"></i></div></div>`, p: [['進場', 'iOS 曲線 .32,.72,0,1'], ['前一頁', '左移 28% + 變暗']] }, (A) => {
    const pg = mu_q(A.root, '.mm-pg'), dim = mu_q(A.root, '.mm-dim'), r1 = A.rw[1], bk = mu_q(A.root, '.mm-bk'); let P = 0;
    const setP = (p) => { P = p; pg.style.transform = `translateX(${(1 - p) * 100}%)`; pg.style.visibility = p > 0 ? 'visible' : 'hidden'; A.sc.style.transform = `translateX(${-p * 28}%)`; dim.style.opacity = p * 0.3; dim.style.visibility = p > 0 ? 'visible' : 'hidden'; };
    const K = [[0, A.W * 0.78, A.H * 0.8, 0], [0.7, A.W * 0.5, A.ry(1), 0], [0.82, A.W * 0.5, A.ry(1), 1], [1.0, A.W * 0.5, A.ry(1), 1], [1.15, A.W * 0.5, A.ry(1), 0], [2.0, A.W * 0.5, A.ry(1) + 30, 0], [2.7, 54, 30, 0], [2.82, 54, 30, 1], [3.0, 54, 30, 1], [3.12, 54, 30, 0], [3.9, A.W * 0.7, A.H * 0.7, 0]];
    const S = { dur: 4.2, reset() { setP(0); r1.classList.remove('pr'); },
      frame(t) { const f = mm_kf(K, t); A.fing(f); r1.classList.toggle('pr', t > 0.82 && t < 1.25); setP(t < 2.8 ? mm_e.ios(mm_seg(t, 1.0, 1.8)) : 1 - mm_e.ios(mm_seg(t, 3.0, 3.8))); },
      live() { r1.parentElement; A.rw.forEach((r) => r.addEventListener('click', () => { A.kill(); A.tw(P, 1, 420, mm_e.ios, setP); })); bk.addEventListener('click', () => { A.kill(); A.tw(P, 0, 420, mm_e.ios, setP); }); } };
    return S; }),
  // 1 彈簧回彈
  mm_def('spring', { P: 5, still: 1.2, p: [['阻尼', 'ζ 0.28 · 約 2.4 Hz'], ['放手', '越過原位再遞減彈回']] }, (A) => {
    const X = A.W / 2, Y = A.ry(2, 0), pull = 62;
    const S = { dur: 3.8, reset() { A.setSY(0); },
      frame(t) { const f = mm_kf([[0, X, Y + 20, 0], [0.4, X, Y, 0], [0.55, X, Y, 1], [1.45, X, Y + pull / 0.55, 1], [1.8, X, Y + pull / 0.55, 1], [1.9, X, Y + pull / 0.55, 0], [3.0, X, Y + pull / 0.55 + 20, 0]], t); A.fing(f);
        A.setSY(t < 1.8 ? mm_e.o3(mm_seg(t, 0.55, 1.45)) * pull : mm_spr(t - 1.8, pull, 0)); },
      live() { let b = 0; mm_dragRows(A, { down: () => { A.kill(); }, move: (e, i) => A.setSY(i.dy * 0.55), up: (e, i) => A.spring(A.sy, i.vy * 0.55, A.setSY) }); } };
    return S; }),
  // 2 慣性滑動
  mm_def('inertia', { P: 5, tall: true, bar: true, still: 1.0, p: [['衰減', 'v·e^(−3.2t) 指數'], ['速度', '放手瞬間的手指速度']] }, (A) => {
    const X = A.W * 0.62, Y = A.H * 0.8, k = 3.2, v = -560, d0 = -145;
    const S = { dur: 4.0, reset() { A.setSY(0); },
      frame(t) { A.fing(mm_kf([[0, X, Y + 20, 0], [0.4, X, Y, 0], [0.5, X, Y, 1], [0.76, X, Y + d0 * 1.0, 1, 'l'], [0.86, X, Y + d0 - 18, 0, 'l'], [1.5, X, Y + d0 - 40, 0]], t));
        A.setSY(mu_cl(t < 0.76 ? d0 * mm_seg(t, 0.5, 0.76) : d0 + v / k * (1 - Math.exp(-k * (t - 0.76))), -A.max, 0)); },
      live() { let base = 0; mm_dragRows(A, { down: () => { A.kill(); base = A.sy; }, move: (e, i) => { let y = base + i.dy; if (y > 0) y *= 0.3; if (y < -A.max) y = -A.max + (y + A.max) * 0.3; A.setSY(y); }, up: (e, i) => { if (A.sy > 0 || A.sy < -A.max) A.tw(A.sy, mu_cl(A.sy, -A.max, 0), 300, mm_e.o3, A.setSY); else A.glide(A.sy, mu_cl(i.vy, -3000, 3000), k); } }); } };
    return S; }),
  // 3 磁吸吸附
  mm_def('snap', { P: 5, still: 1.3, extra: '<i class="mm-mg l"></i><i class="mm-mg r"></i><b class="mm-fl">安</b>', p: [['吸附', '放手後彈向最近的左右邊緣'], ['留白', '距邊 10px']] }, (A) => {
    const fl = mu_q(A.root, '.mm-fl'), ml = mu_q(A.root, '.mm-mg.l'), mr = mu_q(A.root, '.mm-mg.r'), L = 10, Rr = A.W - 62, y0 = A.ry(2.4, 0) - 26; let x = Rr, y = y0;
    const put = (nx, ny, near = true) => { x = nx; y = ny; fl.style.transform = `translate(${x}px,${y}px)`; const c = x + 26, dl = mu_cl(1 - c / (A.W * 0.5), 0, 1), dr = mu_cl(1 - (A.W - c) / (A.W * 0.5), 0, 1); const on = near ? 1 : 0; ml.style.opacity = dl * on * 0.9; mr.style.opacity = dr * on * 0.9; fl.style.boxShadow = on ? '' : ''; };
    const XM = A.W * 0.42;
    const S = { dur: 4.0, reset() { put(Rr, y0, false); },
      frame(t) { const gx = mm_e.io(mm_seg(t, 0.8, 1.7)), px = Rr - (Rr - XM) * gx, py = y0 + 30 * gx; let nx;
        if (t < 2.0) nx = px; else nx = L + mm_spr(t - 2.0, XM - L, -80, 0.55, 15);
        put(nx, t < 2.0 ? py : y0 + 30, t < 2.9);
        A.fing(mm_kf([[0, Rr + 30, y0 + 70, 0], [0.5, Rr + 26, y0 + 26, 0], [0.7, Rr + 26, y0 + 26, 1], [0.8, Rr + 26, y0 + 26, 1], [1.7, XM + 26, y0 + 56, 1], [2.0, XM + 26, y0 + 56, 1], [2.1, XM + 26, y0 + 56, 0], [3.0, XM + 40, y0 + 90, 0]], t)); },
      live() { let sx, sy2; mu_drag(fl, { down: () => { A.kill(); sx = x; sy2 = y; fl.classList.add('dn'); }, move: (e, i) => put(mu_cl(sx + i.dx, -4, A.W - 48), mu_cl(sy2 + i.dy, 8, A.H - 70)), up: (e, i) => { fl.classList.remove('dn'); const tgt = x + 26 < A.W / 2 ? L : Rr, d0 = x - tgt, yy = y; A.spring(d0, i.vx, (v) => put(tgt + v, yy, false), 0.55, 15, 1.4); ml.style.opacity = mr.style.opacity = 0; } }); } };
    return S; }),
  // 4 漣漪擴散
  mm_def('ripple', { P: 5.4, still: 1.0, p: [['波紋', '0.7s · 半徑到列的對角線'], ['起點', '手指落點']] }, (A) => {
    const T = [[0.6, 0.3, 1], [1.9, 0.72, 3], [3.2, 0.5, 5]], rp = [1, 3, 5].map((i) => mu_q(A.rw[i], '.mm-rp'));
    const mk = (u, x, y) => { u.innerHTML = ''; const c = document.createElement('i'); c.style.cssText = `left:${x - 10}px;top:${y - 10}px`; u.append(c); return c; };
    const dot = rp.map((u, n) => mk(u, T[n][1] * A.W, A.rh / 2));
    const draw = (c, u, p, x) => { const R = Math.hypot(Math.max(x, A.W - x), A.rh) / 10; c.style.transform = `scale(${R * mm_e.o3(p)})`; c.style.opacity = p <= 0 ? 0 : p >= 1 ? 0 : 0.34 * (1 - mm_seg(p, 0.15, 1)); };
    const S = { dur: 4.6, reset() { dot.forEach((c, n) => { draw(c, rp[n], 0, 0); A.rw[T[n][2]].classList.remove('pr'); }); },
      frame(t) { T.forEach((q, n) => { draw(dot[n], rp[n], (t - q[0] - 0.05) / 0.7, q[1] * A.W); A.rw[q[2]].classList.toggle('pr', t > q[0] && t < q[0] + 0.28); });
        A.fing(mm_kf([[0, A.W * 0.8, A.ry(4, 0)], [0.45, T[0][1] * A.W, A.ry(1, 0), 0], [0.6, T[0][1] * A.W, A.ry(1, 0), 1], [0.85, T[0][1] * A.W, A.ry(1, 0), 0], [1.75, T[1][1] * A.W, A.ry(3, 0), 0], [1.9, T[1][1] * A.W, A.ry(3, 0), 1], [2.15, T[1][1] * A.W, A.ry(3, 0), 0], [3.05, T[2][1] * A.W, A.ry(5, 0), 0], [3.2, T[2][1] * A.W, A.ry(5, 0), 1], [3.45, T[2][1] * A.W, A.ry(5, 0), 0], [4.2, A.W * 0.6, A.ry(6, 0), 0]], t)); },
      live() { A.rw.forEach((w) => { const row = mu_q(w, '.mm-row'); row.addEventListener('pointerdown', (e) => { const b = row.getBoundingClientRect(), k = mu_k(row), x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k; const u = mu_q(w, '.mm-rp'), c = document.createElement('i'); c.style.cssText = `left:${x - 10}px;top:${y - 10}px;opacity:0`; u.append(c); const R = Math.hypot(Math.max(x, A.W - x), A.rh) / 10;
        const an = c.animate([{ transform: 'scale(0)', opacity: 0.34 }, { transform: `scale(${R})`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' }); an.onfinish = () => c.remove(); }); }); } };
    return S; }),
  // 5 逐字浮現
  mm_def('text', { P: 5.4, still: 1.9, p: [['節奏', '每字間隔 50ms'], ['單字', '上浮 14px + 淡入 .45s']] }, (A) => {
    const els = [mu_q(A.root, '.mm-ht h2'), mu_q(A.root, '.mm-ht p'), ...A.rw.map((w) => mu_q(w, '.mm-rt b'))]; const chs = [];
    els.forEach((e) => { const s = e.textContent; e.innerHTML = [...s].map((c) => `<span class="mm-ch">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); chs.push(...mu_qa(e, '.mm-ch')); });
    const rev = (tt) => chs.forEach((c, n) => { const u = mm_e.o3((tt - n * 0.05) / 0.45); c.style.opacity = u; c.style.transform = `translateY(${(1 - u) * 14}px)`; });
    const S = { dur: 4.2, reset() { rev(99); }, frame(t) { rev(t - 0.9); A.fing(mm_kf([[0, A.W * 0.8, A.hh + 40], [0.3, A.W * 0.5, A.hh * 0.5, 0], [0.45, A.W * 0.5, A.hh * 0.5, 1], [0.7, A.W * 0.5, A.hh * 0.5, 0], [1.4, A.W * 0.62, A.hh * 0.62, 0]], t)); },
      live() { A.hero.addEventListener('click', () => { A.kill(); A.loop(3600, (t) => rev(t - 0.2)); }); } };
    return S; }),
  // 6 視差滾動
  mm_def('para', { P: 5.4, tall: true, hhC: 120, bar: true, still: 1.5, p: [['圖層', '背景 0.5× · 中景 0.75× · 文字 1×'], ['手勢', '上下拖動']] }, (A) => {
    const h1 = mu_q(A.root, '.mm-h1'), h2 = mu_q(A.root, '.mm-h2'), h3 = mu_q(A.root, '.mm-h3'); const f = A.onSY;
    A.onSY = (y) => { f && f(y); h1.style.transform = `translateY(${-y * 0.5}px) scale(1.15)`; h2.style.transform = `translateY(${-y * 0.25}px)`; h3.style.transform = `translateY(${-y * 0.12}px)`; };
    const X = A.W * 0.6, Y = A.H * 0.75, d = A.card ? -170 : -190;
    const S = { dur: 4.4, reset() { A.setSY(0); },
      frame(t) { A.fing(mm_kf([[0, X, Y + 20, 0], [0.4, X, Y, 0], [0.5, X, Y, 1], [2.0, X, Y + d, 1], [2.4, X, Y + d, 1], [3.8, X, Y, 1], [3.95, X, Y, 0], [4.3, X + 10, Y + 20, 0]], t));
        A.setSY(t < 2.4 ? d * mm_e.io(mm_seg(t, 0.5, 2.0)) : d * (1 - mm_e.io(mm_seg(t, 2.4, 3.8)))); },
      live() { let base = 0; mm_dragRows(A, { down: () => { A.kill(); base = A.sy; }, move: (e, i) => A.setSY(mu_cl(base + i.dy, -A.max, 0)), up: (e, i) => A.glide(A.sy, mu_cl(i.vy, -3000, 3000), 3.2) }); } };
    S.reset(); return S; }),
  // 7 拉下刷新
  mm_def('pull', { P: 5.4, newRow: true, still: 1.2, p: [['阻力', '拉動距離 × 0.5'], ['觸發', '超過 56px 放手即刷新']] }, (A) => {
    const sp = mu_q(A.root, '.mm-spn'), nw = mu_q(A.root, '.mm-nw'), X = A.W / 2, Y = A.ry(0, 0), TH = 56;
    const set = (y, spin) => { A.setSY(y); const p = mu_cl(y / TH, 0, 1); sp.style.opacity = Math.min(1, y / 24); sp.style.transform = `translate(-50%,${Math.min(y, TH) / 2 - 8 + 6}px) rotate(${spin == null ? p * 280 : spin}deg) scale(${0.6 + 0.4 * p})`; };
    const nh = (h) => { nw.style.height = h + 'px'; nw.style.opacity = mu_cl(h / A.rh, 0, 1); };
    const S = { dur: 4.4, reset() { set(0); nh(0); },
      frame(t) { A.fing(mm_kf([[0, X, Y + 30, 0], [0.4, X, Y, 0], [0.55, X, Y, 1], [1.5, X, Y + 124, 1], [1.7, X, Y + 124, 1], [1.8, X, Y + 124, 0], [3.0, X + 10, Y + 150, 0]], t));
        if (t < 1.7) set(mm_e.o3(mm_seg(t, 0.55, 1.5)) * 62); else if (t < 3.0) set(62 - 8 * mm_e.o3(mm_seg(t, 1.7, 2.0)), (t - 1.7) * 520); else set(54 * (1 - mm_e.o3(mm_seg(t, 3.0, 3.7))), (t - 1.7) * 520);
        nh(A.rh * mm_e.o3(mm_seg(t, 2.9, 3.6))); },
      live() { mm_dragRows(A, { down: () => A.kill(), move: (e, i) => { if (A.sy === 0 && i.dy <= 0) return; set(Math.max(0, i.dy * 0.5)); }, up: () => { const y = A.sy; if (y > TH) { A.tw(y, TH, 200, mm_e.o3, (v) => set(v)); A.loop(1300, (t) => set(TH, t * 520), () => { A.tw(0, A.rh, 380, mm_e.o3, nh); A.tw(TH, 0, 520, mm_e.o3, (v) => set(v, 0)); }); } else A.tw(y, 0, 320, mm_e.o3, (v) => set(v)); } }); } };
    return S; }),
  // 8 滑動刪除
  mm_def('swipe', { P: 5.4, still: 1.4, p: [['露出', '左滑 84px 顯示刪除鈕'], ['收合', '列高 → 0，下方上移']] }, (A) => {
    const R = 2, w = A.rw[R], row = mu_q(w, '.mm-row'), del = mu_q(w, '.mm-del'), Y = A.ry(R, 0), X = A.W * 0.8, OP = 84; const sx = (x) => { row.style.transform = `translateX(${x}px)`; };
    const fall = (p) => { w.style.height = (A.rh * (1 - p)) + 'px'; w.style.opacity = 1 - mm_seg(p, 0.3, 1); };
    const S = { dur: 4.2, reset() { A.rw.forEach((r) => { mu_q(r, '.mm-row').style.transform = ''; r.style.height = ''; r.style.opacity = ''; r.classList.remove('gone'); }); del.classList.remove('dn'); },
      frame(t) { A.fing(mm_kf([[0, X + 20, Y + 40, 0], [0.45, X, Y, 0], [0.6, X, Y, 1], [1.2, X - 100, Y, 1, 'o'], [1.35, X - 100, Y, 0], [1.9, A.W - 44, Y + 4, 0], [2.3, A.W - 44, Y + 4, 0], [2.4, A.W - 44, Y + 4, 1], [2.55, A.W - 44, Y + 4, 0], [3.4, A.W - 60, Y + 60, 0]], t));
        sx(t < 1.2 ? -mm_e.o3(mm_seg(t, 0.6, 1.2)) * 100 : -OP + mm_spr(t - 1.2, -16, 0, 0.6, 18)); del.classList.toggle('dn', t > 2.38 && t < 2.6); fall(mm_e.io(mm_seg(t, 2.6, 3.2))); },
      live() { A.rw.forEach((w2) => { const rw = mu_q(w2, '.mm-row'), dl = mu_q(w2, '.mm-del'); let open = 0, lock = '', b0 = 0;
        const X2 = (x, anim) => { rw.style.transition = anim ? 'transform .28s cubic-bezier(.2,.8,.2,1)' : 'none'; rw.style.transform = `translateX(${x}px)`; };
        mu_drag(rw, { down: () => { A.kill(); lock = ''; b0 = open ? -OP : 0; A.rw.forEach((o) => { if (o !== w2 && o._open) { o._open = 0; const r2 = mu_q(o, '.mm-row'); r2.style.transition = 'transform .28s'; r2.style.transform = ''; } }); },
          move: (e, i) => { if (!lock && Math.abs(i.dx) + Math.abs(i.dy) > 6) lock = Math.abs(i.dx) > Math.abs(i.dy) ? 'x' : 'y'; if (lock === 'x') { let x = b0 + i.dx; if (x > 0) x *= 0.3; if (x < -OP) x = -OP + (x + OP) * 0.35; X2(x, 0); } },
          up: (e, i) => { if (lock !== 'x') return; const x = b0 + i.dx; open = x < -OP / 2 || i.vx < -400 ? 1 : 0; w2._open = open; X2(open ? -OP : 0, 1); } });
        dl.addEventListener('click', () => { A.tw(0, 1, 320, mm_e.io, (p) => { w2.style.height = A.rh * (1 - p) + 'px'; w2.style.opacity = 1 - mm_seg(p, 0.3, 1); }, () => { w2.classList.add('gone'); }); }); }); } };
    return S; }),
  // 9 拖拽排序
  mm_def('sort', { P: 5.4, still: 1.7, p: [['長按', '0.45s 浮起（放大 1.04、陰影）'], ['讓位', '其他列位移 1 列高 .2s']] }, (A) => {
    const F = 2, TO = 5, rh = A.rh, X = A.W * 0.55, Y = A.ry(F, 0), order0 = [...A.rw];
    const lay = (dy, lift) => { const T = mu_cl(Math.round(F + dy / rh), 0, 7); A.rw.forEach((w, i) => { if (i === F) { w.style.transition = lift ? 'none' : 'transform .25s,box-shadow .2s'; w.style.transform = `translateY(${dy}px) scale(${lift ? 1.04 : 1})`; w.classList.toggle('up', !!lift); return; } const s = F < T && i > F && i <= T ? -rh : (F > T && i < F && i >= T ? rh : 0); w.style.transform = s ? `translateY(${s}px)` : ''; }); return T; };
    const S = { dur: 4.2, reset() { A.rowsEl.append(...order0); A.rw = [...order0]; A.rw.forEach((w) => { w.style.transition = 'none'; w.style.transform = ''; w.classList.remove('up'); void w.offsetWidth; w.style.transition = ''; }); },
      frame(t) { const dy = (TO - F) * rh * mm_e.io(mm_seg(t, 1.25, 2.5)); A.fing(mm_kf([[0, X + 30, Y + 60, 0], [0.4, X, Y, 0], [0.5, X, Y, 1], [1.25, X, Y, 1], [2.5, X, Y + (TO - F) * rh, 1], [2.9, X, Y + (TO - F) * rh, 1], [3.0, X, Y + (TO - F) * rh, 0], [3.8, X + 30, Y + (TO - F) * rh + 40, 0]], t));
        if (t < 0.95) lay(0, 0); else if (t < 2.9) lay(dy, 1); else { lay((TO - F) * rh, 0); const w = A.rw[F]; w.style.transition = 'transform .25s,box-shadow .2s'; } },
      live() { A.rw.forEach((w) => { let tm = 0, lift = 0, sy0 = 0, from = 0;
        w.addEventListener('pointerdown', (e) => { if (e.button > 0) return; A.kill(); sy0 = e.clientY; const k = mu_k(w); from = A.rw.indexOf(w); lift = 0; try { w.setPointerCapture(e.pointerId); } catch (_) {}
          tm = setTimeout(() => { lift = 1; w.classList.add('up'); w.style.transition = 'none'; w.style.transform = 'scale(1.04)'; }, 450);
          const mv = (ev) => { const dy = (ev.clientY - sy0) / k; if (!lift) { if (Math.abs(dy) > 8) clearTimeout(tm); return; } ev.preventDefault();
            const T = mu_cl(Math.round(from + dy / rh), 0, 7); A.rw.forEach((o, i) => { if (o === w) { o.style.transform = `translateY(${dy}px) scale(1.04)`; return; } const s = from < T && i > from && i <= T ? -rh : (from > T && i < from && i >= T ? rh : 0); o.style.transform = s ? `translateY(${s}px)` : ''; }); w._T = T; };
          const up = () => { clearTimeout(tm); w.removeEventListener('pointermove', mv); w.removeEventListener('pointerup', up); w.removeEventListener('pointercancel', up); if (!lift) return; const T = w._T == null ? from : w._T; w.style.transition = 'transform .22s,box-shadow .2s'; w.style.transform = `translateY(${(T - from) * rh}px)`; w.classList.remove('up');
            setTimeout(() => { const arr = A.rw.filter((o) => o !== w); arr.splice(T, 0, w); A.rw = arr; A.rowsEl.append(...arr); A.rw.forEach((o) => { o.style.transition = 'none'; o.style.transform = ''; }); void w.offsetWidth; A.rw.forEach((o) => { o.style.transition = ''; }); w._T = null; }, 240); };
          w.addEventListener('pointermove', mv); w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up); }); }); } };
    return S; }),
];
DEF.push(...MM_DEFS);
REG.mmotion = DEF.splice(0);

// ===== mstyle：同一個智慧家居首頁，只換視覺風格 =====
const ms_T = [['light', 'bulb', '燈光', '70% 亮度', '已關閉', 1], ['ac', 'snow', '冷氣', '24°C 制冷', '已關閉', 1], ['curtain', 'curtain', '窗簾', '開啟 40%', '已關閉', 0], ['audio', 'speaker', '音響', '播放中', '已暫停', 1]];
function ms_home(root, mode) {
  const card = mode === 'card';
  const dl = (f) => { const C = 2 * Math.PI * 48, a = (135 + 270 * f) * Math.PI / 180; return { d: (C * 0.75 * f).toFixed(1), x: (60 + 48 * Math.cos(a)).toFixed(1), y: (60 + 48 * Math.sin(a)).toFixed(1), C: C.toFixed(1), tr: (C * 0.75).toFixed(1) }; };
  const g = dl(8 / 14);
  root.innerHTML = `<div class="ms-bd"><div class="ms-fr"><div class="ms-wall"><i></i><i></i><i></i></div><div class="ms-in">${card ? '<div class="ms-sb"><b>9:41</b><span></span></div>' : ''}
    <div class="ms-top"><div class="ms-hi"><small>週三 · 22:40</small><h2>晚安</h2></div><button class="ms-bl" aria-label="通知">${mu_i('bell', 20)}<i></i></button></div>
    <div class="ms-rooms">${['客廳', '臥室', '書房', '廚房'].map((r, i) => `<button class="${i ? '' : 'on'}">${r}</button>`).join('')}</div>
    <div class="ms-grid">${ms_T.map((t) => `<div class="ms-t${t[5] ? ' on' : ''}" data-k="${t[0]}"><div class="ms-tr"><b class="ms-ti">${mu_i(t[1], 22)}</b><button class="ms-tg${t[5] ? ' on' : ''}" aria-label="${t[2]}開關"><i></i></button></div><div class="ms-tn"><b>${t[2]}</b><span data-on="${t[3]}" data-off="${t[4]}">${t[5] ? t[3] : t[4]}</span></div></div>`).join('')}</div>
    <div class="ms-dial"><div class="ms-dv"><svg viewBox="0 0 120 120" width="108" height="108"><circle class="ms-dk" cx="60" cy="60" r="48" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="${g.tr} ${g.C}" transform="rotate(135 60 60)"/><circle class="ms-dp" cx="60" cy="60" r="48" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="${g.d} ${g.C}" transform="rotate(135 60 60)"/><circle class="ms-dn" cx="${g.x}" cy="${g.y}" r="8"/></svg><div class="ms-dt"><b>24°</b><small>目標</small></div></div>
      <div class="ms-di"><small>室內溫度</small><b>26.4°</b><span>冷氣運轉中</span><div class="ms-st"><button data-d="-1" aria-label="降低">${mu_i('minus', 18)}</button><button data-d="1" aria-label="升高">${mu_i('plus', 18)}</button></div></div></div>
    <div class="ms-sc">${[['home', '回家'], ['moon', '睡眠'], ['play', '影院']].map((s, i) => `<button class="${i === 1 ? 'on' : ''}">${mu_i(s[0], 20)}<span>${s[1]}</span></button>`).join('')}</div>
    <nav class="ms-nv">${[['home', '首頁'], ['grid', '設備'], ['bulb', '場景'], ['user', '我的']].map((s, i) => `<button class="${i ? '' : 'on'}"><b>${mu_i(s[0], 22)}</b><span>${s[1]}</span></button>`).join('')}</nav></div></div></div>`;
  const one = (sel) => mu_qa(root, sel).forEach((b) => b.addEventListener('click', () => { mu_qa(b.parentElement, 'button').forEach((x) => x.classList.toggle('on', x === b)); }));
  one('.ms-rooms'); mu_qa(root, '.ms-rooms,.ms-sc,.ms-nv').forEach((p) => mu_qa(p, 'button').forEach((b) => b.addEventListener('click', () => { mu_qa(p, 'button').forEach((x) => x.classList.toggle('on', x === b)); })));
  const tg = (t, v) => { t.classList.toggle('on', v); mu_q(t, '.ms-tg').classList.toggle('on', v); const s = mu_q(t, '.ms-tn span'); s.textContent = v ? s.dataset.on : s.dataset.off; };
  mu_qa(root, '.ms-t').forEach((t) => t.addEventListener('click', () => tg(t, !t.classList.contains('on'))));
  let temp = 24; const dk = mu_q(root, '.ms-dk'), dp = mu_q(root, '.ms-dp'), dn = mu_q(root, '.ms-dn'), tt = mu_q(root, '.ms-dt b');
  const setT = (v) => { temp = mu_cl(v, 16, 30); const q = dl((temp - 16) / 14); dp.setAttribute('stroke-dasharray', `${q.d} ${q.C}`); dn.setAttribute('cx', q.x); dn.setAttribute('cy', q.y); tt.textContent = temp + '°'; const ac = mu_q(root, '[data-k=ac] .ms-tn span'); ac.dataset.on = temp + '°C 制冷'; if (mu_q(root, '[data-k=ac]').classList.contains('on')) ac.textContent = ac.dataset.on; };
  mu_qa(root, '.ms-st button').forEach((b) => b.addEventListener('click', () => setT(temp + +b.dataset.d)));
  if (!card) { const dv = mu_q(root, '.ms-dv'); const at = (e) => { const r = dv.getBoundingClientRect(); let a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; a = (a + 360 - 135) % 360; if (a > 270) a = a > 315 ? 0 : 270; setT(Math.round(16 + a / 270 * 14)); }; mu_drag(dv, { down: at, move: at }); }
  return {};
}
const MS_S = [['ios', 'iOS 毛玻璃', [['背景', '彩色桌布 + 毛玻璃 blur 22px'], ['強調', '系統藍 · 圓角 22']]], ['m3', 'Material You', [['色彩', '桌布主色衍生的色調調色盤'], ['形狀', '圓角 28 · 膠囊指示']]], ['glass', '玻璃擬態', [['背景', '彩色光斑 + blur 16px'], ['邊框', '1px 半透明亮邊']]], ['neu', '新擬態', [['底色', '與卡片同色 #e0e5ec'], ['陰影', '一亮一暗雙陰影，按下內凹']]], ['clay', '黏土擬態', [['配色', '粉彩 · 圓胖'], ['陰影', '內高光 + 內暗 + 厚外影']]], ['min', '極簡留白', [['配色', '白底黑字 + 單一強調色'], ['結構', '1px 細線取代卡片']]], ['y2k', 'Y2K 千禧風', [['材質', '鉻銀 + 虹彩漸層'], ['形狀', '膠囊按鈕 · ✦ 星芒']]], ['cyber', '賽博朋克', [['配色', '深底 + 青／洋紅霓虹'], ['形狀', '斜切角 · 等寬字']]], ['memphis', '孟菲斯', [['線條', '3px 黑粗框 + 硬陰影'], ['配色', '高飽和平塗 + 波點']]], ['mor', '莫蘭迪', [['配色', '灰粉 · 灰綠 · 灰藍'], ['陰影', '柔和低對比']]]];
DEF.push(...MS_S.map((s) => ({ cls: 'mu-s ms-' + s[0], p: [['內容', '同一首頁：4 設備 · 溫控 · 3 場景'], ...s[2]], mk(root, mode) { return ms_home(root, mode); } })));
REG.mstyle = DEF.splice(0);
