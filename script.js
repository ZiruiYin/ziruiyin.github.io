// Pages: the address (#about, #publications, #more) decides which one shows, so links and Back work.
const views = [...document.querySelectorAll('.view')];
const tabs = [...document.querySelectorAll('.tab')];

function showView() {
  const wanted = location.hash.slice(1);
  const id = views.some((view) => view.id === wanted) ? wanted : 'about';
  for (const view of views) view.hidden = view.id !== id;
  for (const tab of tabs) {
    if (tab.hash === '#' + id) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', () => {
  showView();
  window.scrollTo(0, 0);
});
showView();

// Work: opening a card closes any other one, lights its lamp, wire, rail and gear, and slides the
// gears toward the other side to give it room. Projects turn the gears one way and tools the other.
const bench = document.querySelector('.bench-grid');
const cards = [...bench.querySelectorAll('.card')];
const gears = { project: document.querySelector('[data-gear="project"]'), tool: document.querySelector('[data-gear="tool"]') };
let kicks = 0;

function turnGears() {
  const angle = window.scrollY * 0.4 + kicks * 90;
  gears.project.style.transform = `rotate(${angle}deg)`;
  gears.tool.style.transform = `rotate(${18 - angle}deg)`; // half a tooth over, so they mesh
}

// While cards above it open and close, the clicked one stays where it is on the screen.
let following = 0;
function keepInPlace(head) {
  const top = head.getBoundingClientRect().top;
  const end = performance.now() + 550;
  cancelAnimationFrame(following);
  const follow = () => {
    const drift = head.getBoundingClientRect().top - top;
    if (Math.abs(drift) >= 1) window.scrollBy(0, drift);
    if (performance.now() < end) following = requestAnimationFrame(follow);
  };
  following = requestAnimationFrame(follow);
}
for (const type of ['wheel', 'touchstart', 'keydown']) {
  window.addEventListener(type, () => cancelAnimationFrame(following), { passive: true });
}

bench.addEventListener('click', (event) => {
  const head = event.target.closest('.card-head');
  if (!head) return;
  const clicked = head.closest('.card');
  const side = clicked.closest('.col').dataset.side;
  const opening = !clicked.classList.contains('is-open');
  keepInPlace(head);
  for (const card of cards) {
    const open = opening && card === clicked;
    card.classList.toggle('is-open', open);
    card.querySelector('.card-head').setAttribute('aria-expanded', open);
  }
  if (opening) bench.dataset.open = side;
  else delete bench.dataset.open;
  for (const name of ['project', 'tool']) {
    const lit = opening && name === side;
    document.querySelector('.rail-' + name).classList.toggle('is-lit', lit);
    gears[name].classList.toggle('is-lit', lit);
  }
  kicks += side === 'project' ? 1 : -1;
  turnGears();
});
window.addEventListener('scroll', turnGears, { passive: true });
turnGears();

// Demos: a still picture until it is in view, then the GIF from its first step. Out of view, it stops.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const watcher = new IntersectionObserver((entries) => {
    for (const { target: img, intersectionRatio: shown } of entries) {
      const playing = img.getAttribute('src') === img.dataset.gif;
      if (shown >= 0.5 && !playing) {
        img.dataset.still = img.getAttribute('src');
        img.src = img.dataset.gif;
      } else if (shown === 0 && playing) {
        img.src = img.dataset.still;
      }
    }
  }, { threshold: [0, 0.5] });
  for (const img of document.querySelectorAll('.demo img')) watcher.observe(img);
}
