(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const primary = get('digital');
  const extra = get('extra');
  function updateChart() {
    const digital = Number(primary.value);
    const left = 100 - digital;
    extra.max = String(left);
    extra.value = String(Math.min(left, Number(extra.value)));
    extra.disabled = !left;
    const added = Number(extra.value);
    const missing = left - added;
    for (const [id,n] of Object.entries({digit:digital,vd:digital,mais:added,va:added,vs:missing})) {
      get(id).textContent = String(n);
    }
    get('via1').style.width = digital + '%';
    get('via2').style.width = added + '%';
    get('sem').style.width = missing + '%';
    get('disponiveis').textContent = !left ? 'Todos já receberam pelo canal digital.' :
      left === 1 ? 'Resta um domicílio para a segunda via.' : 'Até ' + left + ' domicílios ainda podem receber o aviso.';
    get('total').textContent = 'Alcance de ' + (digital + added) + ' em 100. ' + (missing === 0 ? 'Todos receberam o aviso.' : missing === 1 ? 'Falta um domicílio.' : 'Faltam ' + missing + ' domicílios.');
  }
  primary.addEventListener('input',updateChart);
  extra.addEventListener('input',updateChart);
  get('queda').addEventListener('click', () => { primary.value = '0'; updateChart(); });
  get('reset').addEventListener('click', () => {
    primary.value = primary.defaultValue;
    extra.max = '35';
    extra.value = extra.defaultValue;
    updateChart();
  });
  document.querySelector('.inputs').hidden = false;
  updateChart();

  const items = Array.from(document.querySelectorAll('.case'));
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const visible = () => items.filter(item => !item.hidden);
  const expanded = () => visible().every(item => item.open);
  function updateToggle() {
    get('expand').textContent = expanded() ? 'Fechar todos' : 'Abrir todos';
  }
  function filter(topic) {
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === topic)));
    items.forEach(item => { item.hidden = topic !== 'all' && topic !== item.dataset.topic; });
    get('count').textContent = visible().length + ' de ' + items.length + ' paradoxos';
    updateToggle();
  }
  filters.forEach(b => b.addEventListener('click', () => filter(b.dataset.filter)));
  items.forEach(item => item.addEventListener('toggle', updateToggle));
  get('expand').addEventListener('click', () => {
    const open = !expanded();
    visible().forEach(item => { item.open = open; });
    updateToggle();
  });
  get('tools').hidden = false;

  function revealLink() {
    const target = get(location.hash.slice(1));
    if (!items.includes(target)) return;
    if (target.hidden) filter('all');
    target.open = true;
    target.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('hashchange', revealLink);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    if (a.hash === location.hash) revealLink();
  }));
  revealLink();

  const bigger = get('ampliar');
  bigger.hidden = false;
  bigger.addEventListener('click', () => {
    const active = document.documentElement.classList.toggle('grande');
    bigger.setAttribute('aria-pressed', String(active));
    bigger.textContent = active ? 'Texto normal' : 'Texto maior';
  });

  // Imprimir o ensaio completo, sem perder a seleção de leitura ao retornar.
  let state = null;
  window.addEventListener('beforeprint', () => {
    if (state) return;
    state = Array.from(document.querySelectorAll('details'), d => [d, d.open, d.hidden]);
    state.forEach(([d]) => { d.open = true; d.hidden = false; });
  });
  window.addEventListener('afterprint', () => {
    if (!state) return;
    state.forEach(([d, open, hidden]) => { d.open = open; d.hidden = hidden; });
    state = null;
    updateToggle();
  });
})();
