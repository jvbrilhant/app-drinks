const NAMES = ['Brilhante','LG','Rene'];
const K_ENTRIES = 'nossosdrinks-entries-v1';
const K_USER = 'nossosdrinks-user';
const K_PHONE = 'nossosdrinks-phone';
const CATS = ['aparencia','aroma','sabor','equilibrio','drinkGeral','atmosfera','servico','ambienteGeral'];

let user=null, entries=[], ratings={}, editingId=null, step=1;
const TITLES={1:'Onde foi?',2:'Qual drink?',3:'Dê as notas'};

let db=null, dbReady=false;
function initDB(){
  const missing = !SUPABASE_URL || SUPABASE_URL.indexOf('COLE_') === 0 ||
                  !SUPABASE_KEY || SUPABASE_KEY.indexOf('COLE_') === 0;
  if(missing || !window.supabase){ dbReady=false; return; }
  try{ db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); dbReady=true; }
  catch(e){ dbReady=false; }
}

function showSetupWarning(){
  const b=document.getElementById('setup-warning');
  if(b) b.style.display='block';
}

/* ---------- voltar do celular ----------
   Cada tela e cada janela aberta ocupa uma entrada no histórico do navegador.
   O gesto de voltar fecha a de cima em vez de sair do app. Fechar pelos botões
   tira a entrada também, sem disparar outro fechamento. */
/* Avaliações fora do menu por enquanto (pedido do João, 31/12/2026: festa e a
   área ainda não está pronta). Nada é apagado: voltar a true traz a aba de volta. */
const AVALIACOES_ON=false;
const INICIO=AVALIACOES_ON?'home':'recipes';
let popSkip=0;
function layerNow(){return (history.state&&history.state.nd)||null;}
function pushLayer(k){history.pushState({nd:k},'');}
function dropLayer(k){ if(layerNow()===k){ popSkip++; history.back(); } }
function swapLayer(de,para){ if(layerNow()===de) history.replaceState({nd:para},''); else pushLayer(para); }
function isOpen(id){return document.getElementById(id).classList.contains('active');}
window.addEventListener('popstate',()=>{
  if(popSkip){ popSkip--; return; }
  if(isOpen('ov-discard')){ keepDiscard(); pushLayer(discardCtx); return; }
  if(isOpen('ov-story')) return closeStoryPicker(true);
  if(isOpen('ov-saved')) return closeSaved(true);
  if(isOpen('ov-wizard')) return closeWizard(true);
  if(isOpen('ov-detail')) return closeDetail(true);
  if(isOpen('ov-web')) return closeWeb(true);
  if(isOpen('ov-rform')) return rfPickerOpen() ? closePicker(true) : closeRecipeForm(true);
  if(isOpen('ov-casa')) return closeCasaPick(true);
  if(isOpen('ov-recipe')) return closeRecipe(true);
  if(!isOpen('s-'+INICIO)) go(INICIO,true);
});

async function boot(){
  history.replaceState(null,'');
  initDB();
  renderGateNames();
  user = getP(K_USER);
  if(user){ document.getElementById('gate').style.display='none'; document.getElementById('hi-name').textContent=user; }
  if(!dbReady){ showSetupWarning(); }
  loadCatalog();   // as receitas carregam em paralelo; a tela delas espera se precisar
  if(!AVALIACOES_ON){ document.body.classList.add('sem-avaliacoes'); go('recipes',true); }
  await loadEntries();
  renderFeed();
}
function renderGateNames(){
  const box=document.getElementById('gate-who'); box.innerHTML='';
  NAMES.forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>pickName(n);box.appendChild(b);});
}
function pickName(n){
  user=n; setP(K_USER,n);
  document.getElementById('hi-name').textContent=n;
  document.getElementById('gate').style.display='none';
}
function openGate(){document.getElementById('gate').style.display='flex';}

/* quem sou eu fica salvo no proprio aparelho */
function getP(k){ try{const v=localStorage.getItem(k); return v?JSON.parse(v):null;}catch(e){return null;} }
function setP(k,v){ try{localStorage.setItem(k,JSON.stringify(v));}catch(e){} }

/* ---------- banco de dados ---------- */
function rowToEntry(r){
  return {
    id:r.id, venueName:r.venue_name, venueLink:r.venue_link, venueAddress:r.venue_address||'', venuePhoto:r.venue_photo,
    drinkName:r.drink_name, drinkPhoto:r.drink_photo, author:r.author,
    ratings:r.ratings||{}, notes:r.notes||'',
    reactions:r.reactions||{}, comments:r.comments||[], ts:Number(r.ts)
  };
}
function entryToRow(e){
  return {
    id:e.id, venue_name:e.venueName, venue_link:e.venueLink||'', venue_address:e.venueAddress||'', venue_photo:e.venuePhoto,
    drink_name:e.drinkName, drink_photo:e.drinkPhoto, author:e.author,
    ratings:e.ratings||{}, notes:e.notes||'',
    reactions:e.reactions||{}, comments:e.comments||[], ts:e.ts
  };
}

let loadFailed=false;
async function loadEntries(){
  loadFailed=false;
  if(!dbReady){ entries=[]; return; }
  try{
    const {data,error}=await db.from('entries').select('*').order('ts',{ascending:false});
    if(error) throw error;
    entries=(data||[]).map(rowToEntry);
  }catch(e){
    console.error(e);
    loadFailed=true;
  }
}

async function saveEntries(entry){
  if(!dbReady){ showToast('Configuração pendente: cole as chaves do Supabase'); return false; }
  try{
    const {error}=await db.from('entries').upsert(entryToRow(entry));
    if(error) throw error;
    return true;
  }catch(e){
    console.error(e);
    showToast(falhaRede('Não consegui salvar.'));
    return false;
  }
}

