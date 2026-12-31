/* ==========================================================
   RECEITAS — a segunda área do app.
   Script clássico, como o app.js: as funções são globais porque os onclick
   do index.html chamam por elas. Usa de lá: db, dbReady, user, entries, esc,
   falhaRede, showToast, initialOf, slug, quando, resizeImg, previewPhoto,
   setPhotoPreview, pushLayer, dropLayer, swapLayer, isOpen, openDiscard,
   openWizard, STAR, NAMES.

   De onde vêm as receitas:
   - catalogo/drinks-lote-0N.json (LOTES) e catalogo/ingredientes.json, no próprio site;
   - a tabela "catalogo" do Supabase, com o que o grupo criou ou corrigiu.
     Uma linha do banco com o mesmo id de uma receita do arquivo vale por cima
     dela. Não existe excluir: arquivar tira da lista e guarda o histórico.
   Regras completas em .claude/skills/nossos-drinks-dominio/SKILL.md.
   ========================================================== */

const SABORES=['cítrico','amargo','doce','herbal','frutado','cremoso'];
const COMPLEX=['fácil','média','difícil'];
const DOCURAS=['seco','equilibrado','doce'];
const ALCOOIS=['sem álcool','leve','médio','forte'];
const DESTILADOS=['gin','vodka','rum','whisky','tequila','cachaça','outro','nenhum'];
const TECNICAS=[['batido','Batido'],['mexido','Mexido'],['montado','Montado no copo'],['macerado','Macerado']];
const UNIDADES=['ml','g','dash','gotas','colher de bar','colher de chá','colher de sopa','cubo','unidade','fatia','ramos','folhas','pitada','splash','completar'];
const UNID_SEM_QTD=['splash','completar'];
/* nome que aparece na tela; o valor guardado continua o mesmo */
const CAT_NOME={'fruta':'Frutas e sucos','misturador':'Refrigerantes e misturadores','erva':'Ervas','adoçante':'Adoçantes','laticínio e ovo':'Laticínios e ovo','aromatizante':'Temperos e aromas','destilado':'Destilados','licor':'Licores','aperitivo':'Aperitivos','vinho':'Vinhos e fermentados','bitter':'Bitters','outro':'Outros'};
function catNome(c){ return CAT_NOME[c]||cap(c||'outro'); }
const CATEGORIAS_ING=['destilado','licor','aperitivo','vinho','bitter','fruta','erva','adoçante','misturador','laticínio e ovo','aromatizante','outro'];
const CX_HINT={
  'fácil':'Montado ou mexido no próprio copo. Sem coar, sem medida fina.',
  'média':'Coqueteleira ou mixing glass, medidas precisas, coar.',
  'difícil':'Uma técnica a mais: clara com dry shake, camadas, rinse, fogo, xarope ou infusão caseiros.'
};
const MSG_TABELA='Falta criar a tabela de receitas no banco. O passo a passo está em docs/catalogo.sql.';

let recipes=[], ingList=[], ingById={}, baseDrinks=null, baseIngs=null;
let catState='idle', catPromise=null, catTableMissing=false;
let rFilter={sabor:'',cx:'',faz:false}, showArchived=false, openRecipeId=null;

function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
function cap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1);}
function byNome(a,b){return String(a.nome).localeCompare(String(b.nome),'pt-BR');}
function fmtNum(n){return String(Math.round(n*100)/100).replace('.',',');}
function fmt1(n){return (Math.round(n*10)/10).toFixed(1).replace('.',',');}
function isFounder(){return NAMES.indexOf(user)>=0;}
function tableMissing(e){return !!e&&(e.code==='PGRST205'||e.code==='42P01'||/does not exist|schema cache/i.test(e.message||''));}

/* ---------- carregar ---------- */
const LOTES=['catalogo/drinks-lote-01.json','catalogo/drinks-lote-02.json','catalogo/drinks-lote-03.json'];
async function fetchJSON(url){
  const r=await fetch(url); if(!r.ok) throw new Error(url+' '+r.status);
  return r.json();
}
function loadCatalog(force){
  if(catPromise&&!force) return catPromise;
  catPromise=(async()=>{
    if(catState!=='ok') catState='loading';
    try{
      if(!baseDrinks){
        const res=await Promise.all(LOTES.map(fetchJSON).concat(fetchJSON('catalogo/ingredientes.json')));
        baseIngs=res.pop(); baseDrinks=[].concat.apply([],res);
      }
    }catch(e){ console.error(e); catState='error'; catPromise=null; return; }
    let rows=[];
    if(dbReady){
      try{
        const {data,error}=await db.from('catalogo').select('*');
        if(error) throw error;
        rows=data||[]; catTableMissing=false;
      }catch(e){
        // sem o banco as receitas do arquivo continuam aparecendo; só criar e editar ficam de fora
        console.warn(e); catTableMissing=tableMissing(e);
      }
    }
    mergeCatalog(rows);
    catState='ok';
  })();
  return catPromise;
}
function mergeCatalog(rows){
  const ings={}, drinks={};
  baseIngs.forEach(x=>{ings[x.id]=Object.assign({},x);});
  baseDrinks.forEach(x=>{drinks[x.id]=Object.assign({origem:'importado'},x);});
  rows.forEach(r=>{
    const d=r.dados||{}; if(!d.id) return;
    if(r.tipo==='ingrediente') ings[d.id]=d;
    else if(r.tipo==='drink') drinks[d.id]=d;
  });
  recebeArmarios(rows);   // o armário de cada pessoa, para a geladeira (geladeira.js)
  ingById=ings; ingList=Object.values(ings).sort(byNome); recipes=Object.values(drinks);
}
async function upsertCat(tipo,obj){
  if(!dbReady){ showToast('Configuração pendente: cole as chaves do Supabase'); return false; }
  try{
    const {error}=await db.from('catalogo').upsert({id:tipo+':'+obj.id,tipo:tipo,dados:obj,autor:user,ts:Date.now()});
    if(error) throw error;
    catTableMissing=false; return true;
  }catch(e){
    console.error(e);
    if(tableMissing(e)){ catTableMissing=true; showToast(MSG_TABELA); }
    else showToast(falhaRede('Não consegui salvar.'));
    return false;
  }
}
function putRecipe(r){
  const i=recipes.findIndex(x=>x.id===r.id);
  if(i>=0) recipes[i]=r; else recipes.push(r);
}

