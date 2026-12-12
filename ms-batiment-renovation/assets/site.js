'use strict';

const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const menu=$('.menu-toggle'), nav=$('#navigation');
const setMenu=(open)=>{nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');};
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
document.addEventListener('click',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!e.target.closest('.mast'))setMenu(false);});
window.matchMedia('(min-width:861px)').addEventListener('change',e=>{if(e.matches)setMenu(false);});
$$('#navigation a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

const groups=['pierre','marbre','revetements','facade'];
const search=$('#catalog-search');
if(search){
 const filters=$$('.filters button'),cards=$$('.catalog-grid .mat-card'),count=$('#catalog-count'),empty=$('#catalog-empty');
 let filter=new URLSearchParams(location.search).get('famille');
 if(!groups.includes(filter)) filter='all';
 function renderCatalogue(){
  const terms=clean(search.value.trim()).split(/\s+/).filter(Boolean);
  let num=0;
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
  cards.forEach(card=>{
   card.hidden=!(filter==='all'||filter===card.dataset.group)||!terms.every(t=>clean(card.dataset.name).includes(t));
   if(!card.hidden) num++;
  });
  count.textContent=num+' matière'+(num>1?'s':'');empty.hidden=num!==0;
 }
 filters.forEach(b=>b.addEventListener('click',()=>{
  filter=b.dataset.filter;
  const url=new URL(location.href);
  if(filter==='all')url.searchParams.delete('famille');else url.searchParams.set('famille',filter);
  history.replaceState(null,'',url);
  renderCatalogue();
 }));
 search.addEventListener('input',renderCatalogue);
 renderCatalogue();
}

const catalog='/ms-batiment-renovation/catalogue/', pricing='/ms-batiment-renovation/devis/', reno='/ms-batiment-renovation/renovation/', about='/ms-batiment-renovation/a-propos/';
const nodes={
 start:{text:'Bonjour ! Que cherchez-vous ?',choices:[['Choisir un matériau','materiaux'],['Rénover un bien','renovation'],['Trouver une inspiration','insp'],['Obtenir un devis','devis'],['Zone d’intervention','zone'],['Contacter M&S','contact']]},
 insp:{text:'Pour quel type de lieu ?',links:[['7 inspirations pour les particuliers','/ms-batiment-renovation/inspirations/?public=prive#collection'],['7 inspirations pour les professionnels','/ms-batiment-renovation/inspirations/?public=pro#collection'],['Appartement en rénovation','/ms-batiment-renovation/inspirations/#chantier']]},
 materiaux:{text:'Quelle famille souhaitez-vous découvrir ?',choices:[['Pierre naturelle','pierre'],['Marbre','marbre'],['Revêtements','revetements'],['Façades','facade'],['J’ai besoin d’un conseil','conseil']],links:[['Voir tout le catalogue',catalog]]},
 pierre:{text:'Parcourez le travertin et les autres pierres naturelles. L’usage, la finition et la surface nous aident à vous orienter.',links:[['Voir les pierres naturelles',catalog+'?famille=pierre#selection'],['Préparer un devis matériaux',pricing+'?besoin=materiaux']]},
 marbre:{text:'Comparez les marbres clairs et foncés. Pour un chiffrage, précisez le format, la surface et l’usage envisagé.',links:[['Voir les marbres',catalog+'?famille=marbre#selection'],['Préparer un devis matériaux',pricing+'?besoin=materiaux']]},
 revetements:{text:'Découvrez le grès cérame, le terrazzo et les grands formats. Précisez le support et la pièce à équiper.',links:[['Voir les revêtements',catalog+'?famille=revetements#selection'],['Préparer un devis matériaux',pricing+'?besoin=materiaux']]},
 facade:{text:'Pour choisir un parement, indiquez la surface à habiller, le support et la commune.',links:[['Voir les parements',catalog+'?famille=facade#selection'],['Préparer un devis matériaux',pricing+'?besoin=materiaux']]},
 renovation:{text:'Quel espace souhaitez-vous rénover ?',choices:[['Appartement ou maison','logement'],['Cuisine ou salle de bains','piece'],['Local professionnel','local']],links:[['Voir nos prestations',reno]]},
 logement:{text:'Pour commencer, décrivez le bien, la commune, la surface et les pièces concernées.',links:[['Préparer mon devis logement',pricing+'?besoin=renovation&projet=logement'],['Espace particuliers','/ms-batiment-renovation/particuliers/']]},
 piece:{text:'Indiquez les changements envisagés et ce qui doit rester en place, comme les arrivées d’eau ou les équipements.',links:[['Préparer mon devis cuisine ou salle de bains',pricing+'?besoin=renovation&projet=piece'],['Espace particuliers','/ms-batiment-renovation/particuliers/']]},
 local:{text:'Précisez l’activité, les contraintes d’accès et la date à laquelle le local doit être disponible.',links:[['Préparer mon devis professionnel',pricing+'?besoin=renovation&projet=local&profil=pro'],['Espace professionnels','/ms-batiment-renovation/professionnels/']]},
 devis:{text:'Sur quoi porte votre demande ?',links:[['Devis matériaux',pricing+'?besoin=materiaux'],['Devis rénovation',pricing+'?besoin=renovation'],['Matériaux et travaux',pricing+'?besoin=both'],['Conseil ou suivi de chantier',pricing+'?besoin=conseil']]},
 zone:{text:'M&S est basée à Paris et intervient en Île-de-France. Indiquez la commune sur votre demande pour valider le périmètre.',links:[['Indiquer ma commune',pricing]]},
 conseil:{text:'Précisez le lieu de pose, l’usage et les options entre lesquelles vous hésitez. Une photo du support peut aider lors du premier échange.',links:[['Préparer une demande de conseil',pricing+'?besoin=conseil']]},
 contact:{text:'Pour parler de votre projet, préparez un récapitulatif ou retrouvez Serine Atailia sur la page À propos.',links:[['Préparer ma demande',pricing],['Découvrir Serine Atailia',about]]}
};
const dialog=$('#chat-dialog'),launch=$('#chat-launch'),transcript=$('#chat-transcript'),opts=$('#chat-options');
const message=(msg,visitor=false)=>{
 const bubble=document.createElement('p');bubble.className='bubble'+(visitor?' visitor':'');bubble.textContent=msg;transcript.append(bubble);
};
function showNode(key,from){
 opts.replaceChildren();
 if(from)message(from,true);
 const node=nodes[key];message(node.text);
 for(const [label,target] of node.choices??[]){
  const el=document.createElement('button');el.type='button';el.textContent=label;el.addEventListener('click',()=>showNode(target,label));opts.append(el);
 }
 for(const [label,href] of node.links??[]){
  const el=document.createElement('a');el.className='btn '+(opts.querySelector('.primary')?'outline':'primary');el.href=href;el.textContent=label;opts.append(el);
 }
 if(key!=='start'){
  const el=document.createElement('button');el.type='button';el.textContent='Autre question';el.addEventListener('click',()=>{transcript.replaceChildren();showNode('start');opts.firstElementChild?.focus();});opts.append(el);
 }
 if(from){opts.firstElementChild?.focus({preventScroll:true});const body=$('.chat-body');body.scrollTop=body.scrollHeight;}
}
showNode('start');
launch.addEventListener('click',()=>{dialog.showModal();opts.firstElementChild?.focus();});
$('.reset-chat').addEventListener('click',()=>{transcript.replaceChildren();showNode('start');opts.firstElementChild?.focus();$('.chat-body').scrollTop=0;});
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();});
dialog.addEventListener('close',()=>launch.focus({preventScroll:true}));