async function go(s,semHistorico){
  if(!AVALIACOES_ON&&['home','feed','retro'].indexOf(s)>=0) s='recipes';
  if(!semHistorico){
    const agora=layerNow();
    if(s===INICIO){ if(agora==='screen') dropLayer('screen'); }
    else if(agora!=='screen') pushLayer('screen');
  }
  ['home','feed','retro','recipes','casa'].forEach(x=>document.getElementById('s-'+x).classList.toggle('active',x===s));
  // abas do pé: Receitas e Geladeira têm uma tela cada; o resto é da área de avaliações
  const area={recipes:'recipes',casa:'casa'}[s]||'notes';
  document.querySelectorAll('.tabbar button').forEach(b=>{
    const on=b.dataset.area===area;
    if(on) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
  if(s==='recipes'){ showRecipes(); return; }
  if(s==='casa'){ showCasa(); return; }
  if(s==='feed'||s==='retro'){
    // enquanto carrega, a tela diz o que está acontecendo em vez de ficar em branco
    const box=document.getElementById(s==='feed'?'feed':'retro-stats');
    if(box) box.innerHTML='<p class="loading" role="status">Carregando as avaliações…</p>';
    if(s==='retro') document.getElementById('retro-rank').innerHTML='';
    await loadEntries();
    if(s==='feed') renderFeed(); else renderRetro();
  }
}

function countReactions(e){
  const r=e.reactions||{};
  return Object.keys(r).reduce((s,k)=>s+r[k].length,0);
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

async function refreshFeed(){
  showToast('Atualizando...');
  await loadEntries();
  renderFeed();
  if(loadFailed) showToast(falhaRede('Não consegui atualizar.'));
}
// Ícones do card: estrela da nota e balão de comentário (desenhados aqui, traço único).
const STAR='<svg class="i-star" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1.2l2.03 4.3 4.67.6-3.43 3.24.87 4.66L8 11.7 3.86 14l.87-4.66L1.3 6.1l4.67-.6z"/></svg>';
/* Notas vão de 0 a 5, de meia em meia estrela. Na tela, com vírgula: 3,5. */
function fmtNota(v){return String(v||0).replace('.',',');}
/* estrela i (1 a 5) para a nota v: cheia, meia ou vazia. A metade cheia é a da esquerda. */
function starIcon(v,i){
  const c=v>=i?' on':(v>=i-0.5?' half':'');
  return '<span class="si'+c+'"><svg class="b"><use href="#i-star"/></svg><svg class="f"><use href="#i-star"/></svg></span>';
}
function media(list,cat){
  if(!list.length) return '–';
  return (list.reduce((a,e)=>a+((e.ratings&&e.ratings[cat])||0),0)/list.length).toFixed(1).replace('.',',');
}
const BUBBLE='<svg class="i-bubble" viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="M2.75 3.5h10.5a.75.75 0 0 1 .75.75v6.5a.75.75 0 0 1-.75.75H7l-3 2.5v-2.5H2.75a.75.75 0 0 1-.75-.75v-6.5a.75.75 0 0 1 .75-.75z"/></svg>';
/* Diz de quem é a culpa: sem internet no aparelho, ou o banco que não respondeu
   (no plano gratuito, o Supabase pausa o projeto depois de 7 dias parado). */
function falhaRede(oque){
  return oque+(navigator.onLine===false
    ? ' O aparelho está sem internet.'
    : ' O banco de dados não respondeu. Tente de novo daqui a pouco.');
}
function loadErrorBox(retry){
  return '<div class="empty" role="alert"><p>'+falhaRede('Não consegui carregar as avaliações.')+'</p>'+
    '<button class="btn btn-primary" onclick="'+retry+'">Tentar de novo</button></div>';
}
const K_ORDER='nossosdrinks-ordem';
const ORDERS=[['lugar','Lugar'],['az','A–Z'],['pessoa','Pessoa']];
function feedOrder(){ const o=getP(K_ORDER); return ORDERS.some(x=>x[0]===o)?o:'lugar'; }
function setFeedOrder(o){ setP(K_ORDER,o); renderFeed(); }
function orderControl(cur){
  return '<p class="order-lbl" id="order-lbl">Ordenar por</p>'+
    '<div class="order" role="radiogroup" aria-labelledby="order-lbl">'+
    ORDERS.map(([k,t])=>'<button type="button" role="radio" aria-checked="'+(k===cur)+'" onclick="setFeedOrder(\''+k+'\')">'+t+'</button>').join('')+
    '</div>';
}
function renderFeed(){
  const box=document.getElementById('feed');
  if(loadFailed){ box.innerHTML=loadErrorBox("go('feed')"); return; }
  if(!entries.length){
    box.innerHTML='<div class="empty"><p>Nenhum drink por aqui ainda. Comece pelo primeiro copo.</p><button class="btn btn-primary" onclick="openWizard()">Adicionar drink</button></div>';
    return;
  }
  const order=feedOrder();
  const recent=entries.slice().sort((a,b)=>b.ts-a.ts);
  // Lugar: grupos por lugar (o mais recente primeiro). A–Z: uma lista só, pelo nome do drink.
  // Pessoa: um grupo por quem avaliou, na ordem dos fundadores.
  const groups=[];
  const push=(key,title,e)=>{ let g=groups.find(x=>x.key===key); if(!g){g={key,title,list:[]};groups.push(g);} g.list.push(e); };
  if(order==='az'){
    recent.slice().sort((a,b)=>a.drinkName.localeCompare(b.drinkName,'pt-BR',{sensitivity:'base'})).forEach(e=>push('az','',e));
  }else if(order==='pessoa'){
    recent.forEach(e=>push(e.author,e.author,e));
    const rank=n=>{const i=NAMES.indexOf(n);return i<0?99:i;};
    groups.sort((a,b)=>rank(a.key)-rank(b.key)||a.key.localeCompare(b.key,'pt-BR'));
  }else{
    recent.forEach(e=>push(e.venueName,e.venueName,e));
  }
  box.innerHTML=orderControl(order);
  groups.forEach(g=>{
    const list=g.list, link=order==='lugar'?list.find(x=>x.venueLink)?.venueLink:null;
    const blk=document.createElement('div'); blk.className='venue-block';
    blk.innerHTML=g.title?'<div class="venue-title"><h3>'+esc(g.title)+'</h3>'+
      '<span class="count">'+list.length+'</span>'+
      (link?'<a href="'+esc(link)+'" target="_blank" rel="noopener">abrir</a>':'')+'</div>':'';
    list.forEach(e=>{
      const c=document.createElement('div'); c.className='card'; c.onclick=()=>openDetail(e.id);
      c.tabIndex=0; c.setAttribute('role','button');
      c.onkeydown=ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); openDetail(e.id); } };
      // Quatro linhas: drink e a nota dele, lugar e a nota dele, quem avaliou, reações e comentários.
      const nC=(e.comments||[]).length, re=e.reactions||{};
      // as reações de fato, cada emoji com quantas pessoas reagiram, na ordem da barra de reações
      const reacts=EMOJIS.filter(em=>(re[em]||[]).length).map(em=>
        '<span class="soc" aria-label="'+re[em].length+' '+(re[em].length===1?'reação':'reações')+' '+em+'">'+em+'<b>'+re[em].length+'</b></span>').join('');
      const dN=e.ratings.drinkGeral||0, aN=e.ratings.ambienteGeral||0;
      c.innerHTML=(e.drinkPhoto?'<img class="thumb" src="'+e.drinkPhoto+'" alt="">':'<div class="thumb ph" aria-hidden="true">'+esc(initialOf(e.drinkName))+'</div>')+
        '<div class="card-body">'+
        '<div class="card-row"><span class="card-drink">'+esc(e.drinkName)+'</span>'+
          '<span class="score" aria-label="Nota do drink: '+fmtNota(dN)+' de 5">'+STAR+fmtNota(dN)+'</span></div>'+
        (e.venueName?'<div class="card-row"><span class="card-venue">'+esc(e.venueName)+'</span>'+
          '<span class="score" aria-label="Nota do lugar: '+fmtNota(aN)+' de 5">'+STAR+fmtNota(aN)+'</span></div>':'')+
        '<div class="card-by">por <b>'+esc(e.author)+'</b></div>'+
        ((reacts||nC)?'<div class="social">'+reacts+
          (nC?'<span class="soc" aria-label="'+nC+(nC===1?' comentário':' comentários')+'">'+BUBBLE+'<b>'+nC+'</b></span>':'')+
        '</div>':'')+
        '</div>';
      semFotoQuebrada(c.querySelector('img.thumb'),'thumb ph',e.drinkName);
      blk.appendChild(c);
    });
    box.appendChild(blk);
  });
}

/* ---------- busca de lugar (OpenStreetMap) ---------- */
let venueTimer=null, chosenAddress='';

function searchVenue(){
  chosenAddress='';
  const q=document.getElementById('f-venue').value.trim();
  const box=document.getElementById('venue-suggests');
  const hint=document.getElementById('venue-hint');
  clearTimeout(venueTimer);
  if(q.length<3){ box.innerHTML=''; hint.textContent='Digite e espere um instante — eu procuro o endereço.'; return; }
  hint.textContent='Procurando...';
  venueTimer=setTimeout(async()=>{
    try{
      const url='https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&q='+encodeURIComponent(q);
      const r=await fetch(url,{headers:{'Accept':'application/json'}});
      const data=await r.json();
      if(!data.length){ box.innerHTML=''; hint.textContent='Nada encontrado — pode escrever à mão mesmo.'; return; }
      hint.textContent='Toque no endereço certo:';
      box.innerHTML=data.map((d,i)=>{
        const nome=(d.name||d.display_name.split(',')[0]);
        const resto=d.display_name.split(',').slice(1,4).join(',').trim();
        return '<button type="button" class="sg" onclick="pickVenue('+i+')">'+
               '<b>'+esc(nome)+'</b><span>'+esc(resto)+'</span></button>';
      }).join('');
      window._venueResults=data;
    }catch(e){
      box.innerHTML=''; hint.textContent='Não consegui buscar agora — escreva à mão.';
    }
  },600);
}

// "Vish, não lembro": o nome do bar fica opcional e aparece o campo de cidade.
let vishMode=false;
function setVish(on){
  vishMode=on;
  document.getElementById('vish').hidden=!on;
  document.getElementById('vish-btn').hidden=on;
  document.querySelector('label[for="f-venue"]').textContent=on?'Nome do bar (se lembrar)':'Nome do lugar';
  if(on){ document.getElementById('venue-suggests').innerHTML=''; document.getElementById('f-city').focus(); }
}
function venueFromForm(){
  const name=document.getElementById('f-venue').value.trim();
  const city=vishMode?document.getElementById('f-city').value.trim():'';
  return { name: name || (city?'Algum bar em '+city:''), address: chosenAddress || city };
}
function pickVenue(i){
  const d=(window._venueResults||[])[i]; if(!d) return;
  const nome=(d.name||d.display_name.split(',')[0]);
  document.getElementById('f-venue').value=nome;
  chosenAddress=d.display_name;
  document.getElementById('f-link').value=
    'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.display_name);
  document.getElementById('venue-suggests').innerHTML='';
  document.getElementById('venue-hint').textContent=d.display_name;
}