/* ---------- cálculo do álcool (mesma regra de catalogo/alcool.py) ---------- */
const UNID_ML={'ml':1,'dash':0.8,'gotas':0.05,'colher de bar':5,'colher de chá':5,'colher de sopa':15,'g':1,'cubo':2,'ramos':0,'folhas':0,'pitada':0,'fatia':0,'completar':90,'splash':20};
const UNID_POR_ING={'limao':30,'limao-siciliano':40,'ovo':30,'limao-cravo':30,'maracuja':30,'kiwi':40,'morango':10,'tangerina':8,'lichia':8,'uva':5};
const DILUICAO={'liquidificador':1.6,'batido':1.5,'mexido':1.3,'macerado':1.2,'montado':1.15};
function faixaAlcool(t){ if(t===0) return 'sem álcool'; if(t<11) return 'leve'; if(t<=22) return 'médio'; return 'forte'; }
function volumeIng(l){
  if(l.lavagem) return 2;   // rinse: o excesso é descartado
  if(l.unid==='unidade') return (UNID_POR_ING[l.ing]||0)*(l.qtd||1);
  const base=UNID_ML[l.unid]||0;
  return UNID_SEM_QTD.indexOf(l.unid)>=0 ? base : base*(l.qtd||1);
}
function calcAlcool(r){
  const tec=(r.tecnica&&r.tecnica.length)?r.tecnica:['montado'];
  const dil=r.liquidificador?DILUICAO.liquidificador:Math.max.apply(null,tec.map(t=>DILUICAO[t]||1.15));
  let mistura=0, alcool=0, completa=0;
  (r.ingredientes||[]).forEach(l=>{
    if(l.opcional) return;
    const v=volumeIng(l), ing=ingById[l.ing];
    alcool+=v*((ing&&ing.teor)||0)/100;
    if(l.completa) completa+=v; else mistura+=v;   // o que completa entra depois de bater ou mexer, sem diluir
  });
  const total=mistura*dil+completa;
  const teor=total?Math.round(1000*alcool/total)/10:0;
  return [teor,faixaAlcool(teor)];
}

/* ---------- textos ---------- */
function ingNome(id){const i=ingById[id];return i?i.nome:cap(String(id||'').replace(/-/g,' '));}
function destLabel(r){
  if(r.destilado&&r.destilado!=='outro'&&r.destilado!=='nenhum') return r.destilado;
  // sem destilado base, mostra o primeiro ingrediente alcoólico (Aperol, Campari…)
  const l=(r.ingredientes||[]).find(x=>{const i=ingById[x.ing];return i&&i.teor>0;});
  return l?minusc(ingNome(l.ing)):'sem álcool';
}
// no meio da linha de metadado, nome comum vai em minúscula (cognac, rum branco); marca fica como é
const MARCA=/^(Campari|Aperol|Cynar|Angostura|Peychaud|Bénédictine|Chartreuse|Drambuie|Amaro|Fernet|Lillet)/;
function minusc(n){ return !n||MARCA.test(n)?n:n[0].toLowerCase()+n.slice(1);
}
function tecLabel(r){
  const t=(r.tecnica||[]).map(x=>x==='montado'?'montado':x);
  return t.length>1?t.slice(0,-1).join(', ')+' e '+t[t.length-1]:(t[0]||'');
}
function metaLine(r){
  return cap([r.sabor&&r.sabor.principal, destLabel(r), tecLabel(r), r.tempo?r.tempo+' min':'']
    .filter(Boolean).join(' · '));
}
function qtdTxt(l){
  if(l.unid==='completar') return 'Completar';
  if(l.unid==='splash') return 'Um pouco';
  if(l.qtd==null&&l.unid==='gotas') return 'Algumas gotas';
  const n=l.qtd, um=n===1, q=n!=null?fmtNum(n):'';
  const u={'ml':'ml','dash':um?'dash':'dashes','gotas':um?'gota':'gotas','colher de bar':um?'colher de bar':'colheres de bar',
    'colher de chá':um?'colher de chá':'colheres de chá','colher de sopa':um?'colher de sopa':'colheres de sopa','g':'g','cubo':um?'cubo':'cubos','unidade':'','fatia':um?'fatia':'fatias','ramos':um?'ramo':'ramos','folhas':um?'folha':'folhas','pitada':um?'pitada':'pitadas'}[l.unid];
  return (q+' '+(u==null?l.unid:u)).trim();
}
function ingLine(l){
  let nome=ingNome(l.ing);
  if(l.como) nome+=', '+l.como;
  const extra=[];
  if(l.alt&&l.alt.length) extra.push('ou '+l.alt.map(ingNome).join(' ou '));
  if(l.lavagem) extra.push('só para lavar o copo');
  if(l.opcional) extra.push('opcional');
  if(l.nota) extra.push(l.nota);
  return '<li><span class="q">'+esc(qtdTxt(l))+'</span><span class="n">'+esc(nome)+
    (extra.length?'<small>'+esc(extra.join(' · '))+'</small>':'')+'</span></li>';
}
function matchRecipe(r,q){
  if(!q) return true;
  if(norm(r.nome).indexOf(q)>=0) return true;
  // busca também pelos ingredientes e seus apelidos: "campari" acha Negroni e Americano
  return (r.ingredientes||[]).some(l=>{
    const i=ingById[l.ing]; if(!i) return false;
    return norm(i.nome).indexOf(q)>=0||(i.apelidos||[]).some(a=>norm(a).indexOf(q)>=0);
  });
}
/* avaliações do grupo para esta receita: pelo nome do drink, sem acento nem maiúscula */
function notasDoGrupo(r){const n=norm(r.nome);return (entries||[]).filter(e=>norm(e.drinkName)===n);}
function mediaGrupo(list){return list.length?list.reduce((a,e)=>a+((e.ratings&&e.ratings.drinkGeral)||0),0)/list.length:null;}

