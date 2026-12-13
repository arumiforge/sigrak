import { formatNumber } from '~/lib/format'
import { stepLabelsWith, type CountLevel, type CountSteps } from '~/components/maps/count_scale'

export {
  COUNT_BREAKS,
  COUNT_COLORS,
  SMALL_COUNT_LIMIT,
  countBreaks,
  countColors,
  countLimit,
  fillSteps,
  type CountLevel,
  type CountSteps,
} from '~/components/maps/count_scale'

/** Legend labels with Indonesian number formats (`1.000`); see `stepLabelsWith`. */
export function stepLabels(level: CountLevel, own: boolean, steps?: CountSteps | null) {
  return stepLabelsWith(formatNumber, level, own, steps)
}