/* ---------- wizard ---------- */
function openWizard(drinkName){
  editingId=null;
  ['f-venue','f-link','f-vphoto','f-drink','f-dphoto','f-notes','f-city'].forEach(id=>document.getElementById(id).value='');
  setVish(false);
  setPhotoPreview('f-vphoto',null); setPhotoPreview('f-dphoto',null);
  ratings={}; CATS.forEach(c=>ratings[c]=0);
  chosenAddress='';
  document.getElementById('venue-suggests').innerHTML='';
  document.getElementById('venue-hint').textContent='Digite e espere um instante — eu procuro o endereço.';
  if(typeof drinkName==='string') document.getElementById('f-drink').value=drinkName;   // vindo de uma receita
  renderStars(); toStep(1);
  document.getElementById('ov-wizard').classList.add('active');
  // aberto da ficha de uma receita, o cadastro toma o lugar dela no histórico
  wizardStart=wizardSnapshot(); swapLayer('recipe','wizard');
}
/* Fechar o cadastro (X, Cancelar ou o voltar do celular) pergunta antes de jogar fora o que foi preenchido. */
let wizardStart='';
function wizardSnapshot(){
  return JSON.stringify([
    ...['f-venue','f-city','f-link','f-drink','f-notes'].map(id=>document.getElementById(id).value.trim()),
    document.getElementById('f-vphoto').files.length, document.getElementById('f-dphoto').files.length, ratings]);
}
function closeWizard(viaBack){
  if(isOpen('ov-wizard') && wizardSnapshot()!==wizardStart){
    if(viaBack) pushLayer('wizard');   // o voltar já tirou o cadastro do histórico: devolve enquanto a pessoa decide
    openDiscard('wizard',!!editingId); return;
  }
  hideWizard(); if(!viaBack) dropLayer('wizard');
}
function hideWizard(){document.getElementById('ov-wizard').classList.remove('active');}
/* A mesma pergunta serve ao cadastro de avaliação (wizard) e ao de receita (rform). */
let discardCtx='wizard';
function openDiscard(ctx,ed){
  discardCtx=ctx;
  document.getElementById('discard-title').textContent=ed?'Sair sem salvar?':(ctx==='rform'?'Descartar esta receita?':'Descartar este drink?');
  document.getElementById('discard-line').textContent=ed?'As alterações que você fez vão se perder.':'O que você preencheu até aqui vai se perder.';
  document.getElementById('discard-keep').textContent=ed?'Continuar editando':'Continuar preenchendo';
  document.getElementById('discard-go').textContent=ed?'Sair sem salvar':'Descartar';
  document.getElementById('ov-discard').classList.add('active');
  document.getElementById('discard-keep').focus();
}
function keepDiscard(){document.getElementById('ov-discard').classList.remove('active');}
function confirmDiscard(){
  keepDiscard();
  if(discardCtx==='rform') hideRecipeForm(); else hideWizard();
  dropLayer(discardCtx);
}

