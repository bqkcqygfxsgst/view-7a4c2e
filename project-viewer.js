(() => {
  'use strict';
  const pages = new Map([
    ['case-vokoo.html', ['VOKOO', '海外 AI 创作平台']],
    ['case-heartreel.html', ['HeartReel', '海外短剧平台']],
    ['case-cleaner.html', ['Android 工具应用', '手机清理与 PDF 阅读器']],
    ['case-wechat.html', ['公众号图文生成工具', '讲座回顾与排版']],
    ['case-ai-platform.html', ['AI 平台对比研究', 'OpenRouter 与硅基流动']],
    ['vokoo-map.html', ['VOKOO', '页面与功能导图']],
    ['vokoo-prd.html', ['VOKOO', '产品需求文档节选']],
    ['vokoo-films.html', ['VOKOO', '投放素材展映']],
    ['heartreel-map.html', ['HeartReel', '高保真页面地图']],
    ['heartreel-plan.html', ['HeartReel', '早期页面规划']],
    ['heartreel-prd.html', ['HeartReel', '产品需求文档节选']],
    ['ai-platform-comparison-report.html', ['AI 平台对比报告', 'OpenRouter 与硅基流动']]
  ]);
  const root = new URL('.', document.currentScript.src);
  const channel = 'portfolio-project-viewer';
  const targetOrigin = root.protocol === 'file:' ? '*' : root.origin;
  // Opaque file URLs serialize as either 'null' or 'file://' depending on the engine.
  const validOrigin = origin => root.protocol === 'file:'
    ? origin === 'null' || origin === 'file://'
    : origin === root.origin;
  const home = 'index.html';
  const parse = href => {
    if (typeof href !== 'string') return;
    let url;
    try { url = new URL(href, root); } catch { return; }
    const file = url.pathname.split('/').pop();
    if ((pages.has(file) || file === home) && new URL('.', url).href === root.href) {
      return {file, hash: url.hash, href: url.href};
    }
  };

  function linkFor(event, selector) {
    if (event.defaultPrevented || event.button || event.altKey || event.shiftKey || event.ctrlKey || event.metaKey) return;
    const link = event.target.closest(selector);
    if (link && !link.hasAttribute('download') && (!link.target || link.target === '_self')) return link;
  }

  // Embedded pages participate only in this reader. Directly opened projects stay standalone.
  const local = parse(location.href);
  if (local && pages.has(local.file)) {
    if (parent === window || window.name !== channel) return;
    document.documentElement.classList.add('is-embedded');
    const style = document.createElement('style');
    style.textContent = `
      .is-embedded { overscroll-behavior: contain }
      .is-embedded :is(.nav-pill, .portfolio-back) { display: none !important }
      .is-embedded .film-links { padding-top: .65rem }
      .is-embedded .screening :is(.viewer, #gallery) { scroll-margin-top: 1rem }
    `;
    document.head.append(style);
    const send = (action, href = location.href) => parent.postMessage({channel, action, href}, targetOrigin);
    let reported;
    function sync() {
      if (location.href === reported) return;
      reported = location.href;
      send('sync');
    }
    function jump(hash) {
      if (location.hash !== hash) location.replace(hash || '#');
      else if (!hash) window.scrollTo(0, 0);
      else document.getElementById(hash.slice(1))?.scrollIntoView();
    }
    addEventListener('message', event => {
      if (event.source !== parent || !validOrigin(event.origin) || event.data?.channel !== channel) return;
      const {action, href} = event.data;
      if (action === 'pause') document.querySelectorAll('video,audio').forEach(media => media.pause());
      const dest = parse(href);
      if (action === 'jump' && dest?.file === local.file) jump(dest.hash);
    });
    addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.repeat || event.isComposing || document.fullscreenElement ||
          document.querySelector('dialog[open], .toc-toggle[aria-expanded="true"]')) return;
      if (event.target.matches?.('input[type="search"]') && event.target.value) return;
      event.preventDefault();
      send('close');
    }, true);
    addEventListener('click', event => {
      const link = linkFor(event, 'a[href]');
      if (!link) return;
      const dest = parse(link.href);
      if (!dest) {
        if (/^https?:$/.test(link.protocol) && link.origin !== root.origin) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        return;
      }
      event.preventDefault();
      if (dest.file === local.file) jump(dest.hash);
      else send('open', dest.href);
    });
    // Preselect a film's hash before the existing controls run, so they reuse the history entry.
    if (local.file === 'vokoo-films.html') {
      addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const control = event.target.closest('#next, #previous, .film-tile');
        if (!control) return;
        const grid = document.getElementById('film-grid');
        const active = grid.querySelector('[aria-current="true"]');
        const item = control.id === 'next' ? active.nextElementSibling || grid.firstElementChild :
          control.id === 'previous' ? active.previousElementSibling || grid.lastElementChild : control;
        history.replaceState(history.state, '', item.hash);
      }, true);
    }
    addEventListener('hashchange', sync);
    addEventListener('DOMContentLoaded', sync);
    // The maps update their selection with history.replaceState, without firing hashchange.
    for (const type of ['click', 'keydown']) addEventListener(type, () => queueMicrotask(sync));
    return;
  }

  if (!window.HTMLDialogElement?.prototype.showModal) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'project-viewer';
  dialog.setAttribute('aria-labelledby', 'project-viewer-title');
  dialog.innerHTML = `
    <div class="pv-toolbar">
      <button type="button" class="pv-back" aria-label="返回上一页" title="返回上一页" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7 7-7-7 7-7"/></svg>
      </button>
      <div id="project-viewer-title" aria-live="polite" aria-atomic="true"><strong></strong><span></span></div>
      <a class="pv-open" target="_blank" rel="noopener noreferrer" aria-label="在新窗口打开原页" title="在新窗口打开原页">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4M13 4h7v7M20 4 10 14"/></svg>
      </a>
      <button type="button" class="pv-close" aria-label="关闭项目阅读器" title="关闭 (Esc)" autofocus>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12m0-12L6 18"/></svg>
      </button>
    </div>`;
  const back = dialog.querySelector('.pv-back');
  const original = dialog.querySelector('.pv-open');
  const stack = [];
  const current = () => stack[stack.length - 1];
  let trigger, savedScroll;
  // WebKit can scroll the top document while following a same-origin frame anchor.
  function restoreScroll() {
    if (scrollY !== savedScroll.top || scrollX !== savedScroll.left) window.scrollTo(savedScroll);
  }
  function show(entry) {
    const [name, description] = pages.get(entry.file);
    dialog.querySelector('strong').textContent = name;
    dialog.querySelector('span').textContent = description;
    original.href = entry.href;
    back.hidden = stack.length < 2;
    entry.frame.hidden = false;
    if (dialog.open) entry.frame.focus({preventScroll:true});
  }

  function navigate(dest) {
    // Only links back to a parent project's section unwind the reading history.
    const index = dest.file.startsWith('case-') && dest.hash
      ? stack.map(entry => entry.file).lastIndexOf(dest.file) : -1;
    if (index >= 0) {
      while (stack.length > index + 1) stack.pop().frame.remove();
      show(current());
      current().frame.contentWindow.postMessage({channel, action:'jump', href:dest.href}, targetOrigin);
      return;
    }
    if (stack.length) {
      current().frame.contentWindow.postMessage({channel, action:'pause'}, targetOrigin);
      current().frame.hidden = true;
    }
    // Keep the active reading session bounded even when cycling between related work.
    if (stack.length >= pages.size) stack.shift().frame.remove();
    // New contexts keep page transitions out of browser history. Retain previous interactions on Back.
    const frame = document.createElement('iframe');
    frame.name = channel;
    frame.title = pages.get(dest.file).join(' · ');
    frame.allowFullscreen = true;
    frame.src = dest.href;
    stack.push({...dest, frame});
    dialog.append(frame);
    show(current());
  }
  function close() {
    if (!dialog.open) return;
    dialog.close();
    while (stack.length) stack.pop().frame.remove();
    document.documentElement.classList.remove('project-viewer-open');
    trigger?.focus({preventScroll:true});
    window.removeEventListener('scroll', restoreScroll);
    restoreScroll();
    trigger = null;
  }
  back.onclick = () => {
    if (stack.length < 2) return;
    stack.pop().frame.remove();
    show(current());
  };
  dialog.querySelector('.pv-close').onclick = close;
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  let startedOutside = false;
  dialog.addEventListener('pointerdown', event => { startedOutside = event.target === dialog; });
  dialog.onclick = event => { if (startedOutside && event.target === dialog) close(); };
  addEventListener('message', event => {
    if (!dialog.open || event.source !== current()?.frame.contentWindow || !validOrigin(event.origin) ||
        event.data?.channel !== channel) return;
    const {action, href} = event.data;
    const dest = parse(href);
    if (!dest) return;
    if (action === 'close') return close();
    if (action === 'sync' && dest.file === current().file) {
      current().href = original.href = dest.href;
    }
    if (action !== 'open') return;
    if (dest.file !== home) return navigate(dest);
    close();
    const target = document.getElementById(dest.hash.slice(1) || 'home');
    history.replaceState(history.state, '', location.href.split('#')[0] + dest.hash);
    if (!target) return window.scrollTo(0, 0);
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView();
  });
  document.addEventListener('click', event => {
    const link = linkFor(event, 'a[data-viewer][href]');
    const dest = link && parse(link.href);
    if (!dest || dest.file === home || dialog.open) return;
    event.preventDefault();
    trigger = link;
    savedScroll = {top: scrollY, left: scrollX, behavior: 'instant'};
    window.addEventListener('scroll', restoreScroll, {passive:true});
    document.documentElement.classList.add('project-viewer-open');
    if (!dialog.isConnected) document.body.append(dialog);
    navigate(dest);
    dialog.showModal();
  });
})();
