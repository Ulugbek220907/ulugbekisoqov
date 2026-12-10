# ulugbekisoqov.uz

Personal website and CV of Ulugbek Isoqov. Plain HTML, CSS and JavaScript with no build step, deployed on Vercel.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page. All text is here. The 24-hour dial is inline SVG inside `<figure class="dial">`. |
| `styles.css` | All styles. Colours, type and spacing are tokens at the top. |
| `script.js` | Live Tashkent clock and dial, header state, mobile menu, reveal and count-up motion. The page works without it. |
| `fonts/` | Geist and Geist Mono (SIL Open Font License, see `fonts/OFL.txt`), subset to Latin. |
| `img/` | TestDay screenshot and the first pages of the CV and resume. |
| `cv/` | CV (2 pages) and resume (1 page), each as PDF and Word. Built from `cv-src/`, do not edit by hand. |
| `cv-src/` | `content.js` holds every fact in the CV and resume; the build scripts turn it into the four files in `cv/`. |
| `night-sky.webp` | Photo in the contact section. |
| `og.jpg` | Preview image shown when the link is shared (1200×630). |
| `404.html` | Page-not-found screen. |

## Update the CV

Change the facts in `cv-src/content.js`, then rebuild all four files:

```bash
npm install --no-save docx playwright
npx playwright install chromium
node cv-src/build.js
```

The build prints the page count of each PDF and warns if the resume passes one page or the CV two. If you change a
fact that also appears on the website, change it in `index.html` too, and update the file sizes next to the
download buttons.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import this GitHub repo.
2. Framework preset: **Other**. Leave the build command and output directory empty.
3. Deploy. Every push to the production branch redeploys automatically.
4. In **Project → Settings → Domains**, add `ulugbekisoqov.uz` and `www.ulugbekisoqov.uz`, then set the DNS records
   Vercel shows you at your `.uz` registrar.

`vercel.json` sets security headers, including a Content-Security-Policy that allows only files from this site. If
you add analytics or anything else loaded from another domain, add that domain to the policy. `.vercelignore` keeps
`cv-src/` and this README off the live site.
