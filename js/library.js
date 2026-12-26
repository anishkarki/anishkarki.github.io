const list = document.querySelector('[data-library]');
const reader = document.querySelector('[data-reader]');
const kind = list?.dataset.library || reader.dataset.reader;
const params = new URLSearchParams(location.search);

function element(tag, text, parent, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  parent.append(node);
  return node;
}

async function load(path) {
  const response = await fetch(path, {cache: 'no-cache'});
  if (!response.ok) throw new Error('Missing document');
  return response;
}

const formats = {posts:'Writing', lessons:'Lesson', sheets:'Cheatsheet'};
function readSetting(key, fallback) {
  try { return JSON.parse(localStorage.getItem('ak:'+key)) ?? fallback; }
  catch { return fallback; }
}
function writeSetting(key, value) {
  try { localStorage.setItem('ak:'+key,JSON.stringify(value)); return true; }
  catch { return false; }
}
const saved = new Set(readSetting('saved',[]));
async function catalogue(kind) {
  if (kind === 'all') {
    const groups = await Promise.all(Object.keys(formats).map(catalogue));
    return groups.flat();
  }
  const paths = {posts:'posts.json', lessons:'lesson-data.json', sheets:'cheatsheets.json'};
  const data = await (await load(paths[kind])).json();
  if (kind === 'lessons') {
    return Object.entries(data).flatMap(([key, course]) =>
      course.chapters.filter(c => c.published !== false).map(c => ({
        ...c, kind, category:course.title, key,
        path:'lessons/' + key + '/' + c.file,
        href:'lesson-viewer.html?' + new URLSearchParams({course:key, file:c.file})
      })));
  }
  return data.map(item => ({
    ...item, kind, path:item.file,
    title:item.title.replace(/^🧠 /,'').replace(': Complete Guide',''),
    href:item.url || (kind === 'posts'
      ? 'post.html?file=' + encodeURIComponent(item.file)
      : 'cheatsheet-viewer.html?id=' + item.id)
  }));
}

function renderList(items) {
  const search = document.querySelector('input');
  const shelf = document.querySelector('.shelf');
  const last = items.find(item=>item.href===readSetting('last',''));
  if (shelf && last) {
    shelf.hidden=false;
    shelf.querySelector('a').href=last.href;
    shelf.querySelector('a').textContent=last.title+' →';
  }
  const onlySaved=element('button','Saved',search.parentElement);
  onlySaved.setAttribute('aria-pressed',params.get('saved')==='1');
  search.value=params.get('q')||'';
  onlySaved.onclick=()=>{
    onlySaved.setAttribute('aria-pressed',onlySaved.getAttribute('aria-pressed')!=='true');
    filter();
  };
  function filter() {
    list.replaceChildren();
    const query = search.value.trim().toLowerCase();
    const bookmarked=onlySaved.getAttribute('aria-pressed')==='true';
    query ? params.set('q',search.value) : params.delete('q');
    bookmarked ? params.set('saved','1') : params.delete('saved');
    const suffix=params.toString();
    history.replaceState(null,'',location.pathname+(suffix?'?'+suffix:''));
    const matches = items.filter(item=>{
      if(bookmarked&&!saved.has(item.href)) return false;
      const text=[item.title,item.category,item.description,item.tags,item.excerpt,formats[item.kind]].join(' ').toLowerCase();
      return query.split(/\s+/).every(word=>text.includes(word));
    });
    document.querySelector('output').textContent = matches.length + ' of ' + items.length;
    if (!matches.length) element('p',bookmarked&&!query?'No saved reads here yet. Open a lesson, article or cheatsheet and select Save.':'No matches. Try a shorter search.',list);
    let group, course;
    for (const item of matches) {
      if (kind==='lessons' && item.key && item.key !== course) {
        course = item.key;
        group = element('details','',list);
        group.open = bookmarked || !!query || matchMedia("(min-width: 1150px)").matches;
        const count = matches.filter(m => m.key === course).length;
        element('summary',item.category + ' · ' + count,group);
        group = element("div", "", group, "chapters");
      }
      const row = element('a','',group || list,'entry');
      row.href = item.href;
      element('small',kind==='all' ? formats[item.kind]+' · '+item.category : item.key ? item.duration : item.category,row);
      element('b',item.title,row);
      element('span','↗',row).ariaHidden = 'true';
    }
  }
  search.oninput = filter;
  window.addEventListener('pageshow', event=>{
    if(!event.persisted)return;
    saved.clear();
    readSetting('saved',[]).forEach(item=>saved.add(item));
    filter();
  });
  filter();
}

