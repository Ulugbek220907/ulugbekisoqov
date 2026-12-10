// Word versions of the resume and the CV: one column, real headings, contact details in the body
// (not in a header), no tables or text boxes, so applicant-tracking systems read them in order.
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, ExternalHyperlink, AlignmentType, LevelFormat,
  TabStopType, BorderStyle,
} = require('docx');
const C = require('./content');

const FONT = 'Calibri';
const INK = '1A1C1E';
const SOFT = '55595E';
const RULE = 'B8BCC0';
const A4 = { width: 11906, height: 16838 };
const MARGIN = 1080; // 0.75 in
const RIGHT_TAB = A4.width - MARGIN * 2;

const run = (text, o = {}) => new TextRun({ text, font: FONT, ...o });

function link(text, href, o = {}) {
  return new ExternalHyperlink({ link: href, children: [run(text, { color: INK, ...o })] });
}

function contactLine() {
  const parts = [];
  C.person.contacts.forEach((c, i) => {
    if (i) parts.push(run('   ·   ', { size: 19, color: SOFT }));
    parts.push(link(c.text, c.href, { size: 19 }));
  });
  return new Paragraph({ children: parts, spacing: { after: 60 } });
}

function header() {
  return [
    new Paragraph({
      children: [run(C.person.name, { size: 44, bold: true, color: INK })],
      spacing: { after: 20 },
    }),
    new Paragraph({
      children: [
        run(C.person.headline, { size: 23, bold: true, color: INK }),
        run('   ·   ' + C.person.location, { size: 23, color: SOFT }),
      ],
      spacing: { after: 40 },
    }),
    contactLine(),
  ];
}

const section = (title) => new Paragraph({
  heading: 'Heading1',
  children: [run(title.toUpperCase(), { size: 21, bold: true, color: INK, characterSpacing: 24 })],
});

const para = (text, o = {}) => new Paragraph({
  children: [run(text, { size: 22, color: INK })],
  spacing: { after: 60 },
  ...o,
});

const bullet = (text) => new Paragraph({
  numbering: { reference: 'dots', level: 0 },
  children: [run(text, { size: 22, color: INK })],
  spacing: { after: 40 },
});

// Left text, right-aligned dates on the same line.
const twoEnds = (left, right, o = {}) => new Paragraph({
  tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
  children: [...left, run('\t' + right, { size: 22, color: SOFT })],
  keepNext: true,
  ...o,
});

function jobBlock(kind) {
  const out = [
    twoEnds(
      [run(C.job.title, { size: 22, bold: true }), run('  ·  ' + C.job.org + ', ' + C.job.place, { size: 22 })],
      C.job.dates,
      { spacing: { before: 60, after: 20 } },
    ),
    new Paragraph({
      children: [run(kind === 'resume' ? C.job.about : C.job.aboutLong, { size: 21, italics: true, color: SOFT })],
      spacing: { after: 60 },
    }),
  ];
  if (kind === 'resume') {
    C.resume.bullets.forEach((b) => out.push(bullet(b)));
  } else {
    for (const [title, items] of C.cv.groups) {
      out.push(new Paragraph({
        children: [run(title, { size: 22, bold: true, color: INK })],
        keepNext: true,
        spacing: { before: 100, after: 30 },
      }));
      items.forEach((b) => out.push(bullet(b)));
    }
  }
  return out;
}

function projectBlock(keys, short) {
  return keys.map((k) => {
    const p = C.projects[k];
    const text = short && p.short ? p.short : p.text;
    const name = p.href ? link(p.name, p.href, { size: 22, bold: true }) : run(p.name, { size: 22, bold: true });
    return new Paragraph({
      children: [name, run('  ·  ' + p.tag + '.  ', { size: 22, color: SOFT }), run(text, { size: 22 })],
      spacing: { after: 60 },
    });
  });
}

function educationBlock() {
  return [twoEnds(
    [run(C.education.degree, { size: 22, bold: true }), run('  ·  ' + C.education.school, { size: 22 })],
    C.education.dates,
    { spacing: { after: 40 } },
  )];
}

function skillsBlock(rows) {
  return rows.map(([k, v]) => new Paragraph({
    children: [run(k + ': ', { size: 22, bold: true }), run(v, { size: 22 })],
    spacing: { after: 30 },
  }));
}

function build(kind) {
  const children = [...header()];
  if (kind === 'resume') {
    children.push(section('Summary'), para(C.resume.summary));
  } else {
    children.push(section('Profile'), para(C.cv.profile));
    children.push(new Paragraph({
      children: [
        run(C.cv.figuresNote + ':  ', { size: 21, italics: true, color: SOFT }),
        run(C.cv.figures.map(([n, l]) => n + ' ' + l).join('  ·  '), { size: 21, bold: true }),
      ],
      spacing: { after: 60 },
    }));
  }
  children.push(section('Experience'), ...jobBlock(kind));
  children.push(section('Projects'), ...projectBlock(kind === 'resume' ? C.resume.projects : C.cv.projects, kind === 'resume'));
  children.push(section('Education'), ...educationBlock());
  children.push(section('Skills'), ...skillsBlock(kind === 'resume' ? C.resume.skills : C.cv.skills));
  children.push(section('Languages'), para(C.languages, { spacing: { after: 0 } }));

  const title = kind === 'resume' ? 'Resume' : 'CV';
  return new Document({
    creator: C.person.name,
    title: `${C.person.name} — ${title}`,
    description: `${title} of ${C.person.name}, ${C.person.headline}`,
    styles: {
      default: { document: { run: { font: FONT, size: 22, color: INK } } },
      paragraphStyles: [{
        id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 21, bold: true, color: INK },
        paragraph: {
          spacing: { before: 200, after: 80 },
          keepNext: true,
          outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 2 } },
        },
      }],
    },
    numbering: {
      config: [{
        reference: 'dots',
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 300, hanging: 220 } }, run: { color: SOFT } },
        }],
      }],
    },
    sections: [{
      properties: { page: { size: A4, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
      children,
    }],
  });
}

async function main(outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  for (const [kind, file] of [['resume', 'Ulugbek-Isoqov-Resume.docx'], ['cv', 'Ulugbek-Isoqov-CV.docx']]) {
    const buf = await Packer.toBuffer(build(kind));
    fs.writeFileSync(path.join(outDir, file), buf);
    console.log('wrote', file, buf.length, 'bytes');
  }
}

if (require.main === module) main(process.argv[2] || path.join(__dirname, '..', 'cv'));
module.exports = { main };
