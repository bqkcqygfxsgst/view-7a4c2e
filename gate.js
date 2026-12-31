(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const virtual = new URL('v/', base);
  const service = new URL('sw.js', base);
  const isDocument = location.href.startsWith(virtual.href);
  const worker = navigator.serviceWorker;
  const fail = (text) => {
    const p = document.querySelector('p');
    if (p) p.textContent = text;
    else document.body.textContent = text;
  };
  const locked = '请使用收到的完整链接打开。';

  // Only the anonymous outer document consumes fragments. Fragment anchors inside the site stay intact.
  async function enter() {
    let fragment = location.hash;
    if (fragment) history.replaceState(null, '', location.pathname);
    window.addEventListener('hashchange', () => {
      if (location.hash.startsWith('#k=')) location.reload();
    });
    if (top !== self) return;
    let ticket;
    try { ticket = opener?.takeTicket?.(self); } catch {}
    if (opener) window.opener = null;
    if (!ticket && !/^#k=[\w-]{43}$/.test(fragment)) return;
    if (!worker || !crypto.subtle || !isSecureContext) {
      fail('请使用支持安全浏览的新版浏览器打开完整链接。');
      return;
    }
    fail('正在打开…');
    let {key, files, page} = ticket || {};
    if (!ticket) {
      const value = atob(fragment.slice(3).replace(/-/g, '+').replace(/_/g, '/') + '=');
      if (btoa(value).slice(0,-1).replace(/\+/g,'-').replace(/\//g,'_') !== fragment.slice(3)) throw Error();
      fragment = '';
      key = await crypto.subtle.importKey('raw', Uint8Array.from(value, c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
      const response = await fetch(new URL('m.bin', base), {cache:'no-store', credentials:'omit', redirect:'error'});
      if (!response.ok) throw Error();
      const bytes = new Uint8Array(await response.arrayBuffer());
      const data = await crypto.subtle.decrypt({
        name:'AES-GCM', iv:bytes.subarray(0,12), additionalData:new TextEncoder().encode('manifest-v1')
      }, key, bytes.subarray(12));
      files = JSON.parse(new TextDecoder().decode(data));
      page = new URL('index.html', virtual).href;
    }
    await worker.register(service, {scope:base.pathname, updateViaCache:'none'});
    const registration = await worker.ready;
    if (registration.scope !== base.href || registration.active?.scriptURL !== service.href) throw Error();
    if (worker.controller?.scriptURL !== service.href) {
      await new Promise((resolve,reject) => {
        const timer = setTimeout(reject, 8000);
        worker.addEventListener('controllerchange', function changed() {
          if (worker.controller?.scriptURL === service.href) {
            clearTimeout(timer);
            worker.removeEventListener('controllerchange', changed);
            resolve();
          }
        });
      });
    }
    const tickets = new WeakMap();
    const frame = document.createElement('iframe');
    frame.title = '内容';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'no-referrer';
    window.frameSession = child => {
      if (child === self || child.top !== self || !child.location.href.startsWith(virtual.href)) throw Error();
      return {key, files};
    };
    window.takeTicket = child => {
      const ticket = tickets.get(child);
      tickets.delete(child);
      return ticket;
    };
    window.openDocument = href => {
      if (!href.startsWith(virtual.href)) return;
      const child = window.open(base.href, '_blank');
      if (child) tickets.set(child, {key, files, page:href});
    };
    frame.src = page;
    document.body.replaceChildren(frame);
  }

  // Every virtual navigation gets a blank shell. A request for a body must come from
  // a live controlled document. Neither the key nor decrypted pages go in browser storage.
  async function render() {
    if (top === self || !worker || !top.frameSession) return fail(locked);
    const {key, files} = top.frameSession(self);
    const reply = event => {
      if (event.source !== worker.controller || event.source?.scriptURL !== service.href || !event.ports[0]) return;
      const path = event.data?.path;
      event.ports[0].postMessage(typeof path === 'string' && Object.hasOwn(files, path) ? {key, file:files[path]} : null);
    };
    worker.addEventListener('message', reply);
    const result = await fetch(location.href, {cache:'no-store', credentials:'omit'});
    if (!result.ok || !result.headers.get('Content-Type')?.startsWith('text/html')) throw Error();
    const html = await result.text();
    document.open();
    worker.addEventListener('message', reply);
    addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || !link.href.startsWith(virtual.href)) return;
      if (/\.(pdf|mp4)$/i.test(link.pathname)) {
        event.preventDefault();
        const child = window.open('about:blank', '_blank');
        if (!child) return;
        child.opener = null;
        fetch(link.href, {cache:'no-store'}).then(async response => {
          if (!response.ok) throw Error();
          const url = URL.createObjectURL(await response.blob());
          child.location.replace(url);
          setTimeout(() => URL.revokeObjectURL(url), 120000);
        }).catch(() => child.close());
      } else if (link.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey) {
        event.preventDefault();
        top.openDocument(link.href);
      }
    }, true);
    document.write(html.replace(/<head>/i, '<head><meta name="referrer" content="no-referrer">'));
    document.close();
  }
  (isDocument ? render() : enter()).catch(() => fail('无法打开。请检查网络，并使用完整链接重试。'));
})();
