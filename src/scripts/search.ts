import type { SearchHit } from '../search/engine';
import type { Locale } from '../i18n/locales';

const dialog = document.querySelector<HTMLDialogElement>('[data-search-dialog]')!;
const input = dialog.querySelector<HTMLInputElement>('input')!;
const results = dialog.querySelector<HTMLUListElement>('[data-search-results]')!;
const status = dialog.querySelector<HTMLElement>('[data-search-status]')!;
const help = dialog.querySelector<HTMLElement>('[data-search-help]')!;
const lang = document.documentElement.lang as Locale;
const labels = dialog.dataset as Record<string, string>;

let search: ((query: string) => SearchHit[]) | null = null;

// The index and engine load on first use, so pages stay light for people who never search.
async function load() {
  const [{ createSearch }, docs] = await Promise.all([
    import('../search/engine'),
    fetch(`/search-index.${lang}.json`).then((r) => r.json()),
  ]);
  search = createSearch(docs, lang);
}

/** Crops a part's drawing to its own shape, which is only measurable once it is on screen. */
function fitArt(item: HTMLElement) {
  item.querySelectorAll<SVGSVGElement>('svg[data-fit]').forEach((svg) => {
    const box = svg.getBBox();
    const pad = Math.max(box.width, box.height) * 0.08;
    svg.setAttribute('viewBox', `${box.x - pad} ${box.y - pad} ${box.width + pad * 2} ${box.height + pad * 2}`);
  });
}

function row(hit: SearchHit) {
  const li = document.createElement('li');
  const link = Object.assign(document.createElement('a'), { href: hit.href });
  const art = document.createElement('span');
  art.className = 'search-art';
  art.innerHTML = hit.art; // Generated at build time from our own drawings.
  const text = document.createElement('span');
  text.className = 'search-text';
  const add = (tag: string, className: string, value: string) =>
    text.append(Object.assign(document.createElement(tag), { className, textContent: value }));
  add('span', 'search-kind', labels[hit.kind]!);
  add('strong', 'search-name', hit.name);
  add('span', 'search-summary', hit.summary);
  if (hit.matchedAlias) add('span', 'search-alias', `${labels.alsoCalled}: ${hit.matchedAlias}`);
  link.append(art, text);
  li.append(link);
  return li;
}

function render() {
  const query = input.value.trim();
  help.hidden = query !== '';
  if (!query || !search) {
    results.replaceChildren();
    status.textContent = '';
    return;
  }
  const hits = search(query);
  results.replaceChildren(...hits.map(row));
  results.querySelectorAll('li').forEach(fitArt);
  status.textContent =
    hits.length === 0
      ? labels.none!
      : hits.length === 1
        ? labels.one!
        : labels.many!.replace('{n}', String(hits.length));
}

function open() {
  if (dialog.open) return;
  // Sits just below the header, or at the top of the screen once the header has scrolled away.
  const bottom = document.querySelector('.site-header')!.getBoundingClientRect().bottom;
  dialog.style.setProperty('--search-top', `${Math.max(8, Math.round(bottom))}px`);
  dialog.showModal();
  input.select();
  if (!search) void load().then(render);
}

document.querySelectorAll<HTMLButtonElement>('[data-search-open]').forEach((opener) => {
  opener.hidden = false;
  opener.addEventListener('click', open);
});
input.addEventListener('input', render);
// Browsers make Escape clear a search field first. Here it should always close.
input.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
  }
});
dialog.querySelector('[data-search-close]')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.querySelector('form')!.addEventListener('submit', (event) => {
  event.preventDefault();
  results.querySelector('a')?.click();
});
dialog.querySelectorAll<HTMLButtonElement>('[data-search-example]').forEach((button) => {
  button.addEventListener('click', () => {
    input.value = button.textContent!.trim();
    render();
    input.focus();
  });
});

// Arrow keys move between the input and the results.
dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const links = [...results.querySelectorAll('a')];
  if (!links.length) return;
  event.preventDefault();
  const stops = [input, ...links];
  const here = stops.indexOf(document.activeElement as HTMLInputElement & HTMLAnchorElement);
  const next = event.key === 'ArrowDown' ? Math.min(here + 1, stops.length - 1) : Math.max(here - 1, 0);
  stops[next]!.focus();
});

// "/" and Ctrl or Cmd+K open search, unless the person is already typing somewhere.
document.addEventListener('keydown', (event) => {
  const target = event.target as HTMLElement;
  const typing = target.matches('input, textarea, select, [contenteditable]');
  const shortcut =
    (event.key === '/' && !typing) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey));
  if (shortcut) {
    event.preventDefault();
    open();
  }
});
