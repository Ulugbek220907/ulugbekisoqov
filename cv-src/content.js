// Single source for the resume (1 page) and the CV (2 pages), in Word and PDF.
// Every figure comes from the EMJIEM work record: git history and read-only counts from the
// system's own logs, taken on 9 Dec 2026. No company financial data is used.
// Change a fact here, then run `node cv-src/build.js` to rebuild all four files in /cv.

const site = 'ulugbekisoqov.uz';

const person = {
  name: 'Ulugbek Isoqov',
  headline: 'AI Automation Engineer',
  focus: 'Python · FastAPI · PostgreSQL · LLM agents · ERP integration',
  location: 'Tashkent, Uzbekistan',
  contacts: [
    { text: 'ulugbekisoqov22@gmail.com', href: 'mailto:ulugbekisoqov22@gmail.com' },
    { text: 'linkedin.com/in/ulugbekisoqov22', href: 'https://www.linkedin.com/in/ulugbekisoqov22' },
    { text: 'github.com/Ulugbek220907', href: 'https://github.com/Ulugbek220907' },
    { text: site, href: `https://${site}` },
  ],
};

const job = {
  title: 'IT Specialist / AI Agent Builder',
  org: 'EMJIEM LLC',
  place: 'Tashkent',
  dates: 'Aug 2026 – Present',
  about: 'Group of three businesses: Garmin retail stores, B2B equipment sales, self-service laundries.',
  aboutLong:
    'Group of three businesses: official Garmin retail stores, B2B equipment sales (Primus) and ' +
    'self-service laundries (Primus Londry). I reported directly to the Director and built and ran the ' +
    'core system for 13 active users, from the Director to sales, warehouse, accounting and laundry staff.',
};

const education = {
  degree: 'BSc, Information and Communication Engineering',
  school: 'Inha University in Tashkent',
  dates: '2025 – 2029 (expected)',
};

const languages = 'Uzbek (native) · English (B2, upper-intermediate) · Russian (intermediate)';

const projects = {
  testday: {
    name: 'TestDay',
    tag: 'testday.uz · developer',
    href: 'https://testday.uz',
    short:
      'IELTS practice platform: 287 timed tests on a screen like the real exam, instant band estimates ' +
      'and an AI speaking examiner; English, Uzbek and Russian.',
    text:
      'IELTS practice platform: 287 timed Listening, Reading, Writing and Speaking tests on a screen like ' +
      'the computer-delivered exam, instant band estimates and an AI speaking examiner; English, Uzbek, Russian.',
  },
  quizium: {
    name: 'CIFS Support Quizium',
    tag: 'cifssupport.me · developer and technical support',
    href: 'https://cifssupport.me',
    short: 'Quizzes and mock exams for CIFS students, with listening recordings. TypeScript, Supabase, KaTeX.',
    text: 'Quizzes and mock exams for CIFS students, with listening recordings. TypeScript, Supabase, KaTeX.',
  },
  nexus: {
    name: 'Market Nexus',
    tag: 'Inha University team project',
    short: 'Online marketplace in C++ and Qt; I built login, registration, user-data handling and the Qt screens.',
    text:
      'Online marketplace in C++ and Qt; I implemented login and registration, user-data storage and ' +
      'management, and the Qt interface screens.',
  },
  booking: {
    name: 'Restaurant Booking App',
    tag: 'desktop application',
    text:
      'Customers browse restaurants and cafés on an interactive map and book tables; owners manage ' +
      'venues, tables and booking approvals. Python, PyQt5, PostgreSQL.',
  },
  ascii: {
    name: 'Image-to-ASCII Art Converter',
    tag: 'github.com/Ulugbek220907',
    href: 'https://github.com/Ulugbek220907/Image-to-ASCII-two-character-art-',
    text: 'C program that converts images into ASCII art with a two-character shading scheme.',
  },
};

