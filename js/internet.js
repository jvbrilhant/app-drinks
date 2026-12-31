/* ==========================================================
   NA INTERNET — busca receitas no TheCocktailDB (base pública e gratuita,
   em inglês, ~600 drinks) quando o drink ou o ingrediente não está no app.
   Script clássico, carregado depois de receitas.js e geladeira.js.

   Nada entra no catálogo sozinho: tocar numa receita abre o formulário
   "Nova receita" já preenchido, e a pessoa confere, traduz e salva.
   A chave "1" é a de teste que o próprio site oferece de graça. Com ela a busca
   por ingrediente da base devolve um drink só, então o app baixa a base inteira
   uma vez (busca por letra, ~440 drinks), guarda enxuta no aparelho por 30 dias
   e procura aqui mesmo. A busca por nome continua indo ao site, que acha mais.
   Depois, a busca com IA entra aqui mesmo, no lugar de buscarWeb().
   ========================================================== */

const CDB='https://www.thecocktaildb.com/api/json/v1/1/';
let webBase=null;          // a base enxuta: [{i,n,t,g,p,x:[[ingrediente,medida]]}]
const K_CDB='nd.cdb.v1', CDB_DIAS=30;
let webQ='', webRes=null, webErro=false, webSeq=0;

/* português -> inglês para o que não está na nossa lista de ingredientes
   (os da lista já têm o nome em inglês nos apelidos) */
