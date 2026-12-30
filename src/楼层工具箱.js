// ==========================================
// 楼层消息查看器 v14.0 (Fresh Green Theme + Bright UI)
// ==========================================

const BUTTON_NAME = '楼层查看器';

function getRoot() { try { return window.parent || window; } catch (e) { return window; } }
function getDoc() { try { return getRoot().document; } catch (e) { return window.document; } }
// 只保留三类提示（其余一律不弹）：次数上限、弹窗阻止启动、定位到楼层
const MSG_ALLOW = [
  /^已达到自动执行次数上限（\d+ 次），自动停止$/,
  /^当前有 \d+ 个通知弹窗（阈值: \d+），无法启动自动执行$/,
  /^已定位到第 \d+ 楼$/,
];
const MSG_TTL = 5000;   // 每条提示显示 5 秒后自动移除
function showMsg(msg, type) {
  const text = String(msg == null ? '' : msg);
  if (!MSG_ALLOW.some((re) => re.test(text))) return;   // 不在白名单：静默丢弃
  try {
    const r = getRoot();
    if (r.toastr && typeof r.toastr[type || 'info'] === 'function') {
      // 传 timeOut + extendedTimeOut，让酒馆自己的 toastr 也在 5 秒后收掉
      r.toastr[type || 'info'](text, '', { timeOut: MSG_TTL, extendedTimeOut: MSG_TTL, closeButton: true, progressBar: true });
      // 兜底：万一 toastr 版本吞掉参数，5 秒后清理残留在容器里的这一条
      setTimeout(() => {
        try {
          const doc = getDoc(), box = doc.getElementById('toast-container');
          if (!box) return;
          Array.prototype.forEach.call(box.children, (el) => {
            if (el.textContent && el.textContent.indexOf(text) !== -1) {
              if (el.parentNode) el.parentNode.removeChild(el);
            }
          });
        } catch (e) {}
      }, MSG_TTL + 200);
      return;
    }
  } catch (e) {}
  console.log('[楼层查看器]', text);
}
function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;').replace(/'/g, '&#39;');
}

// --- 莫兰迪色系随机颜色（掺灰的彩色：低饱和、中明度、色相明确） ---
// 莫兰迪色不是「灰」，而是「掺了灰的彩色」——能认出是绿/蓝/粉/紫，但饱和度被压下来、带一点灰调
function randMorandiColor() {
  // 固定的一组「掺灰彩色」色相（HSL 中的 hue），饱和度和明度控制在莫兰迪区间
  const hues = [
    85, // 鼠尾草绿 / 莫兰迪绿
    100, // 灰橄榄绿
    165, // 灰青绿
    200, // 灰蓝
    215, // 雾蓝灰
    230, // 灰湖蓝
    260, // 灰紫蓝
    290, // 灰紫
    320, // 灰粉紫
    345, // 灰蔷薇粉
    15, // 灰陶土橙
    30, // 灰燕麦黄
    50, // 灰芥末黄
    150, // 灰薄荷绿
    185, // 灰水鸭蓝
    275, // 灰薰衣草紫
  ];
  const hue = hues[Math.floor(Math.random() * hues.length)];
  // 饱和度低（掺灰），明度中偏高（清新柔和），并加随机微调让每颗星星有层次
  const sat = 22 + Math.floor(Math.random() * 20);   // 22% ~ 42%
  const lit = 58 + Math.floor(Math.random() * 20);   // 58% ~ 78%
  return 'hsl(' + hue + ',' + sat + '%,' + lit + '%)';
}
// 生成一组莫兰迪色（用于需要多个色的场景，如渐变的两端）
function randMorandiPair() {
  const hue = [85, 165, 200, 230, 290, 345, 15, 50, 150, 185, 275][Math.floor(Math.random() * 11)];
  const a = 'hsl(' + hue + ',32%,62%)';
  const b = 'hsl(' + ((hue + 40) % 360) + ',28%,55%)';
  return [a, b];
}

// --- 清新绿色系（图标 / 星尘 / 圆环统一种色系，避免花乱） ---
function randFreshGreen() {
  const hue = 95 + Math.floor(Math.random() * 62);   // 95~157：黄绿 → 青绿，不出蓝紫
  const sat = 48 + Math.floor(Math.random() * 38);   // 48%~86%
  const lit = 44 + Math.floor(Math.random() * 26);   // 44%~70%
  return 'hsl(' + hue + ',' + sat + '%,' + lit + '%)';
}
// 星尘：全色相随机彩色（色彩繁多，但统一压一点饱和度、提一点明度，避免脏和刺眼）
function randStardustColor() {
  const hues = [0, 12, 25, 38, 50, 62, 75, 88, 100, 115, 128, 140, 152, 165,
    178, 190, 202, 215, 228, 240, 252, 265, 278, 290, 302, 315, 328, 340, 348];
  let hue = hues[Math.floor(Math.random() * hues.length)];
  hue += Math.floor(Math.random() * 9) - 4;         // 微抖动，避免同一批颜色重复
  if (hue < 0) hue += 360;
  const sat = 58 + Math.floor(Math.random() * 32);   // 58%~89%
  const lit = 58 + Math.floor(Math.random() * 16);   // 58%~73%
  return 'hsl(' + hue + ',' + sat + '%,' + lit + '%)';
}
// --- 三套配色风格：绿色 / 蓝色 / 橙色，点一下轮换 ---
const THEMES = {
  green: {
    name: '绿',
    fab1: 'hsl(142, 72%, 85%)', fab2: 'hsl(153, 58%, 62%)',
    icon: ['hsl(152, 64%, 29%)', 'hsl(140, 58%, 27%)', 'hsl(170, 56%, 27%)', 'hsl(92, 52%, 29%)', 'hsl(158, 64%, 29%)'],
    ringA: 'hsl(146, 66%, 66%)', ringB: 'hsl(160, 60%, 56%)',
    halo: 'rgba(42,118,86,0.26)',
    dot: '#48c48a',
  },
  blue: {
    name: '蓝',
    fab1: 'hsl(200, 82%, 86%)', fab2: 'hsl(212, 66%, 62%)',
    icon: ['hsl(214, 68%, 32%)', 'hsl(200, 62%, 30%)', 'hsl(190, 58%, 28%)', 'hsl(228, 56%, 32%)', 'hsl(208, 70%, 30%)'],
    ringA: 'hsl(200, 72%, 68%)', ringB: 'hsl(214, 64%, 58%)',
    halo: 'rgba(48,96,150,0.26)',
    dot: '#4a9be0',
  },
  orange: {
    name: '橙',
    fab1: 'hsl(34, 88%, 86%)', fab2: 'hsl(24, 78%, 62%)',
    icon: ['hsl(22, 76%, 34%)', 'hsl(14, 68%, 34%)', 'hsl(38, 70%, 30%)', 'hsl(6, 62%, 34%)', 'hsl(28, 78%, 32%)'],
    ringA: 'hsl(34, 84%, 68%)', ringB: 'hsl(20, 76%, 58%)',
    halo: 'rgba(150,92,42,0.26)',
    dot: '#ef9a45',
  },
};
const THEME_ORDER = ['green', 'blue', 'orange'];
function getTheme() {
  let k = 'green';
  try { k = loadSettings().themeStyle || 'green'; } catch (e) {}
  return THEMES[k] ? k : 'green';
}
function themeOf(k) { return THEMES[k] || THEMES.green; }

function randGreenPair() {
  const hue = 118 + Math.floor(Math.random() * 38);  // 118~155 草绿~翡翠，不出青蓝
  const a = 'hsl(' + hue + ',66%,64%)';
  const b = 'hsl(' + (hue + 14) + ',60%,50%)';
  return [a, b];
}

// --- 随机彩色选区（鲜艳随机彩色底 + 深色字，每重新框选一次换一种颜色） ---
function randVividColor() {
  const hue = Math.floor(Math.random() * 360);
  const sat = 64 + Math.floor(Math.random() * 24);   // 64%~88%
  const lit = 56 + Math.floor(Math.random() * 15);   // 56%~71%
  return 'hsl(' + hue + ',' + sat + '%,' + lit + '%)';
}
function applySelectionColor(color) {
  const doc = getDoc();
  let el = doc.getElementById('th-smv-selection-color');
  if (!el) {
    el = doc.createElement('style');
    el.id = 'th-smv-selection-color';
    doc.head.appendChild(el);
  }
  const c = color || randVividColor();
  const ink = '#10241c';
  // 底色随机的彩色，字用近黑墨绿，保证任何底色上都读得清
  el.textContent = `
    ::selection { background: ${c} !important; color: ${ink} !important; text-shadow: none !important; }
    ::-moz-selection { background: ${c} !important; color: ${ink} !important; text-shadow: none !important; }
    textarea::selection, input::selection { background: ${c} !important; color: ${ink} !important; }
    textarea::-moz-selection, input::-moz-selection { background: ${c} !important; color: ${ink} !important; }
  `;
  return c;
}
function initRandomSelectionColor() { applySelectionColor(); }

// --- 选区缓存逻辑 ---
let lastValidSelection = null;
let _hadSelection = false;   // 一次框选只换一次颜色，框选扩选时不闪
function updateLastSelection() {
  const doc = getDoc();
  const sel = doc.getSelection ? doc.getSelection() : window.getSelection();
  if (!sel) return;
  const text = sel.toString().trim();
  if (!text) { lastValidSelection = null; _hadSelection = false; return; }
  // 从「没有选区」变成「有选区」时换一种随机彩色
  if (!_hadSelection) { _hadSelection = true; applySelectionColor(); }
  let node = sel.anchorNode;
  if (!node) return;
  if (node.nodeType === Node.TEXT_NODE) node = node.parentNode;
  if ((node.closest && node.closest('#th-smv-fab')) || (node.closest && node.closest('#th-smv-root'))) return;
  const mesEl = node.closest('.mes');
  if (!mesEl) return;
  const mesId = parseInt(mesEl.getAttribute('mesid'), 10);
  if (isNaN(mesId)) return;
  lastValidSelection = { text, mesId, mesEl };
}
try { getDoc().addEventListener('selectionchange', updateLastSelection); } catch(e) {}

function getSelectionInfo() {
  const doc = getDoc();
  const sel = doc.getSelection ? doc.getSelection() : window.getSelection();
  let info = null;
  if (sel && sel.rangeCount > 0) {
    const text = sel.toString().trim();
    if (text) {
      let node = sel.anchorNode;
      if (node) {
        if (node.nodeType === Node.TEXT_NODE) node = node.parentNode;
        const mesEl = node.closest('.mes');
        if (mesEl) {
          const mesId = parseInt(mesEl.getAttribute('mesid'), 10);
          if (!isNaN(mesId)) info = { text, mesId, mesEl };
        }
      }
    }
  }
  return info;
}

// --- 原生选中并居中（收藏跳转 / 编辑回位共用） ---
// 归一化文本：去掉零宽字符、markdown 记号和所有空白，用于宽松匹配
// 为什么连空白也要去掉：渲染后的 .mes_text 里段落之间、<br> 处根本没有字符，
// 而框选得到的文本会带 \n 和空格，只按"压成一个空格"归一化，两段以上永远对不上。
function normalizeMatchText(s) {
  return String(s == null ? '' : s)
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, '')
    .trim();
}
// 在容器里按"归一化（无空白）文本"找原文位置，返回 {startNode, startOffset, endNode, endOffset}
function findTextRangeInElement(container, needleRaw) {
  if (!container) return null;
  const doc = getDoc();
  const nNeedle = normalizeMatchText(needleRaw);
  if (!nNeedle) return null;
  const walker = doc.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const parts = [];
  let raw = '', node = null;
  while ((node = walker.nextNode())) {
    const t = node.textContent;
    if (!t) continue;
    parts.push({ node: node, start: raw.length });
    raw += t;
  }
  if (!raw) return null;
  // 逐字符归一化（规则与 normalizeMatchText 一致），同时记下每个归一化字符对应的 raw 下标
  const map = [];
  let norm = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '\u200B' || ch === '\u200C' || ch === '\u200D' || ch === '\uFEFF') continue;
    if (ch === '*' || ch === '_' || ch === '~' || ch === '`') continue;
    if (/\s/.test(ch)) continue;
    norm += ch; map.push(i);
  }
  let pos = norm.indexOf(nNeedle);
  if (pos < 0) {
    // 整段对不上（消息被改过）：用开头若干字逐级退让再找
    const tries = [40, 24, 16, 12, 8, 6];
    for (let t = 0; t < tries.length; t++) {
      const L = Math.min(tries[t], nNeedle.length - 1);
      if (L < 6) break;
      const p = norm.indexOf(nNeedle.slice(0, L));
      if (p >= 0) { pos = p; break; }
    }
  }
  if (pos < 0) return null;
  // 实际能对上多少个字：对不上整段时只选对得上的那一截
  let hitLen = 0;
  while (hitLen < nNeedle.length && pos + hitLen < norm.length && norm[pos + hitLen] === nNeedle[hitLen]) hitLen++;
  if (hitLen < 6) return null;                        // 只对上几个字，判定为不可靠
  const rawStart = map[pos];
  const rawEnd = (pos + hitLen < map.length) ? map[pos + hitLen] : raw.length;
  // raw 下标 → 文本节点 + 节点内偏移
  const toNodeOffset = function (rawIdx, isEnd) {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i], len = p.node.textContent.length;
      if (rawIdx < p.start + len) return { node: p.node, offset: rawIdx - p.start };
      if (isEnd && rawIdx === p.start + len) return { node: p.node, offset: len };
    }
    const last = parts[parts.length - 1];
    return { node: last.node, offset: last.node.textContent.length };
  };
  const s = toNodeOffset(rawStart, false);
  const e = toNodeOffset(Math.max(rawEnd, rawStart + 1), true);
  if (!s || !e) return null;
  return { startNode: s.node, startOffset: s.offset, endNode: e.node, endOffset: e.offset };
}
// 取"消息所在文档"的 Selection（脚本在 iframe 里跑，用 window 的会选不中父页面的节点）
function getSelectionObj() {
  const doc = getDoc();
  try { if (doc.getSelection) { const s = doc.getSelection(); if (s) return s; } } catch (e) {}
  try { const r = getRoot(); if (r.getSelection) { const s = r.getSelection(); if (s) return s; } } catch (e) {}
  try { if (typeof window !== 'undefined' && window.getSelection) return window.getSelection(); } catch (e) {}
  return null;
}
// 把选中的那段文字滚到聊天窗中间
// 【为什么不用 behavior:'smooth'（V2.9 修）】
// 整条聊天可能有一两百万像素高（被 CSS 放出来的隐藏楼全都完整占位）。
// Chromium 的平滑滚动是"先挂在动画里慢慢跑"的：这么远的距离要跑一两秒，
// 期间只要再来一条瞬间滚动指令（旧代码 400ms 后那次"兜底校正"就是），
// 主线程瞬间定位虽然到位了，合成器那边没跑完的动画还会接着往前推一段，
// 结果停在离目标几万～几十万像素的地方 —— 表现就是"点收藏跳到了别的楼层"。
// 改成：一次瞬间定位到目标（不产生动画，也就没有后续打架），之后只在 120/300/480ms
// 轻量复查三次：图片/折叠块加载让文字偏离中线超过 1/4 屏才再对一次，正常情况一次就位。
function centerRangeInChat(range) {
  const chat = getDoc().getElementById('chat');
  if (!chat || !range) return false;
  const measure = function () {
    let rr = null;
    try { rr = range.getBoundingClientRect(); } catch (e) {}
    if (!rr || (rr.height <= 0 && rr.width <= 0)) return null;
    const cr = chat.getBoundingClientRect();
    return { rr: rr, cr: cr, target: Math.max(0, chat.scrollTop + (rr.top - cr.top) - (cr.height / 2) + (rr.height / 2)) };
  };
  // 瞬间定位：临时把内联 scroll-behavior 设成 auto，再配合 behavior:'instant'（双保险，防主题 CSS 写 smooth）
  const jump = function (top) {
    const oldBe = chat.style.scrollBehavior;
    chat.style.scrollBehavior = 'auto';
    let ok = false;
    try { chat.scrollTo({ top: top, behavior: 'instant' }); ok = true; } catch (e) {}
    if (!ok || Math.abs(chat.scrollTop - top) > 1) chat.scrollTop = top;   // 老内核不认 instant 时兜底
    chat.style.scrollBehavior = oldBe;
  };
  const first = measure();
  if (!first) return false;
  jump(first.target);
  // 复查：只有明显不在中间才再对一次（±1/4 屏以内不动，免得和用户自己滚动作对）
  const settle = function (left) {
    const m = measure();
    if (!m) return;
    const off = (m.rr.top - m.cr.top) - (m.cr.height / 2 - m.rr.height / 2);
    if (Math.abs(off) > m.cr.height * 0.25) jump(m.target);
    if (left > 1) _smvCenterTimer = setTimeout(function () { settle(left - 1); }, 180);
  };
  if (_smvCenterTimer) clearTimeout(_smvCenterTimer);
  _smvCenterTimer = setTimeout(function () { settle(3); }, 120);
  return true;
}
function selectAndCenterText(mesEl, text) {
  if (!mesEl || !mesEl.isConnected) return false;
  const mesText = mesEl.querySelector('.mes_text');
  if (!mesText) return false;
  const info = findTextRangeInElement(mesText, text);
  const sel = getSelectionObj();
  if (!info || !sel) return false;        // 原文对不上：交给调用方决定怎么兜（例如跳到该楼+高亮）
  try {
    const range = getDoc().createRange();
    range.setStart(info.startNode, info.startOffset);
    range.setEnd(info.endNode, info.endOffset);
    sel.removeAllRanges();
    sel.addRange(range);
    centerRangeInChat(range);
    return true;
  } catch (e) { return false; }
}

// --- 收藏夹存储 ---
function getFavStorageKey() {
  try { return 'smv_favs_' + substitudeMacros('{{char}}'); }
  catch (e) { return 'smv_favs_default'; }
}
function loadFavorites() {
  try {
    const val = getRoot().localStorage.getItem(getFavStorageKey());
    if (val) { const arr = JSON.parse(val); if (Array.isArray(arr)) return arr; }
  } catch (e) {}
  return [];
}
function saveFavorites(favs) {
  try { getRoot().localStorage.setItem(getFavStorageKey(), JSON.stringify(favs)); } catch (e) {}
}

// --- 收藏面板 UI ---
function createFavPanel() {
  const doc = getDoc();
  let panel = doc.getElementById('th-smv-fav-panel');
  if (panel) panel.remove();
  panel = doc.createElement('div');
  panel.id = 'th-smv-fav-panel';
  panel.innerHTML = '<div class=\'th-smv-fav-header\'><span>收藏夹</span><button id=\'th-smv-fav-close\' class=\'th-smv-fav-close\' type=\'button\'>×</button></div><div id=\'th-smv-fav-list\' class=\'th-smv-fav-list\'></div>';
  doc.body.appendChild(panel);
  injectFavStyles();
  doc.getElementById('th-smv-fav-close').onclick = closeFavoritesPanel;
  renderFavoritesPanel();
}
function openFavoritesPanel() { if (state.favPanelOpen) return; state.favPanelOpen = true; createFavPanel(); }
function closeFavoritesPanel() {
  state.favPanelOpen = false;
  const p = getDoc().getElementById('th-smv-fav-panel'); if (p) p.remove();
}
function toggleFavoritesPanel() { if (state.favPanelOpen) closeFavoritesPanel(); else openFavoritesPanel(); }

function renderFavoritesPanel() {
  const list = getDoc().getElementById('th-smv-fav-list'); if (!list) return;
  const favs = loadFavorites();
  if (favs.length === 0) { list.innerHTML = '<div class=\'th-smv-fav-empty\'>暂无收藏</div>'; return; }
  list.innerHTML = favs.map((f, i) => `
    <div class='th-smv-fav-item' data-index='${i}'>
      <div class='th-smv-fav-text'>${escHtml(f.text.slice(0, 120))}${f.text.length > 120 ? '…' : ''}</div>
      <div class='th-smv-fav-meta'>
        <span>楼层 ${f.mesId} · ${new Date(f.timestamp).toLocaleString()}</span>
        <button class='th-smv-fav-del' data-index='${i}' title='删除该收藏'>×</button>
      </div>
    </div>
  `).join('');
  
  list.querySelectorAll('.th-smv-fav-item').forEach(el => {
    el.onclick = (e) => { 
      if (e.target.closest('.th-smv-fav-del')) return;
      const idx = parseInt(el.getAttribute('data-index'), 10);
      const fav = loadFavorites()[idx]; if (fav) jumpToFavorite(fav); 
    };
  });
  
  list.querySelectorAll('.th-smv-fav-del').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.getAttribute('data-index'), 10);
      const favs = loadFavorites();
      favs.splice(idx, 1);
      saveFavorites(favs);
      renderFavoritesPanel();
    };
  });
}