/* ---------- lista ---------- */
async function showRecipes(){
  renderRFilters();
  if(catState!=='ok'){
    document.getElementById('recipes').innerHTML='<p class="loading" role="status">Carregando as receitas…</p>';
    await loadCatalog();
  }
  renderRecipes();
}
function retryCatalog(){
  document.getElementById('recipes').innerHTML='<p class="loading" role="status">Carregando as receitas…</p>';
  loadCatalog(true).then(renderRecipes);
}
function renderRFilters(){
  // "Você faz" só aparece com algo marcado na Geladeira; é independente do sabor
  const temCasa=typeof armario==='function'&&armario().length>0;
  if(!temCasa) rFilter.faz=false;
  document.getElementById('r-flavors').innerHTML=(temCasa?'<button type="button" class="chip chip-faz" aria-pressed="'+rFilter.faz+'" onclick="toggleFaz()">Você faz</button>':'')+[['','Todos']].concat(SABORES.map(s=>[s,cap(s)])).map(([k,t])=>
    '<button type="button" class="chip" aria-pressed="'+(rFilter.sabor===k)+'" onclick="setRFilter(\'sabor\',\''+k+'\')">'+t+'</button>').join('');
  document.getElementById('r-cx').innerHTML=[['','Todas']].concat(COMPLEX.map(s=>[s,cap(s)])).map(([k,t])=>
    '<button type="button" role="radio" aria-checked="'+(rFilter.cx===k)+'" onclick="setRFilter(\'cx\',\''+k+'\')">'+t+'</button>').join('');
}
function setRFilter(k,v){rFilter[k]=v;renderRFilters();renderRecipes();}
function clearRFilters(){rFilter={sabor:'',cx:'',faz:false};renderRFilters();renderRecipes();}
// foto de receita que não carrega vira o bloco com a inicial
function rFotoQuebrada(img){
  const d=document.createElement('span'); d.className='rthumb ph'; d.setAttribute('aria-hidden','true');
  const n=img.closest('.rcard'); d.textContent=initialOf(n?n.querySelector('.rname').textContent:''); img.replaceWith(d);
}
function toggleFaz(){rFilter.faz=!rFilter.faz;renderRFilters();renderRecipes();}
function toggleArchived(){showArchived=!showArchived;renderRecipes();}
/* o: opções da geladeira. falta = o ingrediente que falta, em destaque abaixo do nome;
   trocas = substituições possíveis ({de, por}); semSelo = no "Você faz agora" o selo seria repetição. */
function recipeCard(r,o){
  o=o||{};
  const falta=o.falta, trocas=o.trocas||[];
  const m=mediaGrupo(notasDoGrupo(r)), faz=!falta&&!o.semSelo&&!r.arquivado&&voceFaz(r);   // 'faz', 'troca' ou false
  const thumb=r.foto?'<img class="rthumb" src="'+esc(r.foto)+'" alt="" loading="lazy" onerror="rFotoQuebrada(this)">'
    :'<span class="rthumb ph" aria-hidden="true">'+esc(initialOf(r.nome))+'</span>';
  return '<button type="button" class="rcard" data-id="'+esc(r.id)+'" onclick="openRecipe(this.dataset.id)">'+thumb+
    '<span class="rbody"><span class="rname">'+esc(r.nome)+'</span>'+
    (falta?'<span class="rfalta">Falta: '+esc(falta)+'</span>':'')+
    (trocas.length?'<span class="rtroca">'+esc(trocaTxt(trocas))+'</span>':'')+'<span class="rmeta">'+esc(metaLine(r))+'</span>'+
    (r.origem==='app'||r.arquivado||faz||trocas.length?'<span class="selos">'+(faz==='faz'?'<span class="selo casa">Você faz</span>':'')+
      (trocas.length||faz==='troca'?'<span class="selo troca">'+(faz==='troca'?'Você faz com substituição':'Com substituição')+'</span>':'')+(r.origem==='app'?'<span class="selo">Do grupo</span>':'')+
      (r.arquivado?'<span class="selo arq">Arquivada</span>':'')+'</span>':'')+'</span>'+
    // sem nota, não mostra nada: "sem avaliação" em toda linha polui a lista
    (m!=null?'<span class="rscore"><span class="sr-only">Nota do grupo </span>'+STAR+fmt1(m)+'</span>':'')+
    '</button>';
}
function renderRecipes(){
  const box=document.getElementById('recipes'); if(!box) return;
  if(catState==='error'){
    box.innerHTML='<div class="empty" role="alert"><p>'+falhaRede('Não consegui carregar as receitas.')+'</p>'+
      '<button class="btn btn-primary" onclick="retryCatalog()">Tentar de novo</button></div>';
    return;
  }
  if(catState!=='ok') return;
  const raw=document.getElementById('r-q').value.trim(), q=norm(raw);
  const ativos=recipes.filter(r=>!r.arquivado);
  const porTexto=ativos.filter(r=>matchRecipe(r,q));
  const list=porTexto.filter(r=>(!rFilter.sabor||(r.sabor&&(r.sabor.principal===rFilter.sabor||r.sabor.secundario===rFilter.sabor)))&&
    (!rFilter.cx||r.complexidade===rFilter.cx)&&(!rFilter.faz||voceFaz(r))).sort(byNome);
  const filtrando=!!(q||rFilter.sabor||rFilter.cx||rFilter.faz);
  let h='<p class="r-count" role="status">'+(filtrando?list.length+' de '+ativos.length:ativos.length)+' receitas</p>';
  if(list.length) h+='<div class="rlist">'+list.map(r=>recipeCard(r)).join('')+'</div>';
  else if(q&&porTexto.length) h+='<div class="empty"><p>Com esses filtros nenhuma aparece. Tire os filtros para ver '+
    (porTexto.length===1?'a receita que achei':'as '+porTexto.length+' que achei')+'.</p><button class="btn btn-primary" onclick="clearRFilters()">Limpar filtros</button></div>';
  else if(raw) h+='<div class="empty"><p>“'+esc(raw)+'” ainda não está nas receitas. Procure na internet ou cadastre você mesmo.</p>'+
    '<button class="btn btn-primary btn-block" onclick="openWeb(document.getElementById(\'r-q\').value)">Procurar na internet</button>'+
    '<button class="btn btn-ghost btn-block" onclick="openRecipeForm(document.getElementById(\'r-q\').value.trim())">Cadastrar “'+esc(raw)+'”</button></div>';
  else if(rFilter.faz&&!rFilter.sabor&&!rFilter.cx) h+='<div class="empty"><p>Com o que está marcado na Geladeira ainda não sai nenhuma receita.</p><button class="btn btn-primary" onclick="go(\'casa\')">Abrir a Geladeira</button></div>';
  else h+='<div class="empty"><p>Tire um dos filtros para ver mais receitas.</p><button class="btn btn-primary" onclick="clearRFilters()">Limpar filtros</button></div>';
  const arq=recipes.filter(r=>r.arquivado);
  if(showArchived&&arq.length) h+='<p class="r-count">Arquivadas</p><div class="rlist">'+arq.sort(byNome).map(r=>recipeCard(r)).join('')+'</div>';
  if(raw&&list.length) h+='<button class="link-btn web-mais" onclick="openWeb(document.getElementById(\'r-q\').value)">Procurar mais na internet</button>';
  h+='<div class="r-foot">'+
    (arq.length?'<button class="link-btn" onclick="toggleArchived()">'+(showArchived?'Esconder as arquivadas':'Ver as arquivadas ('+arq.length+')')+'</button>':'')+
    '<button class="link-btn" onclick="exportCatalog()">Exportar todas as receitas</button></div>';
  box.innerHTML=h;
  if(isOpen('s-casa')) renderCasa();   // receita salva ou arquivada muda o que dá para fazer
}
/* Com o catálogo editável, o acervo não é mais reimportável: o arquivo é a cópia de segurança. */
function exportCatalog(){
  const data={exportado_em:new Date().toISOString(),receitas:recipes,ingredientes:ingList};
  const blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download='nossos-drinks-receitas-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  showToast('Arquivo das receitas salvo');
}

