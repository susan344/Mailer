// Sends a test email directly through Gmail SMTP using the values in .env.
// Usage: npm run test:send [recipient]
import { getAllowedRecipients, sendMail } from '../lib/mailer.js';

const to = process.argv[2] || getAllowedRecipients()[0];
if (!to) {
  console.error('No recipient: pass one as an argument or set ALLOWED_RECIPIENTS.');
  process.exit(1);
}

try {
  const result = await sendMail({
    to,
    subject: '[PDF Download for Store] SMTP test',
    html: `<h2>SMTP test</h2><p>Sent via Gmail SMTP at ${new Date().toISOString()}.</p>`,
  });
  console.log('Sent:', result);
} catch (error) {
  console.error('Failed:', error instanceof Error ? error.message : error);
  process.exit(1);
}
