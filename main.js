const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Zarobenqo mark: draw-in, sheen, tilt toward the cursor
const mark = document.getElementById('mark');
const area = mark.closest('li');
const MOTION = ['--g-x', '--g-y', '--h-x', '--h-y', '--tilt-x', '--tilt-y', '--mx', '--my'];

function sweep() {
  mark.classList.remove('sweep');
  void mark.offsetWidth;
  mark.classList.add('sweep');
}

if (!reduceMotion) {
  mark.classList.add('intro');
  setTimeout(sweep, 2100);

  area.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') sweep();
  });

  // one write per frame; the box comes from offset geometry so the tilt can't skew it
  let pointer = null;
  const track = () => {
    const { clientX, clientY } = pointer;
    pointer = null;
    const parent = mark.offsetParent.getBoundingClientRect();
    const left = parent.left + mark.offsetParent.clientLeft + mark.offsetLeft;
    const top = parent.top + mark.offsetParent.clientTop + mark.offsetTop;
    const x = Math.max(-1, Math.min(1, ((clientX - left) / mark.offsetWidth - 0.5) * 1.4));
    const y = Math.max(-1, Math.min(1, ((clientY - top) / mark.offsetHeight - 0.5) * 1.4));
    mark.classList.add('is-tracking');
    mark.style.setProperty('--g-x', `${(x * 1.6).toFixed(2)}px`);
    mark.style.setProperty('--g-y', `${(y * 1.6).toFixed(2)}px`);
    mark.style.setProperty('--h-x', `${(-x * 0.8).toFixed(2)}px`);
    mark.style.setProperty('--h-y', `${(-y * 0.8).toFixed(2)}px`);
    mark.style.setProperty('--tilt-x', `${(-y * 9).toFixed(2)}deg`);
    mark.style.setProperty('--tilt-y', `${(x * 9).toFixed(2)}deg`);
    mark.style.setProperty('--mx', `${(50 + x * 40).toFixed(1)}%`);
    mark.style.setProperty('--my', `${(50 + y * 40).toFixed(1)}%`);
  };

  area.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!pointer) requestAnimationFrame(() => pointer && track());
    pointer = e;
  });

  area.addEventListener('pointerleave', () => {
    pointer = null;
    mark.classList.remove('is-tracking');
    for (const name of MOTION) mark.style.removeProperty(name);
  });
}

// Discord and Yapin.gg have no public profile URL, so the entry copies the handle
// feedback replaces the service name, so the handle never moves
for (const button of document.querySelectorAll('[data-copy]')) {
  const label = button.querySelector('small');
  const service = label.textContent;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      label.textContent = 'Copied';
    } catch {
      label.textContent = 'Copy failed';
    }
    button.classList.add('is-copied');
    clearTimeout(button.reset);
    button.reset = setTimeout(() => {
      label.textContent = service;
      button.classList.remove('is-copied');
    }, 1600);
  });
}
