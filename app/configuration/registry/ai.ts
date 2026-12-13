import aiConfig from '#config/ai'
import type { SettingEntry } from '../types.js'

/**
 * The AI model per purpose (group `system`; D-117, D-315, D-482):
 * `ai.purpose.<purpose>.models`, the active model first and then the
 * fallbacks the gateway tries on `model_unavailable`. One entry per
 * purpose of config/ai.ts, whose starting value is the default. No
 * maximum count (D-572); only the type is checked (D-559).
 */
export function purposeModelsKey(purpose: string) {
  return `ai.purpose.${purpose}.models`
}

export const aiEntries: SettingEntry[] = Object.entries(aiConfig.purposes).map(
  ([purpose, starting]): SettingEntry => ({
    key: purposeModelsKey(purpose),
    type: { kind: 'non_empty_list', of: { kind: 'text' } },
    default: () => [...starting.models],
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'ai_models.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'system',
  })
)
