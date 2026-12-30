/* Saídas PES e JEF, além do DST que o painel já gera. */
(function(){
const PEC=[0,925564,677283,34679,4942767,15537951,13720576,9516695,14981835,9527212,10409597,15247616,16693813,16776960,7388191,12228608,11053224,8220416,16777139,5199190,0,736657,7799158,2699571,2757377,16140938,11695652,16563141,16660239,15790320,6954122,11066820,2458811,16692035,16773995,13674080,13718528,6732361,1264198,8882055,14208198,4412935,16636382,16356284,14370,11710420,6843056,15721401,16201830,11881316,1256218,13042006,16686642,11067115,26430,5122448,3112480,16764108,16767249,613286,15792496,14938971,16750848,16773261,16763080], JEF=[0,0,16777215,16776983,16737792,3103027,2323254,6669000,11229846,16148896,16711680,11628622,733060,14992221,4725253,11312327,16577172,16357815,16429953,13214848,9897267,10533068,8372764,15066597,8952731,10016445,11723235,3574688,5211051,3697297,464464,16357794,16344939,14889247,14852488,11900020,14995353,16763648,14790100,12779646,8388683,5506417,11601189,13295808,9017430,6067226,12564,6139540,5029775,30578,5856097,16777202,11622424,13339143,9989248,9988397,5059609,4993803,3350538,5388951,860542,1996716,11722067,15939209,14574750,9978209,5002770,5015583,14999161,13339162,13345308,16750597,16560727,16770309,15741727,1737773,3697838,14927028,14920833];
const perto=(tab,hex)=>{const n=parseInt(hex.slice(1),16);let m=1,d=1e9;tab.forEach((c,i)=>{if(!i)return;const r=(c>>16)-(n>>16),g=((c>>8)&255)-((n>>8)&255),b=(c&255)-(n&255),v=2*r*r+4*g*g+3*b*b;if(v<d){d=v;m=i}});return m};
function dados(max){
 const xs=S.st.map(s=>s.x*10),ys=S.st.map(s=>s.y*10),lim=a=>a.reduce((r,v)=>[Math.min(r[0],v),Math.max(r[1],v)],[1e9,-1e9]),X=lim(xs),Y=lim(ys),cx=(X[0]+X[1])/2,cy=(Y[0]+Y[1])/2;
 const rec=[],ordem=[S.st.find(s=>s.t!=2).c||0];let px=0,py=0;
 S.st.forEach(s=>{
  if(s.t==2){rec.push([2,0,0]);ordem.push(s.c);return}
  const x=Math.round(s.x*10-cx),y=Math.round(s.y*10-cy),dx=x-px,dy=y-py,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/max));let ax=0,ay=0;
  for(let k=1;k<=n;k++){const nx=Math.round(dx*k/n),ny=Math.round(dy*k/n);rec.push([s.t,nx-ax,ny-ay]);ax=nx;ay=ny}
  px=x;py=y});
 return{rec,cores:ordem.map(i=>S.cols[i]||S.cols[0]),w:Math.round(X[1]-X[0]),h:Math.round(Y[1]-Y[0])}}
const le=(a,v,n)=>{for(let i=0;i<n;i++)a.push((v>>(8*i))&255)};
const txt=(a,s)=>{for(const c of s)a.push(c.charCodeAt(0)&255)};
function jef(){
 const d=dados(127),n=d.cores.length,a=[],s=[];
 d.rec.forEach(([t,x,y])=>{if(t==2)s.push(128,1,0,0);else{if(t==1)s.push(128,2);s.push(x&255,(-y)&255)}});s.push(128,16);
 le(a,116+n*8,4);le(a,20,4);txt(a,new Date().toISOString().replace(/\D/g,'').slice(0,14));a.push(0,0);le(a,n,4);le(a,s.length/2,4);
 const hw=Math.round(d.w/2),hh=Math.round(d.h/2);
 le(a,d.w<=500&&d.h<=500?1:d.w<=1100&&d.h<=1100?0:d.w<=1400&&d.h<=2000?2:4,4);
 [hw,hh,hw,hh].forEach(v=>le(a,v,4));
 [[550,550],[250,250],[700,1000],[700,1000]].forEach(([w,h])=>{const x=w-hw,y=h-hh;(Math.min(x,y)>=0?[x,y,x,y]:[-1,-1,-1,-1]).forEach(v=>le(a,v,4))});
 d.cores.forEach(c=>le(a,perto(JEF,c),4));d.cores.forEach(()=>le(a,13,4));
 return new Blob([new Uint8Array(a),new Uint8Array(s)])}
