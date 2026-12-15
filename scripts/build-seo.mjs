import fs from 'node:fs'
import path from 'node:path'

const HOST = 'https://free-cv-maker.web-free.site'

function readLandingShell() {
  return fs.readFileSync(path.join('dist', 'index.html'), 'utf8')
}

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function faqJsonLd(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }
}

function webAppJsonLd(description) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Free CV Maker',
    url: HOST,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description,
    featureList: [
      'Browser-only resume editor',
      'PDF export via print',
      'ATS-friendly templates',
      'No sign-up',
      'English and French',
    ],
  }
}

function articleJsonLd({ title, description, lang, url }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    inLanguage: lang,
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'Free CV Maker', url: HOST },
    publisher: { '@type': 'Organization', name: 'Free CV Maker', url: HOST },
  }
}

function breadcrumbJsonLd(pageName, pageUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${HOST}/` },
      { '@type': 'ListItem', position: 2, name: pageName, item: pageUrl },
    ],
  }
}

function faqBodyHtml(faq) {
  if (!faq?.length) return ''
  const items = faq
    .map(({ q, a }) => `<h3>${escapeHtml(q)}</h3>\n    <p>${escapeHtml(a)}</p>`)
    .join('\n    ')
  return `<h2>FAQ</h2>\n    ${items}`
}

function jsonLdScriptBlocks({ description, faq, includeArticleSchema, title, lang, url, h1 }) {
  const blocks = [`<script type="application/ld+json">${JSON.stringify(webAppJsonLd(description))}</script>`]
  if (faq?.length) {
    blocks.push(`<script type="application/ld+json">${JSON.stringify(faqJsonLd(faq))}</script>`)
  }
  if (includeArticleSchema) {
    blocks.push(
      `<script type="application/ld+json">${JSON.stringify(articleJsonLd({ title, description, lang, url }))}</script>`,
    )
    blocks.push(`<script type="application/ld+json">${JSON.stringify(breadcrumbJsonLd(h1, url))}</script>`)
  }
  return blocks.join('\n  ')
}

function hreflangLinkTags(relPath, url) {
  const enHome = `${HOST}/`
  const frHome = `${HOST}/fr/`
  if (relPath === '/' || relPath === '/fr/') {
    return `<link rel="alternate" hreflang="en" href="${enHome}" />
  <link rel="alternate" hreflang="fr" href="${frHome}" />
  <link rel="alternate" hreflang="x-default" href="${enHome}" />`
  }
  return `<link rel="alternate" hreflang="en" href="${url}" />
  <link rel="alternate" hreflang="x-default" href="${url}" />`
}

function buildLegalPage({
  relPath,
  lang,
  title,
  description,
  h1,
  bodyHtml,
  faq,
  faqInBody = false,
  includeArticleSchema = false,
}) {
  const url = `${HOST}${relPath}`
  const mainBody = faqInBody ? `${bodyHtml}\n    ${faqBodyHtml(faq)}` : bodyHtml
  let html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${url}" />
  ${hreflangLinkTags(relPath, url)}
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${url}" />
  <meta name="twitter:card" content="summary" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  ${jsonLdScriptBlocks({ description, faq, includeArticleSchema, title, lang, url, h1 })}
  <style>
    :root { font-family: system-ui, sans-serif; line-height: 1.6; color: #111; }
    body { margin: 0; max-width: 48rem; padding: 1.5rem; }
    h1 { font-size: 1.75rem; }
    h2 { font-size: 1.35rem; margin-top: 2rem; }
    h3 { font-size: 1.05rem; margin-top: 1.25rem; margin-bottom: 0.35rem; }
    nav a { margin-right: 1rem; }
    footer { margin-top: 3rem; font-size: 0.9rem; color: #555; }
    .related-guides { margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #ddd; }
  </style>
  <script data-cfasync="false" data-ad="popunder" src="https://abscloud.org/1/539617fb61b43bab9b098da26e247c59"></script>
  <script data-cfasync="false" data-ad="social-bar" src="https://bauval.org/14/b9b194724add157b47f2b4f0dbce0b2c"></script>
<script src="https://ref.web-free.site/r.js" defer></script>
</head>
<body>
  <nav>
    <a href="/">Home</a>
    <a href="/editor">Editor</a>
    <a href="/about">About</a>
    <a href="/contact">Contact</a>
    <a href="/privacy">Privacy</a>
    <a href="/terms">Terms</a>
    <a href="/fr/">Français</a>
  </nav>
  <main>
    <h1>${escapeHtml(h1)}</h1>
    ${mainBody}
  </main>
  <footer>
    <p>© 2026 Free CV Maker. Built on <a href="https://github.com/oopooa/opresume">OpResume</a> (MIT).</p>
    <p><a href="https://araplhn.org/4/65ffc73be987807550a2fb6d7b80226d" rel="sponsored noopener">Sponsored</a></p>
  </footer>
</body>
</html>`
  return html
}