/* quadro de foto: mostra a imagem escolhida (ou a já salva, na edição) */
function setPhotoPreview(inputId,src){
  const box=document.getElementById(inputId).closest('.photo-drop');
  const img=box.querySelector('img');
  if(img.dataset.url){URL.revokeObjectURL(img.dataset.url);delete img.dataset.url;}
  if(src){img.src=src;box.classList.add('has');}
  else{img.removeAttribute('src');box.classList.remove('has');}
}
function previewPhoto(input){
  const f=input.files&&input.files[0];
  if(!f){setPhotoPreview(input.id,null);return;}
  const url=URL.createObjectURL(f);
  setPhotoPreview(input.id,url);
  input.closest('.photo-drop').querySelector('img').dataset.url=url;
}
// foto que não carrega (corrompida, apagada) vira o bloco com a inicial, como sem foto
function semFotoQuebrada(img,cls,nome){
  if(!img) return;
  img.onerror=()=>{ const d=document.createElement('div'); d.className=cls;
    d.setAttribute('aria-hidden','true'); d.textContent=initialOf(nome); img.replaceWith(d); };
}
function noLugar(e){ return e.venueName?' no '+e.venueName:''; }
function pl(n,um,varios){ return n+' '+(n===1?um:varios); }
function initialOf(name){
  const m=String(name||'').match(/[\p{L}\p{N}]/u);
  return m?m[0].toUpperCase():'?';
}
function toStep(n){
  step=n;
  [1,2,3].forEach(i=>document.getElementById('st-'+i).classList.toggle('active',i===n));
  document.getElementById('wz-title').textContent=TITLES[n];
  [1,2,3].forEach(i=>{const t=document.getElementById('t'+i);t.className='';if(i<n)t.className='done';if(i===n)t.className='now';});
  document.getElementById('wz-back').textContent=n===1?'Cancelar':'Voltar';
  document.getElementById('wz-next').textContent=n===3?(editingId?'Salvar alterações':'Salvar drink'):'Continuar';
}
function wzBack(){ if(step===1){closeWizard();return;} toStep(step-1); }
function wzNext(){
  if(step===1){
    if(!venueFromForm().name){showToast(vishMode?'Diz pelo menos a cidade':'Falta o nome do lugar');return;}
    toStep(2);return;
  }
  if(step===2){
    if(!document.getElementById('f-drink').value.trim()){showToast('Falta o nome do drink');return;}
    toStep(3);return;
  }
  saveEntry();
}
function renderStars(){
  document.querySelectorAll('.rate').forEach(row=>{
    const cat=row.dataset.cat, box=row.querySelector('.stars');
    box.innerHTML='';
    for(let i=1;i<=5;i++){
      const s=document.createElement('button'); s.type='button';
      const v=ratings[cat]||0;
      s.className='star';
      s.innerHTML=starIcon(v,i);
      s.setAttribute('aria-label',i+' de 5');
      s.setAttribute('aria-pressed',v>=i?'true':(v===i-0.5?'mixed':'false'));
      // tocar de novo na estrela que já é a nota alterna entre cheia e meia: 4 → 3,5 → 4
      s.onclick=()=>{ratings[cat]=(v===i?i-0.5:i);renderStars();};
      box.appendChild(s);
    }
  });
}
function resizeImg(file,maxW,q){
  return new Promise(res=>{
    const fr=new FileReader();
    fr.onload=ev=>{const img=new Image();img.onload=()=>{
      const sc=Math.min(1,maxW/img.width),w=Math.round(img.width*sc),h=Math.round(img.height*sc);
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);res(cv.toDataURL('image/jpeg',q));
    };img.src=ev.target.result;};
    fr.readAsDataURL(file);
  });
}
let saving=false;
async function saveEntry(){
  // toque duplo no "Salvar drink" gravava duas vezes: enquanto salva, o botão fica travado
  if(saving) return;
  const btn=document.getElementById('wz-next'), label=btn.textContent;
  saving=true; btn.disabled=true; btn.textContent='Salvando…';
  try{ await saveEntryNow(); }
  finally{ saving=false; btn.disabled=false; btn.textContent=label; }
}
async function saveEntryNow(){
  const vf0=venueFromForm(), venueName=vf0.name;
  const drinkName=document.getElementById('f-drink').value.trim();
  const venueLink=document.getElementById('f-link').value.trim();
  const notes=document.getElementById('f-notes').value.trim();
  let vp=null,dp=null;
  const vf=document.getElementById('f-vphoto').files[0], df=document.getElementById('f-dphoto').files[0];
  if(vf) vp=await resizeImg(vf,900,0.72);
  if(df) dp=await resizeImg(df,900,0.72);
  const entry={
    id:editingId||('e-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)),
    venueName,venueLink,venueAddress:vf0.address,venuePhoto:vp,drinkName,drinkPhoto:dp,
    author:user||'Brilhante',ratings:{...ratings},notes,ts:Date.now()
  };
  const i=editingId?entries.findIndex(e=>e.id===editingId):-1;
  if(i>-1){entry.venuePhoto=vp||entries[i].venuePhoto;entry.drinkPhoto=dp||entries[i].drinkPhoto;entry.ts=entries[i].ts;}
  const wasEditing=!!editingId;
  const ok=await saveEntries(entry);
  if(!ok) return;   // não gravou: o cadastro continua aberto e preenchido
  if(i>-1) entries[i]=entry; else entries.push(entry);
  renderFeed();
  if(wasEditing){
    hideWizard(); dropLayer('wizard'); go('feed',true); showToast('Alterações salvas');
  } else {
    showSaved(entry.id);
  }
}

function showSaved(id){
  const e=entries.find(x=>x.id===id); if(!e){closeWizard();go('feed');return;}
  document.getElementById('wz-title').textContent='Salvo!';
  document.getElementById('ov-wizard').classList.remove('active');
  document.getElementById('saved-line').textContent=e.drinkName+noLugar(e)+' entrou na lista.';
  const art=document.getElementById('saved-art'), hero=document.querySelector('.hero-art');
  if(hero&&!art.src) art.src=hero.src;
  document.getElementById('saved-share').onclick=()=>shareEntry(id);
  document.getElementById('saved-story').onclick=()=>openStoryPicker(id);
  document.getElementById('ov-saved').classList.add('active');
  swapLayer('wizard','saved');
}
function closeSaved(viaBack){
  document.getElementById('ov-saved').classList.remove('active');
  hideWizard();
  if(viaBack) return;   // voltar do celular: fica na tela onde a pessoa estava
  // se a pessoa já estava fora da tela inicial, a entrada de tela existe embaixo
  if(!isOpen('s-home')) dropLayer('saved'); else swapLayer('saved','screen');
  go('feed',true);
}

/* ---------- detail ---------- */
function openDetail(id){
  const e=entries.find(x=>x.id===id); if(!e) return;
  document.getElementById('detail').innerHTML=
    // o nome do drink fica só no título; o lugar e quem avaliou vêm logo abaixo, numa linha
    '<div class="sheet-head"><div class="sh-txt"><h2'+(e.drinkName.length>30?' class="longo"':'')+'>'+esc(e.drinkName)+'</h2>'+
      '<p class="sh-sub">'+esc([e.venueName,'por '+e.author].filter(Boolean).join(' · '))+'</p></div>'+
      '<button class="x" onclick="closeDetail()" aria-label="Fechar"><svg aria-hidden="true"><use href="#i-close"/></svg></button></div>'+
    noteAccordion('d', 'Drink', e.drinkPhoto, 'Nota do drink', e.ratings.drinkGeral,
      [['Aparência','aparencia'],['Aroma','aroma'],['Sabor','sabor'],['Equilíbrio','equilibrio']], e.ratings)+
    // O lugar só aparece quando foi preenchido.
    (e.venueName ? noteAccordion('a', 'Lugar', venueCover(e), 'Nota do lugar', e.ratings.ambienteGeral,
      [['Atmosfera','atmosfera'],['Serviço','servico']], e.ratings) : '')+
    (e.venueAddress||e.venueLink?'<div class="kv info">'+
    (e.venueAddress?'<span class="k">Endereço</span><span>'+esc(e.venueAddress)+'</span>':'')+
    (e.venueLink?'<span class="k">Link</span><span><a href="'+esc(e.venueLink)+'" target="_blank" rel="noopener">abrir</a></span>':'')+
    '</div>':'')+
    (e.notes?'<div class="quote">'+esc(e.notes)+'</div>':'')+
    reactionBar(e)+
    commentBlock(e)+
    '<div class="share-row">'+
      '<button class="share" onclick="shareEntry(\''+e.id+'\')" aria-label="Mandar no WhatsApp"><svg aria-hidden="true"><use href="#i-whatsapp"/></svg></button>'+
      '<button class="share" onclick="openStoryPicker(\''+e.id+'\')" aria-label="Postar no Instagram"><svg aria-hidden="true"><use href="#i-instagram"/></svg></button>'+
      (e.author===user?'<button class="btn btn-secondary edit" onclick="editEntry(\''+e.id+'\')">Editar</button>':'')+
    '</div>';
  // reagir e comentar redesenham o detalhe: só entra no histórico na primeira abertura
  if(!isOpen('ov-detail')){ document.getElementById('ov-detail').classList.add('active'); pushLayer('detail'); }
  document.querySelectorAll('#detail .acc-photo').forEach(im=>im.onerror=()=>im.remove());
  fillVenuePhoto(e);
}
// Acordeão de notas: a foto fica no fundo, sob uma camada verde; sem foto, o padrão de confeitos.
function noteAccordion(kind,title,photo,totalLabel,total,rows,r){
  return '<details class="acc '+kind+'">'+
    '<summary>'+(photo?'<img class="acc-photo" src="'+photo+'" alt="">':'')+
      '<span class="acc-title">'+esc(title)+'</span>'+
      // fechado, o acordeão já mostra a nota; abrir dá os critérios
      '<span class="acc-meta"><span class="acc-n" aria-hidden="true">'+STAR+fmtNota(total)+'</span><span class="sr-only">'+totalLabel+': '+fmtNota(total)+' de 5. Ver os critérios</span><svg class="acc-chev" viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="M4 6l4 4 4-4"/></svg></span>'+
    '</summary>'+
    '<div class="acc-body">'+
      '<div class="acc-total"><span class="k">'+totalLabel+'</span><span class="n">'+fmtNota(total)+'<small>/5</small></span></div>'+
      '<ul class="crit">'+rows.map(([l,c])=>{ const v=r[c]||0;
        return '<li><span class="k">'+l+'</span><span class="v">'+
          '<span class="mini-stars" aria-hidden="true">'+[1,2,3,4,5].map(i=>starIcon(v,i)).join('')+'</span>'+
          '<b>'+fmtNota(v)+'</b><span class="sr-only"> de 5</span></span></li>'; }).join('')+'</ul>'+
    '</div></details>';
}
// Foto do lugar: a que a pessoa enviou. Sem ela, o acordeão abre com o padrão de confeitos
// e googlePlacePhoto() tenta trocar pela foto do Google.
function venueCover(e){ return e.venuePhoto||null; }

/* ---------- foto do lugar pelo Google Places (New) ----------
   Duas chamadas: a busca pelo nome (só o campo de fotos) e o endereço da primeira foto.
   As regras do Google não deixam guardar a foto: o endereço fica só na memória desta visita.
   A chave só vale com o endereço completo da página, por isso referrerPolicy. */
const googlePhotoCache=new Map();
async function googlePlacePhoto(e){
  if(typeof GOOGLE_PLACES_KEY==='undefined'||!GOOGLE_PLACES_KEY) return null;
  if(!e.venueName||/^Algum bar em /.test(e.venueName)) return null;   // sem nome de bar, nada para buscar
  const q=[e.venueName,e.venueAddress].filter(Boolean).join(', ');
  if(googlePhotoCache.has(q)) return googlePhotoCache.get(q);
  const hdr={'Content-Type':'application/json','X-Goog-Api-Key':GOOGLE_PLACES_KEY};
  let out=null;
  try{
    const r=await fetch('https://places.googleapis.com/v1/places:searchText',{
      method:'POST',referrerPolicy:'no-referrer-when-downgrade',
      headers:{...hdr,'X-Goog-FieldMask':'places.photos'},
      body:JSON.stringify({textQuery:q,maxResultCount:1})});
    const photo=r.ok&&((await r.json()).places||[])[0]?.photos?.[0];
    if(photo){
      const m=await fetch('https://places.googleapis.com/v1/'+photo.name+'/media?maxWidthPx=900&skipHttpRedirect=true',
        {referrerPolicy:'no-referrer-when-downgrade',headers:{'X-Goog-Api-Key':GOOGLE_PLACES_KEY}});
      const uri=m.ok&&(await m.json()).photoUri;
      if(uri) out={uri,author:(photo.authorAttributions||[])[0]||null};
    }
  }catch(err){ console.warn('Foto do Google indisponível',err); }
  googlePhotoCache.set(q,out);
  return out;
}
async function fillVenuePhoto(e){
  if(e.venuePhoto) return;
  const ph=await googlePlacePhoto(e);
  const acc=document.querySelector('#detail .acc.a'); if(!ph||!acc) return;
  const sum=acc.querySelector('summary'), title=sum.querySelector('.acc-title');
  const img=document.createElement('img'); img.className='acc-photo'; img.alt=''; img.src=ph.uri;
  sum.insertBefore(img,title);
  // o Google pede o crédito da foto junto dela
  const credit=document.createElement('p'); credit.className='acc-credit';
  credit.innerHTML='Foto: '+(ph.author?('<a href="'+esc(ph.author.uri||'#')+'" target="_blank" rel="noopener">'+esc(ph.author.displayName||'autor')+'</a> · '):'')+'Google Maps';
  acc.querySelector('.acc-body').appendChild(credit);
}
function closeDetail(viaBack){hideDetail(); if(!viaBack) dropLayer('detail');}
function hideDetail(){document.getElementById('ov-detail').classList.remove('active');}
function editEntry(id){
  const e=entries.find(x=>x.id===id); if(!e) return;
  hideDetail(); editingId=id;
  // registro feito pelo "Vish, não lembro": volta com a cidade no campo dela
  const semNome=/^Algum bar em /.test(e.venueName||'');
  document.getElementById('f-venue').value=semNome?'':e.venueName;
  document.getElementById('f-city').value=semNome?(e.venueAddress||''):'';
  setVish(semNome); chosenAddress=semNome?'':(e.venueAddress||'');
  document.getElementById('f-link').value=e.venueLink||'';
  document.getElementById('f-drink').value=e.drinkName;
  document.getElementById('f-notes').value=e.notes||'';
  document.getElementById('f-vphoto').value=''; document.getElementById('f-dphoto').value='';
  setPhotoPreview('f-vphoto',e.venuePhoto||null); setPhotoPreview('f-dphoto',e.drinkPhoto||null);
  ratings={...e.ratings}; CATS.forEach(c=>{if(!(c in ratings))ratings[c]=0;});
  renderStars(); toStep(1);
  document.getElementById('ov-wizard').classList.add('active');
  wizardStart=wizardSnapshot(); swapLayer('detail','wizard');
}

/* ---------- retro ---------- */
function yearEntries(){const y=new Date().getFullYear();return entries.filter(e=>new Date(e.ts).getFullYear()===y);}
function renderRetro(){
  if(loadFailed){
    document.getElementById('retro-stats').innerHTML=loadErrorBox("go('retro')");
    document.getElementById('retro-rank').innerHTML='';
    return;
  }
  const y=new Date().getFullYear(), list=yearEntries();
  document.getElementById('retro-title').textContent='Retrospectiva '+y;
  const venues=new Set(list.map(e=>e.venueName).filter(Boolean));
  const avgD=media(list,'drinkGeral'), avgA=media(list,'ambienteGeral');
  // sem nada no ano, não há resumo para mandar nem PDF para baixar
  document.querySelectorAll('#s-retro .retro-actions, #s-retro .note').forEach(x=>x.hidden=!list.length);
  document.getElementById('retro-stats').innerHTML=
    '<div class="stat"><div class="n">'+venues.size+'</div><div class="t">'+(venues.size===1?'lugar':'lugares')+'</div></div>'+
    '<div class="stat"><div class="n">'+list.length+'</div><div class="t">'+(list.length===1?'drink':'drinks')+'</div></div>'+
    '<div class="stat"><div class="n">'+avgD+'</div><div class="t">média dos drinks</div></div>'+
    '<div class="stat"><div class="n">'+avgA+'</div><div class="t">média dos lugares</div></div>';
  const top=list.slice().sort((a,b)=>(b.ratings.drinkGeral||0)-(a.ratings.drinkGeral||0)).slice(0,5);
  document.getElementById('retro-rank').innerHTML=top.length
    ? top.map(e=>'<div class="r"><span>'+esc([e.drinkName,e.venueName].filter(Boolean).join(' · '))+'</span><span class="sc">'+fmtNota(e.ratings.drinkGeral)+'</span></div>').join('')
    : '<div class="r"><span>Nada avaliado neste ano ainda.</span></div>';
}

const EMOJIS=['🔥','😍','👏','🤤','😬'];

async function toggleReaction(id,emoji){
  await loadEntries();
  const e=entries.find(x=>x.id===id); if(!e) return;
  e.reactions=e.reactions||{};
  const who=user||'Brilhante';
  const list=e.reactions[emoji]||[];
  const i=list.indexOf(who);
  if(i>-1) list.splice(i,1); else list.push(who);
  if(list.length) e.reactions[emoji]=list; else delete e.reactions[emoji];
  await saveEntries(e);
  openDetail(id); renderFeed();
}

let commenting=false;
async function addComment(id){
  const input=document.getElementById('c-input');
  const txt=(input?input.value:'').trim();
  if(!txt){showToast('Escreva algo primeiro');return;}
  if(commenting) return;   // Enter e o botão juntos não mandam duas vezes
  commenting=true;
  try{
    await loadEntries();
    const e=entries.find(x=>x.id===id); if(!e) return;
    e.comments=e.comments||[];
    e.comments.push({author:user||'Brilhante',text:txt,ts:Date.now()});
    if(!await saveEntries(e)) return;   // não gravou: o texto continua no campo
    openDetail(id); renderFeed();
  } finally { commenting=false; }
}
/* Apagar o próprio comentário: o primeiro toque pergunta, o segundo apaga. */
function askDeleteComment(btn,id,idx,ts){
  if(!btn.classList.contains('armed')){
    btn.classList.add('armed'); btn.textContent='Apagar mesmo?';
    setTimeout(()=>{ if(btn.isConnected){ btn.classList.remove('armed'); btn.textContent='Apagar'; } },4000);
    return;
  }
  deleteComment(id,idx,ts);
}
async function deleteComment(id,idx,ts){
  await loadEntries();
  const e=entries.find(x=>x.id===id); if(!e) return;
  const list=e.comments||[];
  const i=list.findIndex((c,k)=>c.author===user&&(ts?c.ts===ts:k===idx));
  if(i<0){ openDetail(id); return; }
  list.splice(i,1);
  if(!await saveEntries(e)) return;
  openDetail(id); renderFeed(); showToast('Comentário apagado');
}
/* "hoje, 21:30", "ontem, 21:30", "12 de dez." ou "12 de dez. de 2025" */
function quando(ts){
  if(!ts) return '';
  const d=new Date(ts), hoje=new Date(), ontem=new Date(); ontem.setDate(hoje.getDate()-1);
  const mesmoDia=(a,b)=>a.toDateString()===b.toDateString();
  const hora=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  if(mesmoDia(d,hoje)) return 'hoje, '+hora;
  if(mesmoDia(d,ontem)) return 'ontem, '+hora;
  return d.toLocaleDateString('pt-BR',d.getFullYear()===hoje.getFullYear()?{day:'numeric',month:'short'}:{day:'numeric',month:'short',year:'numeric'});
}
/* "você", "LG e Rene", "LG, Rene e você" */
function nomes(list){
  const n=list.map(x=>x===user?'você':x);
  return n.length<2?n.join(''):n.slice(0,-1).join(', ')+' e '+n[n.length-1];
}

function reactionBar(e){
  const r=e.reactions||{}, who=user||'Brilhante';
  return '<div class="reactions">'+EMOJIS.map(em=>{
    const list=r[em]||[], mine=list.includes(who);
    return '<button class="react'+(mine?' mine':'')+'" aria-pressed="'+mine+'" onclick="toggleReaction(\''+e.id+'\',\''+em+'\')"'+
      ' aria-label="'+em+(list.length?': '+esc(nomes(list)):'')+'">'+
      '<span aria-hidden="true">'+em+'</span>'+(list.length?'<b aria-hidden="true">'+list.length+'</b>':'')+'</button>';
  }).join('')+'</div>'+
  // quem reagiu, em texto: "🔥 LG e Rene · 😬 você"
  (EMOJIS.some(em=>(r[em]||[]).length)
    ? '<p class="react-who">'+EMOJIS.filter(em=>(r[em]||[]).length).map(em=>em+' '+esc(nomes(r[em]))).join(' · ')+'</p>' : '');
}

function commentBlock(e){
  const list=e.comments||[];
  let h='<div class="comments"><h4>Comentários</h4>';
  h+= list.length
    ? '<ul class="cm-list">'+list.map((c,k)=>'<li class="cm"><div class="cm-head"><span class="who">'+esc(c.author)+'</span>'+
        (c.ts?'<span class="when">'+quando(c.ts)+'</span>':'')+
        (c.author===user?'<button type="button" class="cm-del" onclick="askDeleteComment(this,\''+e.id+'\','+k+','+(Number(c.ts)||0)+')">Apagar</button>':'')+
        '</div><span class="tx">'+esc(c.text)+'</span></li>').join('')+'</ul>'
    : '<p class="cm-empty">Ninguém comentou ainda.</p>';
  h+='<div class="cm-add"><input type="text" id="c-input" maxlength="500" placeholder="Escreva um comentário" enterkeyhint="send" aria-label="Escreva um comentário"'+
     ' onkeydown="if(event.key===\'Enter\'&&!event.isComposing){event.preventDefault();addComment(\''+e.id+'\');}">'+
     '<button class="btn btn-primary" onclick="addComment(\''+e.id+'\')">Enviar</button></div></div>';
  return h;
}

function entryText(e){
  const r=e.ratings||{};
  let t='🍹 '+e.drinkName+(e.venueName?' — '+e.venueName:'')+'\n\n';
  const n=fmtNota;
  t+='Drink: '+n(r.drinkGeral)+'/5   Lugar: '+n(r.ambienteGeral)+'/5\n';
  t+='Aparência '+n(r.aparencia)+' · Aroma '+n(r.aroma)+' · Sabor '+n(r.sabor)+' · Equilíbrio '+n(r.equilibrio)+'\n';
  t+='Atmosfera '+n(r.atmosfera)+' · Serviço '+n(r.servico)+'\n';
  if(e.notes) t+='\n"'+e.notes+'"\n';
  if(e.venueLink) t+='\n'+e.venueLink+'\n';
  t+='\n— '+e.author;
  return t;
}
function shareEntry(id){
  const e=entries.find(x=>x.id===id); if(!e) return;
  shareText(entryText(e));
}

function loadImg(src){
  return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});
}
function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
/* ---------- Stories: quatro modelos desenhados em canvas ----------
   Fluxo: Postar no Instagram -> escolher modelo -> compartilhar.
   As quatro imagens são geradas assim que a folha abre; o toque no modelo
   chama navigator.share() sem nenhum await antes, para não perder o gesto. */
