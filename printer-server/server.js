const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

const app = express();
const PORT = 3000; // change if you want a different port

// ---- CONFIG: EDIT THESE TWO LINES FOR YOUR PC ----
const PRINTER_NAME = 'Canon LBP6030/6040/6018L'; // must match EXACTLY what Windows shows
const SUMATRA_PATH = path.join(__dirname, 'tools', 'SumatraPDF.exe');
// ---------------------------------------------------

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

// Multer setup: only accept PDFs, 20MB limit, random filenames to avoid collisions
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + '.pdf');
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'));
  }
});

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Health check endpoint - useful to confirm the client can reach the host
app.get('/api/status', (req, res) => {
  res.json({ ok: true, printer: PRINTER_NAME });
});

// Main print endpoint
app.post('/api/print', upload.single('pdf'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ ok: false, error: 'No PDF file received.' });
  }

  const filePath = req.file.path;

  // Read and sanitize options from the form
  const copies = Math.min(Math.max(parseInt(req.body.copies) || 1, 1), 50); // 1-50 safety cap
  const paperSize = (req.body.paperSize || 'A4').toUpperCase(); // A4, LETTER, LEGAL, A5 etc.
  const orientation = req.body.orientation === 'landscape' ? 'landscape' : 'portrait';
  const colorMode = req.body.colorMode === 'gray' ? 'monochrome' : 'color';

  // Build SumatraPDF -print-settings string
  // Format reference: "copies,paper=SIZE,orientation,fit,monochrome"
  const settingsParts = [];
  settingsParts.push(`${copies}x`);
  settingsParts.push(`paper=${paperSize}`);
  settingsParts.push(orientation);
  settingsParts.push('fit'); // scales content to fit the page
  if (colorMode === 'monochrome') settingsParts.push('monochrome');

  const printSettings = settingsParts.join(',');

  const args = [
    '-print-to', PRINTER_NAME,
    '-print-settings', printSettings,
    '-silent',
    filePath
  ];

  console.log('Printing with args:', args);

  execFile(SUMATRA_PATH, args, { timeout: 60000 }, (error, stdout, stderr) => {
    // Clean up the uploaded file regardless of outcome
    fs.unlink(filePath, () => {});

    if (error) {
      console.error('Print error:', error, stderr);
      return res.status(500).json({
        ok: false,
        error: 'Printing failed. Check that the printer is on and the name matches exactly.'
      });
    }

    return res.json({ ok: true, message: `Sent to printer: ${PRINTER_NAME} (${copies} copies, ${paperSize})` });
  });
});

// Basic error handler (e.g. multer file-too-large, wrong file type)
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({ ok: false, error: err.message });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Print server running.`);
  console.log(`On this PC open:      http://localhost:${PORT}`);
  console.log(`From other PCs open:  http://<this-PC-LAN-IP>:${PORT}`);
});
