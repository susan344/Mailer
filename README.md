# pdfstore-mailer

A small Express app that sends email through Gmail SMTP (nodemailer), deployed on Vercel. Wix apps (PDF Download for Store and others) call it for notifications such as app installed.

## Structure

- `index.js` — Express app: body parsing, routes, 404 and error handlers
- `routes/emailRoutes.js` — mounts `/api/send-email`
- `controllers/emailController.js` — validates the request and sends the email
- `lib/mailer.js` — nodemailer Gmail transport

## Endpoint

`POST /api/send-email`

Headers:

```
Content-Type: application/json
```

Body:

```json
{ "to": "adesiyantope2014@gmail.com", "appName": "PDF Download for Store", "subject": "App installed", "html": "<p>Hi</p>" }
```

- `to` is optional and defaults to the first address in `ALLOWED_RECIPIENTS`. Other addresses are rejected, so the endpoint can't be used to send mail to anyone else.
- Send `html`, `text`, or both.
- `appName` is optional. When set, the subject is sent as `[appName] subject` (the example above arrives as `[PDF Download for Store] App installed`), and `appName` is also the sender name unless `fromName` is given.
- `fromName` is optional, so each app can use its own sender name. It defaults to `appName`, then `MAIL_FROM_NAME`.
- The endpoint has no API key. The `ALLOWED_RECIPIENTS` list is what keeps it from being used to send mail anywhere else, so keep that list short.
- Responses: `200 {ok:true, messageId}`, `400` bad input or invalid JSON, `405` not POST, `413` body too large, `502` SMTP error (the message says why).

## Environment variables

See `.env.example`. Set the same variables in Vercel under Project → Settings → Environment Variables.

| Name | Purpose |
|---|---|
| `GMAIL_USER` | Gmail address that sends the mail |
| `GMAIL_APP_PASSWORD` | Gmail App Password (requires 2-Step Verification) |
| `ALLOWED_RECIPIENTS` | Comma-separated addresses the endpoint may send to |
| `MAIL_FROM_NAME` | Default From display name |

## Local test

```bash
cp .env.example .env   # then fill in the values
npm install
npm run test:send      # sends to the first ALLOWED_RECIPIENTS address
npm run dev            # runs the server on http://localhost:3000 (PORT to change), restarting on changes
```

```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{"subject":"Local test","html":"<p>It works</p>"}'
```

## Deploy

`vercel.json` builds `index.js` with `@vercel/node` and sends every request to the Express app, which handles routing and 404s.

```bash
npx vercel             # first run links the project
npx vercel --prod
```

Then test the deployed endpoint:

```bash
curl -X POST https://<project>.vercel.app/api/send-email \
  -H "Content-Type: application/json" \
  -d '{"subject":"Vercel test","html":"<p>It works</p>"}'
```