// 两条收藏是否是同一段文字（楼层相同 + 文本相同；空白/换行差异不算不同）
function isSameFavorite(f, sel) {
  if (!f || !sel) return false;
  if (f.mesId !== sel.mesId) return false;
  if (f.text === sel.text) return true;
  try { return normalizeMatchText(f.text) === normalizeMatchText(sel.text); } catch (e) { return false; }
}
// 收藏一段文字：写入成功返回 true；这段文字已经收藏过则返回 false（不重复写入）
function addFavorite(sel) {
  if (!sel || !sel.text) return false;
  const favs = loadFavorites();
  if (favs.some(function (f) { return isSameFavorite(f, sel); })) {
    if (state.favPanelOpen) renderFavoritesPanel();
    return false;
  }
  favs.push({ id: Date.now().toString(), mesId: sel.mesId, text: sel.text, note: '', timestamp: Date.now() });
  saveFavorites(favs);
  if (state.favPanelOpen) renderFavoritesPanel();
  return true;
}
// 打开收藏夹，并把这"已经收藏过的那一条"滚到中间、闪一下，让用户知道为什么开到这儿
function openFavoritesWithSelection(sel) {
  openFavoritesPanel();
  const list = getDoc().getElementById('th-smv-fav-list');
  if (!list) return;
  const favs = loadFavorites();
  const items = list.querySelectorAll('.th-smv-fav-item');
  for (let i = 0; i < favs.length && i < items.length; i++) {
    if (!isSameFavorite(favs[i], sel)) continue;
    const el = items[i];
    // 先把这一条滚到列表中间（只滚收藏列表，不动整页）
    try {
      const lr = list.getBoundingClientRect(), er = el.getBoundingClientRect();
      const delta = (er.top - lr.top) - (lr.height / 2) + (er.height / 2);
      list.scrollTop = Math.max(0, list.scrollTop + delta);
    } catch (e) {}
    const dot = themeOf(getTheme()).dot;
    el.style.transition = 'box-shadow 0.3s ease, background 0.3s ease';
    el.style.boxShadow = '0 0 0 2px ' + dot + ', 0 6px 16px ' + dot + '55';
    el.style.background = '#ffffff';
    clearTimeout(el._smvFlash);
    el._smvFlash = setTimeout(function () {
      el.style.boxShadow = '';
      el.style.background = '';
    }, 1400);
    return;
  }
}

function jumpToFavorite(fav) {
  closeFavoritesPanel();
  if (state.isOpen) closeViewer();
  if (!fav || isNaN(fav.mesId)) return;
  const meshText = fav.text || '';
  const trySelect = function () {
    const mesEl = findMesElement(fav.mesId);
    if (!mesEl) return false;
    // 收藏所在的楼层要是被隐藏/折叠成 0 高，先临时展开，否则选不中也看不见
    if (isFloorInvisible(mesEl)) revealFloorTemporarily(fav.mesId, mesEl);
    const el2 = findMesElement(fav.mesId) || mesEl;
    if (!selectAndCenterText(el2, meshText)) {
      // 文字对不上（消息被改过）：至少跳到这一楼 + 高亮提示
      locateMesInChat(el2);
      highlightMes(el2);
    }
    return true;
  };
  setTimeout(function () {
    if (trySelect()) return;
    // 楼层还没渲染进 DOM（历史消息未加载）：借 /chat-jump 调出来再选中
    const fn = getTriggerSlashFn();
    if (!fn) return;
    let r = null;
    try { r = fn('/chat-jump ' + fav.mesId); } catch (e) { return; }
    const after = function () { trySelect(); };
    if (r && typeof r.then === 'function') r.then(function () { setTimeout(after, 200); }).catch(function () { setTimeout(after, 400); });
    else setTimeout(after, 600);
  }, 100);
}

// --- 完美编辑滚动：镜像元素法 ---
function scrollToTextInTextarea(ta, searchText, idx) {
  const doc = getDoc();
  const mirror = doc.createElement('div');
  const style = window.getComputedStyle(ta);
  
  const props = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'padding', 'border', 'boxSizing', 'whiteSpace', 'wordWrap', 'overflowWrap'];
  props.forEach(prop => {
    mirror.style[prop] = style[prop];
  });
  
  mirror.style.position = 'absolute';
  mirror.style.visibility = 'hidden';
  mirror.style.top = '0';
  mirror.style.left = '-9999px';
  mirror.style.whiteSpace = 'pre-wrap';
  mirror.style.wordWrap = 'break-word';
  mirror.style.width = ta.clientWidth + 'px';
  
  mirror.textContent = ta.value.substring(0, idx);
  const span = doc.createElement('span');
  span.textContent = searchText;
  mirror.appendChild(span);
  doc.body.appendChild(mirror);
  
  const spanTop = span.offsetTop;
  const taHeight = ta.clientHeight;
  
  ta.scrollTo({
    top: Math.max(0, spanTop - (taHeight / 2) + (span.offsetHeight / 2)),
    behavior: 'smooth'
  });
  
  doc.body.removeChild(mirror);
}

// --- 物理抓取编辑框选区 ---
function getCurrentTextareaSelection(ta) {
  if (!ta) return '';
  const start = ta.selectionStart;
  const end = ta.selectionEnd;
  const val = ta.value;
  
  // 如果选了文字，直接返回
  if (start !== end) {
    return val.substring(start, end).trim();
  }
  
  // 如果没选文字，抓取光标所在整行
  let left = start;
  while (left > 0 && val[left - 1] !== '\n') left--;
  let right = start;
  while (right < val.length && val[right] !== '\n') right++;
  return val.substring(left, right).trim();
}

// --- 极速退出编辑 ---
function exitEditMode(mesEl, targetText) {
  const doc = getDoc();
  const chatEl = doc.getElementById('chat');
  const savedScrollTop = chatEl ? chatEl.scrollTop : 0;
  
  const saveBtn = mesEl.querySelector('.mes_edit_done');
  if (saveBtn) {
    saveBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    saveBtn.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    saveBtn.click();
  } else {
    const ta = mesEl.querySelector('textarea');
    if (ta) ta.blur();
  }

  let attempts = 0;
  const waitForRender = () => {
    attempts++;
    const newMesEl = doc.querySelector(`#chat .mes[mesid="${mesEl.getAttribute('mesid')}"]`);
    const ta = newMesEl ? newMesEl.querySelector('textarea') : null;
    
    if (newMesEl && (!ta || ta.offsetWidth === 0)) {
      let success = false;
      if (targetText) {
         success = selectAndCenterText(newMesEl, targetText);
         if (!success && targetText.length > 10) {
             const head = targetText.slice(0, 15).replace(/\n/g, '').trim();
             if (head) success = selectAndCenterText(newMesEl, head);
         }
      }
      if (!success && chatEl) {
        chatEl.scrollTop = savedScrollTop;
      }
    } else if (attempts < 40) {
      setTimeout(waitForRender, 50);
    }
  };
  setTimeout(waitForRender, 50);
}

// --- 进入编辑 ---
function smartEdit(sel) {
  if (!sel) return;
  const { text, mesId } = sel;
  if (state.isOpen) closeViewer();
  const doc = getDoc();
  const mesEl = doc.querySelector('#chat .mes[mesid=\''+mesId+'\']');
  if (!mesEl) return;

  const editBtn = mesEl.querySelector('.mes_edit');
  if (!editBtn) return;
  editBtn.click();

  let attempts = 0;
  const tryFindAndSelect = () => {
    attempts++;
    let newTa = mesEl.querySelector('textarea');
    if (!newTa || newTa.offsetWidth === 0) {
      if (attempts < 30) return setTimeout(tryFindAndSelect, 100);
      else return;
    }
    
    let fullText = newTa.value !== undefined ? newTa.value : newTa.innerText;
    let searchText = text.trim();
    let idx = fullText.indexOf(searchText);
    
    if (idx === -1) {
      const cleanTarget = searchText.replace(/\s+/g, '');
      if (cleanTarget.length > 3) {
        const firstPart = cleanTarget.slice(0, 15);
        const valClean = fullText.replace(/\s+/g, '');
        const cleanIdx = valClean.indexOf(firstPart);
        if (cleanIdx !== -1) {
          const head = searchText.slice(0, 10).replace(/\s+/g, '');
          idx = fullText.indexOf(head);
        }
      }
    }

    if (idx !== -1) {
      newTa.focus();
      if (newTa.setSelectionRange) newTa.setSelectionRange(idx, idx + searchText.length);
      scrollToTextInTextarea(newTa, searchText, idx);
      
      newTa.style.transition = 'box-shadow 0.3s ease, background-color 0.3s ease';
      newTa.style.boxShadow = 'inset 0 0 20px rgba(255, 215, 0, 0.4)';
      newTa.style.backgroundColor = 'rgba(255, 255, 240, 0.5)';
      setTimeout(() => {
        newTa.style.boxShadow = 'none';
        newTa.style.backgroundColor = '';
      }, 1500);
    } else {
    }
  };
  setTimeout(tryFindAndSelect, 150);
}

const state = {
  currentIndex: -1, isOpen: false, observer: null, messages: [],
  autoExecuting: false, autoExecTimer: null, wasGenerating: false, waitingForDelay: false,
  cooldownTimer: null, countdownTimer: null, cooldownRemaining: 0, execCount: 0,
  generationStartedOff: null, generationEndedOff: null, notifCheckTimer: null,
  autoPopupTimeoutTimer: null, popupStuckSince: null, lastSendTs: 0,
  genTimerInterval: null, genTimerStartedOff: null, genTimerEndedOff: null,
  genStartTs: 0, genActive: false, genEndHideTimer: null,
  settingsCache: null, settingsCacheKey: null, lastChatMessageId: -1, _genTimerEl: null,
  favPanelOpen: false,
  _activeEditingTa: null, // 新增：用来锁定当前正在编辑的 textarea
  autoPaused: false, // 新增：自动执行暂停标志
  ringEl: null, ringBar: null, ringTotal: 0, // 新增：圆环进度条元素
  ringStars: null, ringGrad: null, // 新增：星星、渐变
};

const DEFAULT_SETTINGS = {
  autoText: '继续剧情，保持人物性格符合设定，剧情推进方向在符合逻辑的基础上增加一点随机性',
  autoDelaySec: 158, settingsPanelOpen: false, notifThreshold: 0,
  notifCheckInterval: 2000, popupTimeoutSec: 60, autoExecCount: 0,
  floorJump: '',      // 跳转楼层输入框（自动保存，下次打开原样保留）
  iconSize: 3,        // 悬浮球图标大小 1~5 档
  themeStyle: 'green',// 整体配色：green / blue / orange
  pageOnlyAI: true,   // 上下翻页只停在 AI 回复的楼层（跳过自己发的楼层）
};
function getSettingsStorageKey() {
  try { return 'smv_settings_' + substitudeMacros('{{char}}'); } catch (e) { return 'smv_settings_default'; }
}
function loadSettings() {
  const key = getSettingsStorageKey(); if (!key) return Object.assign({}, DEFAULT_SETTINGS);
  if (state.settingsCacheKey === key && state.settingsCache) return Object.assign({}, state.settingsCache);
  let result;
  try {
    const val = getRoot().localStorage.getItem(key);
    if (val) {
      const p = JSON.parse(val);
      result = {
        autoText: typeof p.autoText === 'string' ? p.autoText : DEFAULT_SETTINGS.autoText,
        autoDelaySec: typeof p.autoDelaySec === 'number' && p.autoDelaySec > 0 ? p.autoDelaySec : DEFAULT_SETTINGS.autoDelaySec,
        settingsPanelOpen: typeof p.settingsPanelOpen === 'boolean' ? p.settingsPanelOpen : DEFAULT_SETTINGS.settingsPanelOpen,
        notifThreshold: typeof p.notifThreshold === 'number' && p.notifThreshold >= 0 ? p.notifThreshold : DEFAULT_SETTINGS.notifThreshold,
        notifCheckInterval: typeof p.notifCheckInterval === 'number' && p.notifCheckInterval >= 500 ? p.notifCheckInterval : DEFAULT_SETTINGS.notifCheckInterval,
        popupTimeoutSec: typeof p.popupTimeoutSec === 'number' && p.popupTimeoutSec >= 10 ? p.popupTimeoutSec : DEFAULT_SETTINGS.popupTimeoutSec,
        autoExecCount: typeof p.autoExecCount === 'number' && p.autoExecCount >= 0 ? Math.floor(p.autoExecCount) : DEFAULT_SETTINGS.autoExecCount,
        floorJump: typeof p.floorJump === 'string' ? p.floorJump : DEFAULT_SETTINGS.floorJump,
        iconSize: typeof p.iconSize === 'number' && p.iconSize >= 1 && p.iconSize <= 5 ? Math.floor(p.iconSize) : DEFAULT_SETTINGS.iconSize,
        themeStyle: (typeof p.themeStyle === 'string' && THEMES[p.themeStyle]) ? p.themeStyle : DEFAULT_SETTINGS.themeStyle,
        pageOnlyAI: typeof p.pageOnlyAI === 'boolean' ? p.pageOnlyAI : DEFAULT_SETTINGS.pageOnlyAI,
      };
    } else result = Object.assign({}, DEFAULT_SETTINGS);
  } catch (e) { result = Object.assign({}, DEFAULT_SETTINGS); }
  state.settingsCache = result; state.settingsCacheKey = key; return Object.assign({}, result);
}
function saveSettings(settings) {
  const key = getSettingsStorageKey(); if (!key) return;
  try { getRoot().localStorage.setItem(key, JSON.stringify(settings)); } catch (e) {}
  state.settingsCache = null; state.settingsCacheKey = null;
}

// --- 数据获取 ---
function fetchAllMessages() {
  try { const lastId = getLastMessageId(); if (lastId < 0) return [];
    return getChatMessages('0-' + lastId, { role: 'assistant', hide_state: 'all' }) || []; } catch (e) { return []; }
}
function isTavernGenerating() { try { return builtin.duringGenerating(); } catch (e) { return false; } }
function getMessageFromDOM(id) { return getDoc().querySelector('#chat .mes[mesid=\'' + id + '\']'); }
function getAvatarSrc(id) { const el = getMessageFromDOM(id); if (el) { const img = el.querySelector('.avatar img'); if (img) return img.src; } return ''; }
function getCharacterAvatar() { const img = getDoc().querySelector('.character_select_block .avatar img'); return img ? img.src : ''; }
function getCurrentCharName() { try { return substitudeMacros('{{char}}'); } catch (e) { return ''; } }
function getStorageKey() { return 'smv_idx_' + getCurrentCharName(); }
function savePosition() { const k = getStorageKey(); if (!k) return; try { getRoot().localStorage.setItem(k, String(state.currentIndex)); } catch (e) {} }
function loadPosition() {
  const k = getStorageKey(); if (!k) return -1;
  try { const v = getRoot().localStorage.getItem(k); if (v !== null) { const i = parseInt(v, 10); if (!isNaN(i)) return i; } } catch (e) {}
  return -1;
}

const FAB_ID = 'th-smv-fab';
const FAB_STORAGE_KEY = 'smv_fab_pos';
function loadFabPosition() {
  try { const v = getRoot().localStorage.getItem(FAB_STORAGE_KEY);
    if (v) { const p = JSON.parse(v); if (typeof p.left === 'number' && typeof p.top === 'number') return p; } } catch (e) {}
  return null;
}
function saveFabPosition(pos) { try { getRoot().localStorage.setItem(FAB_STORAGE_KEY, JSON.stringify(pos)); } catch (e) {} }
function applyFabPosition(fab, pos) {
  const w = fab.offsetWidth || 132, h = fab.offsetHeight || 132;
  const r = getRoot(); const vw = r.innerWidth || getDoc().documentElement.clientWidth;
  const vh = r.innerHeight || getDoc().documentElement.clientHeight;
  let left = pos ? pos.left : vw - w - 20; let top = pos ? pos.top : 20;
  left = Math.max(4, Math.min(left, vw - w - 4)); top = Math.max(4, Math.min(top, vh - h - 4));
  fab.style.left = left + 'px'; fab.style.top = top + 'px';
  fab.style.right = 'auto'; fab.style.bottom = 'auto';
}
function clampFabPosition() {
  const fab = getDoc().getElementById(FAB_ID); if (!fab) return;
  const rect = fab.getBoundingClientRect();
  applyFabPosition(fab, { left: rect.left, top: rect.top });
  const r2 = fab.getBoundingClientRect(); saveFabPosition({ left: r2.left, top: r2.top });
}

/* ==========================================================
   上下翻页（主界面）：按楼层号逐楼往前翻，绝不跳过任何楼层
   --------------------------------------------------------
   两种旧写法都不对：
     · V2.2 按 .mes 的 DOM 序号翻页，翻到隐藏/折叠的楼时 rect 全是 0，
       scrollTop 被算成 0（或负），结果是原地卡住 / 弹回顶部——看起来就是"失效"；
     · V2.3 干脆把看不见的楼过滤掉了，翻页会"跳过"它们，同样不是要的效果。
   现在一律按楼层号走：目标楼 = 当前楼号 ± 1。
     1) 目标楼看得见 → 用跳楼层的算法精确定位到它的顶端；
     2) 目标楼被隐藏/折叠成 0 高 → 先临时展开（只改 DOM，不动聊天数据），
        再定位到它；翻走时自动恢复它原来的隐藏状态；
     3) 目标楼还没渲染进 DOM（历史消息未加载）→ 借 /chat-jump 调出来再定位。
   ========================================================== */
let _smvPageFixTimer = null;
let _smvCenterTimer = null;                                 // 收藏跳转/编辑回位后"再对一次中线"的复查定时器
let _smvRevealMemo = [];                                    // 临时展开过的楼：原始状态备忘
let _smvPageCur = -1;                                       // 上一次翻页落到哪一楼（底部对齐不到顶端时当基准）
const TRAIL_FRAME_MS = Math.round(1000 / 15);               // 拖尾重绘间隔：15fps（约 67ms），比 12fps 顺、成本仍极低
const REVEAL_ATTRS = ['is_system', 'is_hidden', 'hidden', 'aria-hidden'];
const REVEAL_CLASSES = ['hidden', 'mes-hidden', 'display-none', 'collapsed', 'mes-collapsed'];

