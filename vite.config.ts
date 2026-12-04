import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PROJECTS = path.join(ROOT, 'projects');

// Local API of the dev server: the app saves its drawings to projects/<id>/board.json, scaffolds new projects,
// and relays remote-control commands (scripts/ctl.mjs, or any agent with curl) to the open tabs over SSE.
function preslidrawApi(): Plugin {
  const clients = new Set<ServerResponse>();
  let state: unknown = null;

  const send = (res: ServerResponse, code: number, body: unknown) => {
    res.statusCode = code;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };
  const readBody = (req: IncomingMessage) =>
    new Promise<any>((resolve, reject) => {
      let raw = '';
      req.on('data', (c) => (raw += c));
      req.on('end', () => {
        try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
      });
    });
  const safeId = (id: string) => /^[a-z0-9][a-z0-9-]*$/.test(id) && fs.existsSync(path.join(PROJECTS, id));
  const slugify = (s: string) =>
    s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'projet';

  return {
    name: 'preslidraw-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://x');
        if (!url.pathname.startsWith('/api/')) return next();
        try {
          const board = url.pathname.match(/^\/api\/projects\/([^/]+)\/board$/);
          if (board) {
            const id = board[1];
            if (!safeId(id)) return send(res, 404, { error: 'unknown project' });
            const file = path.join(PROJECTS, id, 'board.json');
            if (req.method === 'GET') {
              const data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { slides: {}, inserted: [] };
              return send(res, 200, data);
            }
            if (req.method === 'PUT') {
              const data = await readBody(req);
              fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
              return send(res, 200, { ok: true });
            }
          }

          // a picture attached to a feedback note: saved as projects/<id>/feedback/<name>, served by Vite at the same path
          const shot = url.pathname.match(/^\/api\/projects\/([^/]+)\/feedback-image$/);
          if (shot && req.method === 'POST') {
            const id = shot[1];
            if (!safeId(id)) return send(res, 404, { error: 'unknown project' });
            const { data } = await readBody(req);
            const m = String(data).match(/^data:image\/(png|jpe?g|gif|webp);base64,(.+)$/);
            if (!m) return send(res, 400, { error: 'not an image' });
            const dir = path.join(PROJECTS, id, 'feedback');
            fs.mkdirSync(dir, { recursive: true });
            const name = `${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 8)}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
            fs.writeFileSync(path.join(dir, name), Buffer.from(m[2], 'base64'));
            return send(res, 200, { url: `/projects/${id}/feedback/${name}` });
          }

          // last edit per project (deck.tsx, board.json, assets), so the home page can list recent work first
          if (url.pathname === '/api/projects' && req.method === 'GET') {
            const out: Record<string, number> = {};
            for (const id of fs.readdirSync(PROJECTS)) {
              const dir = path.join(PROJECTS, id);
              if (!fs.statSync(dir).isDirectory()) continue;
              out[id] = Math.max(0, ...fs.readdirSync(dir).map((f) => fs.statSync(path.join(dir, f)).mtimeMs));
            }
            return send(res, 200, out);
          }
          if (url.pathname === '/api/projects' && req.method === 'POST') {
            const { title = 'Nouveau projet' } = await readBody(req);
            const n = fs.readdirSync(PROJECTS).filter((d) => /^\d+-/.test(d)).length + 1;
            const id = `${String(n).padStart(2, '0')}-${slugify(title)}`;
            const dir = path.join(PROJECTS, id);
            fs.mkdirSync(dir, { recursive: true });
            const tpl = fs.readFileSync(path.join(ROOT, 'src', 'deck-template.tsx.txt'), 'utf8');
            fs.writeFileSync(path.join(dir, 'deck.tsx'), tpl.replaceAll('__TITLE__', String(title).replace(/'/g, "\\'")).replaceAll('__NUMBER__', String(n)));
            return send(res, 200, { id });
          }

          if (url.pathname === '/api/control/stream') {
            res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
            res.write(': ok\n\n');
            clients.add(res);
            req.on('close', () => clients.delete(res));
            return;
          }
          if (url.pathname === '/api/control' && req.method === 'POST') {
            const cmd = await readBody(req);
            for (const c of clients) c.write(`data: ${JSON.stringify(cmd)}\n\n`);
            return send(res, 200, { ok: true, tabs: clients.size });
          }
          if (url.pathname === '/api/state') {
            if (req.method === 'POST') { state = await readBody(req); return send(res, 200, { ok: true }); }
            return send(res, 200, state ?? { error: 'no tab open' });
          }
          send(res, 404, { error: 'not found' });
        } catch (e) {
          send(res, 500, { error: String(e) });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), preslidrawApi()],
  // the Feedback panel writes absolute file paths in the message for Claude
  define: { __PD_ROOT__: JSON.stringify(ROOT) },
  resolve: { alias: { '@kit': path.join(ROOT, 'src/kit') } },
  // board.json is written by the app itself: watching it would reload the tab on every stroke
  server: { watch: { ignored: ['**/board.json', '**/projects/*/feedback/**'] } },
  // scripts/build-static.mjs reads the manifest to list the files each deck needs (the share links serve only those)
  build: { manifest: true },
});
