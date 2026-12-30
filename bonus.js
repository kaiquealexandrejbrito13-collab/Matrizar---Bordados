// Bônus: aparece na tela inicial até o usuário tocar nele (salvo na conta).
(function(){
// true = só o admin vê (modo teste). Troque para false para liberar aos clientes.
var SO_ADMIN=true;
var testado=false;
// Abrir o app com ?bonus=teste mostra o card nesse aparelho, sem salvar o clique.
var TESTE=/bonus=teste/.test((window.__authRaw||'')+location.search);
var LINK='https://drive.google.com/drive/folders/1a76_qDAEtAZs5PL-21yaHfNXDm3uVhk9';
var criar=document.querySelector('#v-inicio .d-top');
if(!criar)return;
var a=document.createElement('a');
a.id='bonus';a.className='d-sc main d-top';a.href=LINK;a.target='_blank';a.rel='noopener';a.hidden=true;
a.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.500S10 2.500 12 7c2-4.500 5-4 5-2.500S15 7 12 7"/></svg><div><b>Bônus</b><span>Seu presente está esperando</span><em>Pegar bônus</em></div>';
var css=document.createElement('style');
css.textContent='#bonus{margin-top:10px;text-decoration:none;box-sizing:border-box}#bonus[hidden]{display:none!important}#bonus span{display:block}#bonus em{display:block;width:max-content;margin-top:10px;padding:10px 20px;border-radius:999px;background:var(--fg);color:var(--card,#fff);font-style:normal;font-weight:700;font-size:15px}';
document.head.appendChild(css);
criar.insertAdjacentElement('afterend',a);
function chave(){return 'matrizar_bonus_'+sess.user.id}
function usado(){
  if(isAdmin||TESTE)return testado;
  if(sess.user.user_metadata&&sess.user.user_metadata.bonus_usado)return true;
  try{return !!localStorage.getItem(chave())}catch(e){return false}
}
function atualiza(){a.hidden=!sess||(SO_ADMIN&&!isAdmin&&!TESTE)||usado()}
var original=renderConta;
renderConta=function(){original.apply(this,arguments);atualiza()};
a.addEventListener('click',function(){
  if(!sess)return;
  if(isAdmin||TESTE){testado=true;setTimeout(function(){a.hidden=true},300);return}
  try{localStorage.setItem(chave(),'1')}catch(e){}
  sb.auth.updateUser({data:{bonus_usado:true}}).catch(function(){});
  setTimeout(function(){a.hidden=true},300);
});
atualiza();
})();
