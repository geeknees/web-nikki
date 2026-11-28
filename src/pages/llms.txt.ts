// ABOUTME: Serves the llmstxt.org-compliant site index at /web-nikki/llms.txt.
// ABOUTME: Exposes site overview, author links, feeds, and multilingual post listings to AI crawlers.

import type { APIContext } from 'astro'

import { SITE_LANGUAGES, type SiteLanguage } from '~/i18n'
import { THEME_CONFIG } from '~/theme.config'
import { getPostDescription, getPosts } from '~/utils'
import { buildLlmsTxt, toLlmsPostRecord, type LlmsPostRecord } from '~/utils/llms'

export async function GET(_context: APIContext) {
  const languages = Object.keys(SITE_LANGUAGES) as SiteLanguage[]
  const entries = await Promise.all(
    languages.map(async (language) => {
      const posts = await getPosts({ language })
      return [
        language,
        posts.map((post) =>
          toLlmsPostRecord(post, THEME_CONFIG.website, getPostDescription(post))
        )
      ] as const
    })
  )

  const postsByLanguage = Object.fromEntries(entries) as Record<
    SiteLanguage,
    LlmsPostRecord[]
  >

  const body = buildLlmsTxt({
    author: THEME_CONFIG.author,
    siteUrl: THEME_CONFIG.website,
    socials: THEME_CONFIG.socials,
    postsByLanguage
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8'
    }
  })
}
