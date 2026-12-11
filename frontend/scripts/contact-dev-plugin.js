import { loadEnv } from 'vite';

// Run the production handler inside Vite's Node process during local development.
export function contactDevPlugin() {
  return {
    name: 'portfolio-contact-dev',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir, [
        'RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'CONTACT_TO_EMAIL',
      ]);
      for (const key of ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'CONTACT_TO_EMAIL']) {
        if (env[key] !== undefined) process.env[key] = env[key];
      }
      const missing = ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'CONTACT_TO_EMAIL']
        .filter((key) => !process.env[key]?.trim());
      server.config.logger.info(missing.length
        ? `[contact] Missing local settings: ${missing.join(', ')}`
        : '[contact] Local email settings loaded.');

      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== '/api/send-email') return next();

        res.status = (code) => { res.statusCode = code; return res; };
        res.json = (body) => {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(body));
          return res;
        };

        try {
          if (req.method === 'POST') {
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
          const { default: handler } = await server.ssrLoadModule('/api/send-email.js');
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
