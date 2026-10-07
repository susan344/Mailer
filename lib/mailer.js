import nodemailer from 'nodemailer';

let transporter;

const requireEnv = (name) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
};

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: requireEnv('GMAIL_USER'),
        // App passwords are often copied with spaces ("abcd efgh ...").
        pass: requireEnv('GMAIL_APP_PASSWORD').replace(/\s+/g, ''),
      },
    });
  }
  return transporter;
};

export const getAllowedRecipients = () =>
  (process.env.ALLOWED_RECIPIENTS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

export const sendMail = async ({ to, subject, html, text, fromName: requestedFromName }) => {
  const user = requireEnv('GMAIL_USER');
  const fromName =
    requestedFromName || process.env.MAIL_FROM_NAME?.trim() || 'Wix App Notifications';

  const info = await getTransporter().sendMail({
    from: { name: fromName, address: user },
    to,
    subject,
    html,
    text,
  });

  return { messageId: info.messageId, accepted: info.accepted, rejected: info.rejected };
};