function copyButton(parent, label, content) {
  const button = element('button',label,parent);
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(content());
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select text to copy';
    }
    setTimeout(() => button.textContent = label, 2200);
  };
}

async function renderReader(items) {
  const item = items.find(x => kind === 'sheets' ? String(x.id) === params.get('id')
    : x.file === params.get('file') && (!x.key || x.key === params.get('course')));
  if (!item) throw new Error('Unknown document');
  if (item.url) return location.replace(item.url);
  const markdown = (await (await load(item.path)).text()).replace(/^---\r?\n[\s\S]*?\n---\s*/, '');
  if (!markdown.trim()) throw new Error("Empty document");
  reader.replaceChildren();
  document.title = item.title + ' | Anish Karki';
  element('h1',item.title,reader);
  const controls = element('div','',reader,'tools');
  element('small',item.category,controls);
  const layout = element('div','',reader,'reading');
  const aside = element('aside','',layout,'outline');
  const article = element('div','',layout,'prose');
  article.innerHTML = DOMPurify.sanitize(marked.parse(markdown), {USE_PROFILES:{html:true}});
  article.querySelectorAll('img').forEach(img => {
    if (img.getAttribute('src') === 'VCN.png') img.src = 'Posts/NetworkingCloud/VCN.png';
  });
  if (article.firstElementChild?.matches('h1')) article.firstElementChild.remove();
  article.querySelectorAll('h1').forEach(h => h.replaceWith(element('h2', h.textContent, document.createDocumentFragment())));
  const headings = article.querySelectorAll('h2');
  if (headings.length) element('small','On this page',aside);
  article.querySelectorAll('h2,h3,h4').forEach((heading, i) => {
    const base = heading.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replace(/ /g,'-');
    heading.id = base && !document.getElementById(base) ? base : 'heading-' + i;
    if (heading.matches('h2')) element('a',heading.textContent,aside).href = '#' + heading.id;
  });
  if (item.key) {
    element('small','Chapters',aside);
    items.filter(x => x.key === item.key).forEach(x => {
      const link = element('a',x.title,aside);
      link.href = x.href;
      if (x === item) link.setAttribute('aria-current','page');
    });
  }
  if (!aside.children.length) aside.hidden = true;
  writeSetting('last',item.href);
  const bookmark=element('button','',controls);
  function bookmarkLabel(){
    const on=saved.has(item.href);
    bookmark.textContent=on?'Saved ✓':'Save';
    bookmark.setAttribute('aria-pressed',on);
  }
  bookmarkLabel();
  bookmark.onclick=()=>{
    if(saved.has(item.href))saved.delete(item.href);else saved.add(item.href);
    if(!writeSetting('saved',[...saved])){bookmark.textContent='Storage unavailable';return}
    bookmarkLabel();
  };
  if('IntersectionObserver' in window){
    const sections=[...headings];
    const tracker=new IntersectionObserver(()=>{
      const active=sections.filter(h=>h.getBoundingClientRect().top<=innerHeight*.3).pop()||sections[0];
      aside.querySelectorAll('a[href^="#"]').forEach(a=>{
        if(a.getAttribute('href')==='#'+active.id)a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    },{rootMargin:'0px 0px -70% 0px'});
    sections.forEach(h=>tracker.observe(h));
  }
  copyButton(controls,'Copy Markdown',() => markdown);
  element('button','Print',controls).onclick = () => window.print();
  article.querySelectorAll('pre').forEach(pre => {
    const text = pre.textContent;
    const bar = document.createElement('div');
    bar.className = 'codebar';
    pre.before(bar);
    copyButton(bar,'Copy code',() => text);
  });
  const related = items.filter(x => x.key === item.key);
  const next = related[related.indexOf(item)+1];
  if (next) element('a','Next · ' + next.title + ' →',article,'next').href = next.href;
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

catalogue(kind).then(list ? renderList : renderReader).catch(() => {
  (list || reader).textContent = 'This content is unavailable. Check the address or return to the library.';
});
