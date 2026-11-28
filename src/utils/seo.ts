// ABOUTME: SEO helpers for canonical URLs and structured data emitted by the Astro layouts.
// ABOUTME: Keeps indexing signals consistent across homepage, archive pages, and individual posts.

import {
  DEFAULT_LANGUAGE,
  SITE_LANGUAGES,
  getLocalizedPath,
  type SiteLanguage
} from '../i18n.ts'

type StructuredDataValue =
  | string
  | number
  | boolean
  | null
  | StructuredData
  | StructuredDataValue[]

type StructuredData = {
  [key: string]: StructuredDataValue
}

export type BreadcrumbItem = {
  name: string
  url: string
}

type AuthorInput = {
  name: string
  url?: string
  sameAs?: string[]
}

type WebSiteStructuredDataInput = {
  author: string | AuthorInput
  canonical: string
  description: string
  inLanguage: string
  searchUrl?: string
  siteLanguages?: string[]
  title: string
}

type ArticleStructuredDataInput = WebSiteStructuredDataInput & {
  categories?: string[]
  imageUrl: string
  keywords?: string[]
  publishedTime: Date
  siteTitle?: string
  siteUrl?: string
  wordCount?: number
}

export function normalizeCanonicalUrl(url: URL) {
  const canonical = new URL(url.toString())

  if (!canonical.pathname.endsWith('/')) {
    canonical.pathname = `${canonical.pathname}/`
  }

  canonical.hash = ''

  return canonical.toString()
}

export function toOpenGraphLocale(locale: string) {
  const [language, region] = locale.split('-')
  return region ? `${language.toLowerCase()}_${region.toUpperCase()}` : language.toLowerCase()
}

export function getPageAlternates(pathname: string, siteUrl: string) {
  const languages = Object.keys(SITE_LANGUAGES) as SiteLanguage[]
  return languages.map((language) => ({
    href: new URL(getLocalizedPath(pathname, language), siteUrl).toString(),
    hreflang: SITE_LANGUAGES[language].locale
  }))
}

export function getDefaultAlternateHref(
  alternates: Array<{ href: string; hreflang: string }>
) {
  return alternates.find(
    (alternate) => alternate.hreflang === SITE_LANGUAGES[DEFAULT_LANGUAGE].locale
  )?.href
}

export function estimateWordCount(markdown: string) {
  const plainText = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!plainText) return 0

  const cjkChars = plainText.match(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/g)?.length ?? 0
  const latinWords = plainText
    .replace(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length

  return cjkChars + latinWords
}

function buildPersonEntity(author: string | AuthorInput): StructuredData {
  if (typeof author === 'string') {
    return {
      '@type': 'Person',
      name: author
    }
  }

  return {
    '@type': 'Person',
    name: author.name,
    ...(author.url ? { url: author.url } : {}),
    ...(author.sameAs?.length ? { sameAs: author.sameAs } : {})
  }
}

export function createWebSiteStructuredData({
  author,
  canonical,
  description,
  inLanguage,
  searchUrl,
  siteLanguages,
  title
}: WebSiteStructuredDataInput): StructuredData {
  const person = buildPersonEntity(author)

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    author: person,
    description,
    inLanguage: siteLanguages?.length ? siteLanguages : inLanguage,
    name: title,
    ...(searchUrl
      ? {
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${searchUrl}?q={search_term_string}`
            },
            'query-input': 'required name=search_term_string'
          }
        }
      : {}),
    url: canonical
  }
}

export function createArticleStructuredData({
  author,
  canonical,
  categories,
  description,
  imageUrl,
  inLanguage,
  keywords,
  publishedTime,
  siteTitle,
  siteUrl,
  title,
  wordCount
}: ArticleStructuredDataInput): StructuredData {
  const person = buildPersonEntity(author)

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    author: person,
    publisher: person,
    datePublished: publishedTime.toISOString(),
    description,
    headline: title,
    image: imageUrl,
    inLanguage,
    ...(categories?.length ? { articleSection: categories } : {}),
    ...(keywords?.length ? { keywords: keywords.join(', ') } : {}),
    ...(wordCount && wordCount > 0 ? { wordCount } : {}),
    ...(siteUrl
      ? {
          isPartOf: {
            '@type': 'WebSite',
            ...(siteTitle ? { name: siteTitle } : {}),
            url: siteUrl
          }
        }
      : {}),
    mainEntityOfPage: canonical,
    url: canonical
  }
}

export function createBreadcrumbStructuredData(
  items: BreadcrumbItem[]
): StructuredData {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  }
}