function getMesIdOf(el) {
  if (!el || !el.getAttribute) return -1;
  let raw = el.getAttribute('mesid');
  if (raw == null) raw = el.getAttribute('data-message-id');
  const id = parseInt(raw, 10);
  return isNaN(id) ? -1 : id;
}
// 按楼层号找消息元素：优先 #chat 里的，排除查看器自己的预览块
function findMesElement(floorId) {
  if (floorId == null || floorId < 0) return null;
  const doc = getDoc();
  const inChat = doc.querySelector('#chat .mes[mesid="' + floorId + '"]')
    || doc.querySelector('#chat .mes[data-message-id="' + floorId + '"]');
  if (inChat) return inChat;
  const any = doc.querySelector('.mes[mesid="' + floorId + '"]');
  if (any && any.closest && any.closest('#th-smv-root')) return null;
  return any || null;
}
function getStyleSafe(el) {
  try {
    const win = (el.ownerDocument && el.ownerDocument.defaultView) || getRoot();
    return win.getComputedStyle(el);
  } catch (e) { return null; }
}
// 这一楼在页面上有没有实际占位（被隐藏或折叠成 0 高 → 看不见）
function isFloorInvisible(mesEl) {
  if (!mesEl || !mesEl.isConnected) return true;
  const cs = getStyleSafe(mesEl);
  if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse')) return true;
  const r = mesEl.getBoundingClientRect();
  return !(r.width > 1 && r.height > 8);
}
// 视口顶部那一楼的楼层号（只挑有实际高度的楼，隐藏楼 rect 为 0 不会误判）
function getAnchorFloorId(chatEl) {
  const chat = chatEl || getDoc().getElementById('chat');
  if (!chat) return -1;
  const nodes = chat.querySelectorAll('.mes');
  const chatTop = chat.getBoundingClientRect().top;
  for (let i = 0; i < nodes.length; i++) {
    const id = getMesIdOf(nodes[i]);
    if (id < 0) continue;
    const r = nodes[i].getBoundingClientRect();
    if (r.height > 8 && r.bottom > chatTop + 10) return id;
  }
  return -1;
}
// 把某一楼精确对到 #chat 视口顶端（只滚 #chat 容器，不动整页）
function locateMesInChat(mesEl) {
  const chatEl = getDoc().getElementById('chat');
  if (!chatEl || !mesEl || !mesEl.isConnected) return false;
  const align = function () {
    const cr = chatEl.getBoundingClientRect(), mr = mesEl.getBoundingClientRect();
    return Math.max(0, chatEl.scrollTop + (mr.top - cr.top) - 8);
  };
  const go = function () {
    const oldBe = chatEl.style.scrollBehavior;               // 关掉平滑，一次到位
    chatEl.style.scrollBehavior = 'auto';
    chatEl.scrollTop = align();
    try { const r = getRoot(); if (r.jQuery) r.jQuery(chatEl).stop(true, false); } catch (e) {}
    chatEl.scrollTop = align();
    chatEl.style.scrollBehavior = oldBe;
  };
  go();
  // 兜底：图片/展开的折叠块撑开高度导致偏移时，稍后再对齐一次
  if (_smvPageFixTimer) clearTimeout(_smvPageFixTimer);
  _smvPageFixTimer = setTimeout(function () {
    _smvPageFixTimer = null;
    if (!mesEl.isConnected) return;
    const cr = chatEl.getBoundingClientRect(), mr = mesEl.getBoundingClientRect();
    if (Math.abs(mr.top - cr.top) > 24) go();
  }, 160);
  return true;
}
function getTriggerSlashFn() {
  try { if (typeof triggerSlash === 'function') return triggerSlash; } catch (e) {}
  try {
    const w = getRoot();
    if (typeof w.triggerSlash === 'function') return w.triggerSlash;
    if (typeof window !== 'undefined' && typeof window.triggerSlash === 'function') return window.triggerSlash;
    const ST = (w && w.SillyTavern) || (typeof window !== 'undefined' ? window.SillyTavern : null);
    if (ST && typeof ST.triggerSlash === 'function') return function (cmd) { return ST.triggerSlash(cmd); };
  } catch (e) {}
  return null;
}
// 临时展开一栋隐藏/折叠的楼（只动 DOM，不写聊天数据，保存原始状态以便恢复）
function revealFloorTemporarily(floorId, mesEl) {
  if (!mesEl || !mesEl.isConnected) return false;
  for (let i = 0; i < _smvRevealMemo.length; i++) if (_smvRevealMemo[i].id === floorId) return true;
  const memo = {
    id: floorId, el: mesEl, attrs: {}, classes: [], display: mesEl.style.display,
    bodyEl: null, bodyDisplay: '', forced: false,
  };
  for (let i = 0; i < REVEAL_ATTRS.length; i++) memo.attrs[REVEAL_ATTRS[i]] = mesEl.getAttribute(REVEAL_ATTRS[i]);
  for (let i = 0; i < REVEAL_CLASSES.length; i++) {
    if (mesEl.classList && mesEl.classList.contains(REVEAL_CLASSES[i])) memo.classes.push(REVEAL_CLASSES[i]);
  }
  // 去掉隐藏标记
  if (memo.attrs['is_system'] === 'true') mesEl.setAttribute('is_system', 'false');
  if (memo.attrs['is_hidden'] === 'true') mesEl.setAttribute('is_hidden', 'false');
  if (memo.attrs['hidden'] !== null) mesEl.removeAttribute('hidden');
  if (memo.attrs['aria-hidden'] === 'true') mesEl.removeAttribute('aria-hidden');
  for (let i = 0; i < memo.classes.length; i++) mesEl.classList.remove(memo.classes[i]);
  if (mesEl.style.display === 'none') mesEl.style.display = '';
  // 正文被收起来（折叠态）
  const body = mesEl.querySelector('.mes_text');
  if (body) {
    memo.bodyEl = body; memo.bodyDisplay = body.style.display;
    const bcs = getStyleSafe(body);
    if (bcs && (bcs.display === 'none' || bcs.visibility === 'hidden')) body.style.display = 'block';
  }
  // 还被主题/其它插件的 CSS 压成 0 高：强行撑开
  if (isFloorInvisible(mesEl)) {
    memo.forced = true;
    mesEl.style.setProperty('display', 'flex', 'important');
    mesEl.style.setProperty('visibility', 'visible', 'important');
  }
  _smvRevealMemo.push(memo);
  return true;
}
// 把临时展开的楼恢复成原来的隐藏状态（keepId 除外，那就是当前要停留的那一楼）
function restoreRevealedFloors(keepId) {
  const keep = [];
  for (let i = 0; i < _smvRevealMemo.length; i++) {
    const m = _smvRevealMemo[i];
    if (keepId != null && m.id === keepId) { keep.push(m); continue; }
    try {
      const el = m.el;
      if (el && el.isConnected) {
        for (let k = 0; k < REVEAL_ATTRS.length; k++) {
          const a = REVEAL_ATTRS[k], v = m.attrs[a];
          if (v == null) el.removeAttribute(a); else el.setAttribute(a, v);
        }
        for (let k = 0; k < m.classes.length; k++) el.classList.add(m.classes[k]);
        if (m.forced) { el.style.removeProperty('display'); el.style.removeProperty('visibility'); }
        else el.style.display = m.display || '';
      }
      if (m.bodyEl && m.bodyEl.style) m.bodyEl.style.display = m.bodyDisplay || '';
    } catch (e) {}
  }
  _smvRevealMemo = keep;
}
// 翻到指定楼层号：看得见就直接定位，看不见就临时展开再定位，没渲染就借 /chat-jump
function gotoFloorByNumber(targetId) {
  restoreRevealedFloors(targetId);
  const place = function () {
    const el = findMesElement(targetId);
    if (!el) return false;
    if (isFloorInvisible(el)) revealFloorTemporarily(targetId, el);
    const el2 = findMesElement(targetId) || el;
    locateMesInChat(el2);
    return true;
  };
  if (place()) return;
  const fn = getTriggerSlashFn();
  if (!fn) return;
  let r = null;
  try { r = fn('/chat-jump ' + targetId); } catch (e) { return; }
  const after = function () { place(); };
  if (r && typeof r.then === 'function') r.then(function () { setTimeout(after, 160); }).catch(function () { setTimeout(after, 360); });
  else setTimeout(after, 450);
}

// --- 楼层角色：这一楼是你发的，还是 AI 回复 ---
function getStContextSafe() {
  try {
    const r = getRoot();
    const w = (typeof window !== 'undefined') ? window : null;
    const ST = (r && r.SillyTavern) || (w && w.SillyTavern);
    if (ST && typeof ST.getContext === 'function') return ST.getContext();
  } catch (e) {}
  return null;
}
// true = 你发出的楼层；false = AI 回复（判不准时按 AI 回复算：宁可多停一楼，也不漏掉回复）
function isUserFloor(floorId) {
  const el = findMesElement(floorId);
  if (el) {
    const u = el.getAttribute('is_user');
    if (u === 'true') return true;
    if (u === 'false') return false;
  }
  try {
    const ctx = getStContextSafe();
    const chat = ctx && ctx.chat;
    if (chat && chat[floorId] && typeof chat[floorId].is_user === 'boolean') return chat[floorId].is_user;
  } catch (e) {}
  return false;
}
// 沿方向找下一个 AI 回复的楼层号（跳过中间自己发的楼层）；找不到返回 -1
function findNextAssistantFloor(fromId, step) {
  let lastReal = -1;
  try { lastReal = getLastMessageId(); if (typeof lastReal !== 'number') lastReal = -1; } catch (e) { lastReal = -1; }
  const LIMIT = 300;
  for (let i = 1; i <= LIMIT; i++) {
    const id = fromId + step * i;
    if (id < 0) return -1;
    if (lastReal >= 0 && id > lastReal) return -1;
    if (!isUserFloor(id)) return id;
  }
  return -1;
}
// 视口底部最后一个有高度的楼（配合“已经滚到底”判断用）
function getLastVisibleFloorId(chatEl) {
  const chat = chatEl || getDoc().getElementById('chat');
  if (!chat) return -1;
  const nodes = chat.querySelectorAll('.mes');
  const cr = chat.getBoundingClientRect();
  let last = -1;
  for (let i = 0; i < nodes.length; i++) {
    const id = getMesIdOf(nodes[i]);
    if (id < 0) continue;
    const r = nodes[i].getBoundingClientRect();
    if (r.height > 8 && r.top < cr.bottom - 2) last = id;
  }
  return last;
}

function scrollMainChat(direction) {
  const chatEl = getDoc().getElementById('chat');
  if (!chatEl) return;
  const step = direction < 0 ? -1 : 1;
  const chatTop = chatEl.getBoundingClientRect().top;
  let anchorId = getAnchorFloorId(chatEl);

  // 已经滚到底：最后几楼顶不到视口顶端，锚点改取最后一个可见楼层，
  // 否则底部会一直按同一楼算“下一楼”，卡住不动
  try {
    const maxTop = chatEl.scrollHeight - chatEl.clientHeight;
    if (maxTop > 0 && chatEl.scrollTop >= maxTop - 4) {
      const lastId = getLastVisibleFloorId(chatEl);
      if (lastId > anchorId) anchorId = lastId;
    }
  } catch (e) {}

  // 视口里一楼都没有（例如滚到了全是隐藏楼的位置）：退化成滚到顶/底
  // 注意：到达边界时不再回收临时展开的楼，否则当前这楼会被重新收起、视图跳走
  if (anchorId < 0) {
    try { chatEl.scrollTo({ top: step < 0 ? 0 : chatEl.scrollHeight, behavior: 'smooth' }); } catch (e) {}
    return;
  }

  // 向上：当前这一楼被截断（手动滚到了它中间）→ 先回到它自己的顶端
  if (step < 0) {
    const cur = findMesElement(anchorId);
    if (cur && cur.getBoundingClientRect().top < chatTop - 20) {
      restoreRevealedFloors(anchorId);
      locateMesInChat(cur);
      return;
    }
  }

  // 同一屏里以“上一次翻到的楼”为准：底部最后几楼顶不到视口顶端时，
  // 靠几何锚点会算回同一楼、原地卡住，有了这个基准才能继续往后走
  let baseId = anchorId;
  try {
    const curId = _smvPageCur;
    if (curId != null && curId >= 0 && curId !== anchorId) {
      const curEl = findMesElement(curId);
      if (curEl) {
        const cr = chatEl.getBoundingClientRect(), r = curEl.getBoundingClientRect();
        const onScreen = r.height > 8 && r.bottom > cr.top + 4 && r.top < cr.bottom - 4;
        if (onScreen) baseId = step > 0 ? Math.max(anchorId, curId) : Math.min(anchorId, curId);
      }
    }
  } catch (e) {}

  const onlyAI = loadSettings().pageOnlyAI !== false;     // 默认只翻 AI 回复

  let targetId = -1;
  if (onlyAI) {
    targetId = findNextAssistantFloor(baseId, step);     // ★ 只停在 AI 回复的楼层，跳过自己发的楼层
  } else {
    targetId = baseId + step;                            // ★ 逐楼翻，隐藏/折叠的楼也不跳过
    let lastReal = -1;
    try { lastReal = getLastMessageId(); if (typeof lastReal !== 'number') lastReal = -1; } catch (e) { lastReal = -1; }
    if (lastReal >= 0 && targetId > lastReal) {
      try { chatEl.scrollTo({ top: chatEl.scrollHeight, behavior: 'smooth' }); } catch (e) {}
      return;
    }
  }
  if (targetId < 0) {                                    // 这个方向没有更多目标楼：滚到顶/底
    try { chatEl.scrollTo({ top: step < 0 ? 0 : chatEl.scrollHeight, behavior: 'smooth' }); } catch (e) {}
    return;
  }
  _smvPageCur = targetId;
  gotoFloorByNumber(targetId);
}

