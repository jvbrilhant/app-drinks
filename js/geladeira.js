/* ==========================================================
   GELADEIRA — a terceira área: "o que dá para fazer com o que tenho em casa".
   Script clássico, funções globais (os onclick do index.html chamam por elas).
   Usa de receitas.js: recipes, ingById, ingList, loadCatalog, catState,
   catTableMissing, recipeCard, norm, cap, byNome, matchIng, CATEGORIAS_ING.
   Usa de app.js: db, dbReady, user, esc, slug, showToast, pushLayer, dropLayer, isOpen.

   O que cada pessoa marca é o armário dela: fica no aparelho e, com a tabela
   "catalogo" criada, também no banco (linha tipo "armario"), para valer no
   celular e no computador. O mesmo drink pode estar disponível para o LG e
   não para o Rene, e essa é a resposta certa.

   A tela de marcar nasce aceitando uma lista pré-marcada vinda de fora
   (openCasaPick(lista)): quando a foto da geladeira existir, ela só pré-marca
   e a pessoa confirma antes de ver qualquer sugestão.
   ========================================================== */

const K_ARM='nossosdrinks-armario:';
const SEMPRE=['agua'];                    // ninguém precisa marcar água
const VALE_POR={'xarope-simples':['acucar']};   // com açúcar e água, o xarope sai na hora
/* Parecido, não igual: o drink sai, mas muda um pouco. Aparece como substituição,
   com o texto da troca, nunca escondido no "você faz". Ordem = preferência. */
const TROCAS={
  'limao-siciliano':['limao'], 'limao':['limao-siciliano'],
  'bourbon':['whiskey-rye','whisky-irlandes','whisky-escoces'], 'whiskey-rye':['bourbon','whisky-irlandes'],
  'whisky-escoces':['whisky-irlandes','bourbon'], 'whisky-irlandes':['whisky-escoces','bourbon'],
  'rum-branco':['rum-envelhecido'], 'rum-envelhecido':['rum-escuro','rum-branco'], 'rum-escuro':['rum-envelhecido'],
  'tequila':['mezcal'], 'mezcal':['tequila'], 'gabriela':['cachaca'],
  'ginger-beer':['ginger-ale'], 'ginger-ale':['ginger-beer'],
  'groselha':['granadina'], 'granadina':['groselha'],
  'peychauds':['angostura'], 'angostura':['peychauds'],
  'licor-framboesa':['licor-amora','licor-cassis'], 'licor-amora':['licor-cassis','licor-framboesa'], 'licor-cassis':['licor-amora','licor-framboesa'],
  'xarope-agave':['mel','acucar'], 'mel':['xarope-agave','acucar'], 'xarope-orgeat':[],
  'lillet':['vermute-seco'], 'vinho-branco':['espumante'], 'creme-de-leite':['leite'],
};

let armCache=null, armRemoto={}, casaSel=null;

/* ---------- o armário de quem está usando ---------- */
function armario(){
  if(!user) return [];
  if(!armCache||armCache.pessoa!==user){
    let c=null;
    try{ c=JSON.parse(localStorage.getItem(K_ARM+user)); }catch(e){}
    armCache=(c&&Array.isArray(c.ings))?c:{pessoa:user,ings:[],ts:0};
    armCache.pessoa=user;
  }
  // o banco vale quando é mais novo: marcou no computador, aparece no celular
  const r=armRemoto[user];
  if(r&&Array.isArray(r.ings)&&(r.ts||0)>(armCache.ts||0)){ armCache={pessoa:user,ings:r.ings.slice(),ts:r.ts}; guardaLocal(); }
  return armCache.ings;
}
function guardaLocal(){ try{ localStorage.setItem(K_ARM+user,JSON.stringify(armCache)); }catch(e){} }
function setArmario(ings){
  armCache={pessoa:user,ings:ings.slice(),ts:Date.now()};
  armRemoto[user]=null;
  guardaLocal(); syncArmario();
}
/* grava no banco em silêncio: sem a tabela ou sem internet, fica só neste aparelho */
async function syncArmario(){
  if(!dbReady||!user||catTableMissing) return;
  const c=armCache;
  try{
    const {error}=await db.from('catalogo').upsert({id:'armario:'+slug(user),tipo:'armario',
      dados:{id:slug(user),pessoa:user,ings:c.ings,ts:c.ts},autor:user,ts:c.ts});
    if(error) console.warn(error);
  }catch(e){ console.warn(e); }
}
function recebeArmarios(rows){   // chamado pelo mergeCatalog
  armRemoto={};
  rows.forEach(r=>{ if(r.tipo==='armario'&&r.dados&&r.dados.pessoa) armRemoto[r.dados.pessoa]=r.dados; });
  // marcado quando a tabela ainda não existia (ou sem internet): o do aparelho é mais novo, sobe agora
  if(!user) return;
  const a=armario(), r=armRemoto[user];
  if(a.length&&(!r||(r.ts||0)<(armCache.ts||0))) syncArmario();
}

