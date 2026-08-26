# CentralPrint

Network print solution and ICT Lab landing page for Cantonment Public School & College.

## Structure

- **`printer-server/`** — Express server that receives PDFs and sends them to the office printer via SumatraPDF. Runs on the local network.
- **`landing-page/`** — ICT Lab landing page deployed to Vercel. Includes image carousel, services, teachers, and staff sections.

## Printer Server

```bash
cd printer-server
npm install
npm start
```

Runs on `http://<your-LAN-IP>:3000`. Requires SumatraPDF in `tools/`.

## Landing Page

Deployed via Vercel. Edit files in `landing-page/` and push to deploy.