/* ---------- ficha ---------- */
function meter(label,val,niveis){
  const i=niveis.indexOf(val);
  return '<div class="meter"><span class="mk">'+label+'</span><span class="bars" aria-hidden="true">'+
    niveis.map((_,k)=>'<i'+(k<=i?' class="on"':'')+'></i>').join('')+'</span><span class="mv">'+esc(cap(val||'—'))+'</span></div>';
}
function openRecipe(id){
  const r=recipes.find(x=>x.id===id); if(!r) return;
  if(isOpen('ov-rform')) hideRecipeForm();   // tocou num drink da busca do cadastro
  openRecipeId=id; porcoes=1; renderRecipeSheet(r);
  const ov=document.getElementById('ov-recipe');
  // vindo da busca do cadastro, a ficha toma o lugar dele no histórico
  if(!isOpen('ov-recipe')){ ov.classList.add('active'); swapLayer('rform','recipe'); }
  ov.scrollTop=0;
}
function renderRecipeSheet(r){
  const notas=notasDoGrupo(r), m=mediaGrupo(notas);
  const sabor=r.sabor?cap(r.sabor.principal)+(r.sabor.secundario?' e '+r.sabor.secundario:''):'';
  const variacoes=recipes.filter(x=>x.variacao_de===r.id&&!x.arquivado).sort(byNome);
  const mae=r.variacao_de&&recipes.find(x=>x.id===r.variacao_de);
  const tags=[];
  if(r.origem==='app') tags.push('<span class="selo">Do grupo</span>');
  if(r.iba) tags.push('<span class="selo iba">IBA · '+esc(r.iba)+'</span>');
  if(r.arquivado) tags.push('<span class="selo arq">Arquivada</span>');
  const credito=[];
  if(r.origem==='app'&&r.criado_por) credito.push('Criada por '+esc(r.criado_por)+(r.criado_em?', '+esc(quando(r.criado_em)):''));
  else if(r.fonte) credito.push((r.iba?'Receita da IBA':'Receita de referência')+', <a href="'+esc(r.fonte)+'" target="_blank" rel="noopener">fonte</a>');
  if(r.editado_por) credito.push('Editada por '+esc(r.editado_por)+(r.editado_em?', '+esc(quando(r.editado_em)):''));
  if(r.arquivado&&r.arquivado_por) credito.push('Arquivada por '+esc(r.arquivado_por));
  const kv=[['Copo',r.copo],['Guarnição',r.guarnicao],['Técnica',cap(tecLabel(r))],['Tempo',r.tempo?r.tempo+' min':'']].filter(x=>x[1]);
  document.getElementById('recipe').innerHTML=
    '<div class="sheet-head"><h2 id="recipe-title"'+(r.nome.length>30?' class="longo"':'')+'>'+esc(r.nome)+'</h2><button class="x" onclick="closeRecipe()" aria-label="Fechar"><svg aria-hidden="true"><use href="#i-close"/></svg></button></div>'+
    (r.foto?'<img class="r-photo" src="'+esc(r.foto)+'" alt="'+esc(r.nome)+'">':'')+
    (tags.length?'<div class="r-tags">'+tags.join('')+'</div>':'')+
    '<p class="r-lead">'+esc(cap([sabor,destLabel(r)].filter(Boolean).join(' · ')))+'</p>'+
    (mae?'<p class="r-var">Variação de <button class="link-btn" data-id="'+esc(mae.id)+'" onclick="openRecipe(this.dataset.id)">'+esc(mae.nome)+'</button></p>':'')+
    (notas.length?'<div class="r-group"><div class="rg-head"><span class="k">O grupo já provou</span><span class="rg-n">'+STAR+fmt1(m)+'</span></div><ul>'+
      notas.map(e=>'<li><span>'+esc([e.venueName,e.author].filter(Boolean).join(' · '))+'</span><b>'+fmtNota((e.ratings&&e.ratings.drinkGeral)||0)+'</b></li>').join('')+
      '</ul></div>':'')+
    '<section class="r-sec"><div class="r-porc"><h3>Ingredientes</h3>'+
      '<div class="porc" role="group" aria-label="Para quantas pessoas"><button type="button" onclick="setPorcoes(-1)" aria-label="Menos uma pessoa">−</button>'+
      '<span id="porc-n" aria-live="polite"></span><button type="button" onclick="setPorcoes(1)" aria-label="Mais uma pessoa">+</button></div></div>'+
      '<ul class="ings" id="r-ings"></ul><p class="porc-dica" id="porc-dica" hidden></p></section>'+
    '<section class="r-sec"><h3>Preparo</h3><p class="r-prep">'+esc(r.preparo||'')+'</p></section>'+
    (kv.length?'<div class="kv info">'+kv.map(x=>'<span class="k">'+x[0]+'</span><span>'+esc(x[1])+'</span>').join('')+'</div>':'')+
    '<section class="r-sec"><h3>Perfil</h3>'+
      meter('Complexidade',r.complexidade,COMPLEX)+meter('Doçura',r.docura,DOCURAS)+meter('Álcool',r.alcool,['leve','médio','forte'])+
    '</section>'+
    (r.observacoes?'<div class="quote r-obs">'+esc(r.observacoes)+'</div>':'')+
    (variacoes.length?'<section class="r-sec"><h3>'+(variacoes.length===1?'1 variação':variacoes.length+' variações')+'</h3><div class="rlist">'+variacoes.map(r=>recipeCard(r)).join('')+'</div></section>':'')+
    (credito.length?'<p class="r-credit">'+credito.join(' · ')+'</p>':'')+
    '<div class="r-actions">'+
      (r.arquivado||!AVALIACOES_ON?'':'<button class="btn btn-primary btn-block" onclick="rateFromRecipe()">Avaliar este drink</button>')+
      '<button class="btn btn-secondary btn-block" onclick="editRecipe()">Editar receita</button>'+
      (isFounder()?(r.arquivado?'<button class="btn btn-ghost btn-block" onclick="setArchived(false)">Desarquivar</button>'
        :'<button class="btn btn-ghost btn-block" id="r-arch" onclick="askArchive(this)">Arquivar</button>'):'')+
    '</div>';
  renderIngs(r);
}
/* As receitas são de uma dose. "Para N pessoas" multiplica as medidas na tela; nada é salvo. */
let porcoes=1;
function escala(l,n){
  if(l.qtd==null||n===1) return l;
  let q=l.qtd*n;
  let unid=l.unid;
  if(unid==='colher de chá'&&q>=6){ unid='colher de sopa'; q=q/3; }   // 3 de chá = 1 de sopa
  q=unid==='ml'&&q>=100?Math.round(q/5)*5:Math.round(q*2)/2||Math.round(q*100)/100;   // 487 ml vira 485; colheres de meia em meia
  return Object.assign({},l,{qtd:q,unid:unid});
}
function renderIngs(r){
  const ul=document.getElementById('r-ings'); if(!ul) return;
  ul.innerHTML=(r.ingredientes||[]).map(l=>ingLine(escala(l,porcoes))).join('');
  document.getElementById('porc-n').textContent=porcoes===1?'1 pessoa':porcoes+' pessoas';
  document.querySelector('.porc button').disabled=porcoes<=1;
  const dica=document.getElementById('porc-dica');
  dica.hidden=porcoes===1;
  if(porcoes>1) dica.textContent='Medidas para '+porcoes+' copos. Numa jarra, misture tudo menos o gelo e o que tem gás, e complete cada copo na hora.';
}
function setPorcoes(d){ porcoes=Math.min(50,Math.max(1,porcoes+d)); const r=currentRecipe(); if(r) renderIngs(r); }
function closeRecipe(viaBack){hideRecipe(); if(!viaBack) dropLayer('recipe');}
function hideRecipe(){document.getElementById('ov-recipe').classList.remove('active'); openRecipeId=null;}
function currentRecipe(){return recipes.find(x=>x.id===openRecipeId);}
function rateFromRecipe(){
  const r=currentRecipe(); if(!r) return;
  hideRecipe();
  openWizard(r.nome);   // o cadastro de avaliação troca a ficha no histórico
}
/* arquivar pede um segundo toque, como apagar comentário */
function askArchive(btn){
  if(btn.dataset.armed){ setArchived(true); return; }
  btn.dataset.armed='1'; btn.classList.add('armed'); btn.textContent='Arquivar mesmo? Toque de novo';
  setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.classList.remove('armed'); btn.textContent='Arquivar'; } },4000);
}
async function setArchived(flag){
  const r=currentRecipe(); if(!r) return;
  const novo=Object.assign({},r);
  if(flag){ novo.arquivado=true; novo.arquivado_por=user; novo.arquivado_em=Date.now(); }
  else { delete novo.arquivado; delete novo.arquivado_por; delete novo.arquivado_em; }
  if(!await upsertCat('drink',novo)){ renderRecipeSheet(r); return; }
  putRecipe(novo); renderRecipeSheet(novo); renderRecipes();
  showToast(flag?'Receita arquivada. Ela some da lista e continua guardada.':'Receita de volta na lista');
}