/* ---------- o que falta para cada drink ---------- */
function temIng(id,set){ return set.has(id)||SEMPRE.indexOf(id)>=0||(VALE_POR[id]||[]).some(x=>set.has(x)); }
/* devolve o que falta e as trocas possíveis ({de, por}); faltando(r,set).length segue valendo */
function faltando(r,set){
  const f=[]; f.trocas=[];
  (r.ingredientes||[]).forEach(l=>{
    if(l.opcional) return;
    if(temIng(l.ing,set)||(l.alt||[]).some(a=>temIng(a,set))) return;
    const por=(TROCAS[l.ing]||[]).find(x=>set.has(x));
    if(por){ if(!f.trocas.some(t=>t.de===l.ing)) f.trocas.push({de:l.ing,por:por}); return; }
    if(f.indexOf(l.ing)<0) f.push(l.ing);
  });
  return f;
}
function trocaTxt(t){ return t.map(x=>nomeIng(x.por)+' no lugar de '+nomeIng(x.de).toLowerCase()).join('; '); }
function nomeIng(id){ return (ingById[id]&&ingById[id].nome)||id; }
function casaContas(lista){
  const set=new Set(lista||armario()), agora=[], um=[];
  recipes.filter(r=>!r.arquivado).forEach(r=>{
    const f=faltando(r,set);
    if(!f.length) agora.push({r:r,trocas:f.trocas}); else if(f.length===1) um.push({r:r,falta:f[0],trocas:f.trocas});
  });
  // no "você faz agora", os exatos primeiro; os que pedem troca depois
  agora.sort((a,b)=>(a.trocas.length?1:0)-(b.trocas.length?1:0)||byNome(a.r,b.r));
  return {agora:agora, um:um.sort((a,b)=>byNome(a.r,b.r))};
}
/* para a lista de receitas: "você faz" no card, sem entrar na geladeira */
function voceFaz(r){
  const a=armario(); if(!a.length) return false;
  const f=faltando(r,new Set(a));
  return f.length?false:(f.trocas.length?'troca':'faz');
}