const STORY_W=1080, STORY_H=1920;
const STORY_MODELS=[
  {id:'comanda',     nome:'Comanda',     padrao:true, draw:drawComanda},
  {id:'elegante',    nome:'Elegante',    draw:drawElegante},
  {id:'animado',     nome:'Animado',     draw:drawAnimado},
  {id:'tipografico', nome:'Tipográfico', draw:drawTipografico}
];

function storyRows(e){
  const r=e.ratings||{};
  return [['Aparência',r.aparencia||0],['Aroma',r.aroma||0],['Sabor',r.sabor||0],['Equilíbrio',r.equilibrio||0]];
}
function storyTotal(e){return (e.ratings&&e.ratings.drinkGeral)||0;}
function slug(s){return String(s||'drink').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'drink';}

/* texto centrado verticalmente pela altura da maiúscula, para alinhar com as estrelas */
function textMid(ctx,txt,x,cy){
  ctx.textBaseline='alphabetic';
  const cap=ctx.measureText('H').actualBoundingBoxAscent;
  ctx.fillText(txt,x,cy+cap/2);
}
/* reduz a fonte até caber; se nem no mínimo couber, corta com reticências */
function fitText(ctx,text,fontFn,max,min,maxW){
  let s=max; ctx.font=fontFn(s);
  while(s>min&&ctx.measureText(text).width>maxW){s-=2;ctx.font=fontFn(s);}
  let t=String(text);
  if(ctx.measureText(t).width>maxW){
    while(t.length>1&&ctx.measureText(t+'…').width>maxW) t=t.slice(0,-1);
    t+='…';
  }
  return t;
}
function withSpacing(ctx,px,fn){
  const has='letterSpacing' in ctx, old=has?ctx.letterSpacing:null;
  if(has) ctx.letterSpacing=px+'px';
  fn();
  if(has) ctx.letterSpacing=old;
}