const filmPlay=$('.film-play'), video=$('.film-box video');
if(filmPlay&&video){
 video.controls=false;
 filmPlay.addEventListener('click',async()=>{
  video.controls=true;
  try{await video.play();filmPlay.hidden=true;video.focus({preventScroll:true});}
  catch{filmPlay.textContent='Réessayer la lecture';}
 });
 video.addEventListener('playing',()=>{filmPlay.hidden=true;});
}

const form=$('#quote-form');
if(form){
 const params=new URLSearchParams(location.search), type=$('#quote-type'), mat=$('#quote-material'), materialField=$('#material-field'), result=$('#quote-result'), summary=$('#quote-summary'), feedback=$('#quote-feedback');
 const accept=(select,val)=>$$('option',select).some(opt=>opt.value===val);
 if(accept(type,params.get('besoin')))type.value=params.get('besoin');
 if(accept(mat,params.get('matiere')))mat.value=params.get('matiere');
 const project={...JSON.parse(form.dataset.projets),'occupe':'Travaux en site occupé','logement':'Appartement ou maison','piece':'Cuisine ou salle de bains','local':'Local professionnel','loft':'Loft sous verrière','boutique':'Aménagement d’une boutique de mode','banque':'Hall de banque privée','bain':'Rénovation d’une salle de bains','chantier':'Rénovation d’un appartement'};
 const projectType=params.get('projet');
 if(Object.hasOwn(project,projectType))$('#quote-project').value='Projet : '+project[projectType]+'\n';
 if(params.get('profil')==='pro')$('input[value="Professionnel"]',form).checked=true;
 const showMaterials=()=>{const show=['','materiaux','both'].includes(type.value);materialField.hidden=!show;mat.disabled=!show;};
 showMaterials();type.addEventListener('change',showMaterials);
 let prepared='';
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(form);
  prepared=['M&S Bâtiment & Rénovation','Demande de devis préparée','', 'Profil : '+data.get('profil'),'Objet : '+type.selectedOptions[0].textContent,...(data.get('matiere')?['Matière : '+mat.selectedOptions[0].textContent]:[]),'Commune : '+data.get('ville'),...(data.get('surface')?['Surface : '+data.get('surface')+' m²']:[]),'Nom : '+data.get('nom'),'E-mail : '+data.get('email'),'','Description :',data.get('projet')].join('\n');
  summary.value=prepared;feedback.textContent='';result.hidden=false;result.focus();
 });
 $('button[type=submit]',form).disabled=false;
 form.addEventListener('input',()=>{if(!result.hidden){result.hidden=true;prepared='';summary.value='';feedback.textContent='';}});
 $('#quote-download').addEventListener('click',()=>{
  if(!prepared)return;
  const url=URL.createObjectURL(new Blob([prepared],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='Demande-de-devis-MS.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 });
 $('#quote-copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(prepared);feedback.textContent='Récapitulatif copié.';}
  catch{summary.focus();summary.select();feedback.textContent='Texte sélectionné. Copiez-le avec votre clavier.';}
 });
}

const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
const topBar=$('.header');
if(document.body.classList.contains('home')){
 const updateBar=()=>topBar.classList.toggle('scrolled',window.scrollY>35);
 addEventListener('scroll',updateBar,{passive:true});updateBar();
}
if(!motionPref.matches&&'IntersectionObserver' in window){
 const targets=$$('.spread-top,.diptych article,.swatchbook,.home-reno-copy,.home-process .method-home>div,.home-portrait .portrait-grid>div,.inner .service-grid article,.inner .process-columns article');
 if(targets.length){
  const scene=new IntersectionObserver(entries=>{
   for(const e of entries) if(e.isIntersecting){
    e.target.classList.add('seen');
    scene.unobserve(e.target);
   }
  },{threshold:.12});
  document.body.classList.add('motion');
  targets.forEach((el,i)=>{
   el.classList.add('enter');
   el.style.setProperty('--delay',(i%3)*65+'ms');
   scene.observe(el);
  });
 }
}
// Le mouvement décoratif ne démarre que si l’en-tête est à l’écran.
// En mode réduit ou économe, l’affiche reste en place jusqu’à une lecture volontaire.
const marbleVideo=$('.relief-film');
if(marbleVideo){
 const toggle=$('.relief-button'),container=$('.relief');
 let explicit=false,paused=motionPref.matches||navigator.connection?.saveData===true;
 let visible=true;
 function refresh(){
  const stopped=marbleVideo.paused;
  toggle.setAttribute('aria-pressed',String(stopped));
  toggle.setAttribute('aria-label',stopped?'Lire la vidéo de marbre':'Suspendre la vidéo de marbre');
 }
 function sync(){
  if(!visible||document.hidden||paused||dialog.open){
   marbleVideo.pause();refresh();return;
  }
  if(!marbleVideo.getAttribute('src')){
   marbleVideo.muted=true;
   marbleVideo.src=marbleVideo.dataset.loop;
  }
  marbleVideo.play().then(refresh).catch(refresh);
 }
 toggle.hidden=false;
 toggle.addEventListener('click',()=>{explicit=true;paused=!marbleVideo.paused;sync();});
 marbleVideo.addEventListener('error',()=>{toggle.hidden=true;});
 marbleVideo.addEventListener('pause',refresh);
 marbleVideo.addEventListener('play',refresh);
 motionPref.addEventListener('change',()=>{if(!explicit){paused=motionPref.matches;sync();}});
 document.addEventListener('visibilitychange',sync);
 addEventListener('pageshow',sync);
 new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
 if('IntersectionObserver' in window){
  visible=false;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
  observer.observe(container);
 }else sync();
}

// La vue mosaïque et le grand format utilisent les mêmes espaces et filtres.
const audiences=$$('[data-who]');
if(audiences.length){
 const projects=$$('.story'),summary=$('#mosaic'),switchView=$('.view-switch'),album=$('.book');
 const indexLinks=$$('.space-link',summary);
 let who='all',grid=false,amount=projects.length;
 function redraw(){
  audiences.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.who===who)));
  projects.forEach(el=>el.hidden=who!=='all'&&el.dataset.public!==who);
  indexLinks.forEach(el=>el.hidden=who!=='all'&&el.dataset.audience!==who);
  amount=projects.filter(el=>!el.hidden).length;
  summary.hidden=!grid;album.hidden=grid;
  switchView.setAttribute('aria-expanded',String(grid));
  $('span',switchView).textContent=(grid?'Grand format':'Mosaïque')+' ('+amount+')';
 }
 function readLocation(){
  const params=new URLSearchParams(location.search);
  const target=projects.find(el=>'#'+el.id===location.hash);
  who=params.get('public');
  if(!audiences.some(el=>el.dataset.who===who)||(target&&target.dataset.public!==who))who='all';
  grid=!target&&params.get('vue')==='mosaique';
  redraw();
 }
 function updateLocation(push=false,anchor='collection'){
  const url=new URL(location.href);
  if(who==='all')url.searchParams.delete('public');else url.searchParams.set('public',who);
  if(grid)url.searchParams.set('vue','mosaique');else url.searchParams.delete('vue');
  url.hash=anchor;history[push?'pushState':'replaceState'](null,'',url);
  redraw();
 }
 switchView.hidden=false;
 readLocation();
 addEventListener('popstate',readLocation);
 audiences.forEach(el=>el.addEventListener('click',()=>{who=el.dataset.who;updateLocation();}));
 switchView.addEventListener('click',()=>{grid=!grid;updateLocation();});
 indexLinks.forEach(el=>el.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const id=el.hash.slice(1),selected=document.getElementById(id);
  grid=false;
  updateLocation(true,id);
  selected.focus({preventScroll:true});
  selected.scrollIntoView({block:'start',behavior:'instant'});
 }));
}

