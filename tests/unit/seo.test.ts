// ABOUTME: Unit tests for SEO helper functions used by the main site layout.
// ABOUTME: Verifies canonical normalization and structured data payloads stay internally consistent.

import assert from 'node:assert/strict'

import {
  createArticleStructuredData,
  createBreadcrumbStructuredData,
  createWebSiteStructuredData,
  estimateWordCount,
  getPageAlternates,
  normalizeCanonicalUrl,
  toOpenGraphLocale
} from '../../src/utils/seo.ts'
import { buildLlmsFullTxt, buildLlmsTxt } from '../../src/utils/llms.ts'
import {
  getKeywordSummary,
  getPostTaxonomySummary
} from '../../src/utils/post-taxonomy.ts'
import { getHomepageCategorySelections } from '../../src/content/post-categories.ts'
import {
  DEFAULT_LANGUAGE,
  getLanguageFromPost,
  getLocalizedPath,
  withBasePath,
  getPostPath,
  getPostSlug,
  getPostTranslationKey,
  normalizePostSlug
} from '../../src/i18n.ts'

const canonical = normalizeCanonicalUrl(
  new URL('https://geeknees.github.io/web-nikki')
)

assert.equal(canonical, 'https://geeknees.github.io/web-nikki/')

const websiteStructuredData = createWebSiteStructuredData({
  author: 'geeknees',
  canonical,
  description: "geeknees's Web日記（web-nikki）",
  inLanguage: 'ja-jp',
  title: 'Web日記（web-nikki）'
})

assert.equal(websiteStructuredData['@type'], 'WebSite')
assert.equal(websiteStructuredData.url, canonical)
assert.equal(websiteStructuredData.inLanguage, 'ja-jp')

const articleStructuredData = createArticleStructuredData({
  author: 'geeknees',
  canonical: 'https://geeknees.github.io/web-nikki/posts/2026-03-05/',
  description: 'SNS は壊れている。',
  imageUrl: 'https://geeknees.github.io/web-nikki/placeholder.png',
  inLanguage: 'ja-jp',
  keywords: ['SNS', 'X', 'YouTube'],
  publishedTime: new Date('2026-03-05T00:00:00.000Z'),
  title: 'SNS は壊れている – 特にX（旧Twitter）とYouTube'
})

assert.equal(articleStructuredData['@type'], 'BlogPosting')
assert.equal(articleStructuredData.inLanguage, 'ja-jp')
assert.equal(
  articleStructuredData.datePublished,
  '2026-03-05T00:00:00.000Z'
)
assert.equal(
  articleStructuredData.mainEntityOfPage,
  'https://geeknees.github.io/web-nikki/posts/2026-03-05/'
)
assert.equal(articleStructuredData.keywords, 'SNS, X, YouTube')

assert.equal(DEFAULT_LANGUAGE, 'ja')
assert.equal(withBasePath('/sitemap.xml'), '/web-nikki/sitemap.xml')
assert.equal(
  getLocalizedPath('/posts/2026-03-05/', 'ja'),
  '/web-nikki/posts/2026-03-05/'
)
assert.equal(
  getLocalizedPath('/posts/2026-03-05/', 'en'),
  '/web-nikki/en/posts/2026-03-05/'
)
assert.equal(
  getLocalizedPath('/posts/2026-03-05/', 'zh'),
  '/web-nikki/zh/posts/2026-03-05/'
)
assert.equal(normalizePostSlug('2023-05-14_RubyKaigi'), '2023-05-14_rubykaigi')
assert.equal(
  getLocalizedPath('/posts/2023-05-14_RubyKaigi/', 'en'),
  '/web-nikki/en/posts/2023-05-14_rubykaigi/'
)
assert.equal(
  getPostPath({
    id: 'en/2026-03-05',
    data: { language: 'en', postSlug: '2026-03-05' }
  } as Post),
  '/web-nikki/en/posts/2026-03-05/'
)
assert.equal(
  getPostSlug({
    id: 'en/en-2023-05-14_RubyKaigi',
    data: { language: 'en', postSlug: '2023-05-14_RubyKaigi' }
  } as Post),
  '2023-05-14_rubykaigi'
)
assert.equal(
  getPostTranslationKey({
    id: 'en/en-2023-05-14_RubyKaigi',
    data: { language: 'en', translationKey: '2023-05-14_RubyKaigi' }
  } as Post),
  '2023-05-14_rubykaigi'
)
assert.equal(
  getPostPath({
    id: 'en/en-2023-05-14_RubyKaigi',
    data: { language: 'en', postSlug: '2023-05-14_RubyKaigi' }
  } as Post),
  '/web-nikki/en/posts/2023-05-14_rubykaigi/'
)
assert.equal(
  getLanguageFromPost({ id: '2026-03-05', data: {} } as Post),
  'ja'
)