/* ---------- a tela ---------- */
async function showCasa(){
  const box=document.getElementById('casa');
  if(catState!=='ok'){
    box.innerHTML='<p class="loading" role="status">Carregando as receitas…</p>';
    await loadCatalog();
  }
  renderCasa();
}
function nomesIngs(ids,max){
  const n=ids.map(id=>(ingById[id]&&ingById[id].nome)||id).sort((a,b)=>a.localeCompare(b,'pt-BR'));
  if(n.length<=max) return n.length>1?n.slice(0,-1).join(', ')+' e '+n[n.length-1]:n[0];
  return n.slice(0,max).join(', ')+' e mais '+(n.length-max);
}
function renderCasa(){
  const box=document.getElementById('casa'); if(!box) return;
  if(catState==='error'){
    box.innerHTML='<div class="empty" role="alert"><p>'+falhaRede('Não consegui carregar as receitas.')+'</p>'+
      '<button class="btn btn-primary" onclick="retryCatalog()">Tentar de novo</button></div>';
    return;
  }
  if(catState!=='ok') return;
  const a=armario();
  if(!a.length){
    box.innerHTML='<div class="empty casa-empty"><p>Marque o que você tem em casa e eu mostro os drinks que dá para fazer agora, e os que estão a um ingrediente de distância.</p>'+
      '<button class="btn btn-primary" onclick="openCasaPick()">Marcar ingredientes</button></div>';
    return;
  }
  const c=casaContas(a);
  let h='<div class="casa-panel"><p class="casa-k">Em casa · '+a.length+(a.length===1?' ingrediente':' ingredientes')+'</p>'+
    '<p class="casa-ings">'+esc(nomesIngs(a,8))+'</p>'+
    '<button class="btn btn-secondary btn-block" onclick="openCasaPick()">Mudar ingredientes</button></div>';
  h+=listaCompras(c.um);
  if(!c.agora.length&&!c.um.length){
    h+='<div class="empty"><p>Com o que você marcou ainda não sai nenhum drink. Limão, açúcar e um destilado já abrem muitas receitas.</p>'+
      '<button class="btn btn-primary" onclick="openCasaPick()">Marcar mais ingredientes</button></div>';
    box.innerHTML=h; return;
  }
  h+='<h3 class="r-count" role="status">Você faz agora · '+c.agora.length+'</h3>';
  h+=c.agora.length?'<div class="rlist">'+c.agora.map(x=>recipeCard(x.r,{trocas:x.trocas,semSelo:true})).join('')+'</div>'
    :'<p class="casa-nada">Nenhum ainda com tudo o que você marcou. Veja abaixo os que estão quase.</p>';
  if(c.um.length) h+='<h3 class="r-count">Falta 1 ingrediente · '+c.um.length+'</h3><div class="rlist">'+
    c.um.map(x=>recipeCard(x.r,{falta:nomeIng(x.falta),trocas:x.trocas})).join('')+'</div>';
  box.innerHTML=h;
}

/* ---------- lista de compras ----------
   Sai do "Falta 1": cada ingrediente que falta, com quantos drinks ele libera.
   Os que liberam mais vêm primeiro; três à vista, o resto num toque. */
let comprasTodas=false;
function comprasDe(um){
  const g={};
  um.forEach(x=>{ (g[x.falta]=g[x.falta]||[]).push(x.r.nome); });
  return Object.keys(g).map(id=>({id,nome:nomeIng(id),drinks:g[id].sort((p,q)=>p.localeCompare(q,'pt-BR'))}))
    .sort((p,q)=>q.drinks.length-p.drinks.length||p.nome.localeCompare(q.nome,'pt-BR'));
}
function juntaNomes(n,max){
  if(n.length>max) return n.slice(0,max).join(', ')+' e mais '+(n.length-max);
  return n.length>1?n.slice(0,-1).join(', ')+' e '+n[n.length-1]:n[0];
}
function listaCompras(um){
  const l=comprasDe(um); if(!l.length) return '';
  const vis=comprasTodas?l:l.slice(0,3);
  return '<h3 class="r-count">Para comprar</h3><div class="compras">'+
    '<ul class="compras-l">'+vis.map(x=>'<li class="compra">'+
      '<div class="compra-txt"><span class="compra-nome">'+esc(x.nome)+'</span>'+
      '<span class="compra-libera">'+(x.drinks.length===1?'Libera 1 drink: ':'Libera '+x.drinks.length+' drinks: ')+esc(juntaNomes(x.drinks,3))+'</span></div>'+
      '<button type="button" class="btn btn-secondary btn-sm" data-id="'+esc(x.id)+'" onclick="jaTenho(this.dataset.id)" aria-label="Tenho '+esc(x.nome)+'">Tenho</button>'+
    '</li>').join('')+'</ul>'+
    '<div class="compras-pe">'+
      (l.length>3?'<button type="button" class="link-btn" onclick="comprasTodas=!comprasTodas;renderCasa()">'+(comprasTodas?'Mostrar só 3':'Ver a lista toda ('+l.length+')')+'</button>':'')+
      '<button type="button" class="link-btn" onclick="mandaCompras()">Mandar a lista</button>'+
    '</div></div>';
}
/* "Tenho": comprou (ou já tinha e não marcou). Entra na geladeira e a tela recalcula. */
function jaTenho(id){
  const a=armario(); if(a.indexOf(id)<0) setArmario(a.concat(id));
  showToast(nomeIng(id)+' entrou na geladeira');
  renderCasa();
}
function mandaCompras(){
  const c=casaContas(armario()), l=comprasDe(c.um);
  if(!l.length) return;
  const t='🛒 Para comprar\n\n'+l.map(x=>'• '+x.nome+' (libera '+x.drinks.length+': '+juntaNomes(x.drinks,3)+')').join('\n');
  shareText(t);
}