const leaves=$$('.leaf');
leaves.forEach((leaf,index)=>{
 const button=$('.select-leaf',leaf);
 const choose=()=>{
  leaveTimer();
  if(leaf.classList.contains('active'))return;
  leaves.forEach(el=>{
   const live=el===leaf;
   el.classList.toggle('active',live);
   $('.select-leaf',el).setAttribute('aria-pressed',String(live));
   $$('.leaf-open,.leaf-caption',el).forEach(item=>item.inert=!live);
  });
 };
 let timer;
 function leaveTimer(){clearTimeout(timer);}
 leaf.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&matchMedia('(min-width:621px)').matches&&!$('.swatchbook :focus-visible'))timer=setTimeout(choose,150);
 });
 leaf.addEventListener('pointerleave',leaveTimer);
 button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))choose();});
 button.addEventListener('click',choose);
 button.addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();
  const next=(index+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+leaves.length)%leaves.length;
  $('.select-leaf',leaves[next]).focus({preventScroll:true});
 });
});

const heroMovie=$('#hero-film'),reel=$('#reel-control');
if(heroMovie&&reel){
 const stage=$('.hero'),shots=$$('.shot'),small=matchMedia('(max-width:760px)');
 const watch=$('.watch-film'),movieIndex=shots.findIndex(el=>el.classList.contains('film'));
 const name=$('.shot-title'),count=$('.meter>span'),progress=$('.track>div');
 let current=0,stopped=motionPref.matches,seen=true,manual=false,previous=0,chosen=false,timer,token=0;
 const setStatus=()=>{
  reel.setAttribute('aria-pressed',String(stopped));
  reel.setAttribute('aria-label',stopped?'Reprendre la lecture':'Mettre en pause');
  stage.classList.toggle('paused',stopped);
  stage.classList.toggle('screening',manual);
  $('.watch-film span').textContent=manual?'Quitter le film':'Voir le film';
 };
 const advance=(by)=>select(current+by);
 function play(){
  clearTimeout(timer);
  const local=++token;
  setStatus();
  if(stopped||!seen||document.hidden||document.querySelector('dialog[open]')){
   heroMovie.pause();
   if(current!==movieIndex)return;
   if(!heroMovie.src)heroMovie.poster=small.matches?'/ms-batiment-renovation/assets/hero-small.webp':'/ms-batiment-renovation/assets/hero.webp';
   return;
  }
  if(current!==movieIndex){
   heroMovie.pause();
   timer=setTimeout(()=>advance(1),current===0?8100:6800);
   return;
  }
  const src=small.matches?heroMovie.dataset.mobile:heroMovie.dataset.desktop;
  if(heroMovie.getAttribute('src')!==src){
   heroMovie.poster=small.matches?'/ms-batiment-renovation/assets/hero-small.webp':'/ms-batiment-renovation/assets/hero.webp';
   heroMovie.src=src;heroMovie.load();
  }
  heroMovie.muted=true;
  heroMovie.loop=manual;
  heroMovie.play().catch(()=>{
   if(local!==token)return;
   stopped=true;setStatus();
  });
 }
 function select(index,cinema=false){
  manual=cinema;
  current=(index+shots.length)%shots.length;
  shots.forEach((shot,i)=>{
   const picture=$('img',shot);
   if(picture&&shot.classList.contains('on')&&i!==current)picture.style.transform=getComputedStyle(picture).transform;
   shot.classList.toggle('on',i===current);
   shot.setAttribute('aria-hidden',i!==current);
  });
  const active=shots[current];
  name.href=active.dataset.url;
  $('span',name).textContent=active.dataset.title;
  count.textContent=String(current+1).padStart(2,'0');
  progress.style.width=(100*(current+1)/shots.length)+'%';
  if(current===movieIndex&&heroMovie.readyState)heroMovie.currentTime=0;
  play();
 }
 $('.reel-prev').addEventListener('click',()=>advance(-1));
 $('.reel-next').addEventListener('click',()=>advance(1));
 reel.addEventListener('click',()=>{chosen=true;stopped=!stopped;play();});
 let beforePause=false;
 watch.addEventListener('click',()=>{
  if(manual){stopped=beforePause;select(previous);return;}
  previous=current===movieIndex?0:current;
  beforePause=stopped;stopped=false;chosen=true;
  select(movieIndex,true);
 });
 document.addEventListener('keydown',event=>{
  if(!seen||$('dialog[open]')||nav.classList.contains('open'))return;
  if(event.key==='Escape'&&manual)watch.click();
  if(event.key==='ArrowRight')advance(1);
  if(event.key==='ArrowLeft')advance(-1);
 });
 heroMovie.addEventListener('ended',()=>{if(!manual&&current===movieIndex)advance(1);});
 heroMovie.addEventListener('error',()=>{if(current===movieIndex&&!manual)advance(1);});
 small.addEventListener('change',play);
 motionPref.addEventListener('change',()=>{if(!chosen){stopped=motionPref.matches;play();}});
 addEventListener('pageshow',play);
 document.addEventListener('visibilitychange',play);
 new MutationObserver(play).observe(dialog,{attributes:true,attributeFilter:['open']});
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(([e])=>{seen=e.intersectionRatio>.15;play();},{threshold:[0,.16]});
  observer.observe(stage);
 }
 let startX=0,startY=0;
 stage.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
 stage.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
  if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))advance(dx<0?1:-1);
 },{passive:true});
 select(0);
}