// --- 十字圆盘悬浮图标 ---
function createFab() {
  const doc = getDoc();
  const old = doc.getElementById(FAB_ID); if (old) old.remove();
  const oldStyle = doc.getElementById('th-smv-fab-styles'); if (oldStyle) oldStyle.remove();
  // 旧圆环必须先拆掉：改配色 / 改图标大小都会重建悬浮球，不清理的话
  // 每建一次就多留下一整套星尘（几百个节点 + 一套动画），动画开销成倍上涨
  try { stopTrailTicker(); } catch (e) {}
  const oldRings = doc.querySelectorAll('[id="th-smv-ring"]');
  for (let i = 0; i < oldRings.length; i++) { try { oldRings[i].remove(); } catch (e) {} }
  state.ringEl = null; state.ringStars = null; state.trailsEl = null; state.ringGeo = null;
  state.ringBar = null; state.ringBase = null; state.trailStars = null; state.starMeta = null;

  const style = doc.createElement('style'); style.id = 'th-smv-fab-styles';
  // 配色跟随设置里的主题（绿/蓝/橙），图标大小跟随设置档位
  const th = themeOf(getTheme());
  const iconSize = Math.max(1, Math.min(5, parseInt(loadSettings().iconSize, 10) || 3));
  const FAB_DIM = [104, 116, 132, 150, 168][iconSize - 1];       // 悬浮球直径
  const BTN_DIM = [28, 31, 34, 39, 44][iconSize - 1];            // 四个方向按钮
  const BTN_EDGE = [3, 4, 4, 5, 6][iconSize - 1];                // 按钮贴边距
  const BTN_FONT = [16, 18, 20, 23, 26][iconSize - 1];           // 按钮图标像素
  const fabMain = th.fab1, fabMain2 = th.fab2;
  const btnUp = th.icon[0], btnDown = th.icon[1], btnLeft = th.icon[2], btnRight = th.icon[3], btnCenter = th.icon[4];
  // 让 CSS 变量也能被 @keyframes 平滑插值（Chromium 85+），星尘公转靠它
  style.textContent = `
    @property --smv-orbit { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
    #${FAB_ID} { position: fixed; z-index: 2147483647; width: ${FAB_DIM}px; height: ${FAB_DIM}px;
      background: radial-gradient(circle at 30% 25%, rgba(255,255,255,0.90) 0%, ${fabMain} 52%, ${fabMain2} 100%);
      border: 2px solid rgba(255,255,255,0.78); border-radius: 50%;
      box-shadow: 0 8px 26px ${th.halo}, inset 0 2px 4px rgba(255,255,255,0.75), inset 0 -6px 12px rgba(0,0,0,0.08);
      opacity: 0.97; transition: opacity 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
      cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
    #${FAB_ID}::after { content: ''; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: ${Math.round(FAB_DIM * 0.41)}px; height: ${Math.round(FAB_DIM * 0.41)}px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.72); box-shadow: inset 0 1px 3px rgba(255,255,255,0.65), 0 0 0 1px rgba(38,110,80,0.08); pointer-events: none; }
    #${FAB_ID}:hover { opacity: 1; box-shadow: 0 14px 34px ${th.halo}, inset 0 2px 4px rgba(255,255,255,0.85), inset 0 -6px 12px rgba(0,0,0,0.08); }
    #${FAB_ID}:active { cursor: grabbing; }
    #${FAB_ID} .th-smv-fab-btn { position: absolute; display: flex; align-items: center; justify-content: center; width: ${BTN_DIM}px; height: ${BTN_DIM}px; cursor: pointer; border-radius: 50%; transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease; }
    #${FAB_ID} .th-smv-fab-btn:hover { background: rgba(255,255,255,0.75); box-shadow: 0 2px 8px ${th.halo}; }
    #${FAB_ID} .th-smv-fab-btn:active svg { transform: scale(0.8) !important; }
    #${FAB_ID} .th-smv-fab-up { top: ${BTN_EDGE}px; left: 50%; transform: translateX(-50%); color: ${btnUp}; }
    #${FAB_ID} .th-smv-fab-down { bottom: ${BTN_EDGE}px; left: 50%; transform: translateX(-50%); color: ${btnDown}; }
    #${FAB_ID} .th-smv-fab-left { left: ${BTN_EDGE}px; top: 50%; transform: translateY(-50%); color: ${btnLeft}; }
    #${FAB_ID} .th-smv-fab-right { right: ${BTN_EDGE}px; top: 50%; transform: translateY(-50%); color: ${btnRight}; }
    #${FAB_ID} .th-smv-fab-center { top: 50%; left: 50%; transform: translate(-50%, -50%); color: ${btnCenter}; width: ${BTN_DIM + 4}px; height: ${BTN_DIM + 4}px; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,0.97), rgba(255,255,255,0.55)); box-shadow: inset 0 1px 2px rgba(255,255,255,0.9), 0 2px 6px rgba(0,0,0,0.14); }
    #${FAB_ID} .th-smv-fab-center:hover { background: radial-gradient(circle at 35% 30%, rgba(255,255,255,1), rgba(255,255,255,0.7)); }
    #${FAB_ID} .th-smv-fab-btn svg { transition: transform 0.15s ease; }
    #${FAB_ID} .th-smv-fab-btn:hover svg { transform: scale(1.12); }
    #th-smv-ring { position: fixed; z-index: 2147483646; width: 200px; height: 200px; pointer-events: auto; display: none; cursor: pointer; }
    #th-smv-ring.th-smv-ring-on { display: block; }
    #th-smv-ring svg.th-smv-ring-svg { width: 100%; height: 100%; display: block; }
    #th-smv-ring .th-smv-ring-track { fill: none; stroke: transparent; stroke-width: 16; }
    #th-smv-ring .th-smv-ring-track-outer { fill: none; stroke: transparent; stroke-width: 2; }
    /* 底色轨道：很浅的同色系半透明，不抢视线 */
    #th-smv-ring .th-smv-ring-base { fill: none; stroke: ${th.ringA}; stroke-opacity: 0.08; stroke-width: 14; stroke-linecap: round; }
    /* 完成度：每一段"染上"的颜色，浅半透明，完成后正好绕成一整圈 */
    #th-smv-ring .th-smv-ring-bar { fill: none; stroke: url(#th-smv-ring-grad); stroke-width: 14; stroke-linecap: round; stroke-opacity: 0.52; transition: stroke-dashoffset 0.45s ease; filter: drop-shadow(0 0 5px ${th.halo}); }
    #th-smv-ring.th-smv-ring-paused .th-smv-ring-bar { stroke-opacity: 0.26; filter: none; }
    #th-smv-ring .th-smv-ring-stars { position: absolute; inset: 0; pointer-events: none; }
    /* 绕圆心公转：角度进度由脚本用 @property --smv-orbit 驱动（CSS 变量才能直接参与 keyframes） */
    @keyframes th-smv-orbit { from { --smv-orbit: 0deg; } to { --smv-orbit: 360deg; } }
    @keyframes th-smv-shimmer {
      0%   { opacity: 0;    }
      16%  { opacity: 0.85; }
      50%  { opacity: 1;    }
      84%  { opacity: 0.55; }
      100% { opacity: 0;    }
    }
    /* 闪烁不再用 filter（每帧重栅格化，几百颗星扛不住），改成“亮层”透明度交叉淡化：
       亮层是同一字形的高亮版，只动 opacity，走合成层，观感与滤镜版接近 */
    @keyframes th-smv-glow {
      0%, 100% { opacity: 0; }
      50%      { opacity: 1; }
    }
    /* 每颗星 = 一个锚点（只负责绕圆心公转，不带淡入淡出）+ 内部一个本体（淡入淡出/闪烁，带拖尾） */
    #th-smv-ring .th-smv-ring-star {
      position: absolute; left: 50%; top: 50%; width: 0; height: 0; display: block;
      pointer-events: none;
      transform: rotate(calc(var(--smv-start, 0deg) + var(--smv-orbit, 0deg))) translateX(var(--smv-rad, 78px)); }
    #th-smv-ring .th-smv-ring-stars.th-smv-stars-live .th-smv-ring-star {
      animation-name: th-smv-orbit;
      animation-duration: var(--smv-orbit-dur, 40s);
      animation-timing-function: linear;
      animation-iteration-count: infinite; }
    #th-smv-ring .th-smv-star-body {
      position: absolute; left: 0; top: 0; width: 0; height: 0; display: block;
      pointer-events: none; }
    #th-smv-ring .th-smv-ring-stars.th-smv-stars-live .th-smv-star-body {
      animation-name: th-smv-shimmer;
      animation-iteration-count: infinite;
      animation-timing-function: ease-in-out; }
    /* 亮层：同一字形的高亮副本，只做透明度淡化（和本体一样，只在自动执行时开） */
    #th-smv-ring .th-smv-star-glow { opacity: 0; }
    #th-smv-ring .th-smv-ring-stars.th-smv-stars-live .th-smv-star-glow {
      animation-name: th-smv-glow;
      animation-iteration-count: infinite;
      animation-timing-function: ease-in-out; }
    #th-smv-ring.th-smv-ring-paused .th-smv-ring-star,
    #th-smv-ring.th-smv-ring-paused .th-smv-star-body,
    #th-smv-ring.th-smv-ring-paused .th-smv-star-glow { animation-play-state: paused; }
    /* 拖尾统一画在一张 200×200 的画布上（坐标系与圆环一致，圆心就在正中心），全部同心 */
    #th-smv-ring .th-smv-trails { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; }
    #th-smv-ring .th-smv-star-glyph { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); line-height: 1; white-space: pre; }
  `;
  doc.head.appendChild(style);

  const fab = doc.createElement('div'); fab.id = FAB_ID; fab.title = '楼层工具（长按拖拽移动）';
  fab.innerHTML = `
    <div class='th-smv-fab-btn th-smv-fab-up' id='th-smv-fab-prev' title='主界面向上翻一楼'>
      <svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><path d='M12 19V5'/><path d='M5 12l7-7 7 7'/></svg>
    </div>
    <div class='th-smv-fab-btn th-smv-fab-down' id='th-smv-fab-next' title='主界面向下翻一楼'>
      <svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><path d='M12 5v14'/><path d='M19 12l-7 7-7-7'/></svg>
    </div>
    <div class='th-smv-fab-btn th-smv-fab-left' id='th-smv-fab-edit' title='编辑模式再次点击保存并退出'>
      <svg viewBox='0 0 24 24' width='19' height='19' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'><path d='M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z'/></svg>
    </div>
    <div class='th-smv-fab-btn th-smv-fab-right' id='th-smv-fab-fav' title='选中文字收藏；未选中打开收藏夹'>
      <svg viewBox='0 0 24 24' width='19' height='19' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'><path d='M20 21l-8-5-8 5V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z'/></svg>
    </div>
    <div class='th-smv-fab-btn th-smv-fab-center' id='th-smv-fab-toggle' title='打开/关闭楼层查看器'>
      <svg viewBox='0 0 24 24' width='22' height='22' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='4' width='18' height='13' rx='2.5'/><path d='M10 21h4'/><path d='M12 17v4'/></svg>
    </div>
  `;
  doc.body.appendChild(fab);
  applyFabPosition(fab, loadFabPosition());

  // 【新增】圆环进度条 + 莫兰迪随机彩色流沙星星（点击圆环暂停/恢复）
  // 球半径 58px，圆环内缘贴合球外缘（内缘≈60），形成"球+环"接触层次
  const RING_R = 78, RING_C = 2 * Math.PI * RING_R;
  const RING_OUTER_R = 94;
  const ring = doc.createElement('div');
  ring.id = 'th-smv-ring';
  ring.title = '点击暂停/恢复自动执行';
  const uid = Math.random().toString(36).slice(2, 9);
  // 每次加载随机生成一套莫兰迪渐变
  const gradColors = [th.ringA, th.ringB];
  const RING_VIEW = 200;
  const RING_CX = RING_VIEW / 2;
  ring.innerHTML =
    '<svg class="th-smv-ring-svg" viewBox="0 0 ' + RING_VIEW + ' ' + RING_VIEW + '">' +
      '<defs>' +
        '<linearGradient id="th-smv-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + gradColors[0] + '"/><stop offset="100%" stop-color="' + gradColors[1] + '"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<circle class="th-smv-ring-track-outer" cx="' + RING_CX + '" cy="' + RING_CX + '" r="' + RING_OUTER_R + '"></circle>' +
      // 淡淡的底色轨道：永远可见，作为"待完成"的底
      '<circle class="th-smv-ring-base" cx="' + RING_CX + '" cy="' + RING_CX + '" r="' + RING_R + '" stroke-width="16"></circle>' +
      // 完成度：从 12 点方向顺时针染上颜色，每完成一次染一段
      '<circle class="th-smv-ring-bar" id="th-smv-ring-bar" cx="' + RING_CX + '" cy="' + RING_CX + '" r="' + RING_R + '" transform="rotate(-90 ' + RING_CX + ' ' + RING_CX + ')" stroke-dasharray="' + RING_C + '" stroke-dashoffset="' + RING_C + '"></circle>' +
    '</svg>' +
    '<canvas class="th-smv-trails" id="th-smv-trails" width="' + RING_VIEW + '" height="' + RING_VIEW + '" aria-hidden="true"></canvas>' +
    '<div class="th-smv-ring-stars" id="th-smv-ring-stars-' + uid + '"></div>';
  doc.body.appendChild(ring);

  // 点击圆环区域：暂停/恢复自动执行
  ring.addEventListener('click', (e) => {
    e.stopPropagation(); e.preventDefault();
    if (!state.autoExecuting) return;
    if (state.autoPaused) resumeAutoExecute();
    else pauseAutoExecute();
  });

  // 生成流沙般随机分布的小星星（随机数量 80~200，随机位置、大小、透明度、旋转，莫兰迪随机彩色）
  const starsBox = ring.querySelector('.th-smv-ring-stars');
  const STAR_GLYPHS = ['★', '✦', '✧', '✶', '⋆', '❋', '·', '◆', '✵', '❖', '✫', '✷'];
  // ---- 五档设定：寿命 / 速度 / 颜色 / 拖尾长度，每颗星各自随机取一档 ----
  const STAR_TIERS = {
    // 寿命：一次呼吸（若隐若现）持续多久
    life:   [2.2, 3.6, 5.2, 7.0, 9.5],        // s
    // 速度：自身亮度起伏（闪）的节奏，越大闪得越快
    speed:  [0.55, 0.9, 1.4, 2.1, 3.0],       // 相对倍率
    // 颜色：5 个色系，每档内部再随机抖动，保证色彩繁多
    color:  ['warm', 'sun', 'mint', 'cool', 'dream'],
    // 拖尾长度：沿圆弧向后延伸的角度
    trail:  [4, 7, 11, 15, 20],               // 圆弧角度 deg
    // 拖尾浓度：越长越淡，避免糊成一坨
    trailOp:[0.62, 0.55, 0.48, 0.42, 0.36],
  };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pickIdx = (arr) => Math.floor(Math.random() * arr.length);
  function tierColor(family, hue, sat, lit) {
    switch (family) {
      case 'warm':  hue = 2 + Math.random() * 46;  sat = 66 + Math.random() * 22; lit = 60 + Math.random() * 14; break;  // 红橙
      case 'sun':   hue = 38 + Math.random() * 24; sat = 70 + Math.random() * 22; lit = 62 + Math.random() * 14; break;  // 金黄
      case 'mint':  hue = 120 + Math.random() * 62; sat = 62 + Math.random() * 26; lit = 58 + Math.random() * 18; break; // 绿青
      case 'cool':  hue = 186 + Math.random() * 66; sat = 66 + Math.random() * 26; lit = 58 + Math.random() * 16; break; // 蓝
      case 'dream': hue = 256 + Math.random() * 74; sat = 62 + Math.random() * 26; lit = 62 + Math.random() * 14; break; // 紫粉
    }
    return 'hsl(' + Math.round(hue) + ',' + Math.round(sat) + '%,' + Math.round(lit) + '%)';
  }
  // 把 hsl() 算成"亮一档"的 rgb：按 brightness(k) 逐通道相乘再截断，再按 saturate(m) 拉开饱和度，
  // 这样亮层在峰值时的颜色和原来 filter: brightness(1.7) saturate(1.22) 几乎一致
  function hslToRgb(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [f(0) * 255, f(8) * 255, f(4) * 255];
  }
  function brightenHsl(hsl, bright, satMul) {
    const m = /hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/.exec(String(hsl));
    if (!m) return hsl;
    const rgb = hslToRgb(parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]));
    const k = bright || 1, sm = satMul || 1;
    let r = Math.min(255, rgb[0] * k), g = Math.min(255, rgb[1] * k), b = Math.min(255, rgb[2] * k);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sat = (v) => Math.max(0, Math.min(255, lum + (v - lum) * sm));
    return 'rgb(' + Math.round(sat(r)) + ',' + Math.round(sat(g)) + ',' + Math.round(sat(b)) + ')';
  }

  // 图标大小设置：1~5 档，星尘总量与公转速度都随它变化（小图标配少而快的星尘，大图标配多而慢的）
  const STAR_COUNT = Math.round((160 + Math.floor(Math.random() * 241)) * [0.55, 0.75, 1, 1.25, 1.5][iconSize - 1]);
  const ORBIT_DUR = [9, 11, 13, 15, 18][iconSize - 1];    // 一圈多少秒（越大越慢）

  const iconTier = [2.0, 2.8, 3.7, 4.8, 6.0][iconSize - 1]; // 粒径基准
  const flyMul = 13 / ORBIT_DUR;                            // 转得快的档位尾巴略长，视觉速度感一致

  const STAR_META = [];   // 每颗星的拖尾参数（ticker 用）
  const TRAIL_STARS = []; // 有拖尾的那部分

  for (let i = 0; i < STAR_COUNT; i++) {
    // ---- 锚点：只负责绕圆心公转 ----
    const anchor = doc.createElement('span');
    anchor.className = 'th-smv-ring-star';

    const band = Math.random();
    let r;
    if (band < 0.76) r = RING_R + (Math.random() * 8 - 1);
    else r = RING_R + 7 + Math.random() * 11;
    anchor.style.setProperty('--smv-rad', r.toFixed(1) + 'px');
    const startDeg = Math.floor(Math.random() * 360);
    anchor.style.setProperty('--smv-start', startDeg + 'deg');
    // 每颗星公转速度略有差异（±18%），看起来像有自己的节奏，但整体顺时针
    // 所有星同一角速度：这样每一圈拖尾都严格同心（转速差异只体现在寿命和闪烁上）
    const orbitDur = ORBIT_DUR * (0.96 + Math.random() * 0.08);
    anchor.style.setProperty('--smv-orbit-dur', orbitDur.toFixed(2) + 's');

    // ---- 本体：淡入淡出 + 闪烁，拖尾挂在它身上 ----
    const body = doc.createElement('span');
    body.className = 'th-smv-star-body';

    const lifeIdx  = pickIdx(STAR_TIERS.life);
    const speedIdx = pickIdx(STAR_TIERS.speed);
    const trailIdx = pickIdx(STAR_TIERS.trail);
    const color = pick(STAR_TIERS.color);
    const colorHex = tierColor(color);
    const size = +(iconTier + (Math.random() * 0.9 - 0.45)).toFixed(2);
    const life = STAR_TIERS.life[lifeIdx];
    const speed = STAR_TIERS.speed[speedIdx];
    const trailDeg = STAR_TIERS.trail[trailIdx] * flyMul;
    const trailOp = STAR_TIERS.trailOp[trailIdx];

    // 本体只跑"呼吸"（透明度），闪烁交给亮层，两者互不干扰
    body.style.animationDuration = life + 's';
    body.style.animationDelay = (-Math.random() * life).toFixed(2) + 's';

    // ---- 星星本体字形 ----
    const glyph = doc.createElement('span');
    glyph.className = 'th-smv-star-glyph';
    glyph.textContent = STAR_GLYPHS[Math.floor(Math.random() * STAR_GLYPHS.length)];
    glyph.style.fontSize = size + 'px';
    glyph.style.color = colorHex;
    glyph.style.textShadow = '0 0 ' + (size * 1.15).toFixed(1) + 'px ' + colorHex;
    body.appendChild(glyph);

    // ---- 亮层：同一字形的高亮副本，靠 opacity 做"一闪"，替代 filter: brightness() ----
    // 不再叠 text-shadow（重栅格化太贵），亮度靠本身颜色提高来还原
    const glow = doc.createElement('span');
    glow.className = 'th-smv-star-glyph th-smv-star-glow';
    glow.textContent = glyph.textContent;
    glow.style.fontSize = size + 'px';
    glow.style.color = brightenHsl(colorHex, 1.7, 1.22);
    glow.style.animationDuration = (speed * life / 6).toFixed(2) + 's';
    glow.style.animationDelay = (-Math.random() * life).toFixed(2) + 's';
    body.appendChild(glow);

    anchor.appendChild(body);
    starsBox.appendChild(anchor);
    // 记录拖尾参数，等 ticker 统一按圆心画同心弧
    STAR_META.push({ el: anchor, r: r, start: startDeg, dur: orbitDur, life: life, phase: Math.random() * life * 1000,
                     color: colorHex, size: size, trailDeg: trailDeg, trailOp: trailOp });
    if (trailDeg > 0.5) TRAIL_STARS.push(STAR_META[STAR_META.length - 1]);
  }

  state.ringStars = starsBox;
  state.trailsEl = doc.getElementById('th-smv-trails');
  state.starMeta = STAR_META;
  state.trailStars = TRAIL_STARS;
  state.ringGeo = { cx: RING_CX, cy: RING_CX, view: RING_VIEW };   // 供 drawStarTrails 使用（它在 createFab 外部）
  // 拖尾统一按圆心角重画（15fps，够顺且很省）
  startTrailTicker();


  state.ringEl = ring;
  state.ringBar = doc.getElementById('th-smv-ring-bar');
  state.ringBase = ring.querySelector('.th-smv-ring-base');
  state.ringTotal = RING_C;
  state.ringGrad = doc.getElementById('th-smv-ring-grad');
  syncRingPosition();
  syncRingState();

  let dragging = false, moved = false, pointerId = null;
  let startX = 0, startY = 0, startLeft = 0, startTop = 0, lastDownTarget = null;

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); 
    e.stopPropagation();

    // 【关键修复】：在按下的瞬间，捕捉是否有正在显示的 textarea
    state._activeEditingTa = null;
    const allTas = getDoc().querySelectorAll('#chat textarea');
    for (let ta of allTas) {
      if (ta.offsetWidth > 0 && ta.offsetHeight > 0) {
        state._activeEditingTa = ta;
        break;
      }
    }

    const liveSel = getSelectionObj();     // 用消息所在文档的 selection（脚本在 iframe 里跑时 window 的不是同一个）
    let currentSel = null;
    
    if (liveSel && liveSel.toString().trim()) {
        currentSel = getSelectionInfo();
        lastValidSelection = currentSel;
    } else {
        currentSel = lastValidSelection;
    }

    if (!currentSel || !currentSel.text) {
        currentSel = null;
        lastValidSelection = null;
    }

    dragging = true; moved = false; pointerId = e.pointerId; lastDownTarget = e.target;
    e.target.dataset.selValid = currentSel ? "true" : "false";
    
    const rect = fab.getBoundingClientRect();
    startX = e.clientX; startY = e.clientY; startLeft = rect.left; startTop = rect.top;
    try { fab.setPointerCapture(pointerId); } catch (err) {}
    fab.style.cursor = 'grabbing';
  };
  
  const onPointerMove = (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!moved && Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    if (!moved) return;
    e.preventDefault();
    const w = fab.offsetWidth || 132, h = fab.offsetHeight || 132;
    const r = getRoot(); const vw = r.innerWidth || getDoc().documentElement.clientWidth;
    const vh = r.innerHeight || getDoc().documentElement.clientHeight;
    let left = startLeft + dx, top = startTop + dy;
    left = Math.max(4, Math.min(left, vw - w - 4)); top = Math.max(4, Math.min(top, vh - h - 4));
    fab.style.left = left + 'px'; fab.style.top = top + 'px';
    syncRingPosition();
  };
  
  const onPointerUp = (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    dragging = false; try { fab.releasePointerCapture(pointerId); } catch (err) {}
    pointerId = null; fab.style.cursor = 'grab';
    if (moved) { const rect = fab.getBoundingClientRect();
      saveFabPosition({ left: rect.left, top: rect.top });
      syncRingPosition();
      e.preventDefault(); e.stopPropagation(); return; }
      
    const btn = lastDownTarget ? lastDownTarget.closest('.th-smv-fab-btn') : null;
    if (!btn) return;
    
    const hasSel = lastDownTarget.dataset.selValid === "true";

    if (btn.id === 'th-smv-fab-fav') {
      if (hasSel && lastValidSelection) {
        // 第一次点：把这段文字收进收藏夹；同一段文字已收藏过再点：打开收藏夹并标出那一条（已开则收起）
        const added = addFavorite(lastValidSelection);
        if (!added) {
          if (state.favPanelOpen) closeFavoritesPanel();
          else openFavoritesWithSelection(lastValidSelection);
        }
      } else {
        toggleFavoritesPanel();     // 没有选区：开关收藏夹
      }
    } else if (btn.id === 'th-smv-fab-prev') {
      scrollMainChat(-1);
    } else if (btn.id === 'th-smv-fab-next') {
      scrollMainChat(1);
    } else if (btn.id === 'th-smv-fab-edit') {
      // 【关键修复】：使用 pointerdown 时锁定的状态
      if (state._activeEditingTa) {
        const ta = state._activeEditingTa;
        let textToLocate = getCurrentTextareaSelection(ta);
        if (!textToLocate && lastValidSelection) textToLocate = lastValidSelection.text;
        
        exitEditMode(ta.closest('.mes'), textToLocate);
        state._activeEditingTa = null;
      } else if (hasSel && lastValidSelection) {
        smartEdit(lastValidSelection);
      }
    } else if (btn.id === 'th-smv-fab-toggle') {
      if (state.isOpen) closeViewer(); else openViewer();
    }
  };
  const onPointerCancel = () => {
    if (!dragging) return; dragging = false;
    try { fab.releasePointerCapture(pointerId); } catch (err) {}
    pointerId = null; fab.style.cursor = 'grab';
  };
  fab.addEventListener('pointerdown', onPointerDown);
  fab.addEventListener('pointermove', onPointerMove);
  fab.addEventListener('pointerup', onPointerUp);
  fab.addEventListener('pointercancel', onPointerCancel);
  fab.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* ---------------- 圆环进度条（自动执行状态） ---------------- */
