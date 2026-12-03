'use strict';
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const people=JSON.parse($('#data').textContent);
const atlas=$('#atlas'),svg=$('.connections'),root=$('#root');
const branches=$$('.branch');
const cards=Object.fromEntries($$('.person').map(el=>[el.dataset.id,el]));
const dialog=$('.detail'),page=$('.detail-page'),large=$('#detail-portrait'),title=$('#person-title');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const small=matchMedia('(max-width: 720px)');
const family={
 d:['rick','aiko','penelope'], rick:['d','aiko','penelope'],
 aiko:['marcos','d','rick','penelope'], marcos:['aiko'],
 penelope:['yuri','dante','noah','alice','jc'],yuri:['penelope','dante','noah','alice','jc'],
 dante:['penelope','yuri'], noah:['penelope','yuri'],alice:['penelope','yuri'],jc:['penelope','yuri'],galanti:[]
};
const place={
 d:'Primeiros Shiba',rick:'Primeiros Shiba',aiko:'Ramo de Aiko',marcos:'Ramo de Aiko',
 penelope:'Ramo de Penélope',yuri:'Ramo de Penélope',dante:'Ramo de Penélope',
 noah:'Ramo de Penélope',alice:'Ramo de Penélope',jc:'Ramo de Penélope',galanti:'Conhecidos dos Shiba'
};
let active='',busy=false,frame=0,lastScroll=0,requestClose=false,movedWithin=false;
history.scrollRestoration='manual';
function line(d,ids=[],partner=false){
 const el=document.createElementNS('http://www.w3.org/2000/svg','path');
 el.setAttribute('d',d);el.dataset.ids=ids.join(' ');
 if(partner)el.classList.add('partner');
 svg.append(el);
}
function paint(id,animate=false){
 const selected=cards[id];
 atlas.classList.toggle('is-picking',!!selected && atlas.contains(selected));
 Object.entries(cards).forEach(([key,el])=>{
  el.classList.toggle('selected',!!id && key===id);
  el.classList.toggle('related',!!id && (key===id || (family[id]||[]).includes(key)));
 });
 $$('path',svg).forEach(el=>{
  const chosen=id && el.dataset.ids.split(' ').includes(id);
  el.classList.toggle('ink',!!chosen);
  if(chosen && animate && !reduced.matches && !el.classList.contains('partner')){
   el.setAttribute('pathLength','1');
   el.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)'});
  }
 });
}
function draw(){
 frame=0;
 const b=atlas.getBoundingClientRect();
 if(!b.width || !b.height)return;
 svg.setAttribute('viewBox',[0,0,b.width,b.height].join(' '));svg.replaceChildren();
 const box=(el)=>{
  const r=el.getBoundingClientRect(),x=r.left-b.left,y=r.top-b.top;
  return {left:x,right:x+r.width,top:y,bottom:y+r.height,x:x+r.width/2,y:y+r.height/2};
 };
 const top=box(root);
 const labs=branches.map(x=>box($('h3',x)));
 const groups=[['d','rick'],['aiko','marcos'],['penelope','yuri','dante','noah','alice','jc']];
 const all=groups.flat();
 if(small.matches){
  const spine=5;
  line('M'+top.x+' '+top.bottom+' V'+(top.bottom+5)+' H'+spine+' V'+labs.at(-1).y,all);
  labs.forEach((r,i)=>line('M'+spine+' '+r.y+' H'+r.left,groups[i]));
 }else{
  const y=top.bottom+22;
  line('M'+top.x+' '+top.bottom+' V'+y+' M'+labs[0].x+' '+y+' H'+labs[2].x,all);
  labs.forEach((r,i)=>line('M'+r.x+' '+y+' V'+r.top,groups[i]));
 }
 function descend(parent,ids){
  const first=ids.map(id=>box(cards[id]));
  const y=(parent.bottom+Math.min(...first.map(r=>r.top)))/2;
  ids.forEach((id,i)=>line('M'+parent.x+' '+parent.bottom+' V'+y+' H'+first[i].x+' V'+first[i].top,
   id==='aiko'?['aiko','marcos']:id==='penelope'?groups[2]:[id]));
 }
 descend(labs[0],['d','rick']);descend(labs[1],['aiko']);descend(labs[2],['penelope']);
 const a=box(cards.aiko),m=box(cards.marcos);
 const ma=(a.bottom+m.top)/2;
 line('M'+a.x+' '+a.bottom+' V'+ma+' H'+m.x+' V'+m.top,['aiko','marcos']);
 const p=box(cards.penelope),y=box(cards.yuri);
 const middle=(p.right+y.left)/2, pairY=(p.y+y.y)/2;
 const kids=['dante','noah','alice','jc'];
 line('M'+p.right+' '+pairY+' H'+y.left,groups[2],true);
 const edgeEyes=kids.map(id=>box(cards[id]));
 line('M'+middle+' '+pairY+' V'+Math.max(...edgeEyes.map(x=>x.y)),groups[2]);
 kids.forEach((id,i)=>{const k=edgeEyes[i];line('M'+middle+' '+k.y+' H'+(k.x<middle?k.right:k.left),[id,'penelope','yuri']);});
 paint(active);
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
if('ResizeObserver'in window)new ResizeObserver(schedule).observe(atlas);
addEventListener('resize',schedule,{passive:true});
document.fonts?.ready.then(schedule);
schedule();

function selection(){
 const id=location.hash.startsWith('#ficha-')?location.hash.slice(7):'';
 return Object.hasOwn(people,id)?id:'';
}
function fill(id){
 const p=people[id];
 large.replaceChildren(...Array.from($('.portrait',cards[id]).children).map(x=>x.cloneNode(true)));
 const image=$('img',large);
 if(image)image.alt='Retrato de '+p.name;
 else large.querySelector('.initials')?.setAttribute('aria-hidden','true');
 $('#detail-branch').textContent=place[id];
 title.textContent=p.name;
 $('#detail-role').textContent=p.role;
 $('#detail-bio').textContent=p.bio;
 $('#detail-bio').hidden=!p.bio;
 $('#return-label').textContent=id==='galanti'?'Voltar aos conhecidos':'Voltar à árvore';
 $('.relation').hidden=!family[id].length;
 $('#detail-relations').replaceChildren(...family[id].map(key=>{
  const li=document.createElement('li'), link=document.createElement('a');
  const photo=$('.portrait',cards[key]).cloneNode(true);
  photo.setAttribute('aria-hidden','true');
  link.href='#ficha-'+key;link.dataset.related=key;
  link.append(photo,document.createTextNode(people[key].name));li.append(link);return li;
 }));
 const full=$('#detail-full');
 full.hidden=!p.full;
 if(p.full)full.href=p.full;else full.removeAttribute('href');
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const visible=r=>r.width>0&&r.height>0&&r.bottom>62&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
const run=(el,frames,opts)=>el.animate(frames,opts).finished.catch(()=>{});
async function motion(source,target,reverse){
 if(reduced.matches || !page.animate)return;
 const before=source.getBoundingClientRect?.() ?? source,after=target.getBoundingClientRect();
 const settings={duration:reverse?325:510,easing:'cubic-bezier(.22,.74,.23,1)'};
 if(!visible(before)||!visible(after)){
  await run(page,reverse?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:1}],{...settings,duration:150});
  return;
 }
 const ghost=large.cloneNode(true);
 ghost.removeAttribute('id');ghost.classList.remove('detail-portrait');ghost.classList.add('flying');ghost.setAttribute('aria-hidden','true');
 const base=reverse?before:after;
 Object.assign(ghost.style,{left:base.left+'px',top:base.top+'px',width:base.width+'px',height:base.height+'px',fontSize:getComputedStyle(large).fontSize});
 const fromRect=reverse?after:before;
 const trans='translate('+(fromRect.left-base.left)+'px,'+(fromRect.top-base.top)+'px) scale('+(fromRect.width/base.width)+','+(fromRect.height/base.height)+')';
 const scaled={transform:trans}, normal={transform:'translate(0,0) scale(1)'};
 // Flush the real view first; the flying portrait bridges the two layouts.
 dialog.append(ghost);
 large.style.visibility='hidden';
 try {
  await Promise.all([
   run(ghost,reverse?[normal,scaled]:[scaled,normal],settings),
   run(page,reverse?[{opacity:1},{opacity:0,offset:.72},{opacity:0}]:
    [{opacity:0},{opacity:0,offset:.22},{opacity:1}],settings)
  ]);
 } finally {ghost.remove();large.style.visibility='';}
}
async function enter(id,fromLink=false){
 busy=true;active=id;lastScroll=scrollY;movedWithin=false;paint(id,fromLink);
 if(fromLink&&!reduced.matches)await wait(135);
 if(selection()!==id){active='';busy=false;requestClose=false;paint('');sync();return;}
 fill(id);
 if(typeof dialog.showModal!=='function'){
  busy=false;active='';$('#ficha-'+id)?.removeAttribute('hidden');return;
 }
 dialog.showModal();
 page.scrollTop=0;
 // Keep the document at its previous scroll offset, including on iOS.
 const scrollLock=document.createElement('style');
 scrollLock.id='scroll-lock';scrollLock.textContent='html {overflow:hidden; scrollbar-gutter:stable}';
 document.head.append(scrollLock);
 title.focus({preventScroll:true});
 if(fromLink)await motion($('.portrait',cards[id]),large,false);
 busy=false;sync();
}
async function exit(){
 busy=true;const id=active;const trigger=cards[id];
 await motion(large,$('.portrait',trigger),true);
 dialog.close();
 $('#scroll-lock')?.remove();
 window.scrollTo(0,lastScroll);
 if(movedWithin&&!visible(trigger.getBoundingClientRect()))trigger.scrollIntoView({block:'center',behavior:'instant'});
 trigger.focus({preventScroll:true});
 active='';busy=false;requestClose=false;
 atlas.classList.remove('is-picking');
 sync();
}
async function swap(id,from){
 busy=true;active=id;movedWithin=true;
 fill(id);paint(id);page.scrollTop=0;title.focus({preventScroll:true});
 if(from)await motion(from,large,false);
 else if(!reduced.matches&&page.animate)await run(page,[{opacity:.65},{opacity:1}],{duration:190,easing:'ease-out'});
 busy=false;sync();
}
function sync(){
 if(busy)return;
 let next=selection();
 // A direct profile link has no tree history entry to return to.
 if(requestClose && next && !history.state?.shibaFromTree && !history.state?.shibaDepth){
  history.replaceState(null,'',active==='galanti'?'#conhecidos':'#arvore');
  next='';
 }
 if(next===active)return;
 if(dialog.open){if(next)swap(next);else exit();}
 else if(next){cards[next].scrollIntoView({block:'center'});enter(next);}
}
function back(){
 if(requestClose)return;
 requestClose=true;
 const depth=history.state?.shibaDepth || 0;
 if(depth)history.go(-depth);
 else sync();
}
if(typeof dialog.showModal==='function'){
 Object.entries(cards).forEach(([id,card])=>card.addEventListener('click',event=>{
  if(event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  if(busy||active)return;
  history.pushState({shibaFromTree:true,shibaDepth:1},'','#ficha-'+id);enter(id,true);
 }));
 $('#detail-relations').addEventListener('click',event=>{
  const link=event.target.closest('[data-related]');
  if(!link||event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  if(busy||!dialog.open||requestClose)return;
  const from=$('.portrait',link).getBoundingClientRect();
  const depth=history.state?.shibaDepth || 0;
  history.pushState({shibaFromTree:!!history.state?.shibaFromTree,shibaDepth:depth+1},'','#ficha-'+link.dataset.related);
  swap(link.dataset.related,from);
 });
 $('#return').addEventListener('click',back);
 dialog.addEventListener('cancel',event=>{event.preventDefault();back();});
 addEventListener('popstate',sync);
 addEventListener('hashchange',sync);
 sync();
}