// Les repères suivent la position de la matière dans la photo, y compris si
// les bords de l’image sont rognés par le cadrage vertical.
const markers=$$('.poi');
if(markers.length){
 const switchMarker=active=>{
  markers.forEach(el=>{
   el.classList.toggle('open',el===active);
   $('button',el).setAttribute('aria-expanded',String(el===active));
  });
 };
 markers.forEach(el=>{
  const shot=el.parentNode,view=$('.view',shot),image=$('.view img',shot);
  const position=()=>{
   const w=view.clientWidth,h=view.clientHeight;
   if(!w||!h||!image.naturalWidth)return;
   const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
   const imgW=image.naturalWidth*scale,imgH=image.naturalHeight*scale;
   const point=(v,max)=>Math.min(max-24,Math.max(24,v));
   const [px,py]=getComputedStyle(image).objectPosition.split(' ').map(value=>parseFloat(value)/100);
   const x=point(imgW*Number(el.dataset.x)+(w-imgW)*px,w);
   const y=point(imgH*Number(el.dataset.y)+(h-imgH)*py,h);
   el.style.left=x+'px';el.style.top=y+'px';
   el.style.setProperty('--shift',Math.max(117-x,Math.min(w-117-x,0))+'px');
   el.classList.toggle('above',y>h-116);
  };
  if('ResizeObserver' in window)new ResizeObserver(position).observe(view);
  else window.addEventListener('resize',position);
  image.addEventListener('load',position);
  position();
  let pinned=false,hide;
  el.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse')return;
   clearTimeout(hide);switchMarker(el);
  });
  el.addEventListener('pointerleave',e=>{
   if(e.pointerType==='mouse'&&!pinned)hide=setTimeout(()=>{if(el.classList.contains('open'))switchMarker(null);},190);
  });
  $('button',el).addEventListener('click',()=>{
   pinned=!pinned||!el.classList.contains('open');
   switchMarker(pinned?el:null);
  });
  el.addEventListener('focusout',e=>{if(!el.contains(e.relatedTarget)&&el.classList.contains('open')){pinned=false;switchMarker(null);}});
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   const button=$('.poi.open button');
   if(button){switchMarker(null);button.focus({preventScroll:true});}
  }
 });
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.poi'))switchMarker(null);});
}