/* ---------- marcar o que tem ----------
   lista: ingredientes pré-marcados vindos de fora (a foto, quando existir).
   Somam ao que a pessoa já tinha; nada é decidido sem ela confirmar. */
function openCasaPick(lista){
  casaSel=armario().slice();
  (lista||[]).forEach(id=>{ if(ingById[id]&&casaSel.indexOf(id)<0) casaSel.push(id); });
  document.getElementById('casa-q').value='';
  document.getElementById('ov-casa').classList.add('active');
  const clr=document.getElementById('casa-clear'); delete clr.dataset.armed; clr.textContent='Limpar';
  renderCasaPick(); pushLayer('casa');
}
/* fechar sempre guarda: é uma lista de preferência, não um cadastro */
function closeCasaPick(viaBack){
  if(!casaSel) return;
  setArmario(casaSel); casaSel=null;
  document.getElementById('ov-casa').classList.remove('active');
  if(!viaBack) dropLayer('casa');
  if(isOpen('s-casa')) renderCasa();
  if(isOpen('s-recipes')) renderRecipes();
}
function casaDone(){ closeCasaPick(); window.scrollTo(0,0); }
function casaToggle(id,on){
  const i=casaSel.indexOf(id);
  if(on&&i<0) casaSel.push(id); if(!on&&i>=0) casaSel.splice(i,1);
  updateCasaDone();
}
/* limpar apaga tudo de uma vez: pede um segundo toque */
function clearCasaPick(btn){
  if(!casaSel.length) return;
  if(!btn.dataset.armed){
    btn.dataset.armed='1'; btn.textContent='Limpar tudo?';
    setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.textContent='Limpar'; } },4000);
    return;
  }
  delete btn.dataset.armed; btn.textContent='Limpar';
  casaSel=[]; renderCasaPick();
}
function updateCasaDone(){
  const n=casaContas(casaSel).agora.length;
  document.getElementById('casa-done').textContent=casaSel.length?(n?'Ver '+n+(n===1?' drink':' drinks'):'Ver drinks'):'Pronto';
  document.getElementById('casa-n').textContent=casaSel.length?casaSel.length+(casaSel.length===1?' marcado':' marcados'):'';
}
/* só oferece o que aparece em alguma receita: o resto não muda resultado */
/* Tudo o que está na lista de ingredientes, não só o que as receitas de hoje usam:
   quem tem suco de goiaba marca agora, e a receita que chegar depois já aparece. */
function ingsParaMarcar(){
  return ingList.filter(i=>SEMPRE.indexOf(i.id)<0);
}
function renderCasaPick(){
  const raw=document.getElementById('casa-q').value.trim(), q=norm(raw);
  const list=ingsParaMarcar().filter(i=>matchIng(i,q));
  const row=i=>'<label class="pick-row"><input type="checkbox"'+(casaSel.indexOf(i.id)>=0?' checked':'')+
    ' onchange="casaToggle(\''+esc(i.id)+'\',this.checked)"><span>'+esc(i.nome)+'</span>'+(q?'<small>'+esc(catNome(i.categoria))+'</small>':'')+'</label>';
  let h='';
  if(q) h=list.length?list.map(row).join(''):'<div class="casa-nada"><p>Nenhum ingrediente com “'+esc(raw)+'” na lista.</p><button type="button" class="btn btn-secondary btn-block" onclick="openWeb(document.getElementById(\'casa-q\').value)">Procurar na internet</button></div>';
  else CATEGORIAS_ING.forEach(c=>{
    const g=list.filter(i=>(i.categoria||'outro')===c||(c==='outro'&&CATEGORIAS_ING.indexOf(i.categoria)<0));
    if(g.length) h+='<p class="pick-cat">'+esc(catNome(c))+'</p>'+g.map(row).join('');
  });
  document.getElementById('casa-list').innerHTML=h;
  updateCasaDone();
}
