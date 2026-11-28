// ABOUTME: Serves the full-text Markdown index at /web-nikki/llms-full.txt.
// ABOUTME: Lets AI assistants and retrieval pipelines ingest all default-language articles in one fetch.

import type { APIContext } from 'astro'

import { DEFAULT_LANGUAGE, type SiteLanguage } from '~/i18n'
import { THEME_CONFIG } from '~/theme.config'
import { getPostDescription, getPosts } from '~/utils'
import {
  buildLlmsFullTxt,
  toLlmsPostRecord,
  type LlmsPostRecord
} from '~/utils/llms'

export async function GET(_context: APIContext) {
  const posts = await getPosts({ language: DEFAULT_LANGUAGE })
  const postsByLanguage = {
    ja: posts.map((post) =>
      toLlmsPostRecord(post, THEME_CONFIG.website, getPostDescription(post))
    ),
    en: [],
    zh: []
  } as Record<SiteLanguage, LlmsPostRecord[]>

  const body = buildLlmsFullTxt({
    author: THEME_CONFIG.author,
    siteUrl: THEME_CONFIG.website,
    postsByLanguage
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8'
    }
  })
}
