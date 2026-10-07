import express from 'express';
import emailRoutes from './routes/emailRoutes.js';

const app = express();

app.disable('x-powered-by');
// text/plain is accepted too, since some callers send JSON without a JSON content type.
// The limit leaves room for the 200k-character html field plus the rest of the body.
app.use(express.json({ limit: '300kb' }));
app.use(express.text({ type: 'text/plain', limit: '300kb' }));

app.use('/api', emailRoutes);

app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'Not found' });
});

// Body parser errors (bad JSON, body too large) and anything else unhandled.
app.use((error, req, res, next) => {
  const status = error.status ?? error.statusCode ?? 500;
  if (status === 413) return res.status(413).json({ ok: false, error: 'Body too large' });
  if (status === 400) return res.status(400).json({ ok: false, error: 'Invalid JSON body' });
  console.error('[pdfstore-mailer] unhandled error', error);
  return res.status(500).json({ ok: false, error: 'Internal server error' });
});

// On Vercel the exported app is the request handler, so only listen when running locally.
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`[pdfstore-mailer] listening on port ${port}`);
  });
}

export default app;
