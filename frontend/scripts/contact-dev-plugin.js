import { loadEnv } from 'vite';

// Run the production handlers inside Vite's Node process during local development.
export function contactDevPlugin() {
  return {
    name: 'portfolio-contact-dev',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir, [
        'RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'CONTACT_TO_EMAIL', 'RESUME_OWNER_PASSWORD',
      ]);
      for (const key of ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'CONTACT_TO_EMAIL', 'RESUME_OWNER_PASSWORD']) {
        if (env[key] !== undefined) process.env[key] = env[key];
      }
      const missing = ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'CONTACT_TO_EMAIL']
        .filter((key) => !process.env[key]?.trim());
      server.config.logger.info(missing.length
        ? `[contact] Missing local settings: ${missing.join(', ')}`
        : '[contact] Local email settings loaded.');
      if (!process.env.RESUME_OWNER_PASSWORD?.trim()) {
        server.config.logger.info('[resume] RESUME_OWNER_PASSWORD missing locally; owner download stays disabled.');
      }

      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0];
        if (path !== '/api/send-email' && path !== '/api/resume-download') return next();

        res.status = (code) => { res.statusCode = code; return res; };
        res.json = (body) => {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(body));
          return res;
        };
        res.send = (body) => { res.end(body); return res; };

        try {
          if (path === '/api/send-email' && req.method === 'POST') {
            const chunks = [];
            let bytes = 0;
            for await (const chunk of req) {
              bytes += chunk.length;
              if (bytes > 32 * 1024) {
                res.status(413).json({ detail: 'Request is too large.' });
                return;
              }
              chunks.push(chunk);
            }
            req.body = Buffer.concat(chunks).toString('utf8');
          }
          const modulePath = path === '/api/resume-download'
            ? '/api/resume-download.js'
            : '/api/send-email.js';
          const { default: handler } = await server.ssrLoadModule(modulePath);
          await handler(req, res);
        } catch {
          if (!res.writableEnded) {
            res.status(500).json({ detail: 'Could not process your message. Please try again later.' });
          }
        }
      });
    },
  };
}
