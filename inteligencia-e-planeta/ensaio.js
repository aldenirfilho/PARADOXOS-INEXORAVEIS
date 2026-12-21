(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
  const percent = value => fmt.format(value) + '%';
  const save = get('poupar');
  const use = get('uso');

  function updateChart() {
    const saving = Number(save.value);
    const growth = Number(use.value);
    // Índice inicial 100. Manter centésimos inteiros evita erros no ponto de equilíbrio.
    const scaled = (100 - saving) * (100 + growth);
    const result = scaled / 100;
    const max = Math.max(100, result);
    get('economia').textContent = percent(saving);
    get('volume').textContent = percent(growth);
    save.setAttribute('aria-valuetext', percent(saving));
    use.setAttribute('aria-valuetext', percent(growth));
    get('valor').textContent = fmt.format(result);
    get('antes').style.width = (10000 / max) + '%';
    get('depois').style.width = (result * 100 / max) + '%';
    document.querySelector('.chart').classList.toggle('less', scaled < 10000);
    const delta = percent(Math.abs(scaled - 10000) / 100);
    get('total').textContent = (scaled === 10000 ? 'Consumo total igual ao inicial' :
      'Consumo total ' + delta + (scaled < 10000 ? ' menor' : ' maior')) +
      ' · ' + fmt.format(result) + ' unidades';
    const threshold = 100 * saving / (100 - saving);
    const limit = 'Ponto de equilíbrio em cerca de ' + percent(threshold) + ' de aumento nas tarefas.';
    get('limite').textContent = saving === 0 ? 'Sem economia por tarefa, qualquer aumento no uso eleva o consumo.' :
      limit + (threshold > Number(use.max) ? ' Esse aumento supera a faixa do simulador.' : '');
  }
  [save, use].forEach(input => input.addEventListener('input', updateChart));
  get('reset').addEventListener('click', () => {
    save.value = save.defaultValue;
    use.value = use.defaultValue;
    updateChart();
  });
  updateChart();
  document.querySelector('.inputs').hidden = false;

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
