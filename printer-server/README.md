# PrintApp — Setup Instructions (Host PC)

## 1. Folder structure
Place these files exactly like this on your host PC:

```
C:\PrintApp\
├── server.js
├── package.json
├── public\
│   └── index.html
├── tools\
│   └── SumatraPDF.exe   <- you already downloaded this in Step 4
└── uploads\             <- created automatically, leave empty
```

## 2. Install dependencies
Open Command Prompt in `C:\PrintApp` and run:
```
npm install
```

## 3. Edit the printer name in server.js
Open `server.js` and check this line near the top:
```js
const PRINTER_NAME = 'Canon LBP6030/6040/6018';
```
Make sure this matches **exactly** what's shown in Settings → Printers & scanners on your PC.
If it's slightly different (e.g. has "UFRII LT" appended), copy-paste the exact name here.

## 4. Start the server
```
node server.js
```
You should see:
```
Print server running.
On this PC open:      http://localhost:3000
From other PCs open:  http://<this-PC-LAN-IP>:3000
```

## 5. Find your host PC's LAN IP (if you don't know it)
In Command Prompt:
```
ipconfig
```
Look for "IPv4 Address" under your active adapter (e.g. `192.168.1.50`).

## 6. Test from the host PC itself
Open a browser → `http://localhost:3000` → upload a PDF → Print.

## 7. Test from a client PC
On another PC on the same WiFi/LAN, open a browser →
`http://192.168.1.50:3000` (use your actual IP)
Upload a PDF, set options, click Print.

## Troubleshooting
- **"Printing failed" error** → printer name mismatch. Double check spelling/spacing in server.js against Windows' printer list.
- **Client PC can't reach the page at all** → Windows Firewall is blocking port 3000. Re-check the firewall rule from Step 5 of the main setup guide.
- **Works on host but not client** → confirm both PCs are on the same WiFi network (not one on WiFi and host on a guest network).
- **Server stops when you close Command Prompt** → that's expected for now; see "Running permanently" below.

## Running permanently (optional, do later)
Right now the server stops if you close the Command Prompt window. Once everything works, we can set it up to:
- Run automatically on Windows startup, and
- Keep running in the background using a tool called `pm2`

Ask me when you're ready for that step.
