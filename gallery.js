(() => {
  const prints = [...document.querySelectorAll('.photo')];
  const dialog = document.getElementById('lightbox');
  const large = document.getElementById('large');
  const caption = document.getElementById('phototitle');
  const close = document.getElementById('close');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, trigger = null, move = null;

  function show(next) {
    move?.cancel();
    index = (next + prints.length) % prints.length;
    const print = prints[index];
    const photo = print.querySelector('img');
    large.src = print.dataset.full || photo.src;
    large.alt = photo.alt;
    if (photo.naturalWidth && photo.naturalHeight) {
      large.width = photo.naturalWidth;
      large.height = photo.naturalHeight;
    } else {
      large.removeAttribute('width');
      large.removeAttribute('height');
    }
    caption.textContent = print.querySelector('strong').textContent + ' · ' + (index + 1) + '/' + prints.length;
  }
  function open(print, next) {
    trigger = print;
    const from = print.querySelector('img').getBoundingClientRect();
    show(next);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    close.focus({preventScroll:true});
    const to = large.getBoundingClientRect();
    if (!reduced.matches && to.width && to.height && typeof large.animate === 'function') {
      const dx = from.left + from.width/2 - to.left - to.width/2;
      const dy = from.top + from.height/2 - to.top - to.height/2;
      // Start at the print, but avoid a long fly-in when only its edge is visible.
      const sx = Math.min(1, Math.max(.64, from.width/to.width));
      const sy = Math.min(1, Math.max(.64, from.height/to.height));
      const y = Math.max(-156, Math.min(156,dy));
      move = large.animate([{transform:'translate('+dx+'px,'+y+'px) scale('+sx+','+sy+')',opacity:.82},
        {transform:'translate(0,0) scale(1)',opacity:1}], {duration:220,easing:'cubic-bezier(.2,.75,.25,1)'});
    }
  }
  function restore() {
    move?.cancel();
    trigger?.focus({preventScroll:true});
  }
  function dismiss() {
    if (typeof dialog.close === 'function') dialog.close();
    else { dialog.removeAttribute('open'); restore(); }
  }
  prints.forEach((photo,i)=>photo.addEventListener('click',()=>open(photo,i)));
  document.getElementById('prev').addEventListener('click',()=>show(index-1));
  document.getElementById('next').addEventListener('click',()=>show(index+1));
  close.addEventListener('click', dismiss);
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
  dialog.addEventListener('close', restore);
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){e.preventDefault();show(index-1)}
    if(e.key==='ArrowRight'){e.preventDefault();show(index+1)}
  });
})();
