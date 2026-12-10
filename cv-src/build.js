// Rebuild the resume and the CV (Word + PDF) into /cv from cv-src/content.js.
//   node cv-src/build.js
// Needs Node with the `docx` and `playwright` packages (Chromium installed for Playwright).
const path = require('path');
const out = path.join(__dirname, '..', 'cv');
(async () => {
  await require('./build-docx').main(out);
  await require('./build-pdf').main(out);
})().catch((e) => { console.error(e); process.exit(1); });
