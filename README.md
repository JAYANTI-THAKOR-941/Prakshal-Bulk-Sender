# Prakshal Bulk Sender

Web-based student communication dashboard. Local contact import, consent review and message preview. No messages are sent by this starter. Use the official WhatsApp Business Platform for opted-in recipients; business-initiated marketing requires approved templates. Never commit student records or API credentials.

## Run locally

Requires Node.js 22 or later.

```sh
npm install
npm run dev
```

CSV format: `name,phone,consent` (consent must be `yes` only if documented). XLSX files use the first worksheet with the same headers. Contact data stays in browser memory. Sender account is not yet connected.
