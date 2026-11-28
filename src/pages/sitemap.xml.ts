// ABOUTME: Generates a single XML sitemap with hreflang alternates for the GitHub Pages deployment under /web-nikki.
// ABOUTME: Avoids a sitemap index indirection so Search Console only needs to fetch one stable sitemap URL.

import type { APIContext } from 'astro'

import { getCategories, getPathFromCategory, getPosts } from '~/utils'
import { THEME_CONFIG } from '~/theme.config'
import {
  DEFAULT_LANGUAGE,
  getLocalizedPath,
  getPostPath,
  getPostTranslationKey,
  SITE_LANGUAGES,
  type SiteLanguage
} from '~/i18n'

type AlternateLink = {
  href: string
  hreflang: string
}

function getAbsoluteUrl(pathname: string) {
  return new URL(pathname, THEME_CONFIG.website).toString()
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function createAlternateXml(alternates?: AlternateLink[]) {
  if (!alternates || alternates.length === 0) return ''

  const defaultHref = alternates.find(
    (item) => item.hreflang === SITE_LANGUAGES[DEFAULT_LANGUAGE].locale
  )?.href
  const links = defaultHref
    ? [...alternates, { href: defaultHref, hreflang: 'x-default' }]
    : alternates

  return links
    .map(
      (link) =>
        `<xhtml:link rel="alternate" hreflang="${escapeXml(link.hreflang)}" href="${escapeXml(link.href)}"/>`
    )
    .join('')
}

function createSitemapEntry(
  url: string,
  lastModified?: Date,
  alternates?: AlternateLink[]
) {
  const lastmod = lastModified
    ? `<lastmod>${lastModified.toISOString()}</lastmod>`
    : ''
  const alternateLinks = createAlternateXml(alternates)

  return `<url><loc>${escapeXml(url)}</loc>${lastmod}${alternateLinks}</url>`
}

function getStaticPageAlternates(pathname: string, languages: SiteLanguage[]): AlternateLink[] {
  return languages.map((language) => ({
    href: getAbsoluteUrl(getLocalizedPath(pathname, language)),
    hreflang: SITE_LANGUAGES[language].locale
  }))
}

export async function GET(_context: APIContext) {
  const languages = Object.keys(SITE_LANGUAGES) as SiteLanguage[]
  const postsByLanguage = new Map<SiteLanguage, Post[]>()
  const categoriesByLanguage = new Map<SiteLanguage, Map<string, Post[]>>()

  await Promise.all(
    languages.map(async (language) => {
      postsByLanguage.set(language, await getPosts({ language }))
      categoriesByLanguage.set(language, await getCategories(language))
    })
  )

  const postAlternatesByKey = new Map<string, AlternateLink[]>()
  for (const language of languages) {
    const posts = postsByLanguage.get(language) ?? []
    for (const post of posts) {
      const key = getPostTranslationKey(post)
      const alternates = postAlternatesByKey.get(key) ?? []
      alternates.push({
        href: getAbsoluteUrl(getPostPath(post)),
        hreflang: SITE_LANGUAGES[language].locale
      })
      postAlternatesByKey.set(key, alternates)
    }
  }

  const staticPaths = ['/', '/archive/', '/categories/']
  const staticAlternates = new Map(
    staticPaths.map((pathname) => [
      pathname,
      getStaticPageAlternates(pathname, languages)
    ])
  )

  const entries: string[] = []
  for (const language of languages) {
    const posts = postsByLanguage.get(language) ?? []
    const categories = categoriesByLanguage.get(language) ?? new Map<string, Post[]>()

    for (const pathname of staticPaths) {
      entries.push(
        createSitemapEntry(
          getAbsoluteUrl(getLocalizedPath(pathname, language)),
          undefined,
          staticAlternates.get(pathname)
        )
      )
    }

    for (const category of categories.keys()) {
      entries.push(
        createSitemapEntry(
          getAbsoluteUrl(
            getLocalizedPath(
              `/categories/${getPathFromCategory(
                category,
                THEME_CONFIG.category_map
              )}/`,
              language
            )
          )
        )
      )
    }

    for (const post of posts) {
      entries.push(
        createSitemapEntry(
          getAbsoluteUrl(getPostPath(post)),
          post.data.pubDate,
          postAlternatesByKey.get(getPostTranslationKey(post))
        )
      )
    }
  }

  const body =
    '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
    entries.join('') +
    '</urlset>'

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8'
    }
  })
}