/* estrela desenhada (não glifo): cheia em cor, vazia = cheia com opacidade baixa */
function starPath(ctx,cx,cy,r){
  ctx.beginPath();
  for(let i=0;i<10;i++){
    const rad=i%2?r*0.48:r, a=-Math.PI/2+i*Math.PI/5;
    ctx.lineTo(cx+rad*Math.cos(a),cy+rad*Math.sin(a));
  }
  ctx.closePath();
}
function starsWidth(size,gap){return 5*size+4*gap;}
/* cinco estrelas alinhadas à direita em xRight, centro óptico em cy */
function drawStars(ctx,xRight,cy,n,size,gap,on,off){
  const r=size/2;
  for(let i=0;i<5;i++){
    const cx=xRight-r-(4-i)*(size+gap);
    starPath(ctx,cx,cy+r*0.095,r);
    if(i+1<=n){ ctx.fillStyle=on; ctx.fill(); continue; }
    ctx.fillStyle=off; ctx.fill();
    if(i+0.5<=n){   // meia estrela: a metade da esquerda
      ctx.save(); ctx.beginPath(); ctx.rect(cx-r-2,cy-r-4,r+2,size+8); ctx.clip();
      starPath(ctx,cx,cy+r*0.095,r); ctx.fillStyle=on; ctx.fill(); ctx.restore();
    }
  }
}