// ---------- 高清画布：通用工具 ----------
// 把任意 canvas 的后备缓冲按当前 devicePixelRatio 建好，并把坐标系缩回 CSS 像素。
// 这样后续所有绘制代码都可以直接用 CSS 像素写，换屏 / 改缩放 / Ctrl+加减号都能自动适配。
function syncCanvasDPR(canvas, cssW, cssH) {
  if (!canvas) return null;
  let dpr = 1;
  try {
    const root = getRoot();
    dpr = (root && root.devicePixelRatio) || (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
  } catch (e) { dpr = 1; }
  dpr = Math.max(1, Math.min(4, dpr));                 // 上限 4，防止极端 dpr 撑爆显存
  const w = Math.max(1, Math.round(cssW * dpr));
  const h = Math.max(1, Math.round(cssH * dpr));
  let ctx = null;
  try { ctx = canvas.getContext('2d'); } catch (e) { return null; }
  if (!ctx) return null;
  // 只在 dpr / 尺寸变化时重设，避免每帧重建缓冲（那样会比原来更慢）
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  // 重设 width/height 会清空变换矩阵，所以每帧都显式设一次，保证跨屏后坐标系不漂
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvas._smvDpr = dpr;
  return ctx;
}

// ---------- 拖尾绘制 ----------
// 所有拖尾共用同一张画布、同一圆心（悬浮球中心），半径各不相同 → 严格同心的一组弧。
// 原先是一个星一条 <path>，400 条路径每秒解析重绘十几次；现在一张画布逐条描边，
// 每帧只做一次 clearRect + N 次 arc/stroke，颜色、长度、透明度与原实现一致。
function drawStarTrails(now) {
  const canvas = state.trailsEl, list = state.trailStars, geo = state.ringGeo;
  if (!canvas || !list || !list.length || !geo) return;
  const VIEW = geo.view || 200;
  const CX = geo.cx, CY = (geo.cy == null ? geo.cx : geo.cy);   // 圆心：悬浮球正中
  const ctx = syncCanvasDPR(canvas, VIEW, VIEW);
  if (!ctx) return;
  ctx.clearRect(0, 0, VIEW, VIEW);
  ctx.lineCap = 'round';                                        // 与原 SVG 的 stroke-linecap 一致
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    // 每颗星独立缓入缓出：亮度 0→1→0，约 1/3 寿命不可见
    const cyc = ((now + (m.phase || 0)) % (m.life * 1000)) / (m.life * 1000);
    const alpha = Math.max(0, Math.sin(cyc * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5);
    const vis = Math.pow(alpha, 2.2);
    if (vis < 0.02) continue;                                    // 几乎不可见：跳过，省一次描边
    const headDeg = m.start + (now / (m.dur * 1000)) * 360;      // 星的当前角度（度）
    const a1 = (headDeg - m.trailDeg) * Math.PI / 180;           // 尾端
    const a2 = headDeg * Math.PI / 180;                          // 头部（贴着星星）
    ctx.globalAlpha = Math.max(0, Math.min(1, m.trailOp * vis));
    ctx.strokeStyle = m.color;
    ctx.lineWidth = Math.max(0.6, m.size * 0.17);
    ctx.beginPath();
    ctx.arc(CX, CY, m.r, a1, a2, false);                         // 逆时针=false：与 SVG 的短弧方向一致
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function startTrailTicker() {
  stopTrailTicker();
  if (!state.autoExecuting) return;   // 不跑自动任务时整圈都不显示，无需绘制
  const tick = () => {
    if (!state.trailsEl) return;
    if (!state.autoPaused) drawStarTrails(performance.now());
    state.trailTimer = null;
    state.trailTimer = requestAnimationFrame(() => setTimeout(tick, TRAIL_FRAME_MS));
  };
  state.trailTimer = requestAnimationFrame(() => setTimeout(tick, TRAIL_FRAME_MS));
}
function stopTrailTicker() {
  if (state.trailTimer) { cancelAnimationFrame(state.trailTimer); clearTimeout(state.trailTimer); state.trailTimer = null; }
}

function syncRingPosition() {
  const ring = state.ringEl, fab = getDoc().getElementById(FAB_ID);
  if (!ring || !fab) return;
  const fw = fab.offsetWidth || 132, fh = fab.offsetHeight || 132;
  const rw = ring.offsetWidth || 200, rh = ring.offsetHeight || 200;
  const cx = fab.offsetLeft + fw / 2, cy = fab.offsetTop + fh / 2;
  ring.style.left = (cx - rw / 2) + 'px';
  ring.style.top = (cy - rh / 2) + 'px';
}
function syncRingState() {
  const ring = state.ringEl;
  if (!ring) return;
  const on = state.autoExecuting;
  ring.classList.toggle('th-smv-ring-on', on);
  ring.classList.toggle('th-smv-ring-paused', state.autoPaused);
  if (state.ringStars) {
    state.ringStars.classList.toggle('th-smv-stars-live', on);                       // 每颗星呼吸/闪烁
  }
  if (on && !state.autoPaused) startTrailTicker(); else stopTrailTicker();
  syncRingPosition();
  updateRingProgress();
}
// 圆环进度 = 自动任务完成度（已完成次数 / 目标次数）
// 设 8 次：每完成 1 次，就从 12 点方向顺时针多染上 1/8 圈；跑完正好整圈
function updateRingProgress() {
  const bar = state.ringBar, base = state.ringBase;
  if (!bar || !state.ringTotal) return;
  const settings = loadSettings();
  const target = settings.autoExecCount > 0 ? settings.autoExecCount : 0;
  const done = Math.max(0, Math.min(state.execCount, target || state.execCount));
  // 不设次数上限（0=无限）时没有"总量"可比，退化成按等待时间走一圈，跑完继续刷新
  let p;
  if (target > 0) {
    p = Math.max(0, Math.min(1, done / target));
  } else {
    const total = settings.autoDelaySec || 1;
    p = Math.max(0, Math.min(1, (total - state.cooldownRemaining) / total));
  }
  bar.style.strokeDashoffset = state.ringTotal * (1 - p);
  bar.style.strokeLinecap = p > 0 ? 'round' : 'butt';
  if (base) base.style.opacity = target > 0 ? '1' : '0.45';
}
function pauseAutoExecute() {
  if (!state.autoExecuting || state.autoPaused) return;
  state.autoPaused = true;
  syncRingState();
}
function resumeAutoExecute() {
  if (!state.autoExecuting || !state.autoPaused) return;
  state.autoPaused = false;
  syncRingState();
}

function injectFavStyles() {
  const doc = getDoc(); if (doc.getElementById('th-smv-fav-styles')) return;
  const style = doc.createElement('style'); style.id = 'th-smv-fav-styles';
  style.textContent = `
    #th-smv-fav-panel { position: fixed; top: 80px; right: 20px; width: 352px; max-height: 70vh;
      background: linear-gradient(158deg, #ffffff 0%, #f1fbf5 55%, #e9f7fc 100%);
      border: 2px solid rgba(255,255,255,0.95); border-radius: 20px;
      box-shadow: 0 14px 40px rgba(40,96,74,0.20), inset 0 1px 0 rgba(255,255,255,0.9);
      z-index: 2147483645; display: flex; flex-direction: column; overflow: hidden; color: #17392c; font-size: 13px; }
    .th-smv-fav-header { display: flex; align-items: center; justify-content: space-between;
      padding: 14px 20px; border-bottom: 1px solid rgba(112,190,160,0.30);
      background: linear-gradient(180deg, rgba(163,229,198,0.40), rgba(163,229,198,0.06));
      font-weight: 700; font-size: 14px; color: #2c6b52; letter-spacing: 0.3px; }
    .th-smv-fav-close { display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(180deg, #62ce9b 0%, #35a873 100%); border: 2px solid rgba(255,255,255,0.8); border-radius: 8px; color: #ffffff; width: 26px; height: 26px; font-size: 16px; cursor: pointer; line-height: 1; transition: all 0.15s ease; box-shadow: 0 2px 6px rgba(44,150,105,0.2); }
    .th-smv-fav-close:hover { background: linear-gradient(180deg, #7ad9ab 0%, #48bd8a 100%); }
    .th-smv-fav-list { overflow-y: auto; padding: 10px 14px; flex: 1; }
    .th-smv-fav-list::-webkit-scrollbar { width: 8px; }
    .th-smv-fav-list::-webkit-scrollbar-thumb { background: rgba(112,190,160,0.45); border-radius: 999px; }
    .th-smv-fav-list::-webkit-scrollbar-thumb:hover { background: rgba(88,170,138,0.65); }
    .th-smv-fav-empty { text-align: center; color: #6b9082; padding: 36px 16px; }
    .th-smv-fav-item { padding: 12px 14px; border-radius: 12px; cursor: pointer;
      transition: background 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease; margin-bottom: 8px;
      background: rgba(255,255,255,0.82); border: 1px solid rgba(112,190,160,0.32); box-shadow: 0 2px 8px rgba(41,110,84,0.06); }
    .th-smv-fav-item:hover { background: #ffffff; border-color: rgba(79,193,145,0.55); box-shadow: 0 4px 12px rgba(41,110,84,0.12); }
    .th-smv-fav-item:active { transform: scale(0.98); }
    .th-smv-fav-text { line-height: 1.65; color: #17392c; margin-bottom: 6px; word-break: break-word; }
    .th-smv-fav-meta { display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #6b9082; }
    .th-smv-fav-del { background: transparent; border: none; color: #dd6f56; font-size: 16px; cursor: pointer; padding: 0 4px; line-height: 1; opacity: 0.65; transition: opacity 0.2s; }
    .th-smv-fav-del:hover { opacity: 1; }
  `;
  doc.head.appendChild(style);
}

// 初始化
initRandomSelectionColor();
createFab();
try { getRoot().addEventListener('resize', () => { clampFabPosition(); }); } catch (e) {}

// --- 以下为原有逻辑 ---
function onGenerationStarted() { if (!state.autoExecuting) return; state.wasGenerating = true; }
function onGenerationEnded() {
  if (!state.autoExecuting) return;
  if (state.wasGenerating) {
    state.wasGenerating = false; state.execCount++;
    updateRingProgress();
    const settings = loadSettings();
    if (settings.autoExecCount > 0 && state.execCount >= settings.autoExecCount) {
      showMsg('已达到自动执行次数上限（' + settings.autoExecCount + ' 次），自动停止', 'info');
      stopAutoExecute(); return;
    }
    state.waitingForDelay = true;
    const delayMs = settings.autoDelaySec * 1000;
    state.cooldownRemaining = settings.autoDelaySec;
    if (state.cooldownTimer) clearTimeout(state.cooldownTimer);
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    startCooldownCountdown();
    syncRingState();
    state.cooldownTimer = setTimeout(function onCooldownDone() {
      if (state.autoPaused) { state.cooldownTimer = setTimeout(onCooldownDone, 500); return; } // 暂停期间延后判定
      state.waitingForDelay = false; state.cooldownTimer = null;
      state.cooldownRemaining = 0; stopCooldownCountdown(); updateCooldownDisplay();
      syncRingState();
    }, delayMs);
  }
  if (state.isOpen && getDoc().getElementById('th-smv-root')) startNotificationMonitor();
}
function startCooldownCountdown() {
  updateCooldownDisplay();
  state.countdownTimer = setInterval(() => {
    if (state.autoPaused) { updateRingProgress(); return; } // 暂停时冻结倒计时
    if (state.cooldownRemaining > 0) { state.cooldownRemaining--; updateCooldownDisplay(); updateRingProgress(); }
    else stopCooldownCountdown();
  }, 1000);
}
function stopCooldownCountdown() { if (state.countdownTimer) { clearInterval(state.countdownTimer); state.countdownTimer = null; } }
function updateCooldownDisplay() {
  const btn = getDoc().getElementById('th-smv-auto-btn'); if (!btn) return;
  const span = btn.querySelector('span'); if (!span) return;
  const settings = loadSettings();
  const cp = settings.autoExecCount > 0 ? ' (' + state.execCount + '/' + settings.autoExecCount + ')' : '';
  if (state.waitingForDelay && state.cooldownRemaining > 0) {
    const m = Math.floor(state.cooldownRemaining / 60), s = state.cooldownRemaining % 60;
    span.textContent = '冷却 ' + m + ':' + (s < 10 ? '0' : '') + s + cp;
  } else if (state.autoExecuting && !state.waitingForDelay) span.textContent = '等待中...' + cp;
}

function startAutoRefresh() {
  stopAutoRefresh();
  try {
    const chat = getDoc().getElementById('chat'); if (!chat) return;
    let refreshTimer = null;
    state.observer = new MutationObserver(() => {
      if (!state.isOpen) return;
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        refreshTimer = null; if (!state.isOpen) return;
        if (isTavernGenerating()) return; refreshMessageList();
      }, 300);
    });
    state.observer.observe(chat, { childList: true, subtree: false });
  } catch (e) { console.error('[楼层查看器] 自动刷新启动失败:', e); }
}
function stopAutoRefresh() { if (state.observer) { state.observer.disconnect(); state.observer = null; } }
function refreshMessageList() {
  if (isTavernGenerating()) return;
  const lastId = getLastMessageId();
  if (lastId === state.lastChatMessageId) return;
  state.lastChatMessageId = lastId; state.messages = fetchAllMessages();
  if (state.messages.length === 0) return;
  if (state.currentIndex >= state.messages.length) state.currentIndex = state.messages.length - 1;
  updateNavInfo();
}

// 图标大小/配色改完立即生效：重建悬浮球（拖拽位置保留，自动执行状态不打断）
function applyFabSettings() {
  let pos = null;
  const oldFab = getDoc().getElementById(FAB_ID);
  if (oldFab) { const rc = oldFab.getBoundingClientRect(); pos = { left: rc.left, top: rc.top }; }
  const wasAuto = state.autoExecuting;
  state.settingsCache = null; state.settingsCacheKey = null;   // 让重建时读到最新主题/图标大小
  try { createFab(); } catch (e) { console.error('[楼层查看器] 重建悬浮球失败:', e); }
  if (pos) {
    const fab = getDoc().getElementById(FAB_ID);
    if (fab) { applyFabPosition(fab, pos); saveFabPosition(pos); }
  }
  syncRingPosition();
  // createFab 会重置圆环引用，这里按当前自动执行状态重新点亮圆环
  state.autoExecuting = wasAuto;
  syncRingState();
  if (wasAuto) { state.autoExecuting = true; }
  syncAutoExecuteButton();
}

function openViewer() {
  if (state.isOpen) return; state.isOpen = true;
  try {
    state.messages = fetchAllMessages(); state.lastChatMessageId = getLastMessageId();
    if (state.messages.length === 0) { state.isOpen = false; return; }
    const savedIndex = loadPosition();
    if (savedIndex >= 0 && savedIndex < state.messages.length) state.currentIndex = savedIndex;
    else state.currentIndex = state.messages.length - 1;
    createUI(); renderMessage(); startAutoRefresh();
  } catch (e) { console.error('[楼层查看器] 打开失败:', e); state.isOpen = false; }
}

function createUI() {
  removeUI();
  const doc = getDoc();
  const total = state.messages.length;
  const current = state.currentIndex + 1;
  const settings = loadSettings();
  const panelHidden = settings.settingsPanelOpen ? '' : 'th-smv-hidden';
  const savedFloor = settings.floorJump || '';   // 已自动保存的楼层号
  const curFloorId = state.messages[state.currentIndex] ? state.messages[state.currentIndex].message_id : '';

  const container = doc.createElement('div');
  container.id = 'th-smv-root';
  container.innerHTML = `
    <div id='th-smv-overlay'>
      <div id='th-smv-panel'>
        <div id='th-smv-header'>
          <span id='th-smv-title'>
            楼层消息查看器
            <span id='th-smv-notif-badge' class='th-smv-badge-hidden'>0</span>
          </span>
          <div id='th-smv-gen-timer' class='th-smv-gen-timer-hidden' title='酒馆AI回复计时'></div>
          <div id='th-smv-header-actions'>
            <button class='th-smv-hdr-btn' id='th-smv-settings-btn' type='button' title='${settings.settingsPanelOpen ? '收起设置' : '展开设置'}'>
              <svg class='th-smv-btn-icon' viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z'/></svg>
              <svg class='th-smv-btn-chevron ${settings.settingsPanelOpen ? 'th-smv-chevron-open' : ''}' viewBox='0 0 24 24' width='10' height='10' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>
              <span class='th-smv-settings-label-text'>${settings.settingsPanelOpen ? '收起' : '设置'}</span>
            </button>
            <button class='th-smv-hdr-btn th-smv-auto-btn' id='th-smv-auto-btn' type='button'>
              <svg class='th-smv-btn-icon' viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polygon points='5 3 19 12 5 21 5 3'/></svg>
              <span>自动执行</span>
            </button>
          </div>
        </div>
        <div id='th-smv-content' class='${settings.settingsPanelOpen ? 'th-smv-content-with-settings' : ''}'>
          <div class='th-smv-loading'>加载中...</div>
        </div>
        <div id='th-smv-settings-panel' class='${panelHidden}'>
          <div class='th-smv-settings-header'>
            <span class='th-smv-settings-title'>自动执行设置</span>
            <button class='th-smv-settings-close-btn' id='th-smv-settings-close' type='button' title='收起设置'>
              <svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
            </button>
          </div>
          <div class='th-smv-settings-section'>
            <label class='th-smv-settings-label' for='th-smv-settings-text'>自动发送内容</label>
            <textarea id='th-smv-settings-text' class='th-smv-settings-textarea' rows='3'>${escHtml(settings.autoText)}</textarea>
          </div>
          <div class='th-smv-settings-row'>
            <label class='th-smv-settings-label' for='th-smv-settings-size'>图标大小</label>
            <div class='th-smv-settings-inline'>
              <input id='th-smv-settings-size' class='th-smv-settings-input' type='number' min='1' max='5' step='1' value='${settings.iconSize}'>
              <span class='th-smv-settings-hint'>1~5 档，改完自动生效（星尘数量与转速随之变化）</span>
            </div>
          </div>
          <div class='th-smv-settings-row'>
            <label class='th-smv-settings-label'>配色风格</label>
            <div class='th-smv-settings-inline'>
              <button id='th-smv-settings-theme' class='th-smv-theme-btn' type='button' title='点一下换一种配色'>
                <span class='th-smv-theme-dot' id='th-smv-theme-dot'></span>
                <span id='th-smv-theme-name'>${themeOf(getTheme()).name}色</span>
              </button>
              <span class='th-smv-settings-hint'>点一下换一种：绿 → 蓝 → 橙</span>
            </div>
          </div>
          <div class='th-smv-settings-row'>
            <label class='th-smv-settings-label'>翻页范围</label>
            <div class='th-smv-settings-inline'>
              <label class='th-smv-page-only-ai' title='勾选：上下翻页只停在 AI 回复的楼层'>
                <input id='th-smv-settings-pageai' type='checkbox' ${settings.pageOnlyAI ? 'checked' : ''}>
                <span>只翻 AI 回复</span>
              </label>
              <span class='th-smv-settings-hint'>勾选后跳过你发出的楼层；隐藏/折叠的 AI 楼照旧按顺序停住</span>
            </div>
          </div>
          <div class='th-smv-settings-row'>
            <label class='th-smv-settings-label' for='th-smv-settings-delay'>回复后等待（秒）</label>
            <div class='th-smv-settings-inline'>
              <input id='th-smv-settings-delay' class='th-smv-settings-input' type='number' min='10' max='600' value='${settings.autoDelaySec}'>
              <span class='th-smv-settings-hint'>回复结束后等这么久再自动发送下一条（10~600）</span>
            </div>
          </div>
          <div class='th-smv-settings-row'>
            <label class='th-smv-settings-label' for='th-smv-settings-count'>自动执行次数</label>
            <div class='th-smv-settings-inline'>
              <input id='th-smv-settings-count' class='th-smv-settings-input' type='number' min='0' max='9999' value='${settings.autoExecCount}'>
              <span class='th-smv-settings-hint'>执行 N 次后自动停止（0=无限）</span>
            </div>
          </div>
          <div class='th-smv-settings-row'>
            <label class='th-smv-settings-label' for='th-smv-settings-threshold'>弹窗数量阈值</label>
            <div class='th-smv-settings-inline'>
              <input id='th-smv-settings-threshold' class='th-smv-settings-input' type='number' min='0' max='99' value='${settings.notifThreshold}'>
              <span class='th-smv-settings-hint'>超过此值暂停自动执行（0=有弹窗就停）</span>
            </div>
          </div>
          <div class='th-smv-settings-row'>
            <label class='th-smv-settings-label' for='th-smv-settings-interval'>弹窗检测间隔（毫秒）</label>
            <div class='th-smv-settings-inline'>
              <input id='th-smv-settings-interval' class='th-smv-settings-input' type='number' min='500' max='30000' step='100' value='${settings.notifCheckInterval}'>
              <span class='th-smv-settings-hint'>越小越灵敏（500~30000，建议值2000）</span>
            </div>
          </div>
          <div class='th-smv-settings-row'>
            <label class='th-smv-settings-label' for='th-smv-settings-popuptimeout'>消息弹窗超时时间（秒）</label>
            <div class='th-smv-settings-inline'>
              <input id='th-smv-settings-popuptimeout' class='th-smv-settings-input' type='number' min='10' max='3600' value='${settings.popupTimeoutSec}'>
              <span class='th-smv-settings-hint'>弹窗持续超过此值则强行关闭（10~3600）</span>
            </div>
          </div>
        </div>
        <div id='th-smv-bottom'>
          <button class='th-smv-nav-btn' id='th-smv-prev' type='button' title='上一页 (Ctrl+↑)'>
            <svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='15 18 9 12 15 6'/></svg>
          </button>
          <div id='th-smv-info'>
            <span>第</span>
            <input id='th-smv-goto' type='number' min='1' max='${total}' value='${current}' inputmode='numeric' pattern='[0-9]*'>
            <span>/ ${total} 条</span>
          </div>
          <div id='th-smv-floor-jump'>
            <span>楼</span>
            <input id='th-smv-goto-floor' type='number' min='0' value='${savedFloor}' placeholder='${curFloorId}' inputmode='numeric' pattern='[0-9]*' title='输入楼层号后回到主界面该楼层（自动保存，下次打开仍保留）'>
            <button class='th-smv-hdr-btn' id='th-smv-goto-floor-btn' type='button' title='回到主界面该楼层'>跳</button>
            <button class='th-smv-hdr-btn' id='th-smv-goto-latest-btn' type='button' title='回到主界面最新楼层'>最新</button>
          </div>
          <button class='th-smv-nav-btn' id='th-smv-next' type='button' title='下一页 (Ctrl+↓)'>
            <svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='9 18 15 12 9 6'/></svg>
          </button>
          <button class='th-smv-icon-btn' id='th-smv-close' type='button' title='关闭 (Esc)'>
            <svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
          </button>
        </div>
      </div>
    </div>`;
  container.classList.add('th-smv-theme-' + getTheme());
  doc.body.appendChild(container);
  injectStyles();
  bindEvents();
  startNotificationMonitor();
  syncAutoExecuteButton();
  startGenTimerMonitor();
}

function removeUI() {
  stopNotificationMonitor();
  stopAutoRefresh();
  stopGenTimerMonitor();
  const doc = getDoc();
  const existing = doc.getElementById('th-smv-root');
  if (existing) existing.remove();
  try { getRoot().removeEventListener('keydown', onKeydown); } catch (e) {}
}

function readTavernGenTimerText() {
  const doc = getDoc();
  let el = null;
  try {
    el = doc.querySelector('#chat .mes.last_mes .mes_timer')
      || doc.querySelector('#chat .mes:last-child .mes_timer');
  } catch (e) { return ''; }
  if (!el) return '';
  return (el.textContent || '').trim();
}
function formatGenElapsed(sec) {
  if (sec < 0) sec = 0;
  if (sec < 60) return sec.toFixed(1) + 's';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + (s < 10 ? '0' : '') + s;
}
function setGenTimerDisplay(text, visible) {
  if (!state._genTimerEl) state._genTimerEl = getDoc().getElementById('th-smv-gen-timer');
  const el = state._genTimerEl;
  if (!el) return;
  const txt = (text || '').trim();
  el.textContent = txt;
  if (visible && txt) {
    el.classList.add('th-smv-gen-timer-active');
    el.classList.remove('th-smv-gen-timer-hidden');
  } else {
    el.classList.remove('th-smv-gen-timer-active');
    el.classList.add('th-smv-gen-timer-hidden');
  }
}
function onGenStartedForTimer() {
  state.genStartTs = Date.now();
  state.genActive = true;
  if (state.genEndHideTimer) { clearTimeout(state.genEndHideTimer); state.genEndHideTimer = null; }
  setGenTimerDisplay(formatGenElapsed(0), true);
  if (state.genTimerInterval) switchGenTimerInterval(250);
}
function onGenEndedForTimer() {
  if (!state.genActive) return;
  state.genActive = false;
  let finalTxt = readTavernGenTimerText();
  if (!finalTxt && state.genStartTs) finalTxt = formatGenElapsed((Date.now() - state.genStartTs) / 1000);
  setGenTimerDisplay(finalTxt, !!finalTxt);
  if (state.genEndHideTimer) clearTimeout(state.genEndHideTimer);
  state.genEndHideTimer = setTimeout(() => {
    setGenTimerDisplay('', false);
    state.genEndHideTimer = null;
    state.genStartTs = 0;
  }, 1500);
  if (state.genTimerInterval) switchGenTimerInterval(1000);
}
function switchGenTimerInterval(ms) {
  if (state.genTimerInterval) { clearInterval(state.genTimerInterval); state.genTimerInterval = null; }
  state.genTimerInterval = setInterval(tickGenTimer, ms);
}
function tickGenTimer() {
  if (!state.genActive) {
    if (isTavernGenerating()) onGenStartedForTimer();
    return;
  }
  if (state.genStartTs && (Date.now() - state.genStartTs) > 1000 && !isTavernGenerating()) {
    onGenEndedForTimer();
    return;
  }
  const tavernTxt = readTavernGenTimerText();
  let display = '';
  if (tavernTxt) display = tavernTxt;
  else if (state.genStartTs) display = formatGenElapsed((Date.now() - state.genStartTs) / 1000);
  setGenTimerDisplay(display, true);
}
function startGenTimerMonitor() {
  stopGenTimerMonitor();
  try {
    if (state.genTimerStartedOff) state.genTimerStartedOff();
    state.genTimerStartedOff = eventOn(tavern_events.GENERATION_STARTED, onGenStartedForTimer).stop;
  } catch (e) {}
  try {
    if (state.genTimerEndedOff) state.genTimerEndedOff();
    state.genTimerEndedOff = eventOn(tavern_events.GENERATION_ENDED, onGenEndedForTimer).stop;
  } catch (e) {}
  if (isTavernGenerating()) {
    state.genStartTs = Date.now(); state.genActive = true;
    setGenTimerDisplay(formatGenElapsed(0), true);
  } else {
    setGenTimerDisplay('', false);
  }
  state.genTimerInterval = setInterval(tickGenTimer, state.genActive ? 250 : 1000);
}
function stopGenTimerMonitor() {
  if (state.genTimerInterval) { clearInterval(state.genTimerInterval); state.genTimerInterval = null; }
  if (state.genEndHideTimer) { clearTimeout(state.genEndHideTimer); state.genEndHideTimer = null; }
  if (state.genTimerStartedOff) { try { state.genTimerStartedOff(); } catch (e) {} state.genTimerStartedOff = null; }
  if (state.genTimerEndedOff) { try { state.genTimerEndedOff(); } catch (e) {} state.genTimerEndedOff = null; }
  state.genActive = false; state.genStartTs = 0; state._genTimerEl = null;
}

function updateNavInfo() {
  const doc = getDoc();
  const total = state.messages.length;
  const info = doc.querySelector('#th-smv-info');
  if (!info) return;
  const spans = info.querySelectorAll('span');
  if (spans.length >= 2) spans[spans.length - 1].textContent = '/ ' + total + ' 条';
  const goto = doc.querySelector('#th-smv-goto');
  if (goto) { goto.max = total; goto.value = state.currentIndex + 1; }
  const floorInput = doc.querySelector('#th-smv-goto-floor');
  if (floorInput && state.messages[state.currentIndex]) {
    floorInput.placeholder = String(state.messages[state.currentIndex].message_id);
    if (!loadSettings().floorJump) floorInput.value = '';
  }
}

function toggleSettingsPanel() {
  const settings = loadSettings();
  settings.settingsPanelOpen = !settings.settingsPanelOpen;
  saveSettings(settings);
  applySettingsPanelState(settings.settingsPanelOpen);
}
function applySettingsPanelState(open) {
  const doc = getDoc();
  const panel = doc.getElementById('th-smv-settings-panel');
  const content = doc.getElementById('th-smv-content');
  const settingsBtn = doc.getElementById('th-smv-settings-btn');
  if (!panel || !content || !settingsBtn) return;
  if (open) {
    panel.classList.remove('th-smv-hidden');
    content.classList.add('th-smv-content-with-settings');
    const labelText = settingsBtn.querySelector('.th-smv-settings-label-text');
    if (labelText) labelText.textContent = '收起';
    settingsBtn.title = '收起设置';
    const chevron = settingsBtn.querySelector('.th-smv-btn-chevron');
    if (chevron) chevron.classList.add('th-smv-chevron-open');
    const settings = loadSettings();
    const ta = doc.getElementById('th-smv-settings-text');
    const di = doc.getElementById('th-smv-settings-delay');
    const ci = doc.getElementById('th-smv-settings-count');
    const ti = doc.getElementById('th-smv-settings-threshold');
    const ii = doc.getElementById('th-smv-settings-interval');
    const pi = doc.getElementById('th-smv-settings-popuptimeout');
    if (ta) ta.value = settings.autoText;
    if (di) di.value = settings.autoDelaySec;
    if (ci) ci.value = settings.autoExecCount;
    if (ti) ti.value = settings.notifThreshold;
    if (ii) ii.value = settings.notifCheckInterval;
    if (pi) pi.value = settings.popupTimeoutSec;
  } else {
    panel.classList.add('th-smv-hidden');
    content.classList.remove('th-smv-content-with-settings');
    const labelText = settingsBtn.querySelector('.th-smv-settings-label-text');
    if (labelText) labelText.textContent = '设置';
    settingsBtn.title = '展开设置';
    const chevron = settingsBtn.querySelector('.th-smv-btn-chevron');
    if (chevron) chevron.classList.remove('th-smv-chevron-open');
  }
}

function autoSaveSettingsFromUI() {
  const doc = getDoc();
  const textarea = doc.getElementById('th-smv-settings-text');
  const delayInput = doc.getElementById('th-smv-settings-delay');
  const countInput = doc.getElementById('th-smv-settings-count');
  const thresholdInput = doc.getElementById('th-smv-settings-threshold');
  const intervalInput = doc.getElementById('th-smv-settings-interval');
  const popupTimeoutInput = doc.getElementById('th-smv-settings-popuptimeout');
  if (!textarea || !delayInput) return;
  const settings = loadSettings();
  settings.autoText = textarea.value;
  let delay = parseInt(delayInput.value, 10) || DEFAULT_SETTINGS.autoDelaySec;
  if (delay < 10) delay = 10;
  if (delay > 600) delay = 600;
  settings.autoDelaySec = delay;
  delayInput.value = delay;
  if (countInput) {
    let count = parseInt(countInput.value, 10);
    if (isNaN(count) || count < 0) count = 0;
    if (count > 9999) count = 9999;
    settings.autoExecCount = count;
    countInput.value = count;
  }
  if (thresholdInput) {
    let th = parseInt(thresholdInput.value, 10);
    if (isNaN(th) || th < 0) th = 0;
    if (th > 99) th = 99;
    settings.notifThreshold = th;
    thresholdInput.value = th;
  }
  let restartMonitor = false;
  if (intervalInput) {
    let interval = parseInt(intervalInput.value, 10);
    if (isNaN(interval) || interval < 500) interval = 500;
    if (interval > 30000) interval = 30000;
    if (settings.notifCheckInterval !== interval) { settings.notifCheckInterval = interval; restartMonitor = true; }
    intervalInput.value = interval;
  }
  if (popupTimeoutInput) {
    let timeout = parseInt(popupTimeoutInput.value, 10);
    if (isNaN(timeout) || timeout < 10) timeout = 10;
    if (timeout > 3600) timeout = 3600;
    settings.popupTimeoutSec = timeout;
    popupTimeoutInput.value = timeout;
  }
  saveSettings(settings);
  if (state.waitingForDelay) {
    state.cooldownRemaining = settings.autoDelaySec;
    stopCooldownCountdown();
    const delayMs = settings.autoDelaySec * 1000;
    if (state.cooldownTimer) clearTimeout(state.cooldownTimer);
    startCooldownCountdown();
    state.cooldownTimer = setTimeout(() => {
      state.waitingForDelay = false; state.cooldownTimer = null;
      state.cooldownRemaining = 0; stopCooldownCountdown(); updateCooldownDisplay();
    }, delayMs);
  } else { updateCooldownDisplay(); }
  if (restartMonitor && state.isOpen) startNotificationMonitor();
}

function bindEvents() {
  const doc = getDoc();
  const root = doc.getElementById('th-smv-root');
  if (!root) return;
  root.querySelector('#th-smv-close').onclick = closeViewer;
  root.querySelector('#th-smv-overlay').onclick = (e) => { if (e.target === e.currentTarget) closeViewer(); };
  root.querySelector('#th-smv-prev').onclick = () => navigate(-1);
  root.querySelector('#th-smv-next').onclick = () => navigate(1);
  const gotoInput = root.querySelector('#th-smv-goto');
  gotoInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const total = state.messages.length;
      const val = parseInt(e.target.value);
      if (val >= 1 && val <= total) { state.currentIndex = val - 1; savePosition(); renderMessage(); }
    }
  });
  gotoInput.addEventListener('change', (e) => {
    const total = state.messages.length;
    const val = parseInt(e.target.value);
    if (val >= 1 && val <= total) { state.currentIndex = val - 1; savePosition(); renderMessage(); }
    else e.target.value = state.currentIndex + 1;
  });
  const floorInput = root.querySelector('#th-smv-goto-floor');
  const floorBtn = root.querySelector('#th-smv-goto-floor-btn');
  const latestBtn = root.querySelector('#th-smv-goto-latest-btn');
  // 楼层号自动保存：边输入边存，关掉面板 / 跳转后下次打开仍是这个数字
  const persistFloorInput = (flash) => {
    if (!floorInput) return;
    const v = String(floorInput.value || '').replace(/[^0-9]/g, '');
    if (v !== floorInput.value) floorInput.value = v;
    const s = loadSettings();
    s.floorJump = v;
    saveSettings(s);
    if (flash) {
      floorInput.classList.add('th-smv-floor-saved');
      clearTimeout(floorInput._smvFlash);
      floorInput._smvFlash = setTimeout(() => {
        try { floorInput.classList.remove('th-smv-floor-saved'); } catch (e) {}
      }, 900);
    }
  };
  if (floorInput) {
    floorInput.addEventListener('input', () => persistFloorInput(false));
    floorInput.addEventListener('change', () => persistFloorInput(true));
    floorInput.addEventListener('blur', () => persistFloorInput(true));
    floorInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); persistFloorInput(true); jumpToFloorInMain(parseInt(e.target.value, 10)); }
    });
  }
  if (floorBtn && floorInput) floorBtn.onclick = () => { persistFloorInput(true); jumpToFloorInMain(parseInt(floorInput.value, 10)); };
  if (latestBtn) latestBtn.onclick = () => jumpToLatestInMain();
  root.querySelector('#th-smv-auto-btn').onclick = toggleAutoExecute;
  root.querySelector('#th-smv-settings-btn').onclick = toggleSettingsPanel;
  const closeBtn = root.querySelector('#th-smv-settings-close');
  if (closeBtn) closeBtn.onclick = toggleSettingsPanel;
  const bindAutoSave = (id) => {
    const el = root.querySelector('#' + id);
    if (el) el.addEventListener('change', autoSaveSettingsFromUI);
  };
  const sizeInput = root.querySelector('#th-smv-settings-size');
  if (sizeInput) sizeInput.addEventListener('change', () => {
    const st = loadSettings();
    let v = parseInt(sizeInput.value, 10);
    if (isNaN(v) || v < 1) v = 1;
    if (v > 5) v = 5;
    sizeInput.value = v;
    st.iconSize = v;
    saveSettings(st);
    applyFabSettings();
  });
  const themeBtn = root.querySelector('#th-smv-settings-theme');
  if (themeBtn) themeBtn.addEventListener('click', cycleTheme);
  const pageAiBox = root.querySelector('#th-smv-settings-pageai');
  if (pageAiBox) pageAiBox.addEventListener('change', () => {
    const st = loadSettings();
    st.pageOnlyAI = !!pageAiBox.checked;
    saveSettings(st);
  });
  syncThemeButton(); updateThemeButtonStyle();
  ['th-smv-settings-text', 'th-smv-settings-delay', 'th-smv-settings-count', 'th-smv-settings-threshold', 'th-smv-settings-interval', 'th-smv-settings-popuptimeout'].forEach(bindAutoSave);
  getRoot().addEventListener('keydown', onKeydown);
}