const PT_EN={
  'pessego':'peach','cereja':'cherry','baunilha':'vanilla','canela':'cinnamon','cafe':'coffee','chocolate':'chocolate',
  'menta':'mint','hortela':'mint','pepino':'cucumber','gengibre':'ginger','mel':'honey','leite':'milk','creme':'cream',
  'ovo':'egg','clara':'egg white','gema':'egg yolk','sal':'salt','acucar':'sugar','limao':'lime','limao siciliano':'lemon',
  'laranja':'orange','abacaxi':'pineapple','maca':'apple','pera':'pear','uva':'grape','morango':'strawberry',
  'framboesa':'raspberry','amora':'blackberry','mirtilo':'blueberry','melancia':'watermelon','melao':'melon',
  'manga':'mango','banana':'banana','coco':'coconut','maracuja':'passion fruit','goiaba':'guava','kiwi':'kiwi',
  'toranja':'grapefruit','romã':'pomegranate','roma':'pomegranate','lichia':'lychee','damasco':'apricot','ameixa':'plum',
  'figo':'fig','tomate':'tomato','pimenta':'pepper','aipo':'celery','salsao':'celery','manjericao':'basil','alecrim':'rosemary',
  'tomilho':'thyme','lavanda':'lavender','rosa':'rose','cravo':'cloves','noz moscada':'nutmeg','amendoa':'almond',
  'avela':'hazelnut','amendoim':'peanut','cha':'tea','cha preto':'black tea','cha verde':'green tea','agua com gas':'soda water',
  'agua tonica':'tonic water','refrigerante de cola':'cola','cerveja':'beer','vinho':'wine','vinho tinto':'red wine',
  'vinho branco':'white wine','espumante':'champagne','champanhe':'champagne','saque':'sake','conhaque':'brandy',
  'rum':'rum','vodca':'vodka','uisque':'whisky','whisky':'whisky','tequila':'tequila','cachaca':'cachaca','gim':'gin',
  'licor':'liqueur','licor de laranja':'triple sec','licor de cafe':'coffee liqueur','licor de amendoa':'amaretto',
  'xarope':'syrup','groselha':'grenadine','granadina':'grenadine','sorvete':'ice cream','iogurte':'yogurt','suco':'juice'
};
/* nome da base -> id da nossa lista, quando o apelido não resolve sozinho */
const EN_ID={
  'light rum':'rum-branco','white rum':'rum-branco','dark rum':'rum-escuro','spiced rum':'rum-escuro','gold rum':'rum-envelhecido',
  'añejo rum':'rum-envelhecido','powdered sugar':'acucar','brown sugar':'acucar-mascavo','carbonated water':'agua-com-gas',
  'soda water':'agua-com-gas','club soda':'agua-com-gas','tonic water':'agua-tonica','water':'agua','lime':'limao','lemon':'limao-siciliano',
  'lemon peel':'limao-siciliano','lime peel':'limao','orange peel':'laranja','orange spiral':'laranja','mint':'hortela','egg white':'ovo',
  'egg yolk':'ovo','egg':'ovo','heavy cream':'creme-de-leite','light cream':'creme-de-leite','cream':'creme-de-leite','milk':'leite',
  'scotch':'whisky-escoces','blended whiskey':'whisky-escoces','irish whiskey':'whisky-irlandes','rye whiskey':'whiskey-rye',
  'bourbon':'bourbon','brandy':'cognac','apricot brandy':'licor-pessego','peach schnapps':'licor-pessego','coffee liqueur':'licor-cafe',
  'kahlua':'licor-cafe','creme de cacao':'licor-cacau','creme de cassis':'licor-cassis','creme de menthe':'licor-menta',
  'cherry brandy':'licor-cereja','cherry liqueur':'licor-cereja','chambord raspberry liqueur':'licor-framboesa','blue curacao':'triple-sec',
  'orange curacao':'triple-sec','grand marnier':'triple-sec','cointreau':'triple-sec','sweet vermouth':'vermute-rosso',
  'dry vermouth':'vermute-seco','vermouth':'vermute-rosso','champagne':'espumante','prosecco':'espumante','red wine':'vinho-tinto',
  'white wine':'vinho-branco','rose':'vinho-rose','sake':'saque','cola':'refrigerante-cola','coca-cola':'refrigerante-cola',
  'sprite':'refrigerante-limao','7-up':'refrigerante-limao','lemon-lime soda':'refrigerante-limao','ginger ale':'ginger-ale',
  'ginger beer':'ginger-beer','grenadine':'granadina','sugar syrup':'xarope-simples','simple syrup':'xarope-simples',
  'honey':'mel','agave syrup':'xarope-agave','orgeat syrup':'xarope-orgeat','angostura bitters':'angostura','bitters':'angostura',
  'peychaud bitters':'peychauds','orange bitters':'angostura','salt':'sal','nutmeg':'noz-moscada','cinnamon':'canela',
  'cloves':'cravo','vanilla extract':'extrato-baunilha','vanilla':'extrato-baunilha','coffee':'cafe','espresso':'cafe',
  'coconut milk':'leite-de-coco','cream of coconut':'creme-de-coco','coconut cream':'creme-de-coco','sweetened condensed milk':'leite-condensado',
  'pineapple':'abacaxi','orange':'laranja','grapefruit':'toranja','cranberries':'cranberry','strawberries':'morango',
  'raspberries':'framboesa','blackberries':'amora','blueberries':'mirtilo','passion fruit':'maracuja','passion fruit juice':'maracuja',
  'mango':'manga','banana':'banana','watermelon':'melancia','apple':'maca','apple juice':'maca','pear':'pera','grapes':'uva',
  'kiwi':'kiwi','lychee':'lichia','lychee liqueur':'lichia','guava':'goiaba','tomato juice':'tomate','worcestershire sauce':'molho-ingles',
  'tabasco sauce':'molho-pimenta','pepper':'pimenta-do-reino','black pepper':'pimenta-do-reino','ginger':'gengibre','basil':'manjericao',
  'rosemary':'alecrim','absinthe':'absinto','campari':'campari','aperol':'aperol','cynar':'cynar','fernet branca':'fernet',
  'benedictine':'benedictine','green chartreuse':'chartreuse-verde','yellow chartreuse':'chartreuse-amarela','drambuie':'drambuie',
  'maraschino liqueur':'maraschino','lillet blanc':'lillet','pisco':'pisco','mezcal':'mezcal','cachaca':'cachaca'
};
/* copo da base -> nome que o catálogo já usa */
const COPO_PT={
  'highball glass':'Copo alto (highball)','collins glass':'Copo alto (collins)','old-fashioned glass':'Copo baixo (old fashioned)',
  'cocktail glass':'Taça de coquetel','martini glass':'Taça de martini','champagne flute':'Taça flute','coupe glass':'Taça coupé',
  'wine glass':'Taça de vinho','white wine glass':'Taça de vinho','margarita glass':'Taça de margarita','margarita/coupette glass':'Taça de margarita',
  'hurricane glass':'Copo hurricane ou copo alto','copper mug':'Caneca de cobre ou copo baixo','coffee mug':'Caneca','irish coffee cup':'Caneca',
  'brandy snifter':'Taça balão','balloon glass':'Taça balão','shot glass':'Copo de dose','beer mug':'Caneca de chope','beer glass':'Copo de cerveja',
  'pint glass':'Copo de cerveja','mason jar':'Pote de vidro','punch bowl':'Poncheira','pitcher':'Jarra','jar':'Pote de vidro'
};

function cdbGet(path){
  return fetch(CDB+path).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.json(); });
}
function lista(j){ return j&&Array.isArray(j.drinks)?j.drinks:[]; }   // "sem resultado" vem como null ou texto