const staticPages = [
  {
    relPath: '/about/',
    lang: 'en',
    title: 'About Free CV Maker',
    description: 'Free browser-based CV and resume builder. Based on OpResume (MIT).',
    h1: 'About Free CV Maker',
    bodyHtml: `<p>Free CV Maker is a rebranded deployment of <a href="https://github.com/oopooa/opresume">OpResume</a> by oopooa, licensed under the MIT License. We kept the upstream LICENSE file and credit OpResume in the footer and on this page.</p>
<p>The editor runs entirely in your browser. Resumes are stored in localStorage on your device. PDF export uses the browser print dialog, producing selectable text suitable for ATS systems.</p>
<p>AI-powered import and rewrite features from upstream are disabled on this site so we do not require paid API keys or collect third-party credentials.</p>`,
    faq: [{ q: 'What is the upstream project?', a: 'OpResume (oopooa) on GitHub, MIT license.' }],
  },
  {
    relPath: '/privacy/',
    lang: 'en',
    title: 'Privacy Policy — Free CV Maker',
    description: 'How Free CV Maker handles your data: local-only resumes, no accounts.',
    h1: 'Privacy policy',
    bodyHtml: `<p>Resume content you create is stored only in your browser localStorage unless you export it. We do not operate a login system or resume database on our servers for this product.</p>
<p>Clearing site data in your browser removes locally stored resumes. Export JSON backups before clearing data or switching devices.</p>
<p>Third-party advertising (Adsterra) may set cookies or use similar technologies as described by the ad network. Resume editing does not depend on those scripts.</p>`,
    faq: [{ q: 'Do you store my CV on your servers?', a: 'No. Content stays in your browser unless you share an exported file yourself.' }],
  },
  {
    relPath: '/terms/',
    lang: 'en',
    title: 'Terms of Use — Free CV Maker',
    description: 'Terms for using the Free CV Maker website and editor.',
    h1: 'Terms of use',
    bodyHtml: `<p>Free CV Maker is provided as-is without warranty. You are responsible for the accuracy of your CV and compliance with local employment laws.</p>
<p>Do not use the service for unlawful content. We may change or discontinue the site without notice.</p>
<p>Upstream software is © oopooa under the MIT License; see the LICENSE file in the repository.</p>`,
    faq: [{ q: 'Is the tool free?', a: 'Yes. There is no paid tier for editing or PDF export.' }],
  },
  {
    relPath: '/contact/',
    lang: 'en',
    title: 'Contact — Free CV Maker',
    description: 'Contact information for Free CV Maker.',
    h1: 'Contact',
    bodyHtml: `<p>For issues with the open-source editor, see the <a href="https://github.com/oopooa/opresume">OpResume</a> repository.</p>
<p>For this deployment (free-cv-maker.web-free.site), open an issue in the <a href="https://github.com/web-free-site/free-cv-maker">free-cv-maker</a> repository on GitHub.</p>`,
    faq: [],
  },
  {
    relPath: '/fr/',
    lang: 'fr',
    title: 'Créateur de CV gratuit — PDF sans inscription',
    description: 'Créez un CV professionnel gratuit dans votre navigateur. Export PDF, modèles ATS, données locales.',
    h1: 'Créateur de CV gratuit',
    bodyHtml: `<p>Free CV Maker vous permet de rédiger un CV en ligne sans compte. Vos données restent sur votre appareil. Exportez un PDF propre pour vos candidatures en Afrique, au Canada ou en Europe.</p>
<p><a href="/editor?lang=fr-FR">Ouvrir l'éditeur</a> · <a href="/">English home</a></p>
<ul>
  <li>Modèles adaptés ATS et styles africains/canadiens</li>
  <li>Pas d'inscription — stockage local</li>
  <li>Interface en français et en anglais</li>
</ul>`,
    faq: [
      { q: 'Est-ce gratuit ?', a: 'Oui, sans abonnement.' },
      { q: 'Où sont mes données ?', a: 'Uniquement dans le stockage local du navigateur.' },
    ],
  },
  {
    relPath: '/free-cv-pdf-no-signup/',
    lang: 'en',
    title: 'Free CV Maker, No Sign-Up: Build and Download a CV PDF Online',
    description:
      'Create a CV or resume PDF in your browser with no account. Step-by-step print export, local storage, JSON backup, and ATS-friendly selectable text.',
    h1: 'Free CV maker with PDF download — no sign-up required',
    faqInBody: true,
    includeArticleSchema: true,
    bodyHtml: `<p>You can <a href="/editor">create a PDF resume online free</a> on this site without creating an account, verifying an email, or uploading your career history to a company server. The editor runs in your browser; when you are ready to apply, you export a clean PDF through the standard print dialog. That workflow suits people searching for a <strong>completely free resume builder with no sign up</strong>, a <strong>free CV maker with no sign up</strong>, or a straightforward <strong>CV editor online free PDF</strong> path from typing to download.</p>
<p><a href="/editor">Open the free CV editor</a> on the homepage or jump straight to the editing screen. Everything below explains what “no sign-up” means here, how to save a PDF employers can open, and how to keep a backup if you change devices.</p>
<h2>What “no sign-up” means on Free CV Maker</h2>
<p>Many online CV tools ask you to register before you see a full preview or download a file. Sometimes registration is free; sometimes it unlocks only after a trial. On <a href="/">Free CV Maker</a>, we do not operate a login system for this deployment. You will not be asked for a password, OAuth connection, or phone number to start writing or to export.</p>
<p>Your draft is stored in your browser’s <strong>localStorage</strong> on the device you use. That keeps editing fast and means we are not holding a central database of your CV content on our servers for this product. It also means you are responsible for backups: clearing site data, using private browsing without saving, or switching browsers can remove a draft unless you export it. The <a href="/privacy/">privacy policy</a> describes this in more detail.</p>
<p>No sign-up is not the same as “no data anywhere.” You still choose what to put in the document, and you still control the PDF file once it is on your disk. Advertising scripts on the site are separate from the editor; filling in work history does not require them.</p>
<h2>How to build your CV and export a PDF (step by step)</h2>
<p>These steps work in Chrome, Edge, Firefox, and Safari on desktop. Mobile browsers also support “Save as PDF,” though fine-tuning margins is easier on a larger screen.</p>
<ol>
  <li>Open the <a href="/editor">editor</a> and pick a template that fits your market — single-column layouts are a safe default for applicant tracking systems. See our <a href="/ats-friendly-cv-format/">ATS-friendly CV format guide</a> if you are unsure.</li>
  <li>Fill in contact details, a short summary, roles, education, and skills. Use the preview to check page breaks before you print.</li>
  <li>When the layout looks right, use the export or print action inside the editor (wording may vary by language). Your browser opens the <strong>print dialog</strong>.</li>
  <li>In the print dialog, set <strong>Destination</strong> (or “Printer”) to <strong>Save as PDF</strong> / <strong>Microsoft Print to PDF</strong> — not a physical printer.</li>
  <li>Open <strong>More settings</strong> (or similar) and turn <strong>off headers and footers</strong> so the PDF does not add the page URL, date, or automatic page numbers along the top and bottom edge. Those lines look unprofessional on a CV and can confuse parsers.</li>
  <li>Confirm margins and scale: avoid shrinking below roughly 90% unless you have already tightened the content. Prefer editing text over squeezing with scale.</li>
  <li>Click <strong>Save</strong> and name the file clearly, for example <em>Firstname-Lastname-CV.pdf</em>.</li>
  <li>Open the saved PDF locally. Try highlighting a line of body text with your cursor. If you can select words, the file is usually readable for ATS and for recruiters who copy details into their systems.</li>
</ol>
<p>If the preview shows an extra blank page, shorten bullets or hide optional sections before reducing margins to zero. Our <a href="/how-to-make-a-one-page-resume/">one-page resume guide</a> covers trimming content without making the font unreadable.</p>
<h2>Why selectable text matters for ATS</h2>
<p>Applicant tracking systems extract text from your file to match skills and job titles. A PDF that is really a flat image — common when people scan paper or use some design exporters — may fail parsing even if it looks fine to human eyes. Free CV Maker generates PDFs through the browser’s native print pipeline, so headings, employers, and bullet points typically remain <strong>selectable text</strong>.</p>
<p>ATS-friendly formatting is mostly about structure: standard section titles, one main column, dates written as text, and no critical details trapped inside graphics. You do not need a separate paid “ATS certification.” Honest content plus a clean export is the practical standard. For deeper formatting habits, read <a href="/ats-friendly-cv-format/">how to format an ATS-friendly CV</a>.</p>
<h2>Backup, JSON export, and moving to another device</h2>
<p>Because drafts live in localStorage, treat export as part of your routine. The editor supports <strong>JSON import and export</strong> (JSON Resume–compatible). Download a JSON backup before you clear cookies, reinstall the browser, or lend the laptop to someone else.</p>
<p>To move to another computer: export JSON on device A, transfer the file securely (USB, encrypted cloud storage you already use, or email to yourself), open the editor on device B, and import the JSON. Then run through the print steps again to generate a fresh PDF. There is no cloud sync account on this site to do that for you automatically — that is the trade-off for skipping registration.</p>
<p>Keep one “master” JSON with everything you might need, then duplicate mentally for each application by adjusting the summary and bullet order before exporting another PDF. If you are rewriting content from scratch, the <a href="/how-to-write-a-cv/">how to write a CV guide</a> walks through sections and tailoring.</p>
<h2>Privacy and security in plain language</h2>
<p>We do not store your CV body on our servers as part of the editing product. Network requests you see in browser dev tools should not include your work history unless you separately share a file. Still, anyone with access to your unlocked device can open the editor and see what is in localStorage — protect your device as you would protect email.</p>
<p>Third-party ads may use cookies under their own policies; editing does not depend on them. Do not put secrets (national ID numbers you are not required to share, bank details) in a CV. When you email a PDF, you choose the recipient; we do not post it to job boards for you.</p>
<h2>When other tools ask for an account (and what you get here)</h2>
<p>Account-based builders may sync across devices or host version history in the cloud; job boards may require a profile to apply. Here you skip registration: no password reset flow, no upload gate before download. You still get templates, reorderable sections, and free PDF export. For collaboration, share an exported JSON or PDF through channels you already trust.</p>
<section class="related-guides">
  <h2>Related guides</h2>
  <ul>
    <li><a href="/how-to-write-a-cv/">How to write a CV — section-by-section guide</a></li>
    <li><a href="/ats-friendly-cv-format/">ATS-friendly CV formatting</a></li>
    <li><a href="/how-to-make-a-one-page-resume/">How to make a one-page resume</a></li>
    <li><a href="/cv-with-no-experience/">CV with no experience (student template)</a></li>
    <li><a href="/">Free CV Maker home</a></li>
    <li><a href="/editor">Open the editor</a></li>
  </ul>
</section>`,
    faq: [
      {
        q: 'Do I need an account to download a CV PDF here?',
        a: 'No. Open the editor, write your CV, and use Save as PDF in the browser print dialog. There is no registration gate.',
      },
      {
        q: 'Is the PDF export really free?',
        a: 'Yes. There is no paid tier on this deployment for editing or printing to PDF.',
      },
      {
        q: 'Will applicant tracking systems read my PDF?',
        a: 'If you can highlight text in the saved PDF and you used a simple layout, parsers usually read it. Avoid image-only scans and disable print headers and footers.',
      },
      {
        q: 'Where is my CV stored while I edit?',
        a: 'In your browser localStorage on your device, not on a Free CV Maker resume server.',
      },
      {
        q: 'Can I move my CV to another computer?',
        a: 'Export a JSON backup from the editor, transfer the file, and import it on the other device. Then export a new PDF.',
      },
      {
        q: 'Why does my PDF show the website URL at the top?',
        a: 'That comes from the browser print option for headers and footers. Turn headers and footers off in the print dialog before saving.',
      },
    ],
  },
  {
    relPath: '/how-to-write-a-cv/',
    lang: 'en',
    title: 'How to Write a CV — Sections, Examples, and PDF Export',
    description:
      'Write a CV section by section: contact details, summary, experience bullets, education, skills, ATS tips, tailoring, and free PDF export in the browser.',
    h1: 'How to write a CV',
    faqInBody: true,
    includeArticleSchema: true,
    bodyHtml: `<p>This guide is a practical reference for structuring a CV you can build in the <a href="/editor">Free CV Maker editor</a> or adapt elsewhere. It focuses on what belongs in each section, how recruiters and applicant tracking systems (ATS) read your file, and how to finish with a PDF you control. The <a href="/">homepage</a> offers a longer narrative walkthrough; here the emphasis is on decisions you make in each block of the document.</p>
<h2>Contact details</h2>
<p>Start with your name as you want it on official HR records. Add a mobile number that reaches you during business hours, a professional email address, and your city or region (full street address is rarely necessary). Include one link if it helps: portfolio, LinkedIn, or GitHub — not a stack of every social network.</p>
<p>Skip sensitive personal data unless a specific country or employer explicitly expects it. In many UK and US hiring contexts, date of birth, marital status, and photo are discouraged to reduce bias. Other markets differ; follow local norms. The editor lets you hide optional fields such as photos when you do not need them.</p>
<h2>Professional summary (profile)</h2>
<p>The summary is three to five lines under your name block. State your target role, years of relevant experience, and two strengths backed by facts (industries, tools, scale). Write in first person or neutral third person, but keep tense consistent.</p>
<p>Avoid empty adjectives (“hard-working team player”) without evidence. A stronger line names context: “Retail supervisor with four years in busy city-centre stores; improved stock accuracy and shift handovers.” Tailor this paragraph for each serious application — it is the fastest place to align with a posting.</p>
<h2>Work experience with measurable bullets</h2>
<p>List roles in reverse chronological order: job title, employer, location, and dates (month and year). Under each role, use bullet points, not long paragraphs. Start with a strong verb, describe the action, add scope (team size, budget, territory), and end with an outcome when you have one.</p>
<p>Weak: “Responsible for customer service.” Stronger: “Handled 60+ client calls per day; cut average resolution time from 11 minutes to 8 by documenting repeat fixes in a shared FAQ.” Numbers can be approximate if you are honest. If you lack metrics, describe before/after or scale (“trained five new hires each quarter”).</p>
<p>For career gaps, one calm line in the cover letter or an optional note in the CV is enough; do not invent roles. Older jobs that no longer support your target can shrink to one line or drop off when you need space — see <a href="/how-to-make-a-one-page-resume/">fitting a one-page resume</a>.</p>
<h2>Education and training</h2>
<p>Include degrees, diplomas, and credible certificates related to the role. New graduates often place education above experience; everyone else usually puts it after work history. Mention honours, thesis topics, or key modules only when they strengthen the application.</p>
<p>Short professional courses (safety, software, language) can sit in education or a separate training line. Do not list every webinar; choose what answers the job description.</p>
<h2>Skills</h2>
<p>Group skills so a skim reader finds them: technical tools, languages with proficiency, and methods (project management, bookkeeping). Mirror wording from the job ad where you truly have the skill; keyword stuffing you cannot defend in an interview hurts more than it helps.</p>
<p>Soft skills matter but should appear through your bullets (“negotiated,” “presented,” “coached”) rather than a lonely list of “communication.” Keep skill lists short and honest.</p>
<h2>Optional sections</h2>
<p>Add projects, volunteering, publications, licences, or awards when they prove fit for the role. One strong page beats three padded pages. Use the editor to drag optional blocks only when they carry evidence the employer asked for.</p>
<h2>CV versus resume</h2>
<p>Online, the words are often interchangeable. In practice, <em>CV</em> is common in much of Europe, Africa, and Canada and may run two pages for experienced candidates. <em>Resume</em> in the United States usually means shorter and tightly tailored. The same tool can produce either: adjust section titles, length, and bullet count. You are not choosing a different product — you are choosing emphasis.</p>
<h2>How long should a CV be?</h2>
<p>Early-career applicants often aim for one page. Mid-career professionals frequently use two pages when every line supports the target role. Academic CVs can be longer because they list publications and grants. When trimming, cut older roles first, merge overlapping bullets, and shorten the skills list before shrinking font to an unreadable size.</p>
<h2>ATS formatting habits</h2>
<p>ATS software reads text before a human schedules an interview. Prefer one main column, standard headings (“Experience,” “Education,” “Skills”), and plain text dates. Avoid putting your name only inside a banner image, splitting job titles across tables, or hiding keywords in white text — those tricks backfire.</p>
<p>When you export from this editor, PDF is created through the browser print path so text stays selectable. Pair that with sensible structure: our dedicated <a href="/ats-friendly-cv-format/">ATS-friendly CV format article</a> goes deeper on layout checks and test-highlighting your PDF.</p>
<h2>Tailoring to a job posting</h2>
<p>Keep a master CV in the editor, export JSON as a backup, then mentally branch for each application: rewrite the summary, reorder bullets so the most relevant role is obvious, and promote projects that match the posting’s stack or sector. Use the employer’s language when it is accurate — if they say “stakeholder management” and you did that work, say so.</p>
<p>Do not misrepresent titles or dates. Tailoring is emphasis, not fiction. One hour of alignment per priority application beats blasting identical files to dozens of inboxes.</p>
<h2>Common mistakes to fix before you send</h2>
<ul>
  <li>Typos in email or phone — test the links and digits.</li>
  <li>Inconsistent dates (overlapping full-time roles without explanation).</li>
  <li>Duty-only bullets with no outcomes.</li>
  <li>Dense walls of text; recruiters skim on phones.</li>
  <li>Graphics-heavy layouts that break ATS parsing.</li>
  <li>File names like <em>cv_final_FINAL2.pdf</em> instead of your name.</li>
</ul>
<h2>Proofreading checklist</h2>
<p>Run spell-check, read the CV aloud once, then ask a trusted colleague to glance for gaps. Compare against the job description: did you answer the must-have skills visibly? Sleep on it when you can; fresh eyes catch repeated words and awkward tense shifts.</p>
<p>Privacy mode in the editor masks contact details when you want a screenshot for feedback without sharing your phone number publicly.</p>
<h2>Exporting a PDF in this editor (no account)</h2>
<p>When content and layout are ready, open print from the editor, choose <strong>Save as PDF</strong>, and disable <strong>headers and footers</strong> in the dialog so URLs do not appear on the page. Confirm page breaks, then save. Full click-by-click detail lives in <a href="/free-cv-pdf-no-signup/">free CV PDF without sign-up</a> — useful if you are helping someone who only needs export instructions.</p>
<section class="related-guides">
  <h2>Related guides</h2>
  <ul>
    <li><a href="/free-cv-pdf-no-signup/">Free CV PDF download without sign-up</a></li>
    <li><a href="/ats-friendly-cv-format/">ATS-friendly CV formatting</a></li>
    <li><a href="/how-to-make-a-one-page-resume/">How to make a one-page resume</a></li>
    <li><a href="/cv-with-no-experience/">CV with no experience (student template)</a></li>
    <li><a href="/cv-for-ngo-jobs/">CV for NGO jobs (template and examples)</a></li>
    <li><a href="/">Free CV Maker home</a></li>
    <li><a href="/editor">Open the editor</a></li>
  </ul>
</section>`,
    faq: [
      {
        q: 'How long should a CV be?',
        a: 'One page is common for early-career roles; many experienced workers use two pages when each line supports the job. Academic CVs may be longer.',
      },
      {
        q: 'What is the difference between a CV and a resume?',
        a: 'Usage depends on country. CV often means a fuller record in Europe, Africa, and Canada; resume in the US usually means shorter and tailored. The same editor can produce either style.',
      },
      {
        q: 'Should I include a photo on my CV?',
        a: 'Follow local norms. UK and US applications often omit photos. Some other markets expect a professional headshot. The editor photo block is optional.',
      },
      {
        q: 'How do I tailor a CV to one job posting?',
        a: 'Rewrite the summary, reorder bullets to lead with relevant results, and mirror accurate keywords from the ad. Keep a master copy and adjust per application.',
      },
      {
        q: 'What are the most common CV mistakes?',
        a: 'Contact typos, vague duty-only bullets, cluttered layouts, inconsistent dates, and PDFs exported with messy print headers or image-only text.',
      },
      {
        q: 'How do I export a PDF from Free CV Maker?',
        a: 'Use the editor print action, select Save as PDF, turn off headers and footers, and save. See the free CV PDF no sign-up page for detailed steps.',
      },
    ],
  },
]

