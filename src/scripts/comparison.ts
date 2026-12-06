export function initComparison() {
  const comparison = document.querySelector<HTMLElement>('[data-comparison]');
  const range = comparison?.querySelector('input');
  if (!comparison || !range) return;

  const update = () => {
    comparison.style.setProperty('--position', `${range.value}%`);
    range.setAttribute('aria-valuetext', `Przed: ${range.value}%, po: ${100 - range.valueAsNumber}%`);
  };

  range.hidden = false;
  range.addEventListener('input', update);
  update();
}