/* o que mandar para a base: o termo em inglês dos apelidos, o dicionário, e o próprio texto */
function termosEN(raw){
  const q=norm(raw), t=new Set();
  const ing=ingList.find(i=>norm(i.nome)===q||(i.apelidos||[]).some(a=>norm(a)===q))||
            ingList.find(i=>norm(i.nome).indexOf(q)===0);
  if(ing) [ing.nome].concat(ing.apelidos||[]).forEach(a=>t.add(norm(a)));
  if(PT_EN[q]) t.add(PT_EN[q]);
  const semSuco=q.replace(/^(suco|polpa|xarope|licor) de /,'');
  if(PT_EN[semSuco]) t.add(PT_EN[semSuco]);
  t.add(q);
  return [...t];
}
function enxuto(d){
  const x=[];
  for(let k=1;k<=15;k++){ const n=(d['strIngredient'+k]||'').trim(); if(n) x.push([n,(d['strMeasure'+k]||'').trim()]); }
  return {i:d.idDrink,n:d.strDrink,t:d.strDrinkThumb||'',g:d.strGlass||'',p:d.strInstructions||'',x:x};
}
async function baseDaWeb(){
  if(webBase) return webBase;
  try{ const c=JSON.parse(localStorage.getItem(K_CDB)||'null');
    if(c&&c.d&&c.d.length&&Date.now()-c.ts<CDB_DIAS*864e5) return (webBase=c.d); }catch(e){}
  const letras='abcdefghijklmnopqrstuvwxyz0123456789'.split(''), vistos={}, out=[];
  for(let k=0;k<letras.length;k+=6){   // seis por vez, para não martelar o site
    const lotes=await Promise.all(letras.slice(k,k+6).map(l=>cdbGet('search.php?f='+l).then(lista)));
    lotes.flat().forEach(d=>{ if(!vistos[d.idDrink]){ vistos[d.idDrink]=1; out.push(enxuto(d)); } });
  }
  if(!out.length) throw new Error('base vazia');
  webBase=out;
  try{ localStorage.setItem(K_CDB,JSON.stringify({ts:Date.now(),d:out})); }catch(e){}   // sem espaço: baixa de novo na próxima
  return webBase;
}
function temPalavra(txt,t){ return t.length>2&&new RegExp('(^|[^a-z])'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)').test(txt); }

async function buscarWeb(raw){
  const termos=termosEN(raw), q=norm(raw);
  const pedidos=[baseDaWeb()];
  // pelo nome no site também: acha drinks que a base por letra não traz
  [...new Set([q,PT_EN[q]].filter(Boolean))].forEach(t=>pedidos.push(cdbGet('search.php?s='+encodeURIComponent(t)).then(j=>lista(j).map(enxuto)).catch(()=>[])));
  const [base,...porNome]=await Promise.all(pedidos);
  const achados=new Set(), vistos={}, out=[];
  const poe=d=>{ if(!vistos[d.i]){ vistos[d.i]=1; out.push(d); } };
  porNome.flat().forEach(poe);
  base.forEach(d=>{
    const n=norm(d.n);
    if(termos.some(t=>temPalavra(n,t))) return poe(d);
    const ing=d.x.find(([nome])=>termos.some(t=>temPalavra(norm(nome),t)));
    if(ing){ achados.add(ing[0]); poe(d); }
  });
  out.forEach(d=>{ d._noApp=recipes.some(r=>norm(r.nome)===norm(d.n)); });
  out.sort((a,b)=>(a._noApp-b._noApp)||String(a.n).localeCompare(String(b.n)));
  out.forEach(d=>{ webMapa[d.i]=d; });
  return {itens:out.slice(0,60), ings:[...achados].slice(0,4)};
}
let webMapa={};

/* ---------- a folha ---------- */
function openWeb(raw){
  raw=String(raw||'').trim(); if(!raw) return;
  if(isOpen('ov-casa')){   // da Geladeira: guarda o que foi marcado e a folha toma o lugar dela
    setArmario(casaSel); casaSel=null; document.getElementById('ov-casa').classList.remove('active');
    if(isOpen('s-casa')) renderCasa();
    swapLayer('casa','web');
  } else pushLayer('web');
  document.getElementById('ov-web').classList.add('active');
  document.getElementById('web-q').value=raw;
  procurarWeb();
}
function closeWeb(viaBack){
  webSeq++;   // resposta que chegar depois é ignorada
  document.getElementById('ov-web').classList.remove('active');
  if(!viaBack) dropLayer('web');
}
async function procurarWeb(){
  const raw=document.getElementById('web-q').value.trim(); if(!raw) return;
  const seq=++webSeq; webQ=raw; webRes=null; webErro=false; renderWeb();
  try{ const r=await buscarWeb(raw); if(seq!==webSeq) return; webRes=r; }
  catch(e){ if(seq!==webSeq) return; webErro=true; }
  renderWeb();
}
function renderWeb(){
  const box=document.getElementById('web-list');
  if(webErro){
    box.innerHTML='<div class="empty" role="alert"><p>'+(navigator.onLine===false?'Sem internet agora. ':'')+
      'Não consegui falar com o TheCocktailDB. Tente de novo daqui a pouco.</p>'+
      '<button class="btn btn-primary" onclick="procurarWeb()">Tentar de novo</button></div>';
    return;
  }
  if(!webRes){ box.innerHTML='<p class="loading" role="status">'+(webBase?'Procurando “'+esc(webQ)+'”…':'Baixando a base de receitas. Só da primeira vez, leva uns segundos…')+'</p>'; return; }
  const it=webRes.itens;
  if(!it.length){
    box.innerHTML='<div class="empty"><p>Nada com “'+esc(webQ)+'” por lá. A base é em inglês e tem poucos drinks brasileiros: tente outro nome, ou cadastre você mesmo.</p>'+
      '<button class="btn btn-primary" onclick="webCadastrar()">Cadastrar “'+esc(webQ)+'”</button></div>';
    return;
  }
  box.innerHTML='<p class="r-count" role="status">'+it.length+(it.length===1?' receita':' receitas')+
    (webRes.ings.length?' com '+esc(webRes.ings.join(', ')):'')+'</p><div class="rlist">'+it.map(d=>
    '<button type="button" class="rcard" data-id="'+esc(d.i)+'" onclick="trazerWeb(this)">'+
      (d.t?'<img class="rthumb" src="'+esc(d.t)+'/small" alt="" loading="lazy" onerror="rFotoQuebrada(this)">'
        :'<span class="rthumb ph" aria-hidden="true">'+esc(initialOf(d.n))+'</span>')+
      '<span class="rbody"><span class="rname">'+esc(d.n)+'</span>'+
      '<span class="rmeta">'+esc(d.x.filter(([n])=>!/^ice$/i.test(n)).slice(0,3).map(([n])=>n.toLowerCase()).join(' · '))+'</span>'+
      (d._noApp?'<span class="selos"><span class="selo">Já está no app</span></span>':'')+'</span></button>').join('')+'</div>';
}
function webCadastrar(){
  const q=webQ; closeWeb(true); swapLayer('web','rform');
  startRecipeForm(null); document.getElementById('ov-rform').classList.add('active'); rfToForm(q);
}

/* ---------- trazer para o formulário ---------- */
function ingDaBase(nome){
  const n=norm(nome).replace(/^fresh /,'');
  if(EN_ID[n]&&ingById[EN_ID[n]]) return EN_ID[n];
  const casa=i=>norm(i.nome)===n||(i.apelidos||[]).some(a=>norm(a)===n);
  let i=ingList.find(casa); if(i) return i.id;
  const sem=n.replace(/ (juice|syrup|liqueur|peel|slice|wedge|twist|leaves|sprig)s?$/,'');
  if(sem!==n){ if(EN_ID[sem]&&ingById[EN_ID[sem]]) return EN_ID[sem]; i=ingList.find(x=>norm(x.nome)===sem||(x.apelidos||[]).some(a=>norm(a)===sem)); if(i) return i.id; }
  return null;
}
function numero(s){   // "1 1/2" -> 1.5; "1/2" -> 0.5; "1-2" -> 1; "½" -> 0.5
  s=s.replace('½',' 1/2').replace('¼',' 1/4').replace('¾',' 3/4').trim();
  let m=s.match(/^(\d+)\/(\d+)/); if(m) return +m[1]/+m[2];
  m=s.match(/^(\d+(?:[.,]\d+)?)(?:\s+(\d+)\/(\d+))?/); if(!m) return null;
  return parseFloat(m[1].replace(',','.'))+(m[2]?+m[2]/+m[3]:0)||null;
}
function medida(txt){
  const t=String(txt||'').toLowerCase().trim();
  if(!t) return {};
  if(/fill|top|to taste|top up/.test(t)&&!/\d/.test(t)) return {unid:'completar'};
  const suco=t.match(/juice of (\d+(?:\/\d+)?)/); if(suco) return {unid:'unidade',qtd:numero(suco[1])||1,nota:'só o suco'};
  const q=numero(t);
  const ml=(f)=>q?{unid:'ml',qtd:Math.max(5,Math.round(q*f/5)*5)}:{};
  if(/\boz\b|ounce/.test(t)) return ml(30);
  if(/\bcl\b/.test(t)) return ml(10);
  if(/\bml\b/.test(t)) return ml(1);
  if(/\bshot|jigger/.test(t)) return ml(45);
  if(/\bcups?\b/.test(t)) return ml(240);
  if(/\bparts?\b/.test(t)) return Object.assign(ml(30),{nota:'na base: '+txt.trim()});
  if(/tsp|teaspoon/.test(t)) return {unid:'colher de chá',qtd:q||1};
  if(/tblsp|tbsp|tablespoon/.test(t)) return {unid:'colher de sopa',qtd:q||1};
  if(/dash/.test(t)) return {unid:'dash',qtd:q||1};
  if(/drop/.test(t)) return {unid:'gotas',qtd:q||2};
  if(/pinch/.test(t)) return {unid:'pitada',qtd:q||1};
  if(/splash/.test(t)) return {unid:'splash'};
  if(/slice|wedge|wheel/.test(t)) return {unid:'fatia',qtd:q||1};
  if(/sprig/.test(t)) return {unid:'ramos',qtd:q||1};
  if(/lea(f|ves)/.test(t)) return {unid:'folhas',qtd:q||6};
  if(/cube/.test(t)) return {unid:'cubo',qtd:q||1};
  if(q&&/^[\d\s./½¼¾-]+$/.test(t)) return {unid:'unidade',qtd:q};
  return q?{unid:'unidade',qtd:q,nota:'na base: '+txt.trim()}:{nota:'na base: '+txt.trim()};
}
function tecnicaDe(txt){
  const t=String(txt||'').toLowerCase(), r=[];
  if(/shake|shaker/.test(t)) r.push('batido');
  if(/\bstir/.test(t)&&!/shake/.test(t)) r.push('mexido');
  if(/muddle|crush/.test(t)) r.push('macerado');
  if(!r.length) r.push('montado');
  return r;
}
function trazerWeb(btn){
  const d=webMapa[btn.dataset.id];
  if(!d){ showToast('Não consegui abrir essa receita. Procure de novo.'); return; }
  const ings=[], fora=[], linhas=[];
  for(const [nome,med] of d.x){
    linhas.push((med?med+' ':'')+nome);
    if(/^ice$/i.test(nome)) continue;   // gelo não é ingrediente no catálogo
    const ing=ingDaBase(nome);
    if(!ing){ fora.push(nome); continue; }
    const m=medida(med), cat=(ingById[ing]||{}).categoria;
    if(!med&&cat==='misturador') m.unid='completar';          // refrigerante sem medida: completa o copo
    if(m.unid==='unidade'&&cat==='erva') m.unid='folhas';      // "2-4" de hortelã são folhas
    const l={ing:ing,unid:m.unid||unidPadrao(ingById[ing])};
    if(m.qtd!=null) l.qtd=m.qtd;
    if(m.nota) l.nota=m.nota;
    const ja=ings.find(x=>x.ing===ing);   // "lime" e "lime juice" viram uma linha só
    if(ja){ if(!ja.nota) ja.nota=nome; continue; }
    ings.push(l);
  }
  const base={
    nome:d.n, ingredientes:ings, preparo:d.p,
    copo:COPO_PT[norm(d.g)]||d.g, tecnica:tecnicaDe(d.p),
    liquidificador:/blend/i.test(d.p)||undefined,
    observacoes:'Receita original do TheCocktailDB:\n'+linhas.join('\n'),
    fonte:'https://www.thecocktaildb.com/drink/'+d.i, foto:d.t||undefined
  };
  closeWeb(true); swapLayer('web','rform');
  startRecipeForm(base); rf.base=null; rf.webBase=base;   // receita nova: sem id e sem "editar"; fonte e foto vêm de webBase
  document.getElementById('rf-form-title').textContent='Nova receita';
  const av=document.getElementById('rf-web');
  av.innerHTML='<b>Veio do TheCocktailDB, em inglês.</b> Antes de salvar: escreva o preparo em português, confira as medidas e escolha a classificação.'+
    (fora.length?' <span class="rf-web-fora">Não achei na nossa lista: '+esc(fora.join(', '))+'. Adicione em “Adicionar ingrediente”, onde dá para criar um novo.</span>':'');
  av.hidden=false;
  rfView('form'); document.getElementById('ov-rform').classList.add('active');
  rfStart=rfSnapshot();   // veio pronto: fechar sem mexer não pede confirmação
}
