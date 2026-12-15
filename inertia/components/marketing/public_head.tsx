/* eslint-disable react/no-unknown-property -- `head-key` is Inertia's de-duplication key for <Head> children. */
import { Head, usePage } from '@inertiajs/react'
import { useSite } from '~/components/marketing/site'
import { pageTitle } from '~/lib/page_title'
import { consolePropsOf } from '~/lib/console_props'
import { useT } from '~/lib/i18n'

/**
 * Title, description, canonical URL and share preview tags of a public
 * page (docs/fondasi/web-baseline.md §10, sitemap.md "Share previews"),
 * rendered on the server so link previews in WhatsApp and search
 * results read them. `og:image` is the site's share image
 * (`brand.share_image`, by default public/og/sigrak.jpg) unless a
 * page passes its own `image` and `imageAlt`: the home, Fitur and Harga
 * pages use the Codex images of ai/prompts/005-bagikan-situs.md, the
 * role and level pages those of ai/prompts/011-bagikan-peran.md
 * (public/og/bagikan-*.jpg).
 */
export function PublicHead({
  title,
  description,
  path,
  type = 'website',
  image,
  imageAlt,
}: {
  title: string
  description: string
  /** Path on sigrak.com, e.g. "/harga". */
  path: string
  type?: 'website' | 'article'
  /** 1200 × 630 share image, a path on sigrak.com; default `brand.share_image`. */
  image?: string
  /** Description of `image`; the general share text when left out. */
  imageAlt?: string
}) {
  const site = useSite()
  const t = useT()
  const url = `${site.origin}${path}`
  const { environment } = consolePropsOf(usePage().props)
  const fullTitle = pageTitle(title, environment)
  const src = image ?? site.shareImage
  const imageUrl = /^https?:\/\//.test(src) ? src : `${site.origin}${src}`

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
      <meta head-key="og:image" property="og:image" content={imageUrl} />
      <meta head-key="og:image:width" property="og:image:width" content="1200" />
      <meta head-key="og:image:height" property="og:image:height" content="630" />
      <meta
        head-key="og:image:alt"
        property="og:image:alt"
        content={imageAlt ?? t('marketing.site.share_alt')}
      />
      <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta head-key="twitter:image" name="twitter:image" content={imageUrl} />
      <meta head-key="twitter:title" name="twitter:title" content={fullTitle} />
      <meta head-key="twitter:description" name="twitter:description" content={description} />
    </Head>
  )
}
