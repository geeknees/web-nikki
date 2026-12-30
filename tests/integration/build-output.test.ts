// ABOUTME: Integration test for the Astro build output that search engines consume.
// ABOUTME: Builds the site and asserts the generated HTML, robots.txt, and sitemap include stable SEO signals.

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const cwd = process.cwd()

rmSync(join(cwd, 'dist'), { recursive: true, force: true })

execFileSync('pnpm', ['build'], {
  cwd,
  stdio: 'inherit'
})

const homepageHtml = readFileSync(join(cwd, 'dist/index.html'), 'utf8')
const archiveHtml = readFileSync(join(cwd, 'dist/archive/index.html'), 'utf8')
const robotsTxt = readFileSync(join(cwd, 'dist/robots.txt'), 'utf8')
const sitemapXml = readFileSync(join(cwd, 'dist/sitemap.xml'), 'utf8')
const articleHtml = readFileSync(
  join(cwd, 'dist/posts/2026-03-05/index.html'),
  'utf8'
)
const englishHomepageHtml = readFileSync(join(cwd, 'dist/en/index.html'), 'utf8')
const englishArticleHtml = readFileSync(
  join(cwd, 'dist/en/posts/2026-03-05/index.html'),
  'utf8'
)
const chineseArticleHtml = readFileSync(
  join(cwd, 'dist/zh/posts/2026-03-05/index.html'),
  'utf8'
)
const rubyKaigiArticlePath = join(cwd, 'dist/posts/2023-05-14_rubykaigi/index.html')
const rubyKaigiArticleHtml = readFileSync(rubyKaigiArticlePath, 'utf8')
const generatedPostRoutes = readdirSync(join(cwd, 'dist/posts'))

assert.match(homepageHtml, /<html lang="ja-jp">/)
assert.match(homepageHtml, /<title>Web日記（web-nikki） - geeknees<\/title>/)
assert.doesNotMatch(homepageHtml, /GitHub Pages documentation/)
assert.match(
  homepageHtml,
  /<link rel="canonical" href="https:\/\/nikki\.geeknees\.com\/">/
)
assert.match(
  homepageHtml,
  /<link rel="icon" href="\/favicon-48x48\.png" type="image\/png" sizes="48x48">/
)
assert.match(
  homepageHtml,
  /<link rel="icon" href="\/favicon\.ico" sizes="any">/
)
assert.match(
  homepageHtml,
  /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png" sizes="180x180">/
)
assert.match(homepageHtml, /<link rel="manifest" href="\/site\.webmanifest">/)
assert.match(homepageHtml, /href="\/categories\/"/)
assert.match(homepageHtml, /<script type="application\/ld\+json">/)
assert.match(homepageHtml, /"@type":"WebSite"/)
assert.ok(existsSync(join(cwd, 'dist/favicon-48x48.png')), 'favicon PNG is missing')
assert.ok(existsSync(join(cwd, 'dist/favicon.ico')), 'favicon ICO is missing')
assert.ok(
  existsSync(join(cwd, 'dist/apple-touch-icon.png')),
  'Apple touch icon is missing'
)
assert.ok(existsSync(join(cwd, 'dist/site.webmanifest')), 'web manifest is missing')

assert.match(archiveHtml, /教育 \/ AIとインターネット/)
assert.match(archiveHtml, /SNS \/ X \/ YouTube/)

