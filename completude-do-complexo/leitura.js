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
