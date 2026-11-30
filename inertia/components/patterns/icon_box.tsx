import { Icon, type IconName } from '~/components/icon'
import {
  iconBoxSize,
  iconBoxTone,
  type IconBoxSize,
  type IconBoxTone,
} from '~/components/patterns/icon_box_tones'
import { cn } from '~/lib/utils'

/**
 * An icon in a soft box or circle (design system, Icon boxes; D-501).
 * Sizes `sm` 32, `md` 40, `lg` 48, `xl` 64 px; tones in
 * `icon_box_tones.ts`: neutral, primary, the status tones (only next to
 * the status text), the 8 category hues plus "Lainnya" (the same hue for
 * a category everywhere, D-503), brand and glass. Boxes for things and
 * actions, circles (`shape="circle"`) for people and steps.
 *
 * The icon is decorative when a text label sits next to it (the usual
 * case); give `label` only when the box stands alone.
 */
export function IconBox({
  icon,
  size = 'md',
  tone = 'neutral',
  shape = 'box',
  active = false,
  label,
  className,
}: {
  icon: IconName
  size?: IconBoxSize
  tone?: IconBoxTone
  shape?: 'box' | 'circle'
  /** Rounded Solid icon, for the selected item (D-434). */
  active?: boolean
  label?: string
  className?: string
}) {
  const box = iconBoxSize[size]
  return (
    <span
      data-slot="icon-box"
      data-tone={tone}
      data-size={size}
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        shape === 'circle' ? box.circle : box.box,
        iconBoxTone[tone],
        className
      )}
    >
      <Icon name={icon} size={box.icon} active={active} label={label} />
    </span>
  )
}