function drawCover(ctx,img,x,y,w,h){
  const sc=Math.max(w/img.width,h/img.height),dw=img.width*sc,dh=img.height*sc;
  ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
/* foto do drink sempre colorida; sem foto, bloco liso com a inicial */
function drawPhoto(ctx,img,e,x,y,w,h,opt){
  ctx.save();
  if(opt.radius){roundRect(ctx,x,y,w,h,opt.radius);} else {ctx.beginPath();ctx.rect(x,y,w,h);}
  ctx.clip();
  if(img) drawCover(ctx,img,x,y,w,h);
  else{
    ctx.fillStyle=opt.bg;ctx.fillRect(x,y,w,h);
    ctx.fillStyle=opt.fg;ctx.font=opt.font;ctx.textAlign='center';
    textMid(ctx,initialOf(e.drinkName),x+w/2,y+h/2);
    ctx.textAlign='left';
  }
  ctx.restore();
}

/* 1. Comanda (padrão): papel, fonte mono, foto colorida, total em vermelho */
function drawComanda(ctx,e,img){
  const W=STORY_W,H=STORY_H;
  ctx.fillStyle='#D8C9B4';ctx.fillRect(0,0,W,H);
  const MONO=s=>'400 '+s+'px "Courier Prime", monospace';
  const MONOB=s=>'700 '+s+'px "Courier Prime", monospace';
  const INK='#2B2420', RED='#A3263A', OFF='rgba(43,36,32,0.2)';
  const PW=840, pad=56, IW=PW-2*pad, IH=620, itemH=100, rowH=84, totH=124;
  const PH=pad+IH+40+2*itemH+24+4*rowH+24+totH+pad;
  const PX=(W-PW)/2, PY=Math.round((H-PH)/2)-10;
  const L=PX+pad, R=PX+PW-pad;

  ctx.save();
  ctx.translate(W/2,H/2);ctx.rotate(-0.018);ctx.translate(-W/2,-H/2);
  ctx.save();
  ctx.shadowColor='rgba(60,40,20,0.24)';ctx.shadowBlur=44;ctx.shadowOffsetY=18;
  ctx.fillStyle='#F4ECDD';
  ctx.beginPath();ctx.moveTo(PX,PY);ctx.lineTo(PX+PW,PY);ctx.lineTo(PX+PW,PY+PH);
  const teeth=30, tw=PW/teeth;
  for(let i=teeth;i>0;i--){ctx.lineTo(PX+(i-0.5)*tw,PY+PH+16);ctx.lineTo(PX+(i-1)*tw,PY+PH);}
  ctx.closePath();ctx.fill();
  ctx.restore();

  drawPhoto(ctx,img,e,L,PY+pad,IW,IH,{bg:'#E9DFCC',fg:'#8A7A63',font:MONOB(260)});

  const dash=yy=>{ctx.save();ctx.strokeStyle='rgba(43,36,32,0.6)';ctx.lineWidth=3;ctx.setLineDash([14,10]);
    ctx.beginPath();ctx.moveTo(L,yy);ctx.lineTo(R,yy);ctx.stroke();ctx.restore();};
  let y=PY+pad+IH+40;
  dash(y);
  // duas linhas da comanda: o drink e o bar
  [['ITEM:',e.drinkName],['LOCAL:',e.venueName||'']].forEach(([k,v])=>{
    ctx.fillStyle=INK;ctx.font=MONOB(44);ctx.textAlign='left';
    const kw=ctx.measureText(k).width;
    textMid(ctx,k,L,y+itemH/2);
    const t=fitText(ctx,v,MONO,58,30,R-L-kw-32);
    ctx.textAlign='right';textMid(ctx,t,R,y+itemH/2);ctx.textAlign='left';
    y+=itemH;
  });
  dash(y); y+=24;
  storyRows(e).forEach(([lb,n])=>{
    ctx.fillStyle=INK;ctx.font=MONO(46);textMid(ctx,lb,L,y+rowH/2);
    drawStars(ctx,R,y+rowH/2,n,52,14,RED,OFF);
    y+=rowH;
  });
  y+=24; dash(y);
  ctx.fillStyle=INK;ctx.font=MONOB(54);textMid(ctx,'TOTAL:',L,y+totH/2+6);
  ctx.fillStyle=RED;ctx.font=MONOB(92);ctx.textAlign='right';
  textMid(ctx,fmtNota(storyTotal(e))+' / 5',R,y+totH/2+6);ctx.textAlign='left';
  ctx.restore();
}

/* 2. Elegante: ameixa escuro, foto em card, nome em serifa itálica, estrelas coral */
function drawElegante(ctx,e,img){
  const W=STORY_W,H=STORY_H;
  const bg=ctx.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,'#2A1433');bg.addColorStop(0.35,'#1A0C1F');bg.addColorStop(1,'#140A18');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  const glow=ctx.createRadialGradient(W/2,0,0,W/2,0,640);
  glow.addColorStop(0,'rgba(140,80,190,0.45)');glow.addColorStop(1,'rgba(140,80,190,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  const CREAM='#F3E6D8', CORAL='#F0596A', OFF='rgba(243,230,216,0.16)';
  const SERIF_I=s=>'italic 500 '+s+'px "Playfair Display", serif';
  const SERIF=s=>'400 '+s+'px "Playfair Display", serif';
  const X=90, IW=W-180, IH=760, nameH=140, barH=64, bigH=100, rowH=88;
  const total=IH+64+nameH+barH+24+bigH+56+4*rowH;
  let y=Math.round((H-total)/2);

  ctx.save();ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=50;ctx.shadowOffsetY=20;
  ctx.fillStyle='#2E1A36';roundRect(ctx,X,y,IW,IH,40);ctx.fill();ctx.restore();
  drawPhoto(ctx,img,e,X,y,IW,IH,{radius:40,bg:'#2E1A36',fg:'rgba(243,230,216,0.45)',font:SERIF_I(340)});
  y+=IH+64;

  ctx.fillStyle=CREAM;ctx.textAlign='center';
  const nm=fitText(ctx,e.drinkName,SERIF_I,124,60,IW);
  textMid(ctx,nm,W/2,y+nameH/2);
  y+=nameH;
  ctx.fillStyle='rgba(243,230,216,0.72)';
  withSpacing(ctx,6,()=>textMid(ctx,fitText(ctx,String(e.venueName||'').toUpperCase(),SERIF,40,28,IW),W/2,y+barH/2));
  ctx.textAlign='left';
  y+=barH+24;
  const bs=84,bgp=24;
  drawStars(ctx,W/2+starsWidth(bs,bgp)/2,y+bigH/2,storyTotal(e),bs,bgp,CORAL,OFF);
  y+=bigH+56;
  storyRows(e).forEach(([lb,n])=>{
    ctx.fillStyle=CREAM;ctx.font=SERIF(54);textMid(ctx,lb,X,y+rowH/2);
    drawStars(ctx,X+IW,y+rowH/2,n,56,20,CORAL,OFF);
    y+=rowH;
  });
}

/* 3. Animado: pastel, polaroid inclinada, nome e nota em pílulas de mesma altura */
function drawAnimado(ctx,e,img){
  const W=STORY_W,H=STORY_H;
  ctx.fillStyle='#FFE9D9';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#FFC07D';ctx.beginPath();ctx.arc(W-30,170,330,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#C6EEDF';ctx.beginPath();ctx.arc(50,H-110,380,0,Math.PI*2);ctx.fill();
  const DISP=s=>'800 '+s+'px "Raleway", sans-serif';
  const X=90, CW=W-180, polH=800, pillH=130, rowH=100, rowGap=20;
  const total=polH+72+pillH+52+4*rowH+3*rowGap;
  let y=Math.round((H-total)/2);

  const pw=820;
  ctx.save();
  ctx.translate(W/2,y+polH/2);ctx.rotate(0.035);
  ctx.save();ctx.shadowColor='rgba(42,33,64,0.18)';ctx.shadowBlur=40;ctx.shadowOffsetY=14;
  ctx.fillStyle='#fff';ctx.fillRect(-pw/2,-polH/2,pw,polH);ctx.restore();
  drawPhoto(ctx,img,e,-pw/2+40,-polH/2+40,pw-80,polH-160,{bg:'#FAF8FE',fg:'#D9D2EE',font:DISP(300)});
  ctx.fillStyle='#2A2140';ctx.textAlign='center';   // legenda da polaroide: o bar
  textMid(ctx,fitText(ctx,e.venueName||'',DISP,56,32,pw-120),0,polH/2-60);
  ctx.textAlign='left';
  ctx.restore();
  y+=polH+72;

  const scoreW=300, gap=28, nameW=CW-scoreW-gap;
  ctx.fillStyle='#FF4D6D';roundRect(ctx,X,y,nameW,pillH,pillH/2);ctx.fill();
  ctx.fillStyle='#2A2140';roundRect(ctx,X+nameW+gap,y,scoreW,pillH,pillH/2);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle='#fff';
  const nm=fitText(ctx,e.drinkName,DISP,76,34,nameW-80);
  textMid(ctx,nm,X+nameW/2,y+pillH/2);
  ctx.fillStyle='#FFC94A';ctx.font=DISP(76);
  textMid(ctx,fmtNota(storyTotal(e))+'/5',X+nameW+gap+scoreW/2,y+pillH/2);
  ctx.textAlign='left';
  y+=pillH+52;

  const colors=['#6C4BF6','#12BFA0','#FF9E1F','#FF4D6D'];
  storyRows(e).forEach(([lb,n],i)=>{
    ctx.fillStyle='#fff';roundRect(ctx,X,y,CW,rowH,rowH/2);ctx.fill();
    ctx.fillStyle='#2A2140';ctx.font='500 46px "DM Sans", sans-serif';
    textMid(ctx,lb,X+56,y+rowH/2);
    drawStars(ctx,X+CW-56,y+rowH/2,n,46,18,colors[i],'rgba(42,33,64,0.2)');
    y+=rowH+rowGap;
  });
}

/* 4. Tipográfico: nome gigante em duas linhas, foto abaixo, notas como números */
function splitName(name){
  const s=String(name||'').trim().toUpperCase();
  const words=s.split(/\s+/).filter(Boolean);
  if(words.length>1){
    let best=1,bd=1e9;
    for(let i=1;i<words.length;i++){
      const d=Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length);
      if(d<bd){bd=d;best=i;}
    }
    return [words.slice(0,best).join(' '),words.slice(best).join(' ')];
  }
  if(s.length<=4) return [s,''];
  const k=Math.floor(s.length/2);
  return [s.slice(0,k),s.slice(k)];
}
function drawTipografico(ctx,e,img){
  const W=STORY_W,H=STORY_H,X=80,CW=W-160;
  ctx.fillStyle='#EFEAFB';ctx.fillRect(0,0,W,H);
  const F=s=>'900 '+s+'px "Raleway", sans-serif';
  const [l1,l2]=splitName(e.drinkName);
  let size=300; ctx.font=F(size);
  while(size>90&&Math.max(ctx.measureText(l1).width,ctx.measureText(l2).width)>CW){size-=6;ctx.font=F(size);}
  ctx.textBaseline='alphabetic';
  const cap=ctx.measureText('H').actualBoundingBoxAscent;
  let y=180+cap;
  ctx.fillStyle='#2A2140';ctx.fillText(fitText(ctx,l1,F,size,size,CW),X,y);
  if(l2){y+=Math.round(size*0.92);ctx.fillStyle='#FF4D6D';ctx.fillText(fitText(ctx,l2,F,size,size,CW),X,y);}
  ctx.fillStyle='#2A2140';ctx.font='500 48px "DM Sans", sans-serif';
  y+=40+ctx.measureText('H').actualBoundingBoxAscent;
  ctx.fillText(fitText(ctx,(e.venueName?e.venueName+' · ':'')+'nota geral '+fmtNota(storyTotal(e))+'/5',s=>'500 '+s+'px "DM Sans", sans-serif',48,30,CW),X,y);
  y+=48;

  // de baixo para cima: números, rótulos; a foto ocupa o que sobra
  const numBase=H-180;
  ctx.font=F(120); const numCap=ctx.measureText('5').actualBoundingBoxAscent;
  const lblBase=numBase-numCap-36;
  const photoBottom=lblBase-30-40;
  drawPhoto(ctx,img,e,X-10,y,CW+20,photoBottom-y,{radius:28,bg:'#fff',fg:'#D9D2EE',font:F(400)});

  const colW=CW/4;
  storyRows(e).forEach(([lb,n],i)=>{
    const cx=X+i*colW;
    ctx.fillStyle='#6D6485';ctx.font='500 30px "DM Sans", sans-serif';
    withSpacing(ctx,1,()=>ctx.fillText(lb.toUpperCase(),cx,lblBase));
    ctx.fillStyle='#2A2140';ctx.font=F(120);ctx.fillText(fmtNota(n),cx,numBase);
  });
}

async function storyFontsReady(){
  if(!document.fonts||!document.fonts.load) return;
  const list=['400 40px "Courier Prime"','700 40px "Courier Prime"','italic 500 40px "Playfair Display"',
    '400 40px "Playfair Display"','800 40px "Raleway"','900 40px "Raleway"','500 40px "DM Sans"'];
  try{ await Promise.all(list.map(f=>document.fonts.load(f))); }catch(err){}
}

