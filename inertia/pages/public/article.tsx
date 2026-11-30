import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { HeroBackdrop } from '~/components/marketing/parts'
import { PublicHead } from '~/components/marketing/public_head'

type Props = {
  title: string
  description: string
  path: string
  back: { href: string; label: string }
  meta: string[]
  links: { href: string; label: string }[]
  /** Markdown rendered and sanitised on the server (app/publishing/markdown.ts). */
  html: string
}

/** One Kabar, Acara or Cerita Sekolah on sigrak.com (R2-05). */
export default function Article({ title, description, path, back, meta, links, html }: Props) {
  return (
    <>
      <PublicHead title={title} description={description} path={path} type="article" />
      <article className="relative isolate px-4 pt-8 pb-20 sm:px-6 sm:pt-12 lg:px-8">
        <HeroBackdrop className="h-80 opacity-60" />
        <div className="mx-auto max-w-3xl">
          <Link
            href={back.href}
            className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline"
          >
            <Icon name="chevron-left" size={16} />
            {back.label}
          </Link>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-balance break-words sm:text-4xl">
            {title}
          </h1>
          {meta.length > 0 && <p className="mt-3 text-muted-foreground">{meta.join(' · ')}</p>}
          {links.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-3">
              {links.map((link) => (
                <Button key={link.href} asChild variant="outline">
                  <a href={link.href} rel="noopener noreferrer">
                    {link.label}
                    <Icon name="external" size={16} />
                  </a>
                </Button>
              ))}
            </div>
          )}
          <div className="rich-text mt-8" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </article>
    </>
  )
}
