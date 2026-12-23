'use strict';
// Forward to the same actions as the main menu, including early cover clicks.
(()=>{
  const menu=document.getElementById('shortcuts');
  const items=[...menu.querySelectorAll('button')];
  let previous;
  function close(restore=false){
    if(menu.hidden)return;
    menu.hidden=true;
    if(restore)previous?.focus({preventScroll:true});
  }
  document.addEventListener('contextmenu',e=>{
    if(!e.target.closest('canvas,nav,#shortcuts')||e.target.closest('dialog'))return;
    e.preventDefault();
    if(menu.hidden)previous=document.activeElement;
    menu.hidden=false;
    menu.style.left=Math.max(4,Math.min(e.clientX,innerWidth-menu.offsetWidth-4))+'px';
    menu.style.top=Math.max(4,Math.min(e.clientY,innerHeight-menu.offsetHeight-4))+'px';
    items[0].focus({preventScroll:true});
  });
  menu.addEventListener('click',e=>{
    const item=e.target.closest('button');
    if(!item)return;
    close();
    if(item.dataset.open)document.getElementById(item.dataset.open).click();
  });
  menu.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();close(true);return}
    const index=items.indexOf(document.activeElement);
    const target={ArrowDown:index+1,ArrowUp:index-1,Home:0,End:items.length-1}[e.key];
    if(target===undefined)return;
    e.preventDefault();
    items[(target+items.length)%items.length].focus();
  };
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
    if(!menu.contains(e.target))close();
  });
  for(const event of ['resize','blur'])addEventListener(event,()=>close());
})();