function onKeydown(e) {
  if (!e.isTrusted) return;
  if (!getDoc().getElementById('th-smv-root')) {
    try { getRoot().removeEventListener('keydown', onKeydown); } catch (ex) {}
    return;
  }
  if (e.key === 'Escape') closeViewer();
  else if (e.ctrlKey && e.key === 'ArrowUp') { e.preventDefault(); navigate(-1); }
  else if (e.ctrlKey && e.key === 'ArrowDown') { e.preventDefault(); navigate(1); }
}

// 点一下换一种配色：绿 → 蓝 → 橙 → 绿 …
function cycleTheme() {
  const cur = getTheme();
  let idx = THEME_ORDER.indexOf(cur);
  if (idx < 0) idx = 0;
  const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
  const st = loadSettings();
  st.themeStyle = next;
  saveSettings(st);
  applyFabSettings();
  const rootEl = getDoc().getElementById('th-smv-root');
  if (rootEl) {
    ['green', 'blue', 'orange'].forEach((k) => rootEl.classList.remove('th-smv-theme-' + k));
    rootEl.classList.add('th-smv-theme-' + next);
  }
  syncThemeButton();
  updateThemeButtonStyle();
}
function syncThemeButton() {
  const nameEl = getDoc().getElementById('th-smv-theme-name');
  const dotEl = getDoc().getElementById('th-smv-theme-dot');
  const cur = themeOf(getTheme());
  if (nameEl) nameEl.textContent = cur.name + '色';
  if (dotEl) dotEl.style.background = cur.dot;
}
function updateThemeButtonStyle() {
  const btn = getDoc().getElementById('th-smv-settings-theme');
  if (!btn) return;
  const cur = themeOf(getTheme());
  btn.style.background = 'linear-gradient(180deg, ' + cur.fab2 + ' 0%, ' + cur.icon[0] + ' 100%)';
}

function closeViewer() {
  savePosition();
  try { getRoot().removeEventListener('keydown', onKeydown); } catch (e) {}
  removeUI();
  state.isOpen = false; state.messages = []; state.lastChatMessageId = -1;
}
function navigate(delta) {
  const total = state.messages.length;
  const newIndex = state.currentIndex + delta;
  if (newIndex >= 0 && newIndex < total) { state.currentIndex = newIndex; savePosition(); renderMessage(); }
}
function jumpToFloorInMain(floorId) {
  closeViewer();
  if (isNaN(floorId) || floorId < 0) return;
  const doc = getDoc();
  // 借鉴 1.7.8：多选择器找消息 + 精确 scrollTop 定位到顶端
  const findMsg = function (id) {
    return doc.querySelector('#chat .mes[mesid="' + id + '"],[mesid="' + id + '"],[data-message-id="' + id + '"]');
  };
  // 精确、瞬间定位到消息顶端（只滚 #chat 容器，避免整页滚动导致顶栏消失）
  const instantLocate = function (el) {
    if (!el || !el.isConnected) return false;
    const chatEl = doc.getElementById('chat');
    if (!chatEl) return false;
    const cr = chatEl.getBoundingClientRect(), mr = el.getBoundingClientRect();
    const target = Math.max(0, chatEl.scrollTop + mr.top - cr.top - 8);
    // 关掉平滑滚动，确保一次到位
    const old = chatEl.style.scrollBehavior, oldDoc = doc.documentElement.style.scrollBehavior;
    chatEl.style.scrollBehavior = 'auto'; doc.documentElement.style.scrollBehavior = 'auto';
    chatEl.scrollTop = target;
    try { if (window.jQuery) window.jQuery(chatEl).stop(true, false); } catch (e) {}
    chatEl.scrollTop = target;
    chatEl.style.scrollBehavior = old; doc.documentElement.style.scrollBehavior = oldDoc;
    return true;
  };

  setTimeout(() => {
    const chatEl = doc.getElementById('chat');
    if (!chatEl) return;
    let mesEl = findMsg(floorId);

    // 情况1：消息在 DOM 中
    if (mesEl) {
      const hidden = mesEl.getAttribute('is_system') === 'true' || mesEl.getAttribute('is_hidden') === 'true'
        || getComputedStyle(mesEl).display === 'none';
      if (hidden) {
        // 被隐藏：取消隐藏后再定位
        unhideMessageThenJump(floorId, mesEl);
        return;
      }
      // 未隐藏：精确定位到顶端
      instantLocate(mesEl);
      highlightMes(mesEl);
      return;
    }

    // 情况2：消息不在 DOM（被折叠/隐藏移除了 DOM，或历史消息未加载）
    // 先尝试直接取消隐藏（改数据字段），然后触发酒馆加载历史消息
    unhideMessageThenJump(floorId, null);
  }, 100);
}
function unhideMessageThenJump(floorId, existingMesEl) {
  const doc = getDoc();
  const root = getRoot();
  const findMsg = function (id) {
    return doc.querySelector('#chat .mes[mesid="' + id + '"],[mesid="' + id + '"],[data-message-id="' + id + '"]');
  };
  const locateTop = function (el) {
    if (!el || !el.isConnected) return false;
    const chatEl = doc.getElementById('chat');
    if (!chatEl) return false;
    const cr = chatEl.getBoundingClientRect(), mr = el.getBoundingClientRect();
    const target = Math.max(0, chatEl.scrollTop + mr.top - cr.top - 8);
    chatEl.scrollTop = target;
    highlightMes(el);
    return true;
  };

  let unhidden = false;
  try {
    // 方式1：直接改消息数据字段（酒馆隐藏用 is_system 字段标记）
    const ctx = (root.SillyTavern && typeof root.SillyTavern.getContext === 'function')
      ? root.SillyTavern.getContext() : null;
    const chat = ctx ? ctx.chat : null;
    if (chat && Array.isArray(chat)) {
      for (let i = 0; i < chat.length; i++) {
        const m = chat[i];
        if (m && (m.message_id === floorId || m.mesid === floorId)) {
          m.is_system = false; m.is_hidden = false;
          unhidden = true; break;
        }
      }
    }

    // 方式2：就地改 DOM 属性（元素还在的话）
    const domMes = existingMesEl || findMsg(floorId);
    if (domMes) {
      domMes.setAttribute('is_system', 'false');
      domMes.setAttribute('is_hidden', 'false');
      domMes.style.display = '';
      unhidden = true;
    }

    // 方式3：探测酒馆原生 unhide 函数
    if (!unhidden) {
      if (typeof root.hideChatMessageRange === 'function') { try { root.hideChatMessageRange(floorId, floorId, true); unhidden = true; } catch (e) {} }
      if (!unhidden && typeof root.unhideMessage === 'function') { try { root.unhideMessage(floorId); unhidden = true; } catch (e) {} }
      if (!unhidden && typeof root.unhideChatMessage === 'function') { try { root.unhideChatMessage(floorId); unhidden = true; } catch (e) {} }
    }

    // 保存 + 重渲染（尽力探测）
    try { if (typeof root.saveChatConditional === 'function') root.saveChatConditional(); } catch (e) {}
    try {
      if (typeof root.reloadCurrentChat === 'function') root.reloadCurrentChat();
      else if (typeof root.reloadChat === 'function') root.reloadChat();
      else if (typeof root.refreshChat === 'function') root.refreshChat();
    } catch (e) {}
  } catch (e) {}

  // 延迟后先尝试直接定位（重渲染已完成）
  setTimeout(() => {
    let again = findMsg(floorId);
    if (again && !(again.getAttribute('is_system') === 'true')) {
      locateTop(again);
      showMsg('已定位到第 ' + floorId + ' 楼', 'success');
      return;
    }
    // 仍找不到/仍隐藏：用酒馆助手 triggerSlash 加载历史消息（借鉴 1.7.8）
    try {
      const w = window, p = window.parent;
      const ST = root.SillyTavern || w.SillyTavern || (p && p.SillyTavern);
      const triggerSlash = root.triggerSlash || w.triggerSlash || (p && p.triggerSlash)
        || (ST && ST.triggerSlash);
      if (typeof triggerSlash === 'function') {
        const r = triggerSlash('/chat-jump ' + floorId);
        const after = function () {
          const el2 = findMsg(floorId);
          if (el2) { locateTop(el2); showMsg('已定位到第 ' + floorId + ' 楼', 'success'); }
        };
        if (r && typeof r.then === 'function') r.then(after).catch(after);
        else setTimeout(after, 600);
        return;
      }
    } catch (e) {}
  }, 450);
}
function highlightMes(mesEl) {
  if (!mesEl) return;
  mesEl.style.transition = 'box-shadow 0.4s ease';
  const oldBoxShadow = mesEl.style.boxShadow;
  mesEl.style.boxShadow = '0 0 18px 5px ' + themeOf(getTheme()).dot;
  setTimeout(() => { mesEl.style.boxShadow = oldBoxShadow; }, 1200);
}
function jumpToLatestInMain() {
  closeViewer();
  setTimeout(() => {
    const chatEl = getDoc().getElementById('chat');
    if (chatEl) chatEl.scrollTo({ top: chatEl.scrollHeight, behavior: 'smooth' });
  }, 100);
}

