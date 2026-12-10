// Designed PDF versions of the resume and the CV, in the website's type (Geist).
// Still one column with real text in reading order, so they parse like the Word files.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const C = require('./content');

const ROOT = path.join(__dirname, '..');
const font = (f) => fs.readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const css = `
@font-face { font-family: Geist; src: url(data:font/woff2;base64,${font('geist.woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: 'Geist Mono'; src: url(data:font/woff2;base64,${font('geist-mono.woff2')}) format('woff2'); font-weight: 100 900; }
@page { size: A4; margin: 14mm 17mm 13mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 400 9.4pt/1.47 Geist, Arial, sans-serif; color: #17181a; font-feature-settings: "ss01" 0; }
.page { padding: 1mm 0 0; }
a { color: inherit; text-decoration: none; }
.mono { font-family: 'Geist Mono', monospace; }
header { margin-bottom: 5.5mm; }
.name { font-size: 25pt; font-weight: 500; letter-spacing: -0.035em; line-height: 1; margin: 0 0 2.4mm; }
.role { font-size: 10.5pt; font-weight: 500; letter-spacing: -0.01em; margin: 0 0 2mm; }
.role span { color: #6b6e72; font-weight: 400; }
.contacts { font: 400 8.1pt/1.4 Geist, Arial, sans-serif; color: #3c3f43; display: flex; flex-wrap: wrap; gap: 0 4.2mm; margin: 0; padding: 0; list-style: none; }
.contacts li { white-space: nowrap; }
.contacts li::before { content: ""; display: inline-block; width: 1.3mm; height: 1.3mm; background: #c8401c; margin: 0 1.6mm 0.25mm 0; vertical-align: middle; }
section { margin-top: 4.6mm; }
h2, .row, .group { break-after: avoid; }
li.b, .proj, .skills dd, .fig { break-inside: avoid; }
h2 { font: 500 6.9pt/1 'Geist Mono', monospace; letter-spacing: 0.18em; text-transform: uppercase; color: #6b6e72;
     border-top: 0.5pt solid #cfd2d5; padding-top: 2.2mm; margin: 0 0 2.4mm; }
p { margin: 0 0 1.6mm; }
.lead { font-size: 9.9pt; line-height: 1.45; letter-spacing: -0.005em; }
.row { display: flex; justify-content: space-between; align-items: baseline; gap: 6mm; }
.when { font: 400 7.8pt/1 'Geist Mono', monospace; color: #55585c; white-space: nowrap; }
.job { font-weight: 600; letter-spacing: -0.005em; }
.org { font-weight: 400; color: #3c3f43; }
.about { color: #55585c; font-size: 8.8pt; margin: 0.6mm 0 1.8mm; }
.group { font-weight: 600; font-size: 8.9pt; margin: 2.4mm 0 0.8mm; }
ul { margin: 0; padding: 0; list-style: none; }
li.b { position: relative; padding-left: 3.6mm; margin: 0 0 1.05mm; }
li.b::before { content: ""; position: absolute; left: 0.2mm; top: 0.62em; width: 1.6mm; height: 0.5pt; background: #8a8d91; }
.proj { margin: 0 0 1.5mm; }
.proj b { font-weight: 600; }
.proj .tag { font: 400 7.6pt 'Geist Mono', monospace; color: #6b6e72; margin: 0 1.6mm; }
.skills { display: grid; grid-template-columns: 27mm 1fr; gap: 0.9mm 4mm; }
.skills dt { font-weight: 600; }
.skills dd { margin: 0; color: #2b2e31; }
.figs { display: grid; grid-template-columns: repeat(6, 1fr); gap: 3mm; margin: 2.6mm 0 0.6mm; }
.fig b { display: block; font-weight: 500; font-size: 15pt; letter-spacing: -0.03em; line-height: 1.05; }
.fig span { display: block; font: 400 6.6pt/1.3 'Geist Mono', monospace; color: #55585c; margin-top: 0.8mm; }
.note { font: 400 6.6pt 'Geist Mono', monospace; color: #8a8d91; letter-spacing: .04em; }
`;

