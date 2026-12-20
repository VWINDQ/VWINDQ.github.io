const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  root.dataset.theme = theme;
  themeColor.content = theme === 'dark' ? '#171827' : '#f6f7fb';
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}

try {
  setTheme(localStorage.getItem('poom-theme') === 'dark' ? 'dark' : 'light');
} catch {
  setTheme('light');
}

themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try {
    localStorage.setItem('poom-theme', theme);
  } catch {
    // The current page still uses the selected theme when storage is unavailable.
  }
});

const emailLink = document.querySelector('.contact-button');
const copyEmail = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');

if (navigator.clipboard) {
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailLink.getAttribute('href').slice('mailto:'.length));
      copyEmail.textContent = 'Email copied';
      copyStatus.textContent = 'Email address copied to the clipboard.';
    } catch {
      copyEmail.textContent = 'Copy failed';
      copyStatus.textContent = 'Use the Email me link to open your email app.';
    }
  });
}

const imageDialog = document.querySelector('.image-dialog');
const previewImage = imageDialog.querySelector('img');
const imageCaption = imageDialog.querySelector('figcaption');

document.querySelectorAll('[data-preview]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !imageDialog.showModal) return;
    event.preventDefault();
    const caption = link.dataset.caption || link.querySelector('img').alt;
    previewImage.alt = caption;
    previewImage.src = link.href;
    imageCaption.textContent = caption;
    imageDialog.showModal();
  });
});

imageDialog.querySelector('.dialog-close').addEventListener('click', () => imageDialog.close());
imageDialog.addEventListener('click', event => {
  if (event.target === imageDialog) imageDialog.close();
});
imageDialog.addEventListener('close', () => previewImage.removeAttribute('src'));

const commandDialog = document.querySelector('.command-dialog');
const commandInput = commandDialog.querySelector('input');
const commandLinks = [...commandDialog.querySelectorAll('nav a')];

function filterCommands() {
  const query = commandInput.value.trim().toLowerCase();
  commandLinks.forEach(link => {
    link.hidden = !link.textContent.toLowerCase().includes(query);
  });
  commandDialog.querySelector('.command-empty').hidden = commandLinks.some(link => !link.hidden);
}

document.addEventListener('keydown', event => {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
  if (!commandDialog.showModal || imageDialog.open) return;
  event.preventDefault();
  if (commandDialog.open) {
    commandDialog.close();
    return;
  }
  commandInput.value = '';
  filterCommands();
  commandDialog.showModal();
});

commandDialog.querySelector('.command-close').addEventListener('click', () => commandDialog.close());
commandInput.addEventListener('input', filterCommands);
commandLinks.forEach(link => link.addEventListener('click', () => commandDialog.close()));
commandDialog.addEventListener('keydown', event => {
  const links = commandLinks.filter(link => !link.hidden);
  if (!links.length) return;
  if (event.key === 'Enter' && event.target === commandInput) {
    event.preventDefault();
    links[0].click();
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const current = links.indexOf(document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = current < 0 && step < 0 ? links.length - 1 : (current + step + links.length) % links.length;
    links[next].focus();
  }
});

const graph = document.querySelector('.graph-demo');
const graphNodes = [...graph.querySelectorAll('[data-node]')];
const graphButtons = [...graph.querySelectorAll('[data-algorithm]')];
const graphStatus = graph.querySelector('.graph-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let graphTimers = [];

function clearGraphTimers() {
  graphTimers.forEach(window.clearTimeout);
  graphTimers = [];
}
const edges = { A: [['B', 2], ['C', 4]], B: [['A', 2], ['D', 3], ['E', 5]], C: [['A', 4], ['E', 1]], D: [['B', 3], ['F', 4]], E: [['B', 5], ['C', 1], ['F', 2]], F: [['D', 4], ['E', 2]] };
function traversal(kind) {
  if (kind === 'dijkstra') {
    const distances = Object.fromEntries(Object.keys(edges).map(key => [key, Infinity]));
    const visited = new Set();
    const order = [];
    distances.A = 0;
    while (visited.size < Object.keys(edges).length) {
      const next = Object.keys(edges).filter(key => !visited.has(key)).sort((a, b) => distances[a] - distances[b] || a.localeCompare(b))[0];
      visited.add(next); order.push(next);
      edges[next].forEach(([neighbor, weight]) => { distances[neighbor] = Math.min(distances[neighbor], distances[next] + weight); });
    }
    return order;
  }
  const frontier = ['A']; const seen = new Set(); const order = [];
  while (frontier.length) {
    const next = kind === 'dfs' ? frontier.pop() : frontier.shift();
    if (seen.has(next)) continue;
    seen.add(next); order.push(next);
    const neighbors = edges[next].map(([node]) => node).filter(node => !seen.has(node));
    frontier.push(...(kind === 'dfs' ? neighbors.reverse() : neighbors));
  }
  return order;
}

graphButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
graph.addEventListener('click', event => {
  const button = event.target.closest('[data-algorithm]');
  if (!button) return;
  clearGraphTimers();
  graphButtons.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
  graphNodes.forEach(node => node.classList.remove('visited'));
  const order = traversal(button.dataset.algorithm);
  graphStatus.textContent = `${button.textContent} visit order: ${order.join(' → ')}`;

  order.forEach((label, index) => {
    const node = graphNodes.find(item => item.dataset.node === label);
    const visit = () => node.classList.add('visited');
    if (reducedMotion.matches) visit();
    else graphTimers.push(window.setTimeout(visit, index * 220));
  });
});
