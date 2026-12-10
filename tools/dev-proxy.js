#!/usr/bin/env node
/*
  dev-proxy.js - a local development proxy for ONE API.

  Run it on your computer, point your project at http://localhost:8787
  instead of the remote API, and it forwards requests to that API and adds the
  CORS headers your browser needs.

  Usage:
    node dev-proxy.js --target https://api.example.com
    node dev-proxy.js --target https://api.example.com --port 9000
    node dev-proxy.js --target https://api.example.com --header "Authorization: Bearer $API_TOKEN"

  Safety limits (on purpose):
    - It only forwards to the single --target you give it. The target can't be changed per request.
    - It only listens on 127.0.0.1, so other devices can't reach it.
    - It refuses browser requests that don't come from localhost or 127.0.0.1.
*/
const http = require('http');
const https = require('https');

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const multi = n => args.reduce((a, v, i) => (v === '--' + n ? a.concat(args[i + 1]) : a), []);

const target = opt('target');
const port = Number(opt('port', 8787));

if (!target) {
  console.error('Usage: node dev-proxy.js --target https://api.example.com [--port 8787] [--header "Name: value"]');
  process.exit(1);
}
let T;
try { T = new URL(target); } catch (e) { console.error('Invalid --target URL'); process.exit(1); }
if (T.protocol !== 'https:' && T.protocol !== 'http:') { console.error('--target must start with http:// or https://'); process.exit(1); }

// Optional headers added to every request (for example an API key kept out of your front-end code)
const extra = {};
for (const h of multi('header')) {
  const i = h.indexOf(':');
  if (i > 0) extra[h.slice(0, i).trim().toLowerCase()] = h.slice(i + 1).trim();
}

const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
const basePath = T.pathname.replace(/\/$/, '');

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;

  // Only accept requests addressed to localhost, from localhost pages
  if (!LOCAL_HOST.test(req.headers.host || '') || (origin && !LOCAL_ORIGIN.test(origin))) {
    res.writeHead(403); return res.end('Forbidden: local use only');
  }

  const cors = {};
  if (origin) {
    cors['access-control-allow-origin'] = origin;
    cors['vary'] = 'Origin';
    cors['access-control-allow-methods'] = 'GET,POST,PUT,PATCH,DELETE,OPTIONS';
    cors['access-control-allow-headers'] = req.headers['access-control-request-headers'] || '*';
    cors['access-control-expose-headers'] = '*';
  }
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }

  if (!req.url.startsWith('/')) { res.writeHead(400, cors); return res.end('Bad request'); }

  // The path is appended to the fixed target, so a request can never choose a different host
  const headers = Object.assign({}, req.headers, extra, { host: T.host });
  delete headers.origin;
  delete headers.referer;

  const lib = T.protocol === 'https:' ? https : http;
  const started = Date.now();
  const upstream = lib.request(
    { hostname: T.hostname, port: T.port || undefined, path: basePath + req.url, method: req.method, headers },
    r => {
      res.writeHead(r.statusCode, Object.assign({}, r.headers, cors));
      r.pipe(res);
      console.log(`${req.method} ${req.url} -> ${r.statusCode} (${Date.now() - started} ms)`);
    }
  );
  upstream.on('error', e => {
    res.writeHead(502, cors); res.end('Upstream error: ' + e.message);
    console.log(`${req.method} ${req.url} -> 502 ${e.message}`);
  });
  req.pipe(upstream);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Dev proxy running: http://localhost:${port}  ->  ${T.origin}${basePath}`);
});