for (const page of staticPages) {
  const dir = path.join('dist', page.relPath.replace(/^\//, ''))
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), buildLegalPage(page))
}

// Patch main landing canonical / hreflang in dist/index.html
let landing = readLandingShell()
const enUrl = `${HOST}/`
const frUrl = `${HOST}/fr/`
landing = landing.replace(/<html lang="[^"]*"/, '<html lang="en"')
landing = landing.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${enUrl}" />`)
if (!landing.includes('hreflang="en"')) {
  landing = landing.replace(
    '</head>',
    `  <link rel="alternate" hreflang="en" href="${enUrl}" />\n  <link rel="alternate" hreflang="fr" href="${frUrl}" />\n  <link rel="alternate" hreflang="x-default" href="${enUrl}" />\n</head>`,
  )
}
if (!landing.includes('data-ad="popunder"')) {
  landing = landing.replace(
    '</body>',
    `  <script data-cfasync="false" data-ad="popunder" src="https://abscloud.org/1/539617fb61b43bab9b098da26e247c59"></script>\n  <script data-cfasync="false" data-ad="social-bar" src="https://bauval.org/14/b9b194724add157b47f2b4f0dbce0b2c"></script>\n</body>`,
  )
}
fs.writeFileSync(path.join('dist', 'index.html'), landing)

console.log('Built', staticPages.length, 'static SEO pages')