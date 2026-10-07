import { getAllowedRecipients, sendMail } from '../lib/mailer.js';

const MAX_SUBJECT_LENGTH = 300;
const MAX_HTML_LENGTH = 200_000;
const MAX_FROM_NAME_LENGTH = 100;
const MAX_APP_NAME_LENGTH = 100;

const getText = (value) => (typeof value === 'string' ? value.trim() : '');

export const sendEmail = async (req, res) => {
  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body ?? {};
  const allowed = getAllowedRecipients();
  const to = getText(body.to).toLowerCase() || allowed[0];
  const appName = getText(body.appName).replace(/[\r\n"<>[\]]/g, '');
  const rawSubject = getText(body.subject);
  const subject = appName && rawSubject ? `[${appName}] ${rawSubject}` : rawSubject;
  const html = typeof body.html === 'string' ? body.html : '';
  const text = getText(body.text);
  const fromName = getText(body.fromName).replace(/[\r\n"<>]/g, '') || appName;

  if (!to || !allowed.includes(to)) {
    return res.status(400).json({ ok: false, error: 'Recipient is not allowed' });
  }
  if (appName.length > MAX_APP_NAME_LENGTH) {
    return res.status(400).json({ ok: false, error: 'Invalid appName' });
  }
  if (!subject || subject.length > MAX_SUBJECT_LENGTH) {
    return res.status(400).json({ ok: false, error: 'Invalid subject' });
  }
  if (!html && !text) {
    return res.status(400).json({ ok: false, error: 'Provide html or text' });
  }
  if (fromName.length > MAX_FROM_NAME_LENGTH) {
    return res.status(400).json({ ok: false, error: 'Invalid fromName' });
  }
  if (html.length > MAX_HTML_LENGTH) {
    return res.status(413).json({ ok: false, error: 'Body too large' });
  }

  try {
    const result = await sendMail({
      to,
      subject,
      html: html || undefined,
      text: text || undefined,
      fromName: fromName || undefined,
    });
    return res.status(200).json({ ok: true, ...result });
  } catch (error) {
    console.error('[pdfstore-mailer] send failed', error);
    return res.status(502).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to send email',
    });
  }
};

export const methodNotAllowed = (req, res) => {
  res.set('Allow', 'POST');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};

function safeParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}