function pes(){
 const d=dados(2000),n=d.cores.length,a=[],s=[];
 if(n>255)throw new Error('cores');
 txt(a,'#PES0001');a.push(22);for(let i=0;i<13;i++)a.push(0);
 txt(a,'LA:'+'BORDADO'.padEnd(16)+'\r'+' '.repeat(12));a.push(255,0,6,38);txt(a,' '.repeat(12));
 a.push(n-1);d.cores.forEach(c=>a.push(perto(PEC,c)));for(let i=0;i<463-n;i++)a.push(32);
 const val=(v,j)=>{if(!j&&v>-64&&v<63)s.push(v&127);else{const q=(v&4095)|32768|(j?4096:0);s.push(q>>8,q&255)}};
 let troca=2;
 d.rec.forEach(([t,x,y])=>{if(t==2){s.push(254,176,troca);troca=3-troca}else{val(x,t==1);val(y,t==1)}});s.push(255);
 const corpo=[49,255,240];le(corpo,d.w,2);le(corpo,d.h,2);le(corpo,480,2);le(corpo,432,2);
 a.push(0,0);le(a,2+3+corpo.length+s.length,3);
 return new Blob([new Uint8Array(a.concat(corpo)),new Uint8Array(s),new Uint8Array(228*(n+1))])}
const GERA={dst:()=>dst(),pes,jef};
window.gerarMatriz=f=>GERA[f]();

const usb=document.getElementById('usb'),prod=document.getElementById('prod');
const linha=document.createElement('div');
linha.innerHTML='<label for="fmt">Formato do arquivo</label><select id="fmt" style="width:100%"><option value="pes">PES (Brother)</option><option value="jef">JEF (Janome)</option><option value="dst">DST (Tajima e outras)</option></select>';
usb.parentNode.before(linha);
const fmt=linha.querySelector('select');
const sugerir=()=>{const m=document.getElementById('mach').selectedOptions[0];const t=m?m.text:'';fmt.value=/brother/i.test(t)?'pes':/janome/i.test(t)?'jef':'dst'};
document.getElementById('n2').addEventListener('click',sugerir);sugerir();
const nome=()=>'bordado.'+fmt.value;
function baixar(){const x=document.createElement('a');x.href=URL.createObjectURL(GERA[fmt.value]());x.download=nome();document.body.appendChild(x);x.click();x.remove()}
usb.onclick=async()=>{if(window.showDirectoryPicker){try{const h=await showDirectoryPicker({mode:'readwrite'}),f=await h.getFileHandle(nome(),{create:true}),w=await f.createWritable();await w.write(GERA[fmt.value]());await w.close();say(nome()+' salvo na pasta escolhida. Ejete o pendrive com segurança.');return}catch(e){if(e.name==='AbortError'){say('Envio cancelado.');return}}}
 baixar();say(nome()+' baixado. Copie para o pendrive.')};
const bx=document.createElement('button');bx.type='button';bx.id='baixar';bx.className='grow';bx.textContent='Baixar arquivo';
bx.onclick=()=>{baixar();say(nome()+' baixado.')};usb.after(bx);
const ficha=prod.onclick;prod.textContent='Preparar para bordar';
prod.onclick=()=>{window.dl=baixar;ficha();const j=document.getElementById('job');j.innerHTML=j.innerHTML.replace('bordado.dst',nome());say('Arquivo '+nome()+' e ficha de produção prontos.')};
})();
