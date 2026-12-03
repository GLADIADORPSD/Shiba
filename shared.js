'use strict';
(() => {
 const nav=document.querySelector('.site-nav');
 if(!nav)return;
 const root=document.documentElement,bar=nav.querySelector('.site-progress');
 let old=0,frame=0;
 function update(){
  frame=0;
  const height=Math.ceil(nav.getBoundingClientRect().height);
  if(height && height!==old){old=height;root.style.setProperty('--shiba-nav-rendered',height+'px');}
  const extent=root.scrollHeight-innerHeight;
  bar.style.setProperty('--site-progress',(extent>0? Math.min(100,Math.max(0,100*scrollY/extent)):0)+'%');
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update);}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);
 document.fonts?.ready.then(queue);
 if('ResizeObserver'in window)new ResizeObserver(queue).observe(nav);
 update();
})();