function toggleAutoExecute() { if (state.autoExecuting) stopAutoExecute(); else startAutoExecute(); }
function startAutoExecute() {
  if (notifCountExceedsThreshold()) {
    const count = countNotifications(), threshold = loadSettings().notifThreshold;
    showMsg('当前有 ' + count + ' 个通知弹窗（阈值: ' + threshold + '），无法启动自动执行', 'warning'); return;
  }
  state.autoExecuting = true; state.autoPaused = false; state.wasGenerating = false; state.waitingForDelay = false;
  state.cooldownRemaining = 0; state.execCount = 0;
  stopCooldownCountdown();
  syncRingState();
  updateRingProgress();
  if (state.cooldownTimer) { clearTimeout(state.cooldownTimer); state.cooldownTimer = null; }
  try {
    if (state.generationEndedOff) state.generationEndedOff();
    state.generationEndedOff = eventOn(tavern_events.GENERATION_ENDED, onGenerationEnded).stop;
  } catch (e) {}
  try {
    if (state.generationStartedOff) state.generationStartedOff();
    state.generationStartedOff = eventOn(tavern_events.GENERATION_STARTED, onGenerationStarted).stop;
  } catch (e) {}
  const btn = getDoc().getElementById('th-smv-auto-btn');
  if (btn) {
    btn.classList.add('th-smv-auto-active');
    const span = btn.querySelector('span'), svg = btn.querySelector('svg');
    if (span) { const s = loadSettings(); span.textContent = '等待中...' + (s.autoExecCount > 0 ? ' (0/' + s.autoExecCount + ')' : ''); }
    if (svg) svg.innerHTML = '<rect x=\'6\' y=\'4\' width=\'4\' height=\'16\'/><rect x=\'14\' y=\'4\' width=\'4\' height=\'16\'/>';
  }
  doAutoSend();
  if (state.autoExecTimer) { clearInterval(state.autoExecTimer); state.autoExecTimer = null; }
  state.autoExecTimer = setInterval(checkAndSendFallback, 30000); startAutoPopupTimeoutMonitor();
}
function stopAutoExecute() {
  state.autoExecuting = false; state.autoPaused = false; state.waitingForDelay = false; state.cooldownRemaining = 0; state.execCount = 0;
  stopCooldownCountdown();
  syncRingState();
  if (state.autoExecTimer) { clearInterval(state.autoExecTimer); state.autoExecTimer = null; }
  if (state.cooldownTimer) { clearTimeout(state.cooldownTimer); state.cooldownTimer = null; }
  stopAutoPopupTimeoutMonitor();
  if (state.generationEndedOff) { state.generationEndedOff(); state.generationEndedOff = null; }
  if (state.generationStartedOff) { state.generationStartedOff(); state.generationStartedOff = null; }
  state.wasGenerating = false; state.lastSendTs = 0;
  const btn = getDoc().getElementById('th-smv-auto-btn');
  if (btn) {
    btn.classList.remove('th-smv-auto-active');
    const span = btn.querySelector('span'), svg = btn.querySelector('svg');
    if (span) span.textContent = '自动执行';
    if (svg) svg.innerHTML = '<polygon points=\'5 3 19 12 5 21 5 3\'/>';
  }
}
function doAutoSend() {
  if (!state.autoExecuting) return;
  if (state.autoPaused) return; // 暂停时不发送
  const countSettings = loadSettings();
  if (countSettings.autoExecCount > 0 && state.execCount >= countSettings.autoExecCount) {
    showMsg('已达到自动执行次数上限（' + countSettings.autoExecCount + ' 次），自动停止', 'info');
    stopAutoExecute(); return;
  }
  if (notifCountExceedsThreshold()) return;
  if (isTavernGenerating()) return;
  const now = Date.now();
  if (state.lastSendTs && !state.wasGenerating && (now - state.lastSendTs) < 60000) return;
  const settings = loadSettings(), text = settings.autoText, doc = getDoc(), textarea = doc.getElementById('send_textarea');
  if (!textarea) return;
  textarea.value = text;
  textarea.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
  try {
    const inputEvent = new InputEvent('input', { bubbles: true, cancelable: true, inputType: 'insertText', data: text });
    textarea.dispatchEvent(inputEvent);
  } catch (e) {}
  const sendBtn = doc.getElementById('send_but');
  if (sendBtn) { sendBtn.click(); state.lastSendTs = Date.now(); }
}
function checkAndSendFallback() {
  if (!state.autoExecuting) return;
  if (state.autoPaused) return;
  if (!state.waitingForDelay && !notifCountExceedsThreshold() && !isTavernGenerating()) doAutoSend();
}

function notifCountExceedsThreshold() { return countNotifications() > loadSettings().notifThreshold; }
function countNotifications() {
  let count = 0;
  const doc = getDoc(), toastContainer = doc.getElementById('toast-container');
  if (toastContainer) count += toastContainer.children.length;
  const sdModal = doc.getElementById('sd-streaming-modal');
  if (sdModal) {
    let sdVisible = false;
    try {
      const r = getRoot(), cs = r.getComputedStyle(sdModal);
      sdVisible = cs.display !== 'none' && cs.visibility !== 'hidden' && cs.visibility !== 'collapse';
    } catch (e) { sdVisible = sdModal.style.display !== 'none' && sdModal.style.visibility !== 'hidden'; }
    if (sdVisible) count++;
  }
  return count;
}
function updateNotificationBadge() {
  const badge = getDoc().getElementById('th-smv-notif-badge'); if (!badge) return;
  const count = countNotifications();
  if (count > 0) {
    badge.textContent = String(count);
    badge.classList.remove('th-smv-badge-hidden');
    badge.classList.toggle('th-smv-badge-warn', count > 3);
  } else {
    badge.classList.add('th-smv-badge-hidden'); badge.classList.remove('th-smv-badge-warn');
  }
}
function startNotificationMonitor() {
  stopNotificationMonitor(); updateNotificationBadge();
  state.notifCheckTimer = setInterval(updateNotificationBadge, loadSettings().notifCheckInterval);
}
function stopNotificationMonitor() { if (state.notifCheckTimer) { clearInterval(state.notifCheckTimer); state.notifCheckTimer = null; } }

function startAutoPopupTimeoutMonitor() {
  stopAutoPopupTimeoutMonitor(); checkAutoPopupTimeout();
  state.autoPopupTimeoutTimer = setInterval(checkAutoPopupTimeout, 10000);
}
function stopAutoPopupTimeoutMonitor() {
  if (state.autoPopupTimeoutTimer) { clearInterval(state.autoPopupTimeoutTimer); state.autoPopupTimeoutTimer = null; }
  state.popupStuckSince = null;
}
function checkAutoPopupTimeout() {
  if (!state.autoExecuting) return;
  const hasPopup = countNotifications() > 0, now = Date.now();
  if (!hasPopup) { state.popupStuckSince = null; return; }
  if (state.popupStuckSince === null) { state.popupStuckSince = now; return; }
  const continuousSec = Math.floor((now - state.popupStuckSince) / 1000);
  const timeoutSec = loadSettings().popupTimeoutSec;
  if (continuousSec >= timeoutSec) {
    forceCloseAllPopups(); state.popupStuckSince = null;
  }
}
function forceCloseAllPopups() {
  let closed = 0;
  const doc = getDoc(), toastContainer = doc.getElementById('toast-container');
  if (toastContainer && toastContainer.children.length > 0) {
    closed += toastContainer.children.length;
    try {
      const r = getRoot();
      if (r.toastr) {
        if (typeof r.toastr.clear === 'function') {
          try { r.toastr.clear(); } catch (e) {}
          try { r.toastr.clear(undefined, { force: true }); } catch (e) {}
        }
        if (typeof r.toastr.remove === 'function') { try { r.toastr.remove(); } catch (e) {} }
      }
    } catch (e) {}
    try {
      toastContainer.querySelectorAll('.toast-close-button, .toast-close, .close').forEach(function (btn) { try { btn.click(); } catch (e) {} });
    } catch (e) {}
  }
  const sdModal = doc.getElementById('sd-streaming-modal');
  if (sdModal) {
    let wasVisible = false;
    try {
      const cs = getRoot().getComputedStyle(sdModal);
      wasVisible = cs.display !== 'none' && cs.visibility !== 'hidden' && cs.visibility !== 'collapse';
    } catch (e) { wasVisible = sdModal.style.display !== 'none' && sdModal.style.visibility !== 'hidden'; }
    if (wasVisible) closed++;
    try {
      const closeBtn = sdModal.querySelector('.close, [data-dismiss], button[class*=\'close\'], [aria-label*=\'lose\'], [data-action=\'close\']');
      if (closeBtn) closeBtn.click();
    } catch (e) {}
    try { sdModal.classList.remove('show', 'in', 'active', 'open'); } catch (e) {}
    try { sdModal.removeAttribute('open'); } catch (e) {}
  }
  updateNotificationBadge(); return closed;
}
function syncAutoExecuteButton() {
  const doc = getDoc(), btn = doc.getElementById('th-smv-auto-btn'); if (!btn) return;
  const span = btn.querySelector('span'), svg = btn.querySelector('svg'); if (!span || !svg) return;
  if (state.autoExecuting) {
    btn.classList.add('th-smv-auto-active');
    const s = loadSettings(), countPart = s.autoExecCount > 0 ? ' (' + state.execCount + '/' + s.autoExecCount + ')' : '';
    span.textContent = state.waitingForDelay && state.cooldownRemaining > 0
      ? '冷却 ' + Math.floor(state.cooldownRemaining / 60) + ':' + (state.cooldownRemaining % 60 < 10 ? '0' : '') + (state.cooldownRemaining % 60) + countPart
      : '等待中...' + countPart;
    svg.innerHTML = '<rect x=\'6\' y=\'4\' width=\'4\' height=\'16\'/><rect x=\'14\' y=\'4\' width=\'4\' height=\'16\'/>';
  } else {
    btn.classList.remove('th-smv-auto-active'); span.textContent = '自动执行';
    svg.innerHTML = '<polygon points=\'5 3 19 12 5 21 5 3\'/>';
  }
}

function renderMessage() {
  const doc = getDoc(), content = doc.getElementById('th-smv-content'), gotoInput = doc.getElementById('th-smv-goto');
  if (!content) return;
  if (state.currentIndex >= state.messages.length) {
    content.innerHTML = '<div class=\'th-smv-loading\'>消息已不存在</div>'; return;
  }
  const msg = state.messages[state.currentIndex];
  gotoInput.value = state.currentIndex + 1;
  const floorInput = doc.getElementById('th-smv-goto-floor');
  if (floorInput) {
    floorInput.placeholder = String(msg.message_id);
    if (!loadSettings().floorJump) floorInput.value = '';   // 没保存过就留空，用 placeholder 提示当前楼层
  }
  const el = buildMessageElement(msg);
  content.innerHTML = ''; content.appendChild(el); content.scrollTop = 0;
}
function buildMessageElement(msg) {
  const doc = getDoc(), div = doc.createElement('div');
  div.className = 'mes'; div.setAttribute('mesid', msg.message_id);
  const isUser = msg.role === 'user', name = msg.name || (isUser ? '你' : '');
  const avatarSrc = getAvatarSrc(msg.message_id) || (isUser ? '' : getCharacterAvatar());
  const renderedHtml = _smvCot.process(msg.message, formatAsDisplayedMessage(msg.message, { message_id: msg.message_id }));
  div.innerHTML = `
    <div class='avatar'><img src='${avatarSrc}'></div>
    <div class='mes_block'>
      <div class='ch_name'>${escHtml(name)}</div>
      <div class='mes_text'>${renderedHtml}</div>
    </div>`;
  return div;
}

const _smvCot = (function() {
  const NS = 'maya-small-cot';
  const PAIR_RE = /<([^<>\s/]+_(?:行为逻辑|心里话))\s*>([\s\S]*?)<\/\1>/g;
  const NAME_RE = /^(.*)_(行为逻辑|心里话)$/;
  const KIND_LABEL = { '行为逻辑': '行为逻辑', '心里话': '心里话' };
  function parseTag(tag) {
    const m = String(tag).match(NAME_RE);
    if (!m) return null;
    return { actor: m[1], kind: m[2] };
  }
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function(c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c;
    });
  }
  function buildFold(tag, contentStr) {
    var p = parseTag(tag);
    if (!p) return null;
    var actorLabel = esc(p.actor), kindLabel = KIND_LABEL[p.kind] || p.kind;
    var tagLabel = esc('<' + tag + '>'), contentHtml = esc(contentStr.trim()) || esc('（无内容）');
    var moon = `<svg class="${NS}-moon" width="12" height="12" viewBox="0 0 24 24" style="display:block;width:12px;height:12px;flex:0 0 12px;overflow:hidden;"><path d="M14.7 2.2a8.8 8.8 0 1 0 7.1 13.9 7.2 7.2 0 1-7.1-13.9Z" fill="currentColor"/></svg>`;
    var chev = `<svg class="${NS}-chevron-svg" width="12" height="12" viewBox="0 0 20 20" style="display:block;width:12px;height:12px;flex:0 0 12px;overflow:hidden;"><path d="M7.2 4.8 12.4 10l-5.2 5.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return `<details class="${NS}-fold" style="display:inline-block;width:auto;max-width:min(100%,28rem);margin:0.12rem 0 0.18rem;overflow:hidden;vertical-align:middle;color:rgba(23,57,44,.95);background:linear-gradient(135deg,rgba(255,255,255,.97),rgba(232,249,240,.95));border:1px solid rgba(112,190,160,.45);border-radius:7px;font-size:0.82em;line-height:1.2;box-sizing:border-box;"><summary class="${NS}-summary" style="display:flex;align-items:center;gap:0.28rem;min-height:1.35rem;padding:0.14rem 0.42rem;cursor:pointer;list-style:none;user-select:none;"><span class="${NS}-icon" style="display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;flex:0 0 12px;color:#3f9c75;overflow:hidden;">${moon}</span><span class="${NS}-title" style="display:inline-flex;align-items:baseline;gap:.12rem;white-space:nowrap;color:rgba(20,60,46,.95);font-weight:650;">${kindLabel}</span><span class="${NS}-meta" style="min-width:0;overflow:hidden;color:rgba(88,124,110,.86);font-size:.82em;text-overflow:ellipsis;white-space:nowrap;opacity:.72;">${actorLabel} · 已收束</span><span class="${NS}-chevron" style="display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;flex:0 0 12px;overflow:hidden;color:rgba(112,158,140,.86);">${chev}</span></summary><div class="${NS}-body" style="max-height:12rem;overflow-y:auto;border-top:1px solid rgba(112,190,160,.30);background:rgba(240,252,246,.80);padding:.46rem .56rem .2rem;"><section class="${NS}-section" style="margin:0 .42rem 0;"><div class="${NS}-section-head" style="display:flex;align-items:center;gap:.34rem;margin-bottom:.22rem;line-height:1.2;"><span class="${NS}-kind" style="flex:0 0 auto;padding:.06rem .34rem;color:rgba(20,80,58,.95);background:rgba(120,205,168,.26);border:1px solid rgba(112,190,160,.45);border-radius:999px;font-size:.78em;font-weight:650;">${kindLabel}</span><span class="${NS}-tag" style="min-width:0;overflow:hidden;color:rgba(100,140,124,.78);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.78em;text-overflow:ellipsis;white-space:nowrap;">${tagLabel}</span></div><div class="${NS}-content" style="color:rgba(26,60,48,.92);line-height:1.55;overflow-wrap:anywhere;white-space:pre-wrap;">${contentHtml}</div></section></div></details>`;
  }
  function process(msgText, html) {
    var regions = []; PAIR_RE.lastIndex = 0; var m;
    while ((m = PAIR_RE.exec(msgText)) !== null) regions.push({ tag: m[1], content: m[2] });
    if (regions.length === 0) return html;
    var result = html, searchFrom = 0;
    for (var i = 0; i < regions.length; i++) {
      var region = regions[i], foldHtml = buildFold(region.tag, region.content);
      if (!foldHtml) continue;
      var escapedTag = esc('<' + region.tag + '>'), escapedCloseTag = esc('</' + region.tag + '>');
      var p1Start = result.indexOf(escapedTag, searchFrom);
      if (p1Start >= 0) {
        var p1End = result.indexOf(escapedCloseTag, p1Start + escapedTag.length);
        if (p1End >= 0) {
          var fullEnd = p1End + escapedCloseTag.length;
          var tc = result.slice(fullEnd).match(/^(\s*<\/[a-z]+>)*/i);
          if (tc && tc[0]) fullEnd += tc[0].length;
          result = result.slice(0, p1Start) + foldHtml + result.slice(fullEnd);
          searchFrom = p1Start + foldHtml.length; continue;
        }
        var ct = region.content.trim();
        if (ct) {
          var plain = ct.replace(/[*_~`]/g, ''), anchor = esc(plain.slice(-30));
          var ap = result.indexOf(anchor, p1Start + escapedTag.length);
          if (ap >= 0) {
            var fe = ap + anchor.length, tt = result.slice(fe).match(/^(\s*<\/[a-z]+>)*/i);
            if (tt && tt[0]) fe += tt[0].length;
            result = result.slice(0, p1Start) + foldHtml + result.slice(fe);
            searchFrom = p1Start + foldHtml.length; continue;
          }
        }
        result = result.slice(0, p1Start) + foldHtml + result.slice(p1Start + escapedTag.length);
        searchFrom = p1Start + foldHtml.length; continue;
      }
      var plainTag = '<' + region.tag + '>', plainCloseTag = '</' + region.tag + '>';
      var p2Start = result.indexOf(plainTag, searchFrom);
      if (p2Start >= 0) {
        var p2End = result.indexOf(plainCloseTag, p2Start + plainTag.length);
        if (p2End >= 0) {
          var fe2 = p2End + plainCloseTag.length;
          result = result.slice(0, p2Start) + foldHtml + result.slice(fe2);
          searchFrom = p2Start + foldHtml.length; continue;
        }
      }
    }
    return result;
  }
  function getStyleCss() {
    return `#th-smv-content [class*="${NS}-fold"]{display:inline-block!important;width:auto!important;max-width:min(100%,28rem)!important;margin:0.12rem 0 0.18rem!important;overflow:hidden!important;vertical-align:middle!important;border-radius:7px!important;font-size:0.82em!important;line-height:1.2!important;box-sizing:border-box!important;}
    #th-smv-content [class*="${NS}-summary"]{display:flex!important;align-items:center!important;gap:0.28rem!important;min-height:1.35rem!important;padding:0.14rem 0.42rem!important;list-style:none!important;cursor:pointer!important;user-select:none!important;}
    #th-smv-content [class*="${NS}-summary"]::marker{content:""!important;font-size:0!important;}
    #th-smv-content [class*="${NS}-summary"]::-webkit-details-marker{display:none!important;}
    #th-smv-content [class*="${NS}-moon"],#th-smv-content [class*="${NS}-chevron-svg"]{display:block!important;width:12px!important;height:12px!important;min-width:12px!important;min-height:12px!important;max-width:12px!important;max-height:12px!important;overflow:hidden!important;flex:0 0 12px!important;}
    #th-smv-content [class*="${NS}-icon"],#th-smv-content [class*="${NS}-chevron"]{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:12px!important;height:12px!important;flex:0 0 12px!important;overflow:hidden!important;}
    #th-smv-content [class*="${NS}-fold"][open] [class*="${NS}-chevron-svg"]{transform:rotate(90deg);}
    #th-smv-content [class*="${NS}-body"]{max-height:12rem!important;overflow-y:auto!important;}
    #th-smv-content [class*="${NS}-body"]::-webkit-scrollbar{width:6px;}
    #th-smv-content [class*="${NS}-body"]::-webkit-scrollbar-thumb{background:rgba(112,190,160,0.45);border-radius:999px;}`;
  }
  return { process: process, getStyleCss: getStyleCss };
})();

