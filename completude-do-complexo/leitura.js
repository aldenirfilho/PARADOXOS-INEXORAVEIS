const tamanho = document.querySelector('#ampliar');
const controle = document.querySelector('.controle');
const itens = document.querySelectorAll('#perguntas input[type="checkbox"]');
const contagem = document.querySelector('#contagem');

tamanho.hidden = false;
tamanho.addEventListener('click', () => {
  const ampliado = document.body.classList.toggle('ampliado');
  tamanho.setAttribute('aria-pressed', String(ampliado));
});

function atualizar() {
  const total = Array.from(itens).filter(item => item.checked).length;
  contagem.textContent = total + ' de ' + itens.length + ' perguntas revistas';
}

controle.hidden = false;
itens.forEach(item => item.addEventListener('change', atualizar));
document.querySelector('#limpar').addEventListener('click', () => {
  itens.forEach(item => { item.checked = false; });
  atualizar();
});
window.addEventListener('pageshow', atualizar);
atualizar();

// Sem JavaScript os três esquemas permanecem visíveis e os links são âncoras comuns.
const escolha = document.querySelector('.escolha');
const abas = Array.from(escolha.querySelectorAll('a'));
const paineis = abas.map(aba => document.getElementById(aba.hash.slice(1)));
escolha.setAttribute('role', 'tablist');

function mostrar(indice) {
  abas.forEach((aba, i) => {
    const ativa = i === indice;
    aba.setAttribute('aria-selected', String(ativa));
    aba.tabIndex = ativa ? 0 : -1;
    paineis[i].hidden = !ativa;
  });
}

function selecionar(indice) {
  mostrar(indice);
  abas[indice].focus({preventScroll: true});
  history.replaceState(null, '', abas[indice].hash);
}

abas.forEach((aba, i) => {
  const painel = paineis[i];
  aba.setAttribute('role', 'tab');
  aba.setAttribute('aria-controls', painel.id);
  painel.setAttribute('role', 'tabpanel');
  painel.tabIndex = 0;
  aba.addEventListener('click', evento => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey) return;
    evento.preventDefault();
    selecionar(i);
  });
  aba.addEventListener('keydown', evento => {
    if (evento.key === ' ') {
      evento.preventDefault();
      selecionar(i);
      return;
    }
    const destino = {
      ArrowRight: (i + 1) % abas.length,
      ArrowLeft: (i + abas.length - 1) % abas.length,
      Home: 0,
      End: abas.length - 1
    }[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    selecionar(destino);
  });
});

function painelDoLink() {
  const indice = abas.findIndex(aba => aba.hash === location.hash);
  if (indice < 0) return;
  mostrar(indice);
  document.getElementById('resumo').scrollIntoView({behavior: 'instant'});
}

mostrar(0);
window.addEventListener('hashchange', painelDoLink);
window.addEventListener('pageshow', painelDoLink);
painelDoLink();
