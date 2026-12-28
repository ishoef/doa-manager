// Boots DOA Administration in a simulated browser (jsdom) from the files in this repository,
// served over a small local web server, so the tests run the same files the live app loads.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

export function serve(root = ROOT) {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(root, p);
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// opts.online: pretend the internet is on (default true). opts.fetch: replacement for the server calls.
export async function boot(opts = {}) {
  const srv = await serve(opts.root);
  const url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String((e && e.message) || e)));
  const dom = await JSDOM.fromURL(url, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
      w.HTMLCanvasElement.prototype.getContext = () => null;
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      w.HTMLDialogElement.prototype.close = function () { this.open = false; };
      let online = opts.online !== false;
      Object.defineProperty(w.navigator, 'onLine', { get: () => online });
      w.__setOnline = v => { online = v; };
      w.fetch = opts.fetch || (async () => new w.Response('[]', { status: 200 }));
      Object.defineProperty(w.navigator, 'serviceWorker', { value: { register: () => Promise.resolve({}), addEventListener() {} } });
    }
  });
  const w = dom.window;
  for (let i = 0; i < 200; i++) {
    if (w.eval("typeof DB!=='undefined'&&!!DB&&!!DB.settings&&typeof VIEWS!=='undefined'&&!!document.querySelector('main')")) break;
    await sleep(50);
  }
  await sleep(300);
  // the app's own popups would block a test; record them instead
  w.eval("window.__alerts=[];alert=m=>__alerts.push(String(m));window.confirmBox=()=>true;");
  const E = code => w.eval(code);
  const close = async () => {
    // stop the app's own timers first, so nothing runs after the window is gone
    w.eval('for(let i=1;i<20000;i++){clearTimeout(i);clearInterval(i)}');
    await sleep(100);
    srv.closeAllConnections(); srv.close();
  };
  return { window: w, document: w.document, E, errors, close, sleep };
}
