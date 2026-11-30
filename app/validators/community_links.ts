import vine from '@vinejs/vine'
import { TARGET_ROLES } from '#publishing/announcement_rules'

/**
 * Konsol › Pengaturan › Tautan komunitas (D-502). Only https links: a
 * WhatsApp channel or group (`https://whatsapp.com/channel/…`,
 * `https://chat.whatsapp.com/…`) or any other https page.
 */
export const communityLinkValidator = vine.create({
  label: vine.string().trim().minLength(2).maxLength(100),
  url: vine
    .string()
    .trim()
    .maxLength(500)
    .url({ require_protocol: true, protocols: ['https'] }),
  audience_roles: vine.array(vine.enum(TARGET_ROLES)).maxLength(TARGET_ROLES.length).optional(),
  region_id: vine.number().withoutDecimals().positive().optional(),
  sort_order: vine.number().withoutDecimals().range([0, 9999]).optional(),
  active: vine.enum(['on'] as const).optional(),
})