/* ---------- cadastrar e editar ---------- */
let rf=null, rfStart='', rfSaving=false, pick=null;
const RF_INPUTS=['rf-nome','rf-preparo','rf-copo','rf-guarn','rf-tempo','rf-var','rf-obs'];
function rfView(v){
  ['find','form','pick'].forEach(x=>document.getElementById('rf-'+x).hidden=(x!==v));
  document.getElementById('ov-rform').scrollTop=0;
}
async function openRecipeForm(nome){
  if(catState!=='ok'){ showToast('Carregando as receitas…'); await loadCatalog(); if(catState!=='ok'){ showToast(falhaRede('Não consegui carregar as receitas.')); return; } }
  startRecipeForm(null);
  document.getElementById('ov-rform').classList.add('active'); pushLayer('rform');
  if(typeof nome==='string'&&nome){ rfToForm(nome); return; }   // a busca já foi feita na lista
  document.getElementById('rf-title').textContent='Nova receita';
  document.getElementById('rf-find-q').value='';
  renderFind(); rfView('find');
  document.getElementById('rf-find-q').focus();
}
function editRecipe(){
  const r=currentRecipe(); if(!r) return;
  startRecipeForm(r);
  document.getElementById('rf-form-title').textContent='Editar receita';
  rfView('form');
  document.getElementById('ov-rform').classList.add('active'); pushLayer('rform');
  rfStart=rfSnapshot();
}
function startRecipeForm(base){
  const b=base||{};
  rf={base:base, ings:(b.ingredientes||[]).map(l=>Object.assign({},l)),
    s1:(b.sabor&&b.sabor.principal)||'', s2:(b.sabor&&b.sabor.secundario)||'',
    cx:b.complexidade||'', doc:b.docura||'', tec:(b.tecnica||[]).slice(), dest:b.destilado||'',
    alc:b.alcool_ajustado?b.alcool:''};
  document.getElementById('rf-nome').value=b.nome||'';
  document.getElementById('rf-preparo').value=b.preparo||'';
  document.getElementById('rf-copo').value=b.copo||'';
  document.getElementById('rf-guarn').value=b.guarnicao||'';
  document.getElementById('rf-tempo').value=b.tempo||'';
  document.getElementById('rf-obs').value=b.observacoes||'';
  document.getElementById('rf-foto').value='';
  setPhotoPreview('rf-foto',b.foto||null);
  document.getElementById('rf-err').hidden=true;
  document.getElementById('rf-web').hidden=true;
  document.getElementById('rf-copos').innerHTML=[...new Set(recipes.map(x=>x.copo).filter(Boolean))].sort()
    .map(c=>'<option value="'+esc(c)+'">').join('');
  document.getElementById('rf-var').innerHTML='<option value="">Não</option>'+recipes.filter(x=>x.id!==b.id&&!x.arquivado).sort(byNome)
    .map(x=>'<option value="'+esc(x.id)+'"'+(x.id===b.variacao_de?' selected':'')+'>'+esc(x.nome)+'</option>').join('');
  renderRF();
}
function rfToForm(nome){
  document.getElementById('rf-nome').value=nome;
  document.getElementById('rf-form-title').textContent='Nova receita';
  rfView('form');
  rfStart=rfSnapshot();   // o nome vindo da busca não conta como "preenchido"
}
function renderFind(){
  const raw=document.getElementById('rf-find-q').value.trim(), q=norm(raw);
  const box=document.getElementById('rf-find-list');
  if(!q){ box.innerHTML=''; return; }
  const achados=recipes.filter(r=>norm(r.nome).indexOf(q)>=0)
    .sort((a,b)=>(norm(b.nome).indexOf(q)===0)-(norm(a.nome).indexOf(q)===0)||byNome(a,b)).slice(0,6);
  box.innerHTML=(achados.length?'<p class="r-count">É um destes?</p><div class="rlist">'+achados.map(r=>recipeCard(r)).join('')+'</div>':'')+
    '<button class="btn btn-primary btn-block find-go" onclick="rfToForm(document.getElementById(\'rf-find-q\').value.trim())">'+
    (achados.length?'É outro: cadastrar “'+esc(raw)+'”':'Cadastrar “'+esc(raw)+'”')+'</button>';
}
function rfSnapshot(){
  return JSON.stringify([RF_INPUTS.map(id=>document.getElementById(id).value.trim()),
    document.getElementById('rf-foto').files.length, rf.ings, rf.s1, rf.s2, rf.cx, rf.doc, rf.tec, rf.dest, rf.alc]);
}
function closeRecipeForm(viaBack){
  // da busca, nada foi preenchido de verdade: fecha direto
  if(document.getElementById('rf-find').hidden && rfSnapshot()!==rfStart){
    if(viaBack) pushLayer('rform');
    openDiscard('rform',!!rf.base); return;
  }
  hideRecipeForm(); if(!viaBack) dropLayer('rform');
}
function hideRecipeForm(){document.getElementById('ov-rform').classList.remove('active');}

