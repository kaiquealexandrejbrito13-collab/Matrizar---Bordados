/* Perfis de qualidade na prévia. Só preenche os ajustes que o painel já tem. */
(function(){
const PERFIS={
 'Logo ou nome':{md:'grafico',th:'1',pr:'.08',tx:'0',out:true,k:24},
 'Desenho colorido':{md:'auto',th:'0',pr:'.12',tx:'0',out:true,k:40},
 'Foto':{md:'foto',th:'0',pr:'.12',tx:'1',mx:'.3',k:40}
};
const p3=document.getElementById('p3'),alvo=document.getElementById('cv').parentNode;
const box=document.createElement('div');
box.innerHTML='<p style="margin:0 0 8px;font-weight:600">O que você vai bordar?</p><div class="row" style="margin:0 0 8px"></div><p class="mut" style="margin:0 0 12px">Para nomes: letras com menos de 5 mm de altura costumam fechar. Se ficarem borradas, aumente o bordado. No perfil Logo ou nome use linha 60 e agulha 65/9.</p>';
const linha=box.children[1];
Object.keys(PERFIS).forEach(nome=>{
 const b=document.createElement('button');b.type='button';b.className='sec';b.textContent=nome;
 b.onclick=()=>{
  Object.entries(PERFIS[nome]).forEach(([id,v])=>{const el=document.getElementById(id);if(el.type==='checkbox')el.checked=v;else el.value=v;el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'))});
  Array.from(linha.children).forEach(x=>x.style.background=x===b?'var(--ac)':'');
 };
 linha.appendChild(b);
});
p3.insertBefore(box,alvo);
})();
