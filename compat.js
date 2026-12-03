'use strict';
// Preserve links shared before História and Galeria moved to their own pages.
(() => {
 const chapters = /^#c0[0-8]$/;
 const historySections = new Set(['#familia','#timeline','#misterio']);
 function redirect(){
  const h=location.hash;
  if(h==='#amigos')location.replace('#conhecidos');
  else if(h==='#album')location.replace('galeria.html#album');
  else if(chapters.test(h)||historySections.has(h))location.replace('historia.html'+h);
 }
 addEventListener('hashchange',redirect);
 redirect();
})();