function choiceButtons(lista,atual,fn,tipo,desab){
  return lista.map(([k,t])=>'<button type="button" class="chip" role="'+(tipo==='multi'?'checkbox':'radio')+'" aria-checked="'+
    (tipo==='multi'?atual.indexOf(k)>=0:atual===k)+'"'+(desab===k?' disabled':'')+' onclick="'+fn+'(\''+k+'\')">'+t+'</button>').join('');
}
function renderRF(){
  renderRfIngs();
  document.getElementById('rf-s1').innerHTML=choiceButtons(SABORES.map(s=>[s,cap(s)]),rf.s1,'rfSet1');
  document.getElementById('rf-s2').innerHTML=choiceButtons(SABORES.map(s=>[s,cap(s)]),rf.s2,'rfSet2','',rf.s1);
  document.getElementById('rf-cx').innerHTML=COMPLEX.map(s=>'<button type="button" role="radio" aria-checked="'+(rf.cx===s)+'" onclick="rfSet(\'cx\',\''+s+'\')">'+cap(s)+'</button>').join('');
  document.getElementById('rf-cx-hint').textContent=rf.cx?CX_HINT[rf.cx]:'Só a técnica conta, não a dificuldade de achar ingrediente.';
  document.getElementById('rf-doc').innerHTML=DOCURAS.map(s=>'<button type="button" role="radio" aria-checked="'+(rf.doc===s)+'" onclick="rfSet(\'doc\',\''+s+'\')">'+cap(s)+'</button>').join('');
  document.getElementById('rf-tec').innerHTML=choiceButtons(TECNICAS,rf.tec,'rfTec','multi');
  document.getElementById('rf-dest').innerHTML=choiceButtons(DESTILADOS.map(s=>[s,cap(s)]),rf.dest||sugerirDestilado(),'rfDest');
  renderRfAlcool();
}
function rfSet1(v){ rf.s1=v; if(rf.s2===v) rf.s2=''; renderRF(); }
function rfSet2(v){ rf.s2=(rf.s2===v?'':v); renderRF(); }   // o secundário é opcional: tocar de novo tira
function rfSet(k,v){ rf[k]=v; renderRF(); }
function rfTec(v){ const i=rf.tec.indexOf(v); if(i>=0) rf.tec.splice(i,1); else rf.tec.push(v); renderRF(); }
function rfDest(v){ rf.dest=v; renderRF(); }
function rfAlcool(v){ rf.alc=v; renderRfAlcool(); }
/* destilado base sugerido pelos ingredientes, até a pessoa escolher outro */
function sugerirDestilado(){
  const mapa={'gin':'gin','vodka':'vodka','cachaca':'cachaça','tequila':'tequila'};
  let outro=false, algum=false;
  for(const l of rf.ings){
    const i=ingById[l.ing]; if(!i) continue;
    if(i.teor>0) algum=true;
    if(i.categoria!=='destilado') continue;
    if(mapa[i.id]) return mapa[i.id];
    if(/^rum/.test(i.id)) return 'rum';
    if(/whisk|bourbon|scotch/.test(i.id)) return 'whisky';
    outro=true;
  }
  return (outro||algum)?'outro':(rf.ings.length?'nenhum':'');
}
function rfDraft(){ return {ingredientes:rf.ings, tecnica:rf.tec, liquidificador:rf.base&&rf.base.liquidificador}; }
function renderRfAlcool(){
  const c=calcAlcool(rfDraft()), sel=document.getElementById('rf-alc');
  const auto=rf.ings.length?'Calculado: '+c[1]+' (cerca de '+fmtNum(c[0])+'%)':'Calculado pelos ingredientes';
  sel.innerHTML='<option value="">'+esc(auto)+'</option>'+ALCOOIS.map(a=>'<option value="'+a+'"'+(rf.alc===a?' selected':'')+'>'+cap(a)+'</option>').join('');
  document.getElementById('rf-alc-hint').textContent=rf.alc
    ?'O cálculo dá '+c[1]+'. Vale o que você escolheu.'
    :'Soma o álcool dos ingredientes e a água do gelo. Discordou? Escolha a faixa certa.';
}
function renderRfIngs(){
  const box=document.getElementById('rf-ings');
  if(!rf.ings.length){ box.innerHTML='<p class="rf-none">Toque em “Adicionar ingrediente” e escolha da lista.</p>'; return; }
  box.innerHTML=rf.ings.map((l,i)=>{
    const nome=esc(ingNome(l.ing)), semQtd=UNID_SEM_QTD.indexOf(l.unid)>=0;
    return '<div class="ing-row">'+
      '<div class="ing-top"><span class="ing-name">'+nome+'</span>'+
        '<button type="button" class="x" onclick="rfRemoveIng('+i+')" aria-label="Tirar '+nome+'"><svg aria-hidden="true"><use href="#i-close"/></svg></button></div>'+
      '<div class="ing-fields">'+
        (semQtd?'':'<input type="text" inputmode="decimal" class="ing-q" value="'+(l.qtd!=null?fmtNum(l.qtd):'')+'" placeholder="Qtd." aria-label="Quantidade de '+nome+'" oninput="rfIngSet('+i+',\'qtd\',this.value)">')+
        '<select class="ing-u" aria-label="Unidade de '+nome+'" onchange="rfIngUnid('+i+',this.value)">'+
          UNIDADES.map(u=>'<option value="'+u+'"'+(u===l.unid?' selected':'')+'>'+(u==='splash'?'um pouco':u==='completar'?'para completar':u)+'</option>').join('')+
        '</select></div>'+
      '<div class="ing-fields"><input type="text" class="ing-c" value="'+esc(l.como||'')+'" placeholder="Detalhe: suco, clara…" aria-label="Detalhe de '+nome+'" oninput="rfIngSet('+i+',\'como\',this.value)">'+
        '<label class="ing-opt"><input type="checkbox"'+(l.opcional?' checked':'')+' onchange="rfIngSet('+i+',\'opcional\',this.checked)">Opcional</label></div>'+
    '</div>';
  }).join('');
}
function rfIngSet(i,k,v){
  const l=rf.ings[i]; if(!l) return;
  if(k==='qtd'){ const n=parseFloat(String(v).replace(',','.')); if(isNaN(n)) delete l.qtd; else l.qtd=n; }
  else if(k==='como'){ v=v.trim(); if(v) l.como=v; else delete l.como; }
  else if(k==='opcional'){ if(v) l.opcional=true; else delete l.opcional; }
  renderRfAlcool();
  if(!rf.dest) document.getElementById('rf-dest').innerHTML=choiceButtons(DESTILADOS.map(s=>[s,cap(s)]),sugerirDestilado(),'rfDest');
}
function rfIngUnid(i,u){
  const l=rf.ings[i]; if(!l) return;
  const era=l.unid; l.unid=u;
  if(UNID_SEM_QTD.indexOf(u)>=0){ l.completa=true; delete l.qtd; }   // completar o copo entra depois de bater, sem diluir
  else if(UNID_SEM_QTD.indexOf(era)>=0) delete l.completa;
  renderRfIngs(); renderRfAlcool();
}
function rfRemoveIng(i){ rf.ings.splice(i,1); renderRF(); }
function unidPadrao(ing){ return {'bitter':'dash','erva':'folhas'}[ing&&ing.categoria]||'ml'; }

