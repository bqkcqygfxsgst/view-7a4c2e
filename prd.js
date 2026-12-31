(() => {
  const $ = s => document.querySelector(s);
  const toc = $('.prd-toc');
  const links = [...toc.querySelectorAll('li a')];
  const sections = links.map(a => $(a.hash));
  const mobile = matchMedia('(max-width:60rem)');
  const toggle = document.createElement('button');
  const expand = value => toggle.setAttribute('aria-expanded', String(value));
  const opened = () => toggle.getAttribute('aria-expanded') === 'true';
  toggle.className = 'toc-toggle';
  toggle.setAttribute('aria-controls', 'contents');
  expand(false);
  toggle.onclick = () => expand(!opened());
  toc.prepend(toggle);
  links.forEach((a,i) => a.addEventListener('click', () => {
    expand(false);
    sections[i].tabIndex = -1;
    sections[i].focus({preventScroll:true});
  }));
  document.addEventListener('click', e => { if (!toc.contains(e.target)) expand(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && opened()) { expand(false); toggle.focus(); }
  });
  const progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.prepend(progress);
  function mark() {
    const end = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const ratio = Math.max(0, Math.min(1,scrollY / end));
    progress.style.transform = 'scaleX(' + ratio + ')';
    let i = 0;
    sections.forEach((s,idx) => { if (s.getBoundingClientRect().top <= (mobile.matches ? 108 : 75)) i = idx; });
    if (ratio > .999) {
      const selected = links.findIndex(a => a.hash === location.hash);
      i = selected >= 0 && sections[selected].getBoundingClientRect().top >= 0 ? selected : sections.length - 1;
    }
    links.forEach((a,idx) => idx === i ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    toggle.textContent = '目录　0' + (i+1) + ' ' + links[i].textContent;
  }
  const buttons = [...document.querySelectorAll('.board-nav button')];
  const figures = [...document.querySelectorAll('.boards figure')];
  function select(i) {
    figures.forEach((f,k) => {
      f.hidden = k !== i;
      buttons[k].setAttribute('aria-pressed', String(k === i));
    });
    mark();
  }
  buttons.forEach((btn,i) => btn.onclick = () => select(i));
  const viewer = $('dialog'), image = $('.pan img'), pan = $('.pan'), size = $('.size');
  function zoom(on) {
    pan.classList.toggle('actual',on);
    size.textContent = on ? '适应窗口' : '原始尺寸';
    pan.scrollTo(0,0);
  }
  document.querySelectorAll('.boards figure a').forEach(a => {
    a.addEventListener('click', e => {
      if (!viewer.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const src = a.closest('figure').querySelector('img');
      image.alt = src.alt;
      image.src = src.src;
      $('#art-title').textContent = src.alt;
      viewer.showModal();
      zoom(innerWidth < 740);
      size.hidden = pan.clientWidth >= 1120;
    });
  });
  size.onclick = () => zoom(!pan.classList.contains('actual'));
  $('.close').onclick = () => viewer.close();
  viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
  document.documentElement.classList.add('enhanced');
  if (location.hash === '#states') location.replace('#acceptance');
  select(0);
  window.addEventListener('scroll',mark,{passive:true});
  window.addEventListener('resize',()=>{mark();if (viewer.open) size.hidden = pan.clientWidth >= 1120;});
  window.addEventListener('load',mark);
  window.addEventListener('hashchange',mark);
})();