assert.equal(
  getKeywordSummary({
    slug: '2026-03-05',
    data: {
      keywords: ['SNS', 'X', 'YouTube', 'アルゴリズム']
    }
  } as Post),
  'SNS / X / YouTube'
)

assert.equal(
  getPostTaxonomySummary({
    slug: '2026-03-05',
    data: {
      categories: ['AIとインターネット', '教育'],
      keywords: ['SNS', 'X', 'YouTube'],
      pubDate: new Date('2026-03-05T00:00:00.000Z')
    }
  } as Post, { includeDate: true }),
  '2026-03-05 — AIとインターネット / 教育 — SNS / X / YouTube'
)

const homepageSelections = getHomepageCategorySelections(
  [
    {
      slug: '2026-07-04',
      data: { categories: ['研究メモ'] }
    },
    {
      slug: '2026-03-05',
      data: { categories: ['AIとインターネット'] }
    },
    {
      slug: '2025-12-01',
      data: { categories: ['個人史と暮らし'] }
    },
    {
      slug: '2025-07-04',
      data: { categories: ['AIとインターネット', 'プロダクト'] }
    },
    {
      slug: '2025-04-21_rubykaigi',
      data: { categories: ['RubyKaigi', '個人史と暮らし'] }
    },
    {
      slug: '2025-03-23',
      data: { categories: ['個人史と暮らし'] }
    },
    {
      slug: '2024-11-19_ai_and_human',
      data: { categories: ['教育', 'AIとインターネット'] }
    },
    {
      slug: '2024-10-27_the_art_of_maintaining_the_world',
      data: { categories: ['AIとインターネット', '個人史と暮らし'] }
    },
    {
      slug: '2024-05-19_rubykaigi',
      data: { categories: ['RubyKaigi', '個人史と暮らし'] }
    },
    {
      slug: '2020-08-01',
      data: { categories: ['仕事と組織', 'プロダクト'] }
    },
    {
      slug: '2021-09-23',
      data: { categories: ['個人史と暮らし'] }
    }
  ] as Post[],
  ['2026-03-05', '2025-12-01', '2025-07-04', '2025-04-21_rubykaigi', '2025-03-23']
)

assert.deepEqual(
  homepageSelections.map(({ category, post }) => [category, post.slug]),
  [
    ['教育', '2024-11-19_ai_and_human'],
    ['AIとインターネット', '2024-10-27_the_art_of_maintaining_the_world'],
    ['仕事と組織', '2020-08-01'],
    ['個人史と暮らし', '2021-09-23'],
    ['RubyKaigi', '2024-05-19_rubykaigi']
  ]
)

assert.equal(toOpenGraphLocale('ja-jp'), 'ja_JP')
assert.equal(toOpenGraphLocale('en-us'), 'en_US')
assert.equal(toOpenGraphLocale('zh-cn'), 'zh_CN')

const pageAlternates = getPageAlternates('/archive/', 'https://geeknees.github.io')
assert.deepEqual(pageAlternates, [
  { href: 'https://geeknees.github.io/web-nikki/archive/', hreflang: 'ja-jp' },
  { href: 'https://geeknees.github.io/web-nikki/en/archive/', hreflang: 'en-us' },
  { href: 'https://geeknees.github.io/web-nikki/zh/archive/', hreflang: 'zh-cn' }
])

assert.equal(estimateWordCount('Hello world こんにちは'), 7)
assert.equal(estimateWordCount('```js\nconst x = 1\n```\n本文テスト'), 5)