/* ---------- escolher ingredientes ----------
   Nunca aceita texto solto: só oferece o que existe. Criar ingrediente novo é a
   última linha, um gesto deliberado. A lista nasce com os já marcados, vindos
   de fora (aqui, do formulário; na geladeira, da foto). */
function rfPickerOpen(){return !document.getElementById('rf-pick').hidden;}
function openPicker(){
  pick={sel:rf.ings.map(l=>l.ing), novo:null};
  document.getElementById('pick-q').value='';
  rfView('pick'); renderPicker(); pushLayer('ipick');
}
function closePicker(viaBack){ rfView('form'); pick=null; if(!viaBack) dropLayer('ipick'); }
function pickerDone(){
  const sel=pick.sel;
  rf.ings=rf.ings.filter(l=>sel.indexOf(l.ing)>=0);
  sel.forEach(id=>{ if(!rf.ings.some(l=>l.ing===id)) rf.ings.push({ing:id,unid:unidPadrao(ingById[id])}); });
  closePicker(); renderRF();
}
function pickToggle(id,on){
  const i=pick.sel.indexOf(id);
  if(on&&i<0) pick.sel.push(id); if(!on&&i>=0) pick.sel.splice(i,1);
  updatePickDone();
}
function updatePickDone(){
  const n=pick.sel.length;
  document.getElementById('pick-done').textContent=n?'Pronto · '+n+(n===1?' ingrediente':' ingredientes'):'Pronto';
}
function matchIng(i,q){return !q||norm(i.nome).indexOf(q)>=0||(i.apelidos||[]).some(a=>norm(a).indexOf(q)>=0);}
function renderPicker(){
  const raw=document.getElementById('pick-q').value.trim(), q=norm(raw);
  const list=ingList.filter(i=>matchIng(i,q));
  const row=i=>'<label class="pick-row"><input type="checkbox"'+(pick.sel.indexOf(i.id)>=0?' checked':'')+
    ' onchange="pickToggle(\''+esc(i.id)+'\',this.checked)"><span>'+esc(i.nome)+'</span>'+(q?'<small>'+esc(catNome(i.categoria))+'</small>':'')+'</label>';
  let h='';
  if(q) h=list.map(row).join('');
  else CATEGORIAS_ING.forEach(c=>{   // sem busca, agrupado por tipo
    const g=list.filter(i=>(i.categoria||'outro')===c||(c==='outro'&&CATEGORIAS_ING.indexOf(i.categoria)<0));
    if(g.length) h+='<p class="pick-cat">'+esc(catNome(c))+'</p>'+g.map(row).join('');
  });
  if(pick.novo) h+=newIngForm();
  else h+='<button type="button" class="pick-new" onclick="startNewIng()">'+
    (raw?(list.length?'Não é nenhum desses? ':'Não achei “'+esc(raw)+'”. ')+'Criar ingrediente novo':'Não achou? Criar ingrediente novo')+'</button>';
  document.getElementById('pick-list').innerHTML=h;
  updatePickDone();
}
function startNewIng(){
  pick.novo={nome:document.getElementById('pick-q').value.trim()};
  renderPicker();
  const f=document.getElementById('ni-nome'); f.focus(); f.scrollIntoView({block:'center'});
}
function newIngForm(){
  const n=pick.novo;
  return '<div class="new-ing"><p class="vish-q">Ingrediente novo</p>'+
    '<div class="field"><label for="ni-nome">Nome</label><input type="text" id="ni-nome" value="'+esc(n.nome)+'" autocomplete="off" placeholder="Ex.: Licor Beirão"></div>'+
    '<div class="field"><label for="ni-cat">Tipo</label><select id="ni-cat">'+CATEGORIAS_ING.map(c=>'<option value="'+c+'">'+catNome(c)+'</option>').join('')+'</select></div>'+
    '<div class="field"><label for="ni-teor">Teor alcoólico, em %</label><input type="text" id="ni-teor" inputmode="decimal" autocomplete="off" placeholder="0">'+
      '<div class="hint">0 para quem não tem álcool. Gin e vodka têm 40; vermute, uns 16.</div></div>'+
    '<div class="field"><label for="ni-apel">Outros nomes <i>(opcional)</i></label><input type="text" id="ni-apel" autocomplete="off" placeholder="Separe por vírgula: lime, suco de limão">'+
      '<div class="hint">Assim a busca acha o mesmo ingrediente por qualquer nome.</div></div>'+
    '<div class="new-ing-actions"><button type="button" class="btn btn-ghost" onclick="cancelNewIng()">Cancelar</button>'+
      '<button type="button" class="btn btn-primary btn-block" id="ni-go" onclick="createIngredient()">Criar e marcar</button></div></div>';
}
function cancelNewIng(){ pick.novo=null; renderPicker(); }
async function createIngredient(){
  const nome=document.getElementById('ni-nome').value.trim();
  if(!nome){ document.getElementById('ni-nome').focus(); showToast('Dê um nome ao ingrediente'); return; }
  const apel=document.getElementById('ni-apel').value.split(',').map(s=>s.trim()).filter(Boolean);
  // já existe com esse nome ou apelido? marca o que existe em vez de duplicar
  const dup=ingList.find(i=>[nome].concat(apel).some(x=>norm(i.nome)===norm(x)||(i.apelidos||[]).some(a=>norm(a)===norm(x))));
  if(dup){ if(pick.sel.indexOf(dup.id)<0) pick.sel.push(dup.id); pick.novo=null; document.getElementById('pick-q').value='';
    renderPicker(); showToast(dup.nome+' já estava na lista. Marquei.'); return; }
  const teor=parseFloat(document.getElementById('ni-teor').value.replace(',','.'))||0;
  let id=slug(nome), k=2; while(ingById[id]) id=slug(nome)+'-'+(k++);
  const ing={id:id,nome:nome,categoria:document.getElementById('ni-cat').value,teor:teor,
    apelidos:[norm(nome)].concat(apel.map(norm)),criado_por:user,criado_em:Date.now()};
  const btn=document.getElementById('ni-go'); btn.disabled=true; btn.textContent='Criando…';
  const ok=await upsertCat('ingrediente',ing);
  if(!ok){ btn.disabled=false; btn.textContent='Criar e marcar'; return; }
  ingById[id]=ing; ingList.push(ing); ingList.sort(byNome);
  pick.sel.push(id); pick.novo=null; document.getElementById('pick-q').value='';
  renderPicker(); showToast(nome+' entrou na lista de ingredientes');
}

