// Keep all case studies reachable when JavaScript is disabled.
const filters = document.querySelector('.filters');
if (filters) {
  const buttons = [...filters.querySelectorAll('button')];
  const projects = document.querySelectorAll('.grid li');
  const status = filters.querySelector('[role="status"]');

  function showTopic(topic) {
    let count = 0;
    for (const project of projects) {
      project.hidden = topic !== 'all' && project.dataset.topic !== topic;
      if (!project.hidden) count++;
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.value === topic));
    }
    status.textContent = count + ' projects';
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      showTopic(button.value);
      history.replaceState({ topic: button.value }, '');
    });
  }
  showTopic(history.state?.topic || 'all');
  filters.hidden = false;
}

// Tilt the illustration independently so text and hit targets stay still.
const motion = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
for (const area of document.querySelectorAll('.project, figure')) {
  const image = area.querySelector('img');
  area.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType === 'touch') return;
    const rect = area.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    image.style.setProperty('--ry', x * 9 + 'deg');
    image.style.setProperty('--rx', y * -9 + 'deg');
  });
  area.addEventListener('pointerleave', () => {
    image.style.removeProperty('--rx');
    image.style.removeProperty('--ry');
  });
}

// Keep the detailed SVG charts readable on small screens.
const figure = document.querySelector('figure');
if (figure && window.HTMLDialogElement?.prototype.showModal) {
  const expand = document.createElement('button');
  expand.className = 'expand';
  expand.setAttribute('aria-label', 'Enlarge figure');
  expand.setAttribute('aria-haspopup', 'dialog');
  expand.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/></svg>';
  figure.append(expand);

  const viewer = document.createElement('dialog');
  viewer.setAttribute('aria-label', 'Enlarged figure');
  viewer.innerHTML = '<form method="dialog"><button>Close ×</button></form><div tabindex="0" role="region" aria-label="Scrollable figure"></div>';
  viewer.lastElementChild.append(figure.querySelector('img').cloneNode());
  document.body.append(viewer);
  expand.addEventListener('click', () => viewer.showModal());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}
