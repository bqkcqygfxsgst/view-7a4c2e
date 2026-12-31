(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const bar = $('.bar'), home = $('#home'), model = $('.hero-model'), playback = $('.playback');
  root.classList.add('js');
  const pointer = matchMedia('(hover:hover) and (pointer:fine)');
  function motionLabel() {
    playback.hidden = motion.matches;
    const label = root.hasAttribute('data-still') ? '继续动效' : '暂停动效';
    playback.setAttribute('aria-label',label);
    playback.title = label;
  }
  motionLabel();
  playback.addEventListener('click', () => {
    root.toggleAttribute('data-still');
    motionLabel();
  });
  motion.addEventListener('change',motionLabel);
  home.addEventListener('pointermove',event=>{
    if(!pointer.matches || motion.matches || root.hasAttribute('data-still')) return;
    model.style.setProperty('--dx',((event.clientX/innerWidth-.5)*18).toFixed(1)+'px');
    model.style.setProperty('--dy',((event.clientY/innerHeight-.5)*10).toFixed(1)+'px');
  },{passive:true});
  home.addEventListener('pointerleave',()=>{model.style.removeProperty('--dx');model.style.removeProperty('--dy')});
  const links=[...bar.querySelectorAll('nav a[href^="#"]')];
  const anchors=links.map(a=>$(a.hash));
  let scheduled=false;
  function mark() {
    scheduled=false;
    bar.classList.toggle('scrolled',scrollY>12);
    root.classList.toggle('away',scrollY>=home.offsetHeight);
    let idx=-1;
    anchors.forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight*.38)idx=i});
    if(scrollY+innerHeight>=root.scrollHeight-3)idx=anchors.length-1;
    links.forEach((a,i)=>i===idx?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
  function update(){if(!scheduled){scheduled=true;requestAnimationFrame(mark)}}
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  mark();
  const stage=$('#work'), folders=[...stage.querySelectorAll('.folder')];
  const hint=$('.touch-hint'), prompt=hint.textContent;
  let active=null, touchSelected=null;
  function activate(item) {
    if(active===item)return;
    active=item;
    stage.dataset.pose=item?.dataset.index||'2';
    folders.forEach(el=>el.classList.toggle('active',el===item));
    hint.textContent=item?'再次轻触打开「'+item.querySelector('strong').textContent+'」':prompt;
  }
  function clear() { touchSelected=null;activate(null); }
  folders.forEach(item=>{
    let touch=false;
    item.addEventListener('pointerenter',event=>{
      if(event.pointerType!=='touch'){touchSelected=null;activate(item)}
    });
    item.addEventListener('pointerleave',event=>{
      if(event.pointerType!=='touch' && !item.matches(':focus-visible'))activate(null);
    });
    item.addEventListener('focus',()=>{
      if(item.matches(':focus-visible,:hover') || touchSelected===item)activate(item);
    });
    item.addEventListener('blur',()=>{if(active===item && !touchSelected)activate(null)});
    item.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'});
    item.addEventListener('click',e=>{
      const finger=e.pointerType==='touch'||(e.detail>0 && touch);
      touch=false;
      if(finger && touchSelected!==item && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        touchSelected=item;
        activate(item);
      } else { touchSelected=finger?item:null; activate(item); }
    });
  });
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.folder') && !root.classList.contains('project-viewer-open'))clear();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !root.classList.contains('project-viewer-open'))clear();
  });
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)clear()}).observe(stage);
})();
