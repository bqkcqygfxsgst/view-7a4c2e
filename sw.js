'use strict';
const scopeURL = new URL(self.registration.scope);
const virtual = new URL('v/', scopeURL).href;
const defaults = {
  'Cache-Control':'private, no-store',
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow, noarchive'
};
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

const shell = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><link rel="icon" href="data:,"><title>仅限受邀访问</title><script defer src="' +
  new URL('gate.js', scopeURL).pathname + '"></script></head><body></body></html>';
const error = status => new Response(null, {status,headers:defaults});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (!request.url.startsWith(virtual)) return;
  if (request.mode === 'navigate') {
    event.respondWith(new Response(shell, {headers:{...defaults,
      'Content-Type':'text/html; charset=utf-8',
      'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"
    }}));
    return;
  }
  event.respondWith(serve(event).catch(() => error(502)));
});

// Ask only the exact requesting client, never all tabs. After a worker restart
// each resource is still authorized by its own document, even for nested frames.
async function authorize(id, path) {
  if (!id) return null;
  const client = await clients.get(id);
  if (!client || !client.url.startsWith(virtual)) return null;
  return new Promise(resolve => {
    const {port1, port2} = new MessageChannel();
    const finish = result => { clearTimeout(timer); port1.close(); resolve(result); };
    const timer = setTimeout(() => finish(null), 8000);
    port1.onmessage = event => finish(event.data);
    client.postMessage({path}, [port2]);
  });
}
function getRange(header, size) {
  if (!header) return [0, size - 1];
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!match || !(match[1] || match[2])) return null;
  const first = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const last = match[1] && match[2] ? Math.min(size-1, Number(match[2])) : size-1;
  return first <= last && first < size ? [first, last] : null;
}
async function block(key, id, signal) {
  if (!/^[\da-f]{32}$/.test(id)) throw Error();
  const response = await fetch(new URL('b/' + id + '.bin', scopeURL), {
    credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', signal
  });
  if (!response.ok) throw Error();
  const data = new Uint8Array(await response.arrayBuffer());
  const plain = await crypto.subtle.decrypt({
    name:'AES-GCM', iv:data.subarray(0,12), additionalData:new TextEncoder().encode(id)
  }, key, data.subarray(12));
  return new Uint8Array(plain);
}
async function serve(event) {
  const {request} = event;
  if (!['GET','HEAD'].includes(request.method)) return error(405);
  const path = decodeURIComponent(request.url.slice(virtual.length).split(/[?#]/)[0]);
  const access = await authorize(event.clientId, path);
  if (!access) return error(404);
  const {key, file:{type, size, chunk, keys}} = access;
  const range = request.headers.get('Range');
  const bounds = getRange(range, size);
  if (!bounds) return new Response(null, {status:416, headers:{...defaults, 'Content-Range':'bytes */' + size}});
  const [first, last] = bounds;
  const headers = {...defaults, 'Content-Type':type, 'Accept-Ranges':'bytes', 'Content-Length':String(last-first+1)};
  if (range) headers['Content-Range'] = 'bytes ' + first + '-' + last + '/' + size;
  const init = {status:range ? 206 : 200, headers};
  if (request.method === 'HEAD') return new Response(null, init);
  let index = Math.floor(first/chunk);
  const abort = new AbortController();
  const stream = new ReadableStream({
    async pull(controller) {
      const offset = chunk * index;
      const bytes = await block(key, keys[index++], abort.signal);
      if (bytes.length !== Math.min(size - offset, chunk)) throw Error();
      controller.enqueue(bytes.subarray(Math.max(0, first-offset), last-offset+1));
      if (offset + bytes.length > last) controller.close();
    },
    cancel() { abort.abort(); }
  });
  return new Response(stream, init);
}
