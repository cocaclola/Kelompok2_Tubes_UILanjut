import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function localApiMiddlewarePlugin(mode) {
  return {
    name: 'local-vercel-api-middleware',
    configureServer(server) {
      // Muat .env / .env.local hanya ke process.env Node (tidak diekspos ke frontend)
      const env = loadEnv(mode, process.cwd(), '');
      for (const [key, val] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = val;
        }
      }
      process.env.CMS_LOCAL_DEV = '1';

      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        if (pathname !== '/api/auth' && pathname !== '/api/projects') {
          return next();
        }

        // Adapter minimal agar handler gaya Vercel (res.status().json()) berjalan di Vite dev server
        const vercelRes = {
          setHeader: (k, v) => res.setHeader(k, v),
          getHeader: (k) => res.getHeader(k),
          status(code) {
            res.statusCode = code;
            return this;
          },
          json(payload) {
            if (!res.getHeader('Content-Type')) {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
            }
            res.end(JSON.stringify(payload));
            return this;
          }
        };

        try {
          const relPath =
            pathname === '/api/auth' ? 'api/auth.js' : 'api/projects.js';
          const modUrl =
            pathToFileURL(path.resolve(process.cwd(), relPath)).href +
            `?t=${Date.now()}`;
          const mod = await import(modUrl);
          await mod.default(req, vercelRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              error: err?.message || 'Terjadi kesalahan pada local API server.'
            })
          );
        }
      });
    }
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localApiMiddlewarePlugin(mode)],
  server: {
    port: 3000,
    open: false
  }
}));