function head() {
  const contacts = C.person.contacts.map((c) => `<li><a href="${esc(c.href)}">${esc(c.text)}</a></li>`).join('');
  return `<header>
  <h1 class="name">${esc(C.person.name)}</h1>
  <p class="role">${esc(C.person.headline)} <span>· ${esc(C.person.location)}</span></p>
  <ul class="contacts">${contacts}</ul>
</header>`;
}

const bullets = (items) => `<ul>${items.map((b) => `<li class="b">${esc(b)}</li>`).join('')}</ul>`;

function experience(kind) {
  let body = '';
  if (kind === 'resume') body = bullets(C.resume.bullets);
  else body = C.cv.groups.map(([t, items]) => `<p class="group">${esc(t)}</p>${bullets(items)}`).join('');
  return `<section><h2>Experience</h2>
  <div class="row"><div><span class="job">${esc(C.job.title)}</span> <span class="org">· ${esc(C.job.org)}, ${esc(C.job.place)}</span></div><div class="when">${esc(C.job.dates)}</div></div>
  <p class="about">${esc(kind === 'resume' ? C.job.about : C.job.aboutLong)}</p>
  ${body}</section>`;
}

function projects(keys, short) {
  return `<section><h2>Projects</h2>${keys.map((k) => {
    const p = C.projects[k];
    const name = p.href ? `<a href="${esc(p.href)}"><b>${esc(p.name)}</b></a>` : `<b>${esc(p.name)}</b>`;
    return `<p class="proj">${name}<span class="tag">${esc(p.tag)}</span>${esc(short && p.short ? p.short : p.text)}</p>`;
  }).join('')}</section>`;
}

function rest(kind) {
  const skills = (kind === 'resume' ? C.resume.skills : C.cv.skills)
    .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  return `<section><h2>Education</h2>
  <div class="row"><div><span class="job">${esc(C.education.degree)}</span> <span class="org">· ${esc(C.education.school)}</span></div><div class="when">${esc(C.education.dates)}</div></div></section>
  <section><h2>Skills</h2><dl class="skills">${skills}</dl></section>
  <section><h2>Languages</h2><p>${esc(C.languages)}</p></section>`;
}

function html(kind) {
  let top;
  if (kind === 'resume') {
    top = `<section><h2>Summary</h2><p class="lead">${esc(C.resume.summary)}</p></section>`;
  } else {
    const figs = C.cv.figures.map(([n, l]) => `<div class="fig"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('');
    top = `<section><h2>Profile</h2><p class="lead">${esc(C.cv.profile)}</p>
      <div class="figs">${figs}</div><p class="note">${esc(C.cv.figuresNote)}</p></section>`;
  }
  const title = `${C.person.name} — ${kind === 'resume' ? 'Resume' : 'CV'}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="author" content="${esc(C.person.name)}"><style>${css}</style></head>
<body><div class="page">${head()}${top}${experience(kind)}${projects(kind === 'resume' ? C.resume.projects : C.cv.projects, kind === 'resume')}${rest(kind)}</div></body></html>`;
}

async function main(outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [kind, file, limit] of [['resume', 'Ulugbek-Isoqov-Resume.pdf', 1], ['cv', 'Ulugbek-Isoqov-CV.pdf', 2]]) {
    await page.setContent(html(kind), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const buf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
    fs.writeFileSync(path.join(outDir, file), buf);
    const pages = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    console.log(`wrote ${file}: ${pages} page(s)${pages > limit ? `  <-- over the ${limit}-page limit` : ''}`);
  }
  await browser.close();
}

if (require.main === module) main(process.argv[2] || path.join(ROOT, 'cv')).catch((e) => { console.error(e); process.exit(1); });
module.exports = { main, html };
