import smallRaw from '~/images/memuat/memuat-kecil.svg?raw'
import pageRaw from '~/images/memuat/memuat-halaman.svg?raw'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * SIGRAK's loaders (ai/prompts/003-memuat.md, Codex job J-03; styles in
 * inertia/css/memuat.css). Both SVGs are inlined, not `<img>`, so the CSS
 * can animate their parts; their faces are `currentColor`. The files are
 * Codex's checked deliveries (ai/tools/check_assets.py: no scripts,
 * handlers or links).
 */

// `size-full` lets the wrapper set the size: a button's own rule for its
// icons (`[&_svg:not([class*='size-'])]`) then leaves the SVG alone.
const smallSvg = smallRaw.replace('<svg ', '<svg class="size-full" ')
const pageSvg = pageRaw.replace('<svg ', '<svg class="size-full" ')

/**
 * The isometric cube: inside a button while it works ("Menyimpan…") and
 * next to inline text. Decorative: the text beside it says what happens.
 * Takes the colour of the text around it.
 */
export function LoaderSmall({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="loader"
      className={cn('loader-sm shrink-0', className)}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: smallSvg }}
    />
  )
}

/**
 * The isometric book with a pencil writing a line and a page turning: in
 * the middle of a panel while the AI writes a document or an export is
 * prepared. `label` names the task ("Sedang dibuat"); it is read out once
 * by screen readers (`role="status"`), the picture is decorative.
 */
export function PageLoader({
  label,
  size = 96,
  className,
}: {
  label?: string
  size?: number
  className?: string
}) {
  const t = useT()
  return (
    <div role="status" data-slot="page-loader" className={cn('flex justify-center', className)}>
      <span
        aria-hidden
        className="loader-page"
        style={{ width: size }}
        dangerouslySetInnerHTML={{ __html: pageSvg }}
      />
      <span className="sr-only">{label ?? t('common.status.loading')}</span>
    </div>
  )
}