assert.match(robotsTxt, /Sitemap: https:\/\/nikki\.geeknees\.com\/sitemap\.xml/)
assert.match(
  sitemapXml,
  /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9" xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml">/
)
assert.match(
  sitemapXml,
  /<xhtml:link rel="alternate" hreflang="en-us" href="https:\/\/nikki\.geeknees\.com\/en\/posts\/2026-03-05\/"\/>/
)
assert.match(
  sitemapXml,
  /<xhtml:link rel="alternate" hreflang="x-default" href="https:\/\/nikki\.geeknees\.com\/posts\/2026-03-05\/"\/>/
)
assert.match(sitemapXml, /<loc>https:\/\/nikki\.geeknees\.com\/<\/loc>/)
assert.match(
  sitemapXml,
  /<loc>https:\/\/nikki\.geeknees\.com\/posts\/2026-03-05\/<\/loc>/
)
assert.match(
  sitemapXml,
  /<loc>https:\/\/nikki\.geeknees\.com\/en\/posts\/2026-03-05\/<\/loc>/
)
assert.match(
  sitemapXml,
  /<loc>https:\/\/nikki\.geeknees\.com\/zh\/posts\/2026-03-05\/<\/loc>/
)

assert.match(articleHtml, /"@type":"BlogPosting"/)
assert.match(articleHtml, /"inLanguage":"ja-jp"/)
assert.match(
  articleHtml,
  /<link rel="canonical" href="https:\/\/nikki\.geeknees\.com\/posts\/2026-03-05\/">/
)
assert.match(articleHtml, /href="\/categories\/AIとインターネット\/"/)
assert.match(articleHtml, /<h2 class="post-title">キーワード<\/h2>/)
assert.match(articleHtml, /# SNS/)

assert.match(englishHomepageHtml, /<html lang="en-us">/)
assert.match(englishHomepageHtml, /Looking Back on Year One of AI/)
assert.match(englishHomepageHtml, /href="\/zh\/"/)
assert.match(englishArticleHtml, /"inLanguage":"en-us"/)
assert.match(englishArticleHtml, /<h2 class="post-title">Keywords<\/h2>/)
assert.match(
  englishArticleHtml,
  /rel="alternate" href="https:\/\/nikki\.geeknees\.com\/zh\/posts\/2026-03-05\/" hreflang="zh-cn"/
)
assert.match(
  englishArticleHtml,
  /rel="alternate" href="https:\/\/nikki\.geeknees\.com\/posts\/2026-03-05\/" hreflang="x-default"/
)
assert.match(chineseArticleHtml, /"inLanguage":"zh-cn"/)
assert.match(chineseArticleHtml, /<h2 class="post-title">关键词<\/h2>/)

assert.ok(existsSync(rubyKaigiArticlePath), 'lowercase RubyKaigi route is missing')
assert.ok(generatedPostRoutes.includes('2023-05-14_rubykaigi'))
assert.equal(generatedPostRoutes.includes('2023-05-14_RubyKaigi'), false)
assert.match(
  rubyKaigiArticleHtml,
  /<link rel="canonical" href="https:\/\/nikki\.geeknees\.com\/posts\/2023-05-14_rubykaigi\/">/
)
assert.match(
  rubyKaigiArticleHtml,
  /href="\/en\/posts\/2023-05-14_rubykaigi\/"/
)
assert.match(
  rubyKaigiArticleHtml,
  /rel="alternate" href="https:\/\/nikki\.geeknees\.com\/zh\/posts\/2023-05-14_rubykaigi\/" hreflang="zh-cn"/
)

const pagefindEntry = JSON.parse(
  readFileSync(join(cwd, 'dist/pagefind/pagefind-entry.json'), 'utf8')
) as { languages: Record<string, { page_count: number }> }
const builtPostCount = (...segments: string[]) =>
  readdirSync(join(cwd, 'dist', ...segments, 'posts')).filter((name) => name !== 'page')
    .length

assert.ok(existsSync(join(cwd, 'dist/pagefind/pagefind-component-ui.js')), 'Pagefind UI bundle is missing')
assert.deepEqual(Object.keys(pagefindEntry.languages).sort(), ['en-us', 'ja-jp', 'zh-cn'])
assert.equal(
  pagefindEntry.languages['ja-jp'].page_count,
  builtPostCount(),
  'Japanese search index should contain exactly the post detail pages'
)
assert.equal(pagefindEntry.languages['en-us'].page_count, builtPostCount('en'))
assert.equal(pagefindEntry.languages['zh-cn'].page_count, builtPostCount('zh'))
assert.match(articleHtml, /data-pagefind-body/)
assert.match(
  articleHtml,
  /<h1 class="post-title!" data-pagefind-meta="title">/,
  'search results should use the post title, not the site header'
)
assert.doesNotMatch(homepageHtml, /data-pagefind-body/)

const searchHtml = readFileSync(join(cwd, 'dist/search/index.html'), 'utf8')
const englishSearchHtml = readFileSync(join(cwd, 'dist/en/search/index.html'), 'utf8')
assert.match(searchHtml, /<html lang="ja-jp">/)
assert.match(searchHtml, /\/pagefind\/pagefind-component-ui\.js/)
assert.match(searchHtml, /<pagefind-config bundle-path="\/pagefind\/"/)
assert.match(searchHtml, /<meta name="robots" content="noindex, follow">/)
assert.match(englishSearchHtml, /<html lang="en-us">/)
assert.match(homepageHtml, /href="\/search\/"/)
assert.match(englishHomepageHtml, /href="\/en\/search\/"/)
assert.doesNotMatch(sitemapXml, /\/search\//)

assert.match(
  homepageHtml,
  /<link rel="alternate" type="application\/atom\+xml" title="Web日記（web-nikki） \(Atom\)" href="\/atom\.xml">/
)
assert.match(
  homepageHtml,
  /<link rel="alternate" type="text\/plain" title="LLMs\.txt" href="\/llms\.txt">/
)
assert.match(
  homepageHtml,
  /rel="alternate" href="https:\/\/nikki\.geeknees\.com\/en\/" hreflang="en-us"/
)
assert.match(
  homepageHtml,
  /rel="alternate" href="https:\/\/nikki\.geeknees\.com\/" hreflang="x-default"/
)
assert.match(homepageHtml, /<meta property="og:locale" content="ja_JP">/)
assert.match(homepageHtml, /"@type":"SearchAction"/)
assert.match(homepageHtml, /"sameAs":\[/)

assert.match(archiveHtml, /<title>アーカイブ - Web日記（web-nikki）<\/title>/)
assert.match(archiveHtml, /"@type":"BreadcrumbList"/)
assert.match(
  archiveHtml,
  /rel="alternate" href="https:\/\/nikki\.geeknees\.com\/en\/archive\/" hreflang="en-us"/
)

const categoriesHtml = readFileSync(join(cwd, 'dist/categories/index.html'), 'utf8')
assert.match(categoriesHtml, /<title>カテゴリー - Web日記（web-nikki）<\/title>/)
assert.match(categoriesHtml, /"@type":"BreadcrumbList"/)

assert.match(articleHtml, /"@type":"BreadcrumbList"/)
assert.match(articleHtml, /"articleSection":\[/)
assert.match(articleHtml, /"wordCount":\d+/)
assert.match(articleHtml, /<meta property="article:published_time" content="2026-03-05T/)
assert.match(articleHtml, /<time datetime="2026-03-05T/)

assert.ok(existsSync(join(cwd, 'dist/llms.txt')), 'llms.txt is missing')
assert.ok(existsSync(join(cwd, 'dist/llms-full.txt')), 'llms-full.txt is missing')
const llmsTxt = readFileSync(join(cwd, 'dist/llms.txt'), 'utf8')
const llmsFullTxt = readFileSync(join(cwd, 'dist/llms-full.txt'), 'utf8')
assert.match(llmsTxt, /^# Web日記（web-nikki）/m)
assert.match(llmsTxt, /https:\/\/nikki\.geeknees\.com\/posts\/2026-03-05\//)
assert.match(llmsTxt, /https:\/\/nikki\.geeknees\.com\/en\/posts\/2026-03-05\//)
assert.match(llmsTxt, /https:\/\/nikki\.geeknees\.com\/zh\/posts\/2026-03-05\//)
assert.match(llmsFullTxt, /^# Web日記（web-nikki） — Full Content Index/m)
assert.match(llmsFullTxt, /URL: https:\/\/nikki\.geeknees\.com\/posts\/2026-03-05\//)

const aboutPages = [
  {
    path: '/about/',
    title: '自己紹介 - Web日記（web-nikki）',
    navLabel: '自己紹介',
    body: /このWeb日記は2015年から書いています。/,
    profileUrl: 'https://geeknees.com/ja/#about',
    profileLabel: 'geeknees.comの自己紹介を見る'
  },
  {
    path: '/en/about/',
    title: 'About - Web Diary (web-nikki)',
    navLabel: 'About',
    body: /I’ve kept this web diary since 2015\./,
    profileUrl: 'https://geeknees.com/#about',
    profileLabel: 'See my profile on geeknees.com'
  },
  {
    path: '/zh/about/',
    title: '关于 - Web日记（web-nikki）',
    navLabel: '关于',
    body: /这个网络日记从2015年写到现在/,
    profileUrl: 'https://geeknees.com/zh/#about',
    profileLabel: '在 geeknees.com 查看我的自我介绍'
  }
]
const aboutDescriptions = new Set<string>()

for (const page of aboutPages) {
  const html = readFileSync(join(cwd, 'dist', page.path, 'index.html'), 'utf8')
  const canonicalUrl = `https://nikki.geeknees.com${page.path}`

  assert.ok(html.includes(`<title>${page.title}</title>`), `${page.path} title is wrong`)
  assert.ok(html.includes(`<link rel="canonical" href="${canonicalUrl}">`))
  assert.match(html, /<meta name="robots" content="index, follow">/)
  assert.match(html, /"@type":"BreadcrumbList"/)
  assert.match(html, page.body)
  assert.match(html, /href="https:\/\/catal\.jp\/company\/"/)
  assert.match(html, /href="https:\/\/nendworks\.com\/"/)
  assert.doesNotMatch(html, /data-pagefind-body/)

  for (const [hreflang, path] of [
    ['ja-jp', '/about/'],
    ['en-us', '/en/about/'],
    ['zh-cn', '/zh/about/'],
    ['x-default', '/about/']
  ]) {
    assert.ok(
      html.includes(
        `rel="alternate" href="https://nikki.geeknees.com${path}" hreflang="${hreflang}"`
      ),
      `${page.path} is missing the ${hreflang} alternate`
    )
  }

  const profileLinks = Array.from(
    html.matchAll(/<a\b[^>]*href="https:\/\/geeknees\.com\/[^>]*>[^<]*<\/a>/g),
    ([link]) => link
  )
  assert.equal(profileLinks.length, 1, `${page.path} must link to the profile exactly once`)
  assert.ok(profileLinks[0].includes(`href="${page.profileUrl}"`))
  assert.ok(profileLinks[0].includes('rel="me noopener"'))
  assert.ok(profileLinks[0].includes(page.profileLabel))

  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1]
  assert.ok(description, `${page.path} description is missing`)
  aboutDescriptions.add(description)

  const primaryNav = html.match(/<ul[^>]*class="primary-nav[^"]*"[^>]*>([\s\S]*?)<\/ul>/)?.[1]
  assert.ok(primaryNav, `${page.path} primary navigation is missing`)
  const lastNavLink = Array.from(primaryNav.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)).at(-1)
  assert.deepEqual(lastNavLink?.slice(1), [page.path, page.navLabel])

  assert.ok(sitemapXml.includes(`<loc>${canonicalUrl}</loc>`), `${page.path} is not in the sitemap`)
}
assert.equal(aboutDescriptions.size, aboutPages.length, 'each language needs its own description')

for (const html of [homepageHtml, articleHtml]) {
  assert.match(html, /"sameAs":\[[^\]]*"https:\/\/geeknees\.com\/"[^\]]*\]/)
}

console.log('integration: build output SEO assertions passed')
