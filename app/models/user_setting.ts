import { UserSettingSchema } from '#database/schema'

/**
 * Display settings of one school user or one staff member (Akun >
 * Tampilan, D-285, D-503); app/accounts/display_settings.ts reads and
 * writes them.
 */
export default class UserSetting extends UserSettingSchema {}