// ---------------------------------------------------------------- resume: one page
const resume = {
  summary:
    'Main developer of a production AI-agent platform for a Tashkent retail group: Python and FastAPI, ' +
    'two Telegram bots, 18 scheduled agents, live SAP Business One, 1C, Billz POS and Verifix data. A ' +
    'written spec for every agent, tests on every commit, built with Claude Code. Student at Inha ' +
    'University in Tashkent.',
  bullets: [
    'Built the company’s Digital Command Center as main developer (284 of 302 commits): FastAPI, ' +
      'PostgreSQL, two Telegram bots and 18 scheduled agents; 110,411 automated actions in 16 weeks.',
    'Integrated SAP Business One, 1C, Billz POS and Verifix; designed a read-only Node.js SAP gateway with a ' +
      'PowerShell push every 30 minutes, so ERP credentials never leave the ERP server; 36,608 rows received.',
    'Delivered the owner’s 08:00 brief on 109 of 113 days (81 in a row); after I moved the scheduler into ' +
      'the API with exactly-once job claiming, jobs ran 28 of 28 days.',
    'Built an AI analyst that answers plain-language questions with tool calls and text-to-SQL over typed ' +
      'views, sandboxed by an AST guard, read-only roles, a 4-second timeout and a 200-row cap.',
    'Automated staff reports and tasks: 390 reports accepted (92% submitted in November); a task register ' +
      'with proof and escalation; an AI checker that decides routine approvals.',
    'Launched QR-code complaint pages in three languages, routed to departments as tickets: 24 of 24 ' +
      'complaints resolved in Nov–Dec, median 1.6 hours.',
    'Enforced the owner’s data-access policy (IT sees no company figures); fixed 11 security-review ' +
      'issues; wrote 40 agent specs and a 128-test suite that gates every commit.',
    'Built OMAI, a warehouse-management service (FastAPI, SQLAlchemy, Telegram Mini Apps) with blind ' +
      'counts and second-person recounts; 72 automated tests.',
  ],
  projects: ['testday', 'quizium', 'nexus'],
  skills: [
    ['Languages', 'Python, SQL, JavaScript (Node.js), TypeScript, Rust, PowerShell, C, C++'],
    ['Backend and AI', 'FastAPI, SQLAlchemy, PostgreSQL; LLM tool calling, text-to-SQL, vision, speech-to-text'],
    ['Integrations', 'SAP Business One, 1C, Billz, Verifix, Google Sheets, Telegram Bot API, Mini Apps; Render, Docker'],
  ],
};

