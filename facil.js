/* Matrizar - Modo Fácil. Só acrescenta: não altera a lógica do painel.
   Para desligar tudo, apague a linha <script src="/facil.js"> do index.html. */
(function () {
  const CHAVE = 'matrizar_facil';
  let on = true;
  

  const css = document.createElement('style');
  css.textContent = `
  .facil p,.facil label,.facil .mut,.facil .d-sc span,.facil summary,.facil li,.facil dt,.facil dd{font-size:18px!important}
  .facil button,.facil input,.facil select,.facil textarea,.facil #gate label{font-size:18px!important}
  .facil button,.facil select,.facil input:not([type=checkbox]):not([type=range]):not([type=file]){min-height:52px}
  .facil input[type=checkbox]{width:26px;height:26px;flex:none}
  .facil input[type=range]{height:44px}
  .facil .lbl span{font-size:14px}
  :focus-visible{outline:3px solid var(--fg)!important;outline-offset:2px}
  .facil .fx-avancado:not(.fx-aberto){display:none!important}
  .fx-guia{display:none;border:2px solid var(--ac);border-radius:12px;padding:12px;margin:0 0 14px;background:var(--card)}
  .facil .fx-guia{display:block}
  .fx-guia p{margin:0 0 8px}
  #fx-liga{margin-right:8px}`;
  document.head.appendChild(css);

  function botao(texto, classe) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = classe || 'sec'; b.textContent = texto;
    return b;
  }

  const passos = {
    p0: 'Toque no quadro abaixo e escolha a foto ou o desenho. Depois toque em Continuar.',
    p1: 'Toque no tecido que você vai bordar. Depois toque em Continuar.',
    p2: 'Escolha a sua máquina e o tamanho do desenho. Depois toque em Gerar prévia.',
    p3: 'Veja como o bordado vai ficar. Se gostou, toque em Continuar.',
    p4: 'Escreva um nome e salve. Para levar à máquina, toque em Enviar para pendrive.'
  };
  for (const id in passos) {
    const painel = document.getElementById(id);
    if (!painel) continue;
    const caixa = document.createElement('div');
    caixa.className = 'fx-guia';
    const p = document.createElement('p');
    p.textContent = passos[id];
    caixa.appendChild(p);
    if ('speechSynthesis' in window) {
      const ouvir = botao('🔊 Ouvir');
      ouvir.onclick = () => {
        speechSynthesis.cancel();
        const fala = new SpeechSynthesisUtterance(passos[id]);
        fala.lang = 'pt-BR'; fala.rate = 0.9;
        speechSynthesis.speak(fala);
      };
      caixa.appendChild(ouvir);
    }
    painel.insertBefore(caixa, painel.firstChild);
  }

  /* Na prévia, guarda os ajustes técnicos atrás de um botão (os valores continuam os mesmos) */
  const previa = document.getElementById('p3');
  if (previa) {
    const filhos = Array.from(previa.children);
    const essencial = el => el.matches('h2,.fx-guia,.stats,.row') ||
      el.querySelector('#cv,#md,#k,#fc');
    const avancados = filhos.filter(el => !essencial(el));
    avancados.forEach(el => el.classList.add('fx-avancado'));
    const mais = botao('Mostrar mais ajustes');
    mais.onclick = () => {
      const abrir = mais.textContent.startsWith('Mostrar');
      avancados.forEach(el => el.classList.toggle('fx-aberto', abrir));
      mais.textContent = abrir ? 'Esconder ajustes' : 'Mostrar mais ajustes';
    };
    const fim = previa.querySelector(':scope > .row');
    previa.insertBefore(mais, fim);
    const esconder = () => { mais.hidden = !on; };
    document.addEventListener('fx-mudou', esconder);
  }

  const topo = document.querySelector('.d-topbar');
  const liga = botao('');
  liga.id = 'fx-liga';
  function aplicar() {
    document.body.classList.toggle('facil', on);
    liga.textContent = on ? 'Modo fácil: ligado' : 'Modo fácil: desligado';
    liga.setAttribute('aria-pressed', String(on));
    document.dispatchEvent(new Event('fx-mudou'));
  }
  liga.onclick = () => {
    on = !on;
    try { localStorage.setItem(CHAVE, on ? '1' : '0'); } catch (e) {}
    aplicar();
  };
  /* sem botão: o visual fácil fica sempre ativo */
  aplicar();
})();