/* ---------- salvar ---------- */
async function saveRecipe(){
  if(rfSaving) return;
  const nome=document.getElementById('rf-nome').value.trim();
  const preparo=document.getElementById('rf-preparo').value.trim();
  const dest=rf.dest||sugerirDestilado();
  const faltam=[];   // [texto, onde levar o foco]
  if(!nome) faltam.push(['nome','rf-nome']);
  if(!rf.ings.length) faltam.push(['ingredientes','rf-ings-lbl']);
  rf.ings.forEach((l,i)=>{ if(UNID_SEM_QTD.indexOf(l.unid)<0&&l.qtd==null) faltam.push(['quantidade de '+ingNome(l.ing),'rf-ings']); });
  if(!preparo) faltam.push(['preparo','rf-preparo']);
  if(!rf.s1) faltam.push(['sabor principal','rf-s1-lbl']);
  if(!rf.cx) faltam.push(['complexidade','rf-cx-lbl']);
  if(!rf.doc) faltam.push(['doçura','rf-doc-lbl']);
  if(!rf.tec.length) faltam.push(['técnica','rf-tec-lbl']);
  if(!dest) faltam.push(['destilado base','rf-dest-lbl']);
  const err=document.getElementById('rf-err');
  if(faltam.length){
    err.textContent='Falta preencher: '+faltam.map(f=>f[0]).join(', ')+'.'; err.hidden=false;
    const alvo=document.getElementById(faltam[0][1]);
    alvo.scrollIntoView({block:'center'}); if(alvo.matches('input,textarea')) alvo.focus({preventScroll:true});
    return;
  }
  err.hidden=true;
  const btn=document.getElementById('rf-save');
  rfSaving=true; btn.disabled=true; btn.textContent='Salvando…';
  try{
    const b=rf.base||rf.webBase||{}, agora=Date.now();   // webBase: veio da internet, sem id
    const r=Object.assign({},b,{
      id:b.id||(slug(nome)+'-'+Math.random().toString(36).slice(2,6)),
      nome:nome, ingredientes:rf.ings.map(l=>Object.assign({},l)), preparo:preparo,
      sabor:rf.s2?{principal:rf.s1,secundario:rf.s2}:{principal:rf.s1},
      complexidade:rf.cx, docura:rf.doc, destilado:dest,
      tecnica:TECNICAS.map(t=>t[0]).filter(t=>rf.tec.indexOf(t)>=0)
    });
    const opc={copo:'rf-copo',guarnicao:'rf-guarn',observacoes:'rf-obs',variacao_de:'rf-var'};
    Object.keys(opc).forEach(k=>{ const v=document.getElementById(opc[k]).value.trim(); if(v) r[k]=v; else delete r[k]; });
    const tempo=parseInt(document.getElementById('rf-tempo').value,10);
    if(tempo>0) r.tempo=tempo; else delete r.tempo;
    const c=calcAlcool(r); r.alcool_calc=c[0];
    if(rf.alc){ r.alcool=rf.alc; r.alcool_ajustado=true; } else { r.alcool=c[1]; delete r.alcool_ajustado; }
    const f=document.getElementById('rf-foto').files[0];
    if(f) r.foto=await resizeImg(f,900,0.8);
    if(b.id){ r.origem=b.origem||'importado'; r.editado_por=user; r.editado_em=agora; }
    else { r.origem='app'; r.criado_por=user; r.criado_em=agora; }
    if(!await upsertCat('drink',r)) return;   // o formulário fica como está para tentar de novo
    putRecipe(r); renderRecipes();
    hideRecipeForm();
    if(b.id){ dropLayer('rform'); openRecipeId=r.id; renderRecipeSheet(r); showToast('Alterações salvas'); }
    else { openRecipe(r.id); showToast('Receita salva. Agora ela é de todo mundo.'); }
  }finally{
    rfSaving=false; btn.disabled=false; btn.textContent='Salvar receita';
  }
}
