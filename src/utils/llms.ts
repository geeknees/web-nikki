// ABOUTME: Generates llmstxt.org-compliant llms.txt and llms-full.txt text indexes for AI crawlers.
// ABOUTME: Keeps machine-readable site overview, taxonomy, and full post bodies synced with content collections.

import {
  DEFAULT_LANGUAGE,
  SITE_LANGUAGES,
  getLocalizedPath,
  getPostPath,
  withBasePath,
  type SiteLanguage
} from '../i18n.ts'
import { formatDate } from './date.ts'

export type LlmsPostRecord = {
  title: string
  description: string
  pubDate: Date
  url: string
  categories: string[]
  keywords: string[]
  body?: string
}

export type LlmsBuildInput = {
  author: string
  siteUrl: string
  socials: Array<{ name: string; href: string }>
  postsByLanguage: Record<SiteLanguage, LlmsPostRecord[]>
}

function formatIsoDate(date: Date) {
  return formatDate(date)
}

function cleanMarkdownForLlm(markdown: string) {
  return markdown
    .replace(/^import\s+.*$/gm, '')
    .replace(/^export\s+.*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function buildLlmsTxt({
  author,
  siteUrl,
  socials,
  postsByLanguage
}: LlmsBuildInput) {
  const defaultConfig = SITE_LANGUAGES[DEFAULT_LANGUAGE]
  const languages = Object.keys(SITE_LANGUAGES) as SiteLanguage[]
  const externalProfiles = socials
    .filter((social) => /^https?:\/\//.test(social.href))
    .map((social) => `- ${social.name}: ${social.href}`)

  const lines: string[] = [
    `# ${defaultConfig.title}`,
    '',
    `> ${defaultConfig.desc} Multilingual personal blog by ${author} covering software engineering, Ruby/RubyKaigi, AI, product management, education, and everyday life in Japanese (default), English, and Chinese.`,
    '',
    '## Author & Site Info',
    '',
    `- Author: ${author}`,
    `- Canonical Site: ${new URL(withBasePath('/'), siteUrl).toString()}`,
    `- Sitemap: ${new URL(withBasePath('/sitemap.xml'), siteUrl).toString()}`,
    `- Full-text Index: ${new URL(withBasePath('/llms-full.txt'), siteUrl).toString()}`,
    ...externalProfiles,
    '',
    '## Site Sections & Feeds',
    '',
    ...languages.flatMap((language) => {
      const cfg = SITE_LANGUAGES[language]
      const homeUrl = new URL(getLocalizedPath('/', language), siteUrl).toString()
      const archiveUrl = new URL(getLocalizedPath('/archive/', language), siteUrl).toString()
      const categoriesUrl = new URL(getLocalizedPath('/categories/', language), siteUrl).toString()
      const feedPath = language === DEFAULT_LANGUAGE ? withBasePath('/atom.xml') : withBasePath(`/${language}/atom.xml`)
      const feedUrl = new URL(feedPath, siteUrl).toString()
      return [
        `- [${cfg.label} Home](${homeUrl}): ${cfg.desc}`,
        `- [${cfg.label} Archive](${archiveUrl}) | [Categories](${categoriesUrl}) | [Atom Feed](${feedUrl})`
      ]
    }),
    ''
  ]

  for (const language of languages) {
    const cfg = SITE_LANGUAGES[language]
    const posts = postsByLanguage[language] ?? []
    lines.push(`## Posts (${cfg.label} / ${cfg.locale})`, '')
    for (const post of posts) {
      const metaParts = [formatIsoDate(post.pubDate)]
      if (post.categories.length > 0) {
        metaParts.push(post.categories.join(', '))
      }
      if (post.keywords.length > 0) {
        metaParts.push(`Keywords: ${post.keywords.slice(0, 5).join(', ')}`)
      }
      const descPart = post.description ? ` — ${post.description}` : ''
      lines.push(`- [${post.title}](${post.url}) (${metaParts.join(' | ')})${descPart}`)
    }
    lines.push('')
  }

  return `${lines.join('\n').trim()}\n`
}

export function buildLlmsFullTxt({
  author,
  siteUrl,
  postsByLanguage
}: Pick<LlmsBuildInput, 'author' | 'siteUrl' | 'postsByLanguage'>) {
  const defaultConfig = SITE_LANGUAGES[DEFAULT_LANGUAGE]
  const posts = postsByLanguage[DEFAULT_LANGUAGE] ?? []

  const lines: string[] = [
    `# ${defaultConfig.title} — Full Content Index`,
    '',
    `> Full-text Markdown archive of ${defaultConfig.title} by ${author} (${new URL(withBasePath('/'), siteUrl).toString()}). For multilingual URL index (Japanese, English, Chinese), see ${new URL(withBasePath('/llms.txt'), siteUrl).toString()}.`,
    ''
  ]

  for (const post of posts) {
    lines.push(`---`, '')
    lines.push(`## ${post.title}`, '')
    lines.push(`- URL: ${post.url}`)
    lines.push(`- Published: ${formatIsoDate(post.pubDate)}`)
    if (post.categories.length > 0) {
      lines.push(`- Categories: ${post.categories.join(', ')}`)
    }
    if (post.keywords.length > 0) {
      lines.push(`- Keywords: ${post.keywords.join(', ')}`)
    }
    if (post.description) {
      lines.push(`- Summary: ${post.description}`)
    }
    lines.push('')
    const body = cleanMarkdownForLlm(post.body ?? '')
    if (body) {
      lines.push(body, '')
    }
  }

  return `${lines.join('\n').trim()}\n`
}

export function toLlmsPostRecord(post: Post, siteUrl: string, description: string): LlmsPostRecord {
  return {
    title: post.data.title,
    description,
    pubDate: post.data.pubDate,
    url: new URL(getPostPath(post), siteUrl).toString(),
    categories: post.data.categories ?? [],
    keywords: post.data.keywords ?? [],
    body: post.body
  }
}