const enrichedWebSite = createWebSiteStructuredData({
  author: {
    name: 'geeknees',
    url: 'https://geeknees.github.io/web-nikki/',
    sameAs: ['https://github.com/geeknees']
  },
  canonical,
  description: "geeknees's Web日記（web-nikki）",
  inLanguage: 'ja-jp',
  searchUrl: 'https://geeknees.github.io/web-nikki/search/',
  title: 'Web日記（web-nikki）'
})
assert.deepEqual(enrichedWebSite.author, {
  '@type': 'Person',
  name: 'geeknees',
  url: 'https://geeknees.github.io/web-nikki/',
  sameAs: ['https://github.com/geeknees']
})
assert.deepEqual(enrichedWebSite.potentialAction, {
  '@type': 'SearchAction',
  target: {
    '@type': 'EntryPoint',
    urlTemplate: 'https://geeknees.github.io/web-nikki/search/?q={search_term_string}'
  },
  'query-input': 'required name=search_term_string'
})

const enrichedArticle = createArticleStructuredData({
  author: {
    name: 'geeknees',
    url: 'https://geeknees.github.io/web-nikki/',
    sameAs: ['https://github.com/geeknees']
  },
  canonical: 'https://geeknees.github.io/web-nikki/posts/2026-03-05/',
  categories: ['AIとインターネット'],
  description: 'SNS は壊れている。',
  imageUrl: 'https://geeknees.github.io/web-nikki/placeholder.png',
  inLanguage: 'ja-jp',
  keywords: ['SNS', 'X', 'YouTube'],
  publishedTime: new Date('2026-03-05T00:00:00.000Z'),
  siteTitle: 'Web日記（web-nikki）',
  siteUrl: 'https://geeknees.github.io/web-nikki/',
  title: 'SNS は壊れている – 特にX（旧Twitter）とYouTube',
  wordCount: 1200
})
assert.deepEqual(enrichedArticle.articleSection, ['AIとインターネット'])
assert.equal(enrichedArticle.wordCount, 1200)
assert.deepEqual(enrichedArticle.isPartOf, {
  '@type': 'WebSite',
  name: 'Web日記（web-nikki）',
  url: 'https://geeknees.github.io/web-nikki/'
})

const breadcrumb = createBreadcrumbStructuredData([
  { name: 'ホーム', url: 'https://geeknees.github.io/web-nikki/' },
  { name: 'アーカイブ', url: 'https://geeknees.github.io/web-nikki/archive/' }
])
assert.equal(breadcrumb['@type'], 'BreadcrumbList')
assert.equal(Array.isArray(breadcrumb.itemListElement), true)
assert.equal((breadcrumb.itemListElement as unknown[]).length, 2)

const samplePosts = {
  ja: [
    {
      title: 'テスト記事',
      description: '記事の概要です。',
      pubDate: new Date('2026-03-05T00:00:00.000Z'),
      url: 'https://geeknees.github.io/web-nikki/posts/2026-03-05/',
      categories: ['AIとインターネット'],
      keywords: ['SNS', 'AI'],
      body: 'import Foo from "./foo"\n\n本文テキストです。'
    }
  ],
  en: [],
  zh: []
}
const llmsTxt = buildLlmsTxt({
  author: 'geeknees',
  siteUrl: 'https://geeknees.github.io/',
  socials: [{ name: 'github', href: 'https://github.com/geeknees' }],
  postsByLanguage: samplePosts
})
assert.match(llmsTxt, /^# Web日記（web-nikki）/m)
assert.match(llmsTxt, /https:\/\/geeknees\.github\.io\/web-nikki\/llms-full\.txt/)
assert.match(llmsTxt, /\[テスト記事\]\(https:\/\/geeknees\.github\.io\/web-nikki\/posts\/2026-03-05\/\)/)

const llmsFullTxt = buildLlmsFullTxt({
  author: 'geeknees',
  siteUrl: 'https://geeknees.github.io/',
  postsByLanguage: samplePosts
})
assert.match(llmsFullTxt, /^## テスト記事/m)
assert.match(llmsFullTxt, /本文テキストです。/)
assert.doesNotMatch(llmsFullTxt, /^import Foo/m)

console.log('unit: seo helpers passed')
