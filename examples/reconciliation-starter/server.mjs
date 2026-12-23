import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reconcileBatches, SAMPLE_DATASET } from './engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const publicDir = path.join(__dirname, 'public');
const sdkSrcDir = path.join(repoRoot, 'packages/workbench-sdk/src');
const PORT = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function sendFile(res, filePath) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);

  if (url.pathname === '/api/reconcile') {
    const result = reconcileBatches(SAMPLE_DATASET.invoices, SAMPLE_DATASET.ledger);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ batchName: SAMPLE_DATASET.batchName, ...result }));
    return;
  }

  if (url.pathname === '/' || url.pathname === '/host.html') {
    return sendFile(res, path.join(publicDir, 'host.html'));
  }
  if (url.pathname === '/widget.html' || url.pathname === '/widget.mjs') {
    return sendFile(res, path.join(publicDir, url.pathname.slice(1)));
  }
  if (url.pathname.startsWith('/sdk/')) {
    const rel = path.basename(url.pathname);
    return sendFile(res, path.join(sdkSrcDir, rel));
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Valence Dual-Mode MCP Apps Sandbox running at http://127.0.0.1:${PORT}`);
});
