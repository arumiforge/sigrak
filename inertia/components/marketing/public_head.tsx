/* eslint-disable react/no-unknown-property -- `head-key` is Inertia's de-duplication key for <Head> children. */
import { Head } from '@inertiajs/react'
import { useSite } from '~/components/marketing/site'
import { pageTitle } from '~/lib/page_title'

/**
 * Title, description, canonical URL and share preview tags of a public
 * page (docs/fondasi/web-baseline.md §10, sitemap.md "Share previews"),
 * rendered on the server so link previews in WhatsApp and search
 * results read them. The 1200 × 630 share images are Codex briefs
 * (ai/prompts/005-…); `og:image` joins when they are installed.
 */
export function PublicHead({
  title,
  description,
  path,
  type = 'website',
}: {
  title: string
  description: string
  /** Path on sigrak.com, e.g. "/harga". */
  path: string
  type?: 'website' | 'article'
}) {
  const site = useSite()
  const url = `${site.origin}${path}`
  const fullTitle = pageTitle(title)

  return (
    <Head title={title}>
      <meta head-key="description" name="description" content={description} />
      <link head-key="canonical" rel="canonical" href={url} />
      <meta head-key="og:type" property="og:type" content={type} />
      <meta head-key="og:site_name" property="og:site_name" content="SIGRAK" />
      <meta head-key="og:locale" property="og:locale" content="id_ID" />
      <meta head-key="og:title" property="og:title" content={fullTitle} />
      <meta head-key="og:description" property="og:description" content={description} />
      <meta head-key="og:url" property="og:url" content={url} />
      <meta head-key="twitter:card" name="twitter:card" content="summary" />
      <meta head-key="twitter:title" name="twitter:title" content={fullTitle} />
      <meta head-key="twitter:description" name="twitter:description" content={description} />
    </Head>
  )
}
