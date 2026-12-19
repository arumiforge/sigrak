import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { toast } from 'sonner'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'

/**
 * Copies `text` to the clipboard (feedback tier 1: the button itself
 * says "Tersalin" for 2 s and a polite live region announces it, no
 * toast). Without the Clipboard API (an older WebView, a page not on
 * HTTPS) it falls back to a selected hidden textarea; when both fail, a
 * toast asks the person to select the text themselves, which stays on
 * the page next to the button.
 */
export function CopyButton({
  text,
  label,
  ariaLabel,
  variant = 'outline',
  size,
  className,
}: {
  text: string
  label: string
  /** Fuller name when several copy buttons sit together ("Salin tautan untuk Rina"). */
  ariaLabel?: string
  variant?: ComponentProps<typeof Button>['variant']
  size?: ComponentProps<typeof Button>['size']
  className?: string
}) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    const done = await copyText(text)
    if (!done) {
      toast.error(t('accounts.copy.failed'))
      return
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        aria-label={ariaLabel}
        onClick={copy}
      >
        <Icon name={copied ? 'check' : 'copy'} />
        {copied ? t('accounts.copy.copied') : label}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? t('accounts.copy.copied_announce') : ''}
      </span>
    </>
  )
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return legacyCopy(text)
  }
}

/** The pre-Clipboard-API path: select a hidden textarea and copy it. */
function legacyCopy(text: string): boolean {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let done = false
  try {
    done = document.execCommand('copy')
  } catch {
    done = false
  }
  area.remove()
  return done
}