let storyFiles={}, storyRun=0, storyUrls=[];
async function openStoryPicker(id){
  const e=entries.find(x=>x.id===id); if(!e) return;
  const run=++storyRun; storyFiles={};
  storyUrls.forEach(u=>URL.revokeObjectURL(u)); storyUrls=[];
  const box=document.getElementById('models');
  box.innerHTML=STORY_MODELS.map(m=>
    '<button type="button" class="model" data-m="'+m.id+'" onclick="shareStory(\''+m.id+'\')">'+
    '<span class="frame">Preparando…</span>'+
    '<span class="nm">'+m.nome+(m.padrao?'<small>padrão</small>':'')+'</span></button>').join('');
  if(!isOpen('ov-story')){ document.getElementById('ov-story').classList.add('active'); pushLayer('story'); }

  await storyFontsReady();
  // foto do drink; sem ela, a foto do lugar que a pessoa mandou. A do Google não entra:
  // as regras do Google não deixam levar a foto para fora do app.
  let img=null;
  for(const src of [e.drinkPhoto,e.venuePhoto]){
    if(img||!src) continue;
    try{ img=await loadImg(src); }catch(err){}
  }
  for(const m of STORY_MODELS){
    if(run!==storyRun) return;
    const cv=document.createElement('canvas');cv.width=STORY_W;cv.height=STORY_H;
    m.draw(cv.getContext('2d'),e,img);
    const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.92));
    if(run!==storyRun) return;
    const fr=box.querySelector('[data-m="'+m.id+'"] .frame');
    if(!blob){ fr.textContent='Não consegui gerar'; continue; }
    const name=slug(e.drinkName)+'-'+m.id+'.jpg';
    storyFiles[m.id]={blob,name,file:new File([blob],name,{type:'image/jpeg'})};
    const url=URL.createObjectURL(blob); storyUrls.push(url);
    fr.innerHTML='<img alt="Modelo '+m.nome+'" src="'+url+'">';
  }
}
function closeStoryPicker(viaBack){
  storyRun++;
  document.getElementById('ov-story').classList.remove('active');
  if(!viaBack) dropLayer('story');
}
function shareStory(mid){
  const s=storyFiles[mid];
  if(!s){ showToast('Ainda preparando a imagem…'); return; }
  // nenhum await antes do share: o navegador exige o gesto do toque
  if(navigator.canShare&&navigator.canShare({files:[s.file]})){
    navigator.share({files:[s.file]})
      .then(()=>closeStoryPicker())
      .catch(err=>{ if(err&&err.name!=='AbortError') downloadBlob(s.blob,s.name); });
    return;
  }
  downloadBlob(s.blob,s.name);
}
function downloadBlob(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download=name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  showToast('Imagem salva — poste nos stories');
}

function shareText(text){
  if(navigator.share){
    navigator.share({text}).catch(()=>{});
    return;
  }
  const url='https://wa.me/?text='+encodeURIComponent(text);
  const w=window.open(url,'_blank');
  if(!w){
    if(navigator.clipboard){
      navigator.clipboard.writeText(text).then(
        ()=>showToast('Texto copiado — cole no WhatsApp'),
        ()=>showToast('Não consegui abrir o WhatsApp')
      );
    } else showToast('Não consegui abrir o WhatsApp');
  }
}

function retroText(){
  const y=new Date().getFullYear(), list=yearEntries();
  if(!list.length) return null;
  const venues=new Set(list.map(e=>e.venueName).filter(Boolean));
  const avgD=media(list,'drinkGeral');
  let t='🍹 Nossos Drinks — Retrospectiva '+y+'\n\n';
  t+=pl(venues.size,'lugar','lugares')+', '+pl(list.length,'drink','drinks')+', média '+avgD+'/5\n\n';
  const top=list.slice().sort((a,b)=>(b.ratings.drinkGeral||0)-(a.ratings.drinkGeral||0)).slice(0,5);
  t+='Os melhores:\n';
  top.forEach((e,i)=>{t+=(i+1)+'. '+e.drinkName+noLugar(e)+' — '+fmtNota(e.ratings.drinkGeral)+'/5 (por '+e.author+')\n';});
  return t;
}
function sendWhatsApp(){
  const t=retroText();
  if(!t){showToast('Sem avaliações pra resumir ainda');return;}
  shareText(t);
}

async function generatePDF(){
  const list=yearEntries();
  if(!list.length){showToast('Sem avaliações pra gerar o PDF');return;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({unit:'mm',format:'a4'});
  const W=210,M=18;
  const lilac=[241,236,251],ink=[42,33,64],soft=[109,100,133],coral=[255,77,109],turq=[18,191,160],tang=[255,158,31];
  let y=28;
  doc.setFillColor(...lilac);doc.rect(0,0,W,297,'F');
  doc.setFillColor(...coral);doc.circle(W-26,26,13,'F');
  doc.setFillColor(...tang);doc.circle(W-40,26,8,'F');
  doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(30);
  doc.text('Nossos drinks',M,y);y+=11;
  doc.setFontSize(16);doc.setTextColor(...soft);doc.setFont('helvetica','normal');
  doc.text('Retrospectiva '+new Date().getFullYear(),M,y);y+=16;

  const venues=new Set(list.map(e=>e.venueName).filter(Boolean));
  const avgD=media(list,'drinkGeral'), avgA=media(list,'ambienteGeral');
  const stats=[[venues.size===1?'lugar':'lugares',venues.size],[list.length===1?'drink':'drinks',list.length],['média drink',avgD],['média lugar',avgA]];
  const bw=(W-M*2-9)/4;
  stats.forEach((s,i)=>{
    const x=M+i*(bw+3);
    doc.setFillColor(255,255,255);doc.roundedRect(x,y,bw,24,4,4,'F');
    doc.setTextColor(...coral);doc.setFont('helvetica','bold');doc.setFontSize(17);
    doc.text(String(s[1]),x+bw/2,y+12,{align:'center'});
    doc.setTextColor(...soft);doc.setFont('helvetica','normal');doc.setFontSize(7.5);
    doc.text(String(s[0]),x+bw/2,y+18.5,{align:'center'});
  });
  y+=36;

  const groups={};
  list.slice().sort((a,b)=>a.ts-b.ts).forEach(e=>{const k=e.venueName||'Sem lugar';(groups[k]=groups[k]||[]).push(e);});
  for(const vn of Object.keys(groups)){
    if(y>256){doc.addPage();doc.setFillColor(...lilac);doc.rect(0,0,W,297,'F');y=26;}
    doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(14);
    doc.text(vn,M,y);y+=3;
    doc.setDrawColor(...turq);doc.setLineWidth(1.1);doc.line(M,y,M+26,y);y+=8;
    for(const e of groups[vn]){
      if(y>262){doc.addPage();doc.setFillColor(...lilac);doc.rect(0,0,W,297,'F');y=26;}
      const cardH=e.notes?34:27;
      doc.setFillColor(255,255,255);doc.roundedRect(M,y,W-M*2,cardH,4,4,'F');
      let tx=M+6;
      if(e.drinkPhoto){try{doc.addImage(e.drinkPhoto,'JPEG',M+5,y+5,17,17,undefined,'FAST');tx=M+27;}catch(err){}}
      doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(11.5);
      doc.text(e.drinkName,tx,y+11);
      doc.setTextColor(...soft);doc.setFont('helvetica','normal');doc.setFontSize(8.5);
      doc.text('por '+e.author,tx,y+16.5);
      doc.setTextColor(...coral);doc.setFont('helvetica','bold');doc.setFontSize(9);
      doc.text('drink '+fmtNota(e.ratings.drinkGeral)+'/5   lugar '+fmtNota(e.ratings.ambienteGeral)+'/5',tx,y+22);
      if(e.notes){
        doc.setTextColor(...soft);doc.setFont('helvetica','italic');doc.setFontSize(8);
        const lines=doc.splitTextToSize(e.notes,W-tx-M-4).slice(0,2);
        doc.text(lines,tx,y+27.5);
      }
      y+=cardH+5;
    }
    y+=3;
  }
  doc.save('nossos-drinks-'+new Date().getFullYear()+'.pdf');
  showToast('PDF baixado');
}

function showToast(m){
  const t=document.getElementById('toast');
  t.textContent=m;t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2300);
}

// começa depois que todos os scripts carregaram (receitas.js vem depois deste arquivo)
window.addEventListener('DOMContentLoaded',boot);
