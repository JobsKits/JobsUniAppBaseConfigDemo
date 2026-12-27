import { mountScene } from './Scene.js';
import { setupLocale } from './Locale.js';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
let current;
let refreshFilters;
const t = setupLocale(lang => {
  if (current !== lang) {
    mountScene($('#scene'), document.body.dataset.key, lang);
    current = lang;
    refreshFilters?.();
  }
});

const top = $('[data-top]');
const bottom = $('[data-bottom]');
function bounds() {
  const limit = document.documentElement.scrollHeight - innerHeight;
  $('aside').hidden = limit < 2;
  top.disabled = scrollY <= 1;
  bottom.disabled = scrollY >= limit - 1;
}
top.onclick = () => scrollTo(0, 0);
bottom.onclick = () => scrollTo(0, document.documentElement.scrollHeight);
window.addEventListener('scroll', bounds, { passive: true });
window.addEventListener('resize', bounds);
const observer = new ResizeObserver(() => {
  document.documentElement.style.setProperty('--header', $('header').offsetHeight + 'px');
  bounds();
});
observer.observe(document.body);
observer.observe($('header'));
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
bounds();

for (const button of all('[data-copy]')) {
  button.onclick = async () => {
    const code = button.parentElement.querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.firstElementChild.textContent = t('已复制');
      setTimeout(() => { button.firstElementChild.textContent = t('复制'); }, 1300);
    } catch {
      button.parentElement.querySelector('details').open = true;
      getSelection().selectAllChildren(code);
    }
  };
}

const search = $('input[type=search]');
if (search) {
  const categories = all('[data-group]');
  const cards = all('[data-card]');
  const url = new URL(location.href);
  const saved = url.searchParams.get('group');
  let group = categories.some(b => b.dataset.group === saved) ? saved : '全部';
  search.value = url.searchParams.get('q') || '';
  function filter() {
    for (const button of categories) button.setAttribute('aria-pressed', button.dataset.group === group);
    const q = search.value.trim().toLowerCase();
    for (const card of cards) {
      card.hidden = (group !== '全部' && card.dataset.card !== group)
        || !(card.textContent + card.href).toLowerCase().includes(q);
    }
    $('#empty').hidden = cards.some(card => !card.hidden);
    const next = new URL(location.href);
    for (const [key, value] of [['q', q], ['group', group === '全部' ? '' : group]]) {
      if (value) next.searchParams.set(key, value);
      else next.searchParams.delete(key);
    }
    // file 查询参数在部分浏览器不可写，直接保留页面的筛选状态。
    if (location.protocol !== 'file:') history.replaceState(null, '', next);
  }
  for (const button of categories) button.onclick = () => { group = button.dataset.group; filter(); };
  refreshFilters = filter;
  search.oninput = filter;
  filter();
}

for (const chart of all('.diagram')) {
  const view = chart.querySelector('.viewport');
  const svg = view.querySelector('svg');
  let x = 0, y = 0, scale = 1;
  function zoom(factor, dx = 0, dy = 0) {
    const clamp = (n, max) => Math.max(-max, Math.min(max, n));
    scale = Math.max(1, Math.min(8, scale * factor));
    x = clamp(x + dx, (scale - 1) * view.clientWidth / 2);
    y = clamp(y + dy, (scale - 1) * view.clientHeight / 2);
    svg.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
    chart.querySelector('output').textContent = Math.round(scale * 100) + '%';
  }
  chart.querySelector('[data-plus]').onclick = () => zoom(1.3);
  chart.querySelector('[data-minus]').onclick = () => zoom(1 / 1.3);
  chart.querySelector('[data-reset]').onclick = () => zoom(0);
  view.onkeydown = event => {
    const step = { '+': [1.3], '=': [1.3], '-': [1/1.3], '0': [0],
      ArrowLeft: [1, -28], ArrowRight: [1, 28], ArrowUp: [1, 0, -28], ArrowDown: [1, 0, 28] }[event.key];
    if (step) { event.preventDefault(); zoom(...step); }
  };
  view.addEventListener('wheel', event => {
    event.preventDefault();
    zoom(Math.exp(-event.deltaY * .002));
  }, { passive: false });
  const pointers = new Map();
  function distance() {
    const [a, b] = pointers.values();
    return b ? Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) : 0;
  }
  view.onpointerdown = event => {
    if (event.button === 1) event.preventDefault();
    view.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
  };
  view.onpointermove = event => {
    const p = pointers.get(event.pointerId);
    if (!p) return;
    const d = distance();
    pointers.set(event.pointerId, event);
    const dx = event.clientX - p.clientX, dy = event.clientY - p.clientY;
    if (d) zoom(distance() / d, dx / 2, dy / 2);
    else if (event.buttons === 4) zoom(Math.exp(-dy / 110));
    else zoom(1, dx, dy);
  };
  view.onlostpointercapture = event => pointers.delete(event.pointerId);
}
