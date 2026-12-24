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

// Work: opening a card closes the other one on its side, lights its lamp, wire, rail and gear,
// and turns the gears. Projects turn them one way and tools the other.
const gears = { project: document.querySelector('[data-gear="project"]'), tool: document.querySelector('[data-gear="tool"]') };
let kicks = 0;

function turnGears() {
  const angle = window.scrollY * 0.4 + kicks * 90;
  gears.project.style.transform = `rotate(${angle}deg)`;
  gears.tool.style.transform = `rotate(${18 - angle}deg)`; // half a tooth over, so they mesh
}

for (const column of document.querySelectorAll('.col')) {
  const side = column.dataset.side;
  const cards = [...column.querySelectorAll('.card')];
  column.addEventListener('click', (event) => {
    const head = event.target.closest('.card-head');
    if (!head) return;
    const clicked = head.closest('.card');
    const opening = !clicked.classList.contains('is-open');
    for (const card of cards) {
      const open = opening && card === clicked;
      card.classList.toggle('is-open', open);
      card.querySelector('.card-head').setAttribute('aria-expanded', open);
    }
    document.querySelector('.rail-' + side).classList.toggle('is-lit', opening);
    gears[side].classList.toggle('is-lit', opening);
    kicks += side === 'project' ? 1 : -1;
    turnGears();
  });
}
window.addEventListener('scroll', turnGears, { passive: true });
turnGears();
