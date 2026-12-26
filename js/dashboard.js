const cards = [...document.querySelectorAll('.card')];
const filters = document.querySelectorAll('[data-filter]');
const search = document.querySelector('#search');
const collapse = document.querySelector('#collapse');
const toast = document.querySelector('#copyToast');
let category = 'all';
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('sysadmin_starred'))); } catch {}

function filter() {
  const terms = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  for (const button of filters) button.setAttribute('aria-pressed', button.dataset.filter === category);
  for (const card of cards) {
    const match = category === 'all' || card.dataset.cat === category ||
      (category === 'everyday' && card.dataset.everyday) || (category === 'starred' && saved.has(card.id));
    card.hidden = !match || !terms.every(term => card.dataset.search.includes(term));
  }
  document.querySelector('#empty').hidden = cards.some(c => !c.hidden);
  document.querySelector('#starredCount').textContent = saved.size;
}

function expand(card, open) {
  card.querySelector('.card-body').hidden = !open;
  card.querySelector('.toggle').setAttribute('aria-expanded',open);
}

cards.forEach(card => {
  const title = card.querySelector('.card-title');
  const group = document.querySelector('[data-filter="' + card.dataset.cat + '"]');
  card.dataset.search = (group.textContent + ' ' + card.textContent).toLowerCase();
  const button = document.createElement('button');
  button.className = 'toggle';
  button.textContent = title.textContent.trim().replace(/^🔥\s*/, '');
  button.onclick = () => expand(card, button.getAttribute('aria-expanded') !== 'true');
  const star = document.createElement('button');
  star.textContent = '★';
  star.title = 'Bookmark ' + button.textContent;
  star.setAttribute('aria-label',star.title);
  star.setAttribute('aria-pressed',saved.has(card.id));
  star.onclick = () => {
    if (saved.has(card.id)) saved.delete(card.id);
    else saved.add(card.id);
    star.setAttribute('aria-pressed',saved.has(card.id));
    try { localStorage.setItem('sysadmin_starred',JSON.stringify([...saved])); } catch {}
    filter();
  };
  title.replaceChildren(button,star);
  expand(card,true);
});
filters.forEach(button => button.onclick = () => {
  category = button.dataset.filter;
  filter();
});
search.oninput = filter;
collapse.onclick = () => {
  const open = collapse.textContent.trim() === 'Expand all';
  cards.forEach(card => expand(card,open));
  collapse.textContent = open ? 'Collapse all' : 'Expand all';
};
let timer;
toast.setAttribute('role','status');
toast.textContent = '';
const columns=document.querySelector('#columns');
columns.querySelectorAll('.cmd-cell,pre').forEach(cell=>{
  cell.tabIndex=0;
  cell.setAttribute('role','button');
  cell.setAttribute('aria-label','Copy '+cell.innerText.trim());
});
columns.addEventListener('keydown',event=>{
  if(event.target.matches('.cmd-cell,pre') && ['Enter',' '].includes(event.key)){
    event.preventDefault();
    event.target.click();
  }
});
columns.onclick = async event => {
  const cell = event.target.closest('.cmd-cell,pre');
  if (!cell) return;
  try {
    await navigator.clipboard.writeText(cell.innerText.trim());
    toast.textContent = 'Copied command';
  } catch {
    toast.textContent = 'Select the command to copy it manually';
  }
  clearTimeout(timer);
  timer = setTimeout(() => toast.textContent = '',1800);
};
filter();

// Keep DOM order for keyboard navigation. Short cards release their space
// independently instead of leaving a gap beneath each row's tallest card.
const density = document.querySelector('#density');
const fullscreen = document.querySelector('#fullscreen');
if ('ResizeObserver' in window) {
  const sizes = new ResizeObserver(entries => {
    const gap = parseFloat(getComputedStyle(columns).columnGap);
    for (const entry of entries) {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
      if (height) entry.target.style.gridRowEnd = 'span ' + Math.ceil((height + gap) / 4);
    }
  });
  cards.forEach(card => sizes.observe(card));
} else {
  columns.style.gridAutoRows = 'auto';
  columns.style.rowGap = '8px';
}

function setCompact(compact) {
  document.body.classList.toggle('wide', !compact);
  density.setAttribute('aria-pressed', String(compact));
}
try { setCompact(localStorage.getItem('sysadmin_layout_v2') === 'compact'); } catch {}
density.onclick = () => {
  const compact = density.getAttribute('aria-pressed') !== 'true';
  setCompact(compact);
  try { localStorage.setItem('sysadmin_layout_v2', compact ? 'compact' : 'wide'); } catch {}
};

function focusMode(on) {
  document.body.classList.toggle('focus-mode',on);
  fullscreen.textContent = on ? 'Exit full screen' : 'Full screen';
}
document.addEventListener('fullscreenchange', () => focusMode(Boolean(document.fullscreenElement)));
fullscreen.onclick = async () => {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (document.body.classList.contains('focus-mode')) return focusMode(false);
  try { await document.documentElement.requestFullscreen(); }
  catch { focusMode(true); } // Embedded browsers may only allow in-page expansion.
};
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.fullscreenElement) focusMode(false);
});
