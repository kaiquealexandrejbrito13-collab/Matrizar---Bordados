/* Prévia simples: só 4 ajustes e o botão AUTOMIZAR (analisa a imagem e ajusta). */
(function(){
const $id=i=>document.getElementById(i),p3=$id('p3');
const manter=el=>el.querySelector('#cv,#md,#mx,#k,#sp')||el.matches('h2,.stats,.row,.fx-guia,.au');
const sumir=el=>el.style.setProperty('display','none','important');
Array.from(p3.children).forEach(el=>{if(manter(el))el.classList.remove('fx-avancado');if(!manter(el)||(el.tagName==='BUTTON'))sumir(el)});
sumir($id('fc').parentNode);sumir($id('pr').parentNode);
const box=document.createElement('div');box.className='au';
box.innerHTML='<button type="button" style="width:100%;font-weight:700">AUTOMIZAR</button><div class="row" style="margin:8px 0"><button type="button" class="sec">Mais detalhe</button><button type="button" class="sec">Menos trocas de linha</button></div><p class="mut" role="status"></p>';
p3.insertBefore(box,$id('cv').parentNode);
const [auto,linha,aviso]=box.children,[mais,menos]=linha.children;
function por(v){Object.entries(v).forEach(([i,x])=>{const e=$id(i);if(e.type==='checkbox')e.checked=x;else e.value=x;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))})}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function mistura(c,a,b){const v=[0,1,2].map(i=>b[i]-a[i]),l=v[0]**2+v[1]**2+v[2]**2;if(l<3600)return false;const t=[0,1,2].reduce((s,i)=>s+(c[i]-a[i])*v[i],0)/l;return t>.15&&t<.85&&dist(c,[0,1,2].map(i=>a[i]+t*v[i]))<28}
function analisar(){
 const img=S.img,W=Math.min(600,S.iw),H=Math.max(1,Math.round(W*S.ih/S.iw)),c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,W,H);
 const d=g.getImageData(0,0,W,H).data,px=i=>[d[i*4],d[i*4+1],d[i*4+2]],fundo=px(0),frente=new Uint8Array(W*H),m=new Map();let tot=0;
 for(let i=0;i<W*H;i++){const p=px(i);if(d[i*4+3]<128||dist(p,fundo)<30)continue;frente[i]=1;tot++;const k=(p[0]>>4)<<8|(p[1]>>4)<<4|p[2]>>4,e=m.get(k)||[0,0,0,0];e[0]+=p[0];e[1]+=p[1];e[2]+=p[2];e[3]++;m.set(k,e)}
 const grupos=[];
 [...m.values()].sort((a,b)=>b[3]-a[3]).forEach(e=>{const cor=[e[0]/e[3],e[1]/e[3],e[2]/e[3]],gr=grupos.find(x=>dist(x.cor,cor)<48);if(gr)gr.n+=e[3];else grupos.push({cor,n:e[3]})});
 const reais=[];
 grupos.sort((a,b)=>b.n-a.n).forEach(x=>{if(x.n<tot*.003||(x.n<tot*.02&&reais.some(r=>dist(r.cor,x.cor)<90)))return;const base=[fundo,...reais.map(r=>r.cor)];if(x.n>tot*.04||!base.some((a,i)=>base.slice(i+1).some(b=>mistura(x.cor,a,b))))reais.push(x)});
 const cobre=reais.slice(0,12).reduce((s,x)=>s+x.n,0)/(tot||1),mm=(S.W||90)/W;let finos=0;
 for(let y=0;y<H;y++){let n=0;for(let x=0;x<=W;x++){if(x<W&&frente[y*W+x])n++;else{if(n&&n*mm<1.2)finos+=n;n=0}}}
 return{cores:Math.max(2,reais.length),foto:cobre<.75||reais.length>20,fino:finos/(tot||1)>.06,pequena:S.iw<400}}
auto.onclick=()=>{
 if(!S.img){aviso.textContent='Envie uma imagem primeiro.';return}
 const a=analisar();
 if(a.foto)por({md:'foto',mx:'.4',k:24,sp:40,pr:'.12',tx:'1',th:'0'});
 else por({md:'grafico',k:a.cores,sp:35,pr:'.08',tx:'0',th:a.fino?'1':'0',out:true});
 const t=[a.foto?'Ajustado como foto.':'Ajustado como logo ou desenho, com '+a.cores+' cores.'];
 if(a.fino)t.push('Há traços muito finos: aumente o bordado se ficarem falhos, e use linha 60 com agulha 65/9.');
 if(a.pequena)t.push('A imagem é pequena: envie uma maior para ter cantos mais nítidos.');
 t.push('Confira a prévia e faça um teste em retalho.');aviso.textContent=t.join(' ')};
mais.onclick=()=>{por({k:Math.min(40,+$id('k').value+4),sp:Math.max(30,+$id('sp').value-4),pr:'.08',tx:'0'});aviso.textContent='Aumentei o detalhe.'};
menos.onclick=()=>{por({k:Math.max(2,+$id('k').value-2)});aviso.textContent='Reduzi as cores.'};
})();
