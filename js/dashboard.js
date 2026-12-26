const cards = [...document.querySelectorAll('.card')];
const filters = document.querySelectorAll('[data-filter]');
const search = document.querySelector('#search');
const collapse = document.querySelector('#collapse');
const toast = document.querySelector('#copyToast');
let category = 'everyday';
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('sysadmin_starred'))); } catch {}

function filter() {
  const query = search.value.trim().toLowerCase();
  for (const button of filters) button.setAttribute('aria-pressed', button.dataset.filter === category);
  for (const card of cards) {
    const match = category === 'all' || card.dataset.cat === category ||
      (category === 'everyday' && card.dataset.everyday) || (category === 'starred' && saved.has(card.id));
    card.hidden = !match || !card.dataset.search.includes(query);
  }
  document.querySelector('#empty').hidden = cards.some(c => !c.hidden);
  document.querySelector('#starredCount').textContent = saved.size;
}

function expand(card, open) {
  card.querySelector('.card-body').hidden = !open;
  card.querySelector('.toggle').setAttribute('aria-expanded',open);
}

cards.forEach((card, index) => {
  card.id ||= 'sys-card-' + index;
  const title = card.querySelector('.card-title');
  const type = title.classList[1];
  card.dataset.cat ||= ({awk:'text',sed:'text',grep:'text',vim:'editor',tmux:'editor'})[type] || 'shell';
  card.dataset.search = (card.textContent + ' ' + card.dataset.search).toLowerCase();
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
search.oninput = () => {
  category = 'all';
  filter();
};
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
