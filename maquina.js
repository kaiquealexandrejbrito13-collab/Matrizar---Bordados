/* Minha máquina simplificada. Para incluir um modelo, acrescente uma linha na lista. */
(function () {
  // nome, categoria, agulhas, largura mm, altura mm, destaques
  const LISTA = [
    ['Brother PE560L','Doméstica',1,100,100,'Wi-Fi, 400 pontos por minuto'],
    ['Janome MC100E','Doméstica',1,140,140,'Modelo de entrada robusto'],
    ['Brother BE915L','Doméstica',1,130,180,'Wi-Fi, 650 pontos por minuto'],
    ['Brother F580','Doméstica',1,130,180,'Wi-Fi, USB, 650 pontos por minuto no bordado'],
    ['Singer EM9305','Doméstica',1,240,150,'Corte automático de linha, 800 pontos por minuto'],
    ['Brother BP1530L','Doméstica / Ateliê',1,160,260,'Wi-Fi, corte automático, 850 pontos por minuto'],
    ['Janome MC550E','Ateliê avançado',1,200,360,'Mesa extensora, 860 pontos por minuto'],
    ['Brother BP2150L','Ateliê avançado',1,200,300,'Mira LED, Wi-Fi, 1.050 pontos por minuto'],
    ['Brother PR680W','Semiprofissional',6,300,200,'Braço cilíndrico (bonés), 1.000 pontos por minuto'],
    ['Ricoma EM-1010','Semiprofissional',10,310,210,'Tela de toque de 10,1 polegadas'],
    ['Tajima TMEZ-S1501C','Industrial',15,0,0,'1 cabeça, braço cilíndrico, alta escala']
  ];
  const CHAVE = 'matrizar_maquina';
  let atual = -1;
  try { const n = LISTA.findIndex(m => m[0] === localStorage.getItem(CHAVE)); atual = n; } catch (e) {}

  const tela = document.getElementById('v-maquina');
  Array.from(tela.children).forEach(el => { if (el.tagName !== 'H1') el.style.display = 'none'; });
  const caixa = document.createElement('div');
  caixa.innerHTML = '<button type="button" class="mq-abrir" style="width:100%">Selecionar máquina</button><div class="mq-lista" hidden></div><div class="d-card mq-info" hidden style="margin-top:14px"></div>';
  tela.appendChild(caixa);
  const [abrir, lista, info] = caixa.children;

  // Tamanhos na tela Criar. A Tajima não tem área na lista: usa o tamanho personalizado.
  window.refreshMachines = function () {
    const comArea = LISTA.filter(m => m[3]);
    MAC = comArea.map(m => [m[0], m[3], m[4]]).concat([MAC0[MAC0.length - 1]]);
    const sel = document.getElementById('mach');
    sel.innerHTML = '';
    MAC.forEach((m, i) => sel.add(new Option(m[0] + (i < MAC.length - 1 ? ' (' + m[1] + '×' + m[2] + ' mm)' : ''), i)));
    const i = atual < 0 ? 0 : comArea.indexOf(LISTA[atual]);
    sel.value = String(i < 0 ? MAC.length - 1 : i);
  };

  function mostrar() {
    info.hidden = atual < 0;
    if (atual < 0) return;
    const [nome, cat, agulhas, w, h, extra] = LISTA[atual];
    const linhas = [['Tipo', cat], ['Agulhas', agulhas], ['Área de bordado', w ? w / 10 + ' × ' + h / 10 + ' cm' : 'Confira no manual'], ['Destaques', extra], ['Arquivo do Matrizar', 'DST. Se a máquina não abrir, converta o arquivo.']];
    info.innerHTML = '<h2>' + nome + '</h2><dl>' + linhas.map(l => '<dt class="mut">' + l[0] + '</dt><dd style="margin:0 0 10px;font-weight:600">' + l[1] + '</dd>').join('') + '</dl>';
    abrir.textContent = 'Trocar máquina';
  }

  LISTA.forEach((m, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sec'; b.textContent = m[0];
    b.style.cssText = 'display:block;width:100%;margin-top:8px;text-align:left';
    b.onclick = () => {
      atual = i; lista.hidden = true;
      try { localStorage.setItem(CHAVE, m[0]); } catch (e) {}
      mostrar(); window.refreshMachines();
    };
    lista.appendChild(b);
  });
  abrir.onclick = () => { lista.hidden = !lista.hidden; };
  mostrar(); window.refreshMachines();
})();