// ---------------------------------------------------------------- CV: two pages
const cv = {
  profile:
    'I build and run AI agents that do real work inside a business. Since August 2026 I have been the main ' +
    'developer of EMJIEM’s Digital Command Center, a Python platform that runs management reporting, staff ' +
    'reports, tasks, customer complaints, lead search and accounting checks on live SAP Business One, 1C, ' +
    'Billz POS and Verifix data. Every agent has a written spec, every commit passes tests, and the work ' +
    'is built with Claude Code.',
  figuresNote: '19 Aug – 9 Dec 2026, from system logs and git',
  // [number, label]: the Word file joins them in one line, the PDF shows them as a row of figures.
  figures: [
    ['110,411', 'automated actions'],
    ['18', 'scheduled agents'],
    ['81', 'days in a row, brief on time'],
    ['284', 'of 302 commits'],
    ['128', 'tests gate every commit'],
    ['24', 'of 24 complaints resolved'],
  ],
  groups: [
    ['Platform and architecture', [
      'Built the Digital Command Center: one always-on FastAPI service on Render with PostgreSQL, two ' +
        'Telegram bots (staff and admin), a live management dashboard, customer pages and an SAP push ' +
        'receiver; the schema applies itself idempotently at start-up.',
      'Moved the scheduler into the API with exactly-once job claiming and retired three cron services; ' +
        'jobs ran 28 of 28 days afterwards. Earlier merged four cron jobs into one, cutting hosting from ' +
        'about $5 to $2 a month.',
      'Designed the SAP Business One data path under the ERP owner’s rule of no direct database access: ' +
        'a Node.js gateway with parameterised read-only tools and a PowerShell push every 30 minutes; ' +
        '36,608 SAP rows received; every SQL statement checked against SAP’s column catalogue in tests.',
    ]],
    ['AI and data', [
      'Built an AI analyst for the owner: a tool-calling agent across SAP, 1C, Billz, Verifix and the ' +
        'bot’s records; SAP questions go through text-to-SQL over typed views, checked by an AST guard ' +
        '(sqlglot) and run as read-only NOLOGIN roles with a 4-second timeout and a 200-row cap.',
      'Added an AI documenter (PDF, Word, Excel, Vega-Lite charts, Graphviz diagrams); vision models read ' +
        'fiscal receipts and proof-of-work files.',
      'Built a B2B lead agent (UzEx government tender API, SerpAPI, Tavily, World Bank) with LLM ' +
        'qualification and a second check pass, then replaced paid search quotas with an own index of ' +
        '11 news sites and 5 Telegram channels in PostgreSQL full-text search for about $3 a month.',
    ]],
    ['Reporting, tasks and staff tools', [
      'Owner’s 08:00 brief as a designed image (Jinja2 → WeasyPrint → PDFium): delivered on 109 of 113 ' +
        'days, 81 in a row.',
      'Staff daily reports with AI classification, voice-to-text and a 22:00 close with KPI scoring: ' +
        '390 accepted, 92% submitted in November.',
      'Task register with codes, proof of work, priorities, dependencies and an escalation ladder; an AI ' +
        'checker decides routine approvals from Word, Excel, PDF and photo evidence, with one-tap undo ' +
        '(30 decisions, 1 undone).',
    ]],
    ['Customers and accounting', [
      'QR-code complaint pages in Uzbek, Russian and English that open department tickets with hourly ' +
        'follow-ups: 24 of 24 complaints resolved in Nov–Dec, median 1.6 hours.',
      'Daily SAP–1C–Billz discrepancy workbook for accounting (32 reports), a cheque-by-cheque Billz-to-SAP ' +
        'check and a 1C-to-SAP supplier-debt comparison.',
    ]],
    ['Security and reliability', [
      'Applied the owner’s data-access policy: IT sees no company figures, per-person data grants with ' +
        'instant owner alerts and one-tap revoke, masked columns, count-only logs; fixed 11 issues in a ' +
        'security review.',
      'A 30-minute incremental local database mirror, read-only production checks and a kill switch ' +
        'for both bots.',
    ]],
    ['Other systems', [
      'OMAI warehouse manager (23 Nov – 2 Dec 2026, 27 commits): FastAPI, SQLAlchemy, PostgreSQL and ' +
        'Telegram Mini Apps; blind counts, recount by a second person, transfers with blind receipt, ' +
        'role-based approvals; reads the core database through SECURITY DEFINER feed functions; 18 ' +
        'warehouses and 696 items loaded; 72 automated tests.',
      'Prototype management app in Rust: Axum server and a Dioxus web interface compiled to WebAssembly.',
    ]],
    ['Ways of working', [
      '40 agent specifications, a handover README with a dated change log, and a 128-test self-check ' +
        'suite plus pyflakes before every commit.',
      'AI-assisted development with Claude Code: 237 of my 284 core commits were made with the agent, ' +
        'each verified by the test suite before deploy.',
      'Monthly IT report to the owner with source-referenced figures; presented the system to the ' +
        'Director on 9 Dec 2026.',
    ]],
  ],
  projects: ['testday', 'quizium', 'nexus', 'booking', 'ascii'],
  skills: [
    ['Languages', 'Python, SQL, JavaScript / Node.js, TypeScript, Rust, PowerShell, C, C++, HTML/CSS'],
    ['Backend', 'FastAPI, Uvicorn, httpx, Pydantic, psycopg 3, SQLAlchemy, APScheduler, Express, Axum'],
    ['Databases', 'PostgreSQL schema design, views, roles and grants, SECURITY DEFINER, full-text search'],
    ['AI and LLM', 'tool-calling agents, guarded text-to-SQL (sqlglot), vision, speech-to-text, OpenRouter models'],
    ['Integrations', 'SAP Business One, 1C (OData), Billz, Verifix, Google Sheets, Telegram Bot API and Mini Apps'],
    ['Infrastructure', 'Render (Docker, managed PostgreSQL), GitHub, systemd, Windows Task Scheduler, Vercel'],
    ['Documents', 'WeasyPrint, openpyxl, python-docx, Vega-Lite, Graphviz; UI in Dioxus (WebAssembly) and Qt'],
  ],
};

module.exports = { site, person, job, education, languages, projects, resume, cv };