function injectStyles() {
  const doc = getDoc(); if (doc.getElementById('th-smv-styles')) return;
  const style = doc.createElement('style'); style.id = 'th-smv-styles';
  style.textContent = `
    #th-smv-root { touch-action: manipulation; -webkit-tap-highlight-color: transparent; --smv-ink: #17392c; --smv-ink-2: #46705f; --smv-line: rgba(112,190,160,0.40); --smv-card: rgba(255,255,255,0.88); }
    /* 三套配色：只改强调色与正文墨色，浅色底保持不变 */
    #th-smv-root.th-smv-theme-blue { --smv-ink: #15314d; --smv-ink-2: #46708f; --smv-line: rgba(112,168,214,0.42); }
    #th-smv-root.th-smv-theme-orange { --smv-ink: #45260f; --smv-ink-2: #8a6144; --smv-line: rgba(226,168,112,0.45); }
    #th-smv-root.th-smv-theme-blue .th-smv-hdr-btn, #th-smv-root.th-smv-theme-blue .th-smv-nav-btn { background: linear-gradient(180deg, #62b1e8 0%, #2f86c8 100%); }
    #th-smv-root.th-smv-theme-blue .th-smv-hdr-btn:hover, #th-smv-root.th-smv-theme-blue .th-smv-nav-btn:hover { background: linear-gradient(180deg, #82c4f0 0%, #4699d6 100%); }
    #th-smv-root.th-smv-theme-blue #th-smv-settings-title, #th-smv-root.th-smv-theme-blue #th-smv-content .mes .ch_name { color: #23608f; }
    #th-smv-root.th-smv-theme-blue #th-smv-header, #th-smv-root.th-smv-theme-blue #th-smv-settings-panel { background: linear-gradient(180deg, rgba(163,212,240,0.42), rgba(163,212,240,0.08)); }
    #th-smv-root.th-smv-theme-blue #th-smv-panel { background: linear-gradient(158deg, #ffffff 0%, #f0f8fd 40%, #eaf4fc 100%); }
    #th-smv-root.th-smv-theme-blue .th-smv-icon-btn { background: linear-gradient(180deg, #f3b39c 0%, #dd7e63 100%); }
    #th-smv-root.th-smv-theme-orange .th-smv-hdr-btn, #th-smv-root.th-smv-theme-orange .th-smv-nav-btn { background: linear-gradient(180deg, #f5b071 0%, #dd8b3e 100%); }
    #th-smv-root.th-smv-theme-orange .th-smv-hdr-btn:hover, #th-smv-root.th-smv-theme-orange .th-smv-nav-btn:hover { background: linear-gradient(180deg, #f8c490 0%, #e89b52 100%); }
    #th-smv-root.th-smv-theme-orange #th-smv-settings-title, #th-smv-root.th-smv-theme-orange #th-smv-content .mes .ch_name { color: #a2622a; }
    #th-smv-root.th-smv-theme-orange #th-smv-header, #th-smv-root.th-smv-theme-orange #th-smv-settings-panel { background: linear-gradient(180deg, rgba(248,214,170,0.46), rgba(248,214,170,0.10)); }
    #th-smv-root.th-smv-theme-orange #th-smv-panel { background: linear-gradient(158deg, #ffffff 0%, #fdf7ef 40%, #fbf2e6 100%); }
    #th-smv-root.th-smv-theme-orange .th-smv-icon-btn { background: linear-gradient(180deg, #9fb4c9 0%, #6f889f 100%); }
    #th-smv-root button { touch-action: manipulation; -webkit-tap-highlight-color: transparent; cursor: pointer; user-select: none; -webkit-user-select: none; }
    #th-smv-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(224,242,234,0.55); backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px); z-index: 2147483646 !important; display: flex; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box; }
    #th-smv-panel { background: linear-gradient(158deg, #ffffff 0%, #f1fbf5 34%, #e9f7fc 72%, #f7fdfa 100%); border: 2px solid rgba(255,255,255,0.95); border-radius: 22px; width: 100%; max-width: 860px; max-height: 90vh; display: flex; flex-direction: column; box-shadow: 0 18px 46px rgba(40,96,74,0.18), 0 3px 10px rgba(40,96,74,0.09), inset 0 1px 0 rgba(255,255,255,0.9); overflow: hidden; }
    #th-smv-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 36px; border-bottom: 1px solid rgba(112,190,160,0.30); flex-shrink: 0; position: relative; background: linear-gradient(180deg, rgba(163,229,198,0.42), rgba(163,229,198,0.10)); }
    #th-smv-title { font-size: 16px; font-weight: 700; color: var(--smv-ink); display: inline-flex; align-items: center; gap: 8px; letter-spacing: 0.3px; }
    #th-smv-gen-timer { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: inline-flex; align-items: center; justify-content: center; min-width: 58px; height: 22px; padding: 0 10px; border-radius: 11px; background: linear-gradient(180deg, #5acb96 0%, #2ea471 100%); color: #ffffff; font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1; box-shadow: 0 2px 8px rgba(46,164,113,0.32); pointer-events: none; opacity: 0; transition: opacity 0.18s ease; z-index: 2; box-sizing: border-box; white-space: nowrap; }
    #th-smv-gen-timer.th-smv-gen-timer-active { opacity: 1; }
    #th-smv-gen-timer.th-smv-gen-timer-hidden { opacity: 0; }
    #th-smv-notif-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background: #ec8365; color: #ffffff; font-size: 11px; font-weight: 600; line-height: 1; transition: opacity 0.25s ease, transform 0.25s ease; box-sizing: border-box; }
    #th-smv-notif-badge.th-smv-badge-hidden { opacity: 0; transform: scale(0.5); pointer-events: none; }
    #th-smv-notif-badge.th-smv-badge-warn { background: #dd5f45; animation: th-smv-badge-pulse 1s ease-in-out infinite; }
    @keyframes th-smv-badge-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.15); } }
    #th-smv-header-actions { display: flex; gap: 8px; }
    .th-smv-hdr-btn { display: inline-flex; align-items: center; gap: 5px; background: linear-gradient(180deg, #62ce9b 0%, #35a873 100%); border: 2px solid rgba(255,255,255,0.78); color: #ffffff; padding: 7px 16px; border-radius: 10px; font-size: 12px; font-weight: 600; transition: all 0.2s ease; white-space: nowrap; line-height: 1; box-shadow: 0 2px 6px rgba(44,150,105,0.22), inset 0 1px 0 rgba(255,255,255,0.35); }
    .th-smv-hdr-btn .th-smv-btn-icon { flex-shrink: 0; opacity: 0.92; transition: opacity 0.2s; }
    .th-smv-hdr-btn .th-smv-btn-chevron { flex-shrink: 0; opacity: 0.8; transition: transform 0.25s ease, opacity 0.2s; }
    .th-smv-hdr-btn .th-smv-btn-chevron.th-smv-chevron-open { transform: rotate(180deg); }
    .th-smv-hdr-btn:hover { background: linear-gradient(180deg, #7ad9ab 0%, #48bd8a 100%); color: #ffffff; border-color: #ffffff; box-shadow: 0 4px 12px rgba(44,150,105,0.28), inset 0 1px 0 rgba(255,255,255,0.45); }
    .th-smv-hdr-btn:hover .th-smv-btn-icon, .th-smv-hdr-btn:hover .th-smv-btn-chevron { opacity: 1; }
    .th-smv-hdr-btn:active { transform: scale(0.96); background: linear-gradient(180deg, #2f9a6d 0%, #227f58 100%); }
    .th-smv-auto-btn.th-smv-auto-active { background: linear-gradient(180deg, #3ac088 0%, #1e9567 100%); border-color: #ffffff; color: #ffffff; box-shadow: 0 0 0 3px rgba(58,192,136,0.22), inset 0 1px 0 rgba(255,255,255,0.4); }
    .th-smv-auto-btn.th-smv-auto-active .th-smv-btn-icon { opacity: 1; }
    #th-smv-settings-panel { flex-shrink: 0; padding: 14px clamp(44px, 8%, 72px) 16px; border-bottom: 1px solid rgba(112,190,160,0.28); display: flex; flex-direction: column; gap: 10px; background: linear-gradient(180deg, rgba(255,255,255,0.92), rgba(255,255,255,0.58)); }
    #th-smv-settings-panel.th-smv-hidden { display: none; }
    .th-smv-settings-header { display: flex; align-items: center; justify-content: space-between; }
    .th-smv-settings-title { font-size: 12px; font-weight: 700; color: #2c6b52; text-transform: uppercase; letter-spacing: 0.5px; }
    .th-smv-settings-close-btn { display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(180deg, #62ce9b 0%, #35a873 100%); border: 2px solid rgba(255,255,255,0.78); color: #ffffff; width: 28px; height: 28px; border-radius: 6px; cursor: pointer; transition: all 0.15s ease; box-shadow: 0 2px 6px rgba(44,150,105,0.2); }
    .th-smv-settings-close-btn:hover { background: linear-gradient(180deg, #7ad9ab 0%, #48bd8a 100%); }
    .th-smv-settings-close-btn:active { transform: scale(0.9); }
    .th-smv-settings-section { display: flex; flex-direction: column; gap: 4px; max-width: 100%; box-sizing: border-box; }
    .th-smv-settings-row { display: flex; align-items: center; gap: 12px; max-width: 100%; box-sizing: border-box; margin-top: -2px; }
    .th-smv-page-only-ai { display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px; border-radius: 10px; border: 1px solid rgba(53,168,115,0.35); background: rgba(255,255,255,0.86); color: #245040; font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap; user-select: none; }
    .th-smv-page-only-ai input { width: 15px; height: 15px; margin: 0; cursor: pointer; accent-color: #35a873; }
    .th-smv-page-only-ai:hover { border-color: rgba(53,168,115,0.65); }
    .th-smv-theme-btn { display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 14px; border-radius: 10px; border: 2px solid rgba(255,255,255,0.8); background: linear-gradient(180deg, #62ce9b 0%, #35a873 100%); color: #ffffff; font-size: 13px; font-weight: 600; cursor: pointer; transition: transform 0.12s ease, filter 0.15s ease; }
    .th-smv-theme-btn:hover { filter: brightness(1.06); }
    .th-smv-theme-btn:active { transform: scale(0.96); }
    .th-smv-theme-dot { width: 12px; height: 12px; border-radius: 50%; background: #ffffff; box-shadow: 0 0 0 2px rgba(255,255,255,0.45); }
    .th-smv-settings-row > .th-smv-settings-label { flex: 0 0 132px; width: 132px; margin-bottom: 0; }
    .th-smv-settings-row > .th-smv-settings-inline { flex: 1 1 auto; min-width: 0; flex-wrap: wrap; }
    .th-smv-settings-label { font-size: 12px; color: #245040; font-weight: 600; }
    .th-smv-settings-textarea { width: 100%; box-sizing: border-box; padding: 9px 12px; border: 2px solid rgba(112,190,160,0.40); border-radius: 12px; background: #ffffff; color: var(--smv-ink); font-size: 13px; font-family: inherit; resize: vertical; min-height: 60px; line-height: 1.55; box-shadow: inset 0 1px 2px rgba(40,96,74,0.06); }
    .th-smv-settings-textarea::placeholder { color: #9ab8ac; }
    .th-smv-settings-textarea:focus { outline: none; border-color: #4fc191; box-shadow: inset 0 1px 2px rgba(40,96,74,0.05), 0 0 0 3px rgba(79,193,145,0.22); }
    .th-smv-settings-input { width: 96px; padding: 6px 10px; border: 2px solid rgba(112,190,160,0.40); border-radius: 10px; background: #ffffff; color: var(--smv-ink); font-size: 13px; box-sizing: border-box; box-shadow: inset 0 1px 2px rgba(40,96,74,0.06); }
    .th-smv-settings-input::placeholder { color: #9ab8ac; }
    .th-smv-settings-input:focus { outline: none; border-color: #4fc191; box-shadow: inset 0 1px 2px rgba(40,96,74,0.05), 0 0 0 3px rgba(79,193,145,0.22); }
    .th-smv-settings-inline { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; max-width: 100%; }
    .th-smv-settings-hint { font-size: 11px; color: #5d8474; line-height: 1.45; }
    #th-smv-content { flex: 1; overflow-y: auto; padding: 20px 36px; min-height: 120px; -webkit-overflow-scrolling: touch; background: linear-gradient(180deg, rgba(255,255,255,0.15), rgba(255,255,255,0)); }
    #th-smv-content.th-smv-content-with-settings { min-height: 60px; -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 26px), rgba(0,0,0,0.06)); mask-image: linear-gradient(to bottom, #000 calc(100% - 26px), rgba(0,0,0,0.06)); }
    #th-smv-content::-webkit-scrollbar { width: 10px; }
    #th-smv-content::-webkit-scrollbar-track { background: transparent; }
    #th-smv-content::-webkit-scrollbar-thumb { background: rgba(112,190,160,0.45); border-radius: 999px; border: 2px solid transparent; background-clip: content-box; }
    #th-smv-content::-webkit-scrollbar-thumb:hover { background: rgba(88,170,138,0.65); border: 2px solid transparent; background-clip: content-box; }
    #th-smv-content .mes { margin: 0; max-width: 100%; display: flex; gap: 14px; padding: 18px 20px; background: var(--smv-card); border: 1px solid rgba(112,190,160,0.38); border-radius: 18px; margin-bottom: 16px; box-shadow: 0 4px 14px rgba(41,110,84,0.07); }
    #th-smv-content .mes .avatar { flex: 0 0 auto; }
    #th-smv-content .mes .avatar img { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 2px solid #ffffff; box-shadow: 0 3px 10px rgba(41,110,84,0.18); }
    #th-smv-content .mes .mes_block { flex: 1; min-width: 0; }
    #th-smv-content .mes .ch_name { font-size: 13px; font-weight: 700; color: #2c6b52; margin-bottom: 8px; letter-spacing: 0.3px; }
    #th-smv-content .mes .mes_text { color: var(--smv-ink); font-size: 14.5px; line-height: 1.85; word-break: break-word; }
    #th-smv-content .mes .mes_text p { margin: 0 0 10px; }
    #th-smv-content .mes .mes_text p:last-child { margin-bottom: 0; }
    #th-smv-content .mes .mes_text a { color: #23936a; text-decoration-color: rgba(35,147,106,0.45); }
    #th-smv-content .mes .mes_text blockquote { margin: 8px 0; padding: 6px 12px; border-left: 3px solid rgba(112,190,160,0.55); background: rgba(231,248,240,0.75); border-radius: 0 8px 8px 0; color: #2b5a49; }
    #th-smv-content .mes .mes_text code { background: rgba(219,243,232,0.9); color: #1c5d46; border-radius: 5px; padding: 1px 5px; font-size: 0.92em; }
    .th-smv-loading { text-align: center; color: #5d8474; padding: 48px 16px; font-size: 14px; }
    #th-smv-bottom { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 36px; border-top: 1px solid rgba(112,190,160,0.28); flex-shrink: 0; flex-wrap: wrap; background: linear-gradient(180deg, rgba(255,255,255,0.82), rgba(255,255,255,0.42)); }
    .th-smv-nav-btn { display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(180deg, #62ce9b 0%, #35a873 100%); border: 2px solid rgba(255,255,255,0.8); color: #ffffff; width: 44px; height: 40px; border-radius: 12px; transition: all 0.15s ease; flex-shrink: 0; box-shadow: 0 2px 6px rgba(44,150,105,0.2), inset 0 1px 0 rgba(255,255,255,0.35); }
    .th-smv-nav-btn:hover { background: linear-gradient(180deg, #7ad9ab 0%, #48bd8a 100%); }
    .th-smv-nav-btn:active { transform: scale(0.93); background: linear-gradient(180deg, #2f9a6d 0%, #227f58 100%); }
    .th-smv-icon-btn { display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(180deg, #f5ab94 0%, #e07a5f 100%); border: 2px solid rgba(255,255,255,0.8); color: #ffffff; width: 44px; height: 40px; border-radius: 12px; transition: all 0.15s ease; margin-left: 4px; flex-shrink: 0; box-shadow: 0 2px 6px rgba(200,96,68,0.2), inset 0 1px 0 rgba(255,255,255,0.35); }
    .th-smv-icon-btn:hover { background: linear-gradient(180deg, #f9bda8 0%, #ea8d74 100%); }
    .th-smv-icon-btn:active { transform: scale(0.93); background: linear-gradient(180deg, #d96a4f 0%, #c25a42 100%); }
    #th-smv-info { display: flex; align-items: center; gap: 4px; color: #245040; font-size: 14px; flex-shrink: 0; }
    #th-smv-goto { width: 52px; height: 38px; padding: 0 6px; border: 2px solid rgba(112,190,160,0.40); border-radius: 10px; background: #ffffff; color: var(--smv-ink); text-align: center; font-size: 14px; -moz-appearance: textfield; box-sizing: border-box; box-shadow: inset 0 1px 2px rgba(40,96,74,0.06); }
    #th-smv-goto:focus { outline: none; border-color: #4fc191; box-shadow: 0 0 0 3px rgba(79,193,145,0.22); }
    #th-smv-goto::-webkit-inner-spin-button, #th-smv-goto::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
    #th-smv-floor-jump { display: flex; align-items: center; gap: 4px; color: #245040; font-size: 14px; flex-shrink: 0; }
    #th-smv-goto-floor { width: 72px; height: 38px; padding: 0 6px; border: 2px solid rgba(112,190,160,0.40); border-radius: 10px; background: #ffffff; color: var(--smv-ink); text-align: center; font-size: 14px; -moz-appearance: textfield; box-sizing: border-box; box-shadow: inset 0 1px 2px rgba(40,96,74,0.06); transition: border-color 0.2s ease, box-shadow 0.2s ease; }
    #th-smv-goto-floor::placeholder { color: #a7c2b7; }
    #th-smv-goto-floor:focus { outline: none; border-color: #4fc191; box-shadow: 0 0 0 3px rgba(79,193,145,0.22); }
    #th-smv-goto-floor::-webkit-inner-spin-button, #th-smv-goto-floor::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
    #th-smv-goto-floor.th-smv-floor-saved { border-color: #35b57f !important; box-shadow: 0 0 0 3px rgba(53,181,127,0.28) !important; }
    #th-smv-goto-floor-btn, #th-smv-goto-latest-btn { height: 36px; padding: 0 10px; white-space: nowrap; }
    ${_smvCot.getStyleCss()}
    @media (max-width: 600px) {
      #th-smv-overlay { padding: 0; align-items: stretch; }
      #th-smv-panel { max-width: 100%; max-height: 100vh; border-radius: 0; border: none; height: 100vh; }
      #th-smv-header { padding: 10px 16px; }
      #th-smv-title { font-size: 14px; }
      #th-smv-gen-timer { min-width: 50px; height: 20px; padding: 0 8px; font-size: 11px; border-radius: 10px; }
      #th-smv-header-actions { gap: 6px; }
      .th-smv-hdr-btn { padding: 6px 10px; font-size: 11px; border-radius: 6px; min-height: 32px; }
      .th-smv-hdr-btn .th-smv-btn-icon { width: 13px; height: 13px; }
      #th-smv-content { padding: 12px 16px; }
      #th-smv-settings-panel { padding: 12px 20px 16px; }
      .th-smv-settings-row { gap: 8px; }
      .th-smv-settings-row > .th-smv-settings-label { flex: 0 0 108px; width: 108px; font-size: 11.5px; }
      #th-smv-bottom { padding: 8px 16px; padding-bottom: max(8px, env(safe-area-inset-bottom)); gap: 6px; }
      .th-smv-nav-btn { width: 44px; height: 40px; border-radius: 10px; }
      .th-smv-icon-btn { width: 44px; height: 40px; border-radius: 10px; }
      #th-smv-goto { width: 56px; height: 40px; font-size: 16px; border-radius: 8px; }
      #th-smv-goto-floor { width: 70px; height: 40px; font-size: 16px; border-radius: 8px; }
      #th-smv-goto-floor-btn, #th-smv-goto-latest-btn { height: 40px; border-radius: 8px; }
      #th-smv-info { font-size: 14px; }
    }
    @media (max-width: 360px) {
      .th-smv-hdr-btn .th-smv-settings-label-text { display: none; }
      .th-smv-hdr-btn { padding: 6px 8px; }
    }`;
  doc.head.appendChild(style);
}

