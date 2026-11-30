import { CommunityLinkSchema } from '#database/schema'
import type { TargetRole } from '#publishing/announcement_rules'

/**
 * A SIGRAK community link (D-502): the main SIGRAK channel, a WhatsApp
 * group per region or role, or another https link. Empty
 * `audienceRoles` means every role; a null `regionId` every region.
 * Rules: app/early_access/community_links.ts.
 */
export default class CommunityLink extends CommunityLinkSchema {
  declare audienceRoles: TargetRole[]
}
