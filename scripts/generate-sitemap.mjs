import fs from 'node:fs'
import path from 'node:path'

const HOST = 'https://free-cv-maker.web-free.site'
const paths = [
  "/ats-friendly-cv-format/",
  "/how-to-make-a-one-page-resume/",
  '/',
  '/editor',
  '/fr/',
  '/free-cv-pdf-no-signup/',
  '/how-to-write-a-cv/',
  '/cv-with-no-experience/',
  '/cv-for-ngo-jobs/',
  '/privacy/',
  '/terms/',
  '/about/',
  '/contact/',
]

const urls = paths
  .map(
    (p) => `  <url>
    <loc>${HOST}${p === '/' ? '/' : p.replace(/\/$/, '/')}</loc>
    <changefreq>weekly</changefreq>
    <priority>${p === '/' ? '1.0' : '0.8'}</priority>
  </url>`,
  )
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`

fs.writeFileSync(path.join('dist', 'sitemap.xml'), xml)
console.log('Wrote sitemap.xml')