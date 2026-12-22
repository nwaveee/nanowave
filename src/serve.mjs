import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('../dist', import.meta.url));
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.zip': 'application/zip'
};

await stat(resolve(directory, 'index.html'));

createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let url;
  let target;
  try {
    url = new URL(request.url, 'http://localhost');
    target = resolve(directory, '.' + decodeURIComponent(url.pathname));
    if (target !== directory && !target.startsWith(directory + sep)) {
      response.writeHead(403).end();
      return;
    }
  } catch {
    response.writeHead(400).end();
    return;
  }

  let status = 200;
  let file;
  try {
    file = await stat(target);
    if (file.isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(308, { Location: './' + url.pathname.split('/').at(-1) + '/' + url.search }).end();
        return;
      }
      target = resolve(target, 'index.html');
      file = await stat(target);
    }
    if (!file.isFile() || extname(target) === '') throw new Error('File not found');
  } catch {
    status = 404;
    target = resolve(directory, '404.html');
    file = await stat(target).catch(() => null);
    if (!file) {
      response.writeHead(404).end();
      return;
    }
  }

  response.writeHead(status, {
    'Content-Type': types[extname(target)] ?? 'application/octet-stream',
    'Content-Length': file.size,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-cache'
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(target).on('error', () => response.destroy()).pipe(response);
}).listen(port, host, () => console.log(`NanoServiceLab is listening on ${host}:${port}`));
