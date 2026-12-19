import type { SVGProps } from 'react'
import { cn } from '~/lib/utils'

/*
 * Hugeicons Pro under the owner's licence (D-402, D-434). Only the files
 * named here are bundled: each is a static `?raw` import, so the other
 * ~7,300 licensed SVGs never reach the build. Rounded Stroke is the
 * default style; Rounded Solid is for active and selected states only
 * (bottom nav, sidebar). Components never import the SVG files; they
 * use <Icon name="…" />.
 */
import calendarSvg from '~/icons/hugeicons/rounded-stroke/date-and-time/calendar-03.svg?raw'
import timetableSvg from '~/icons/hugeicons/rounded-stroke/date-and-time/time-schedule.svg?raw'
import schoolYearsSvg from '~/icons/hugeicons/rounded-stroke/date-and-time/calendar-04.svg?raw'
import todaySvg from '~/icons/hugeicons/rounded-stroke/home/home-01.svg?raw'
import homeSvg from '~/icons/hugeicons/rounded-stroke/dashboard/dashboard-square-01.svg?raw'
import chevronLeftSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-left-01-round.svg?raw'
import chevronRightSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-right-01-round.svg?raw'
import chevronDownSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-down-01-round.svg?raw'
import menuSvg from '~/icons/hugeicons/rounded-stroke/more-menu/menu-01.svg?raw'
import moreSvg from '~/icons/hugeicons/rounded-stroke/more-menu/more-horizontal.svg?raw'
import listSvg from '~/icons/hugeicons/rounded-stroke/edit-formatting/check-list.svg?raw'
import gridSvg from '~/icons/hugeicons/rounded-stroke/dashboard/dashboard-square-02.svg?raw'
import logoutSvg from '~/icons/hugeicons/rounded-stroke/login-logout/logout-03.svg?raw'
import successSvg from '~/icons/hugeicons/rounded-stroke/check-validation/checkmark-circle-02.svg?raw'
import errorSvg from '~/icons/hugeicons/rounded-stroke/alert-notification/alert-circle.svg?raw'
import infoSvg from '~/icons/hugeicons/rounded-stroke/alert-notification/information-circle.svg?raw'
import warningSvg from '~/icons/hugeicons/rounded-stroke/alert-notification/alert-02.svg?raw'
import loadingSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/circle-arrow-reload-01-round.svg?raw'
import closeSvg from '~/icons/hugeicons/rounded-stroke/add-remove-delete/cancel-01.svg?raw'
import eyeSvg from '~/icons/hugeicons/rounded-stroke/edit-formatting/view.svg?raw'
import eyeOffSvg from '~/icons/hugeicons/rounded-stroke/edit-formatting/view-off.svg?raw'
import labSvg from '~/icons/hugeicons/rounded-stroke/science-technology/test-tube.svg?raw'
import userSvg from '~/icons/hugeicons/rounded-stroke/users/user.svg?raw'
import usersSvg from '~/icons/hugeicons/rounded-stroke/users/user-group.svg?raw'
import teachersSvg from '~/icons/hugeicons/rounded-stroke/users/user-multiple.svg?raw'
import mailSvg from '~/icons/hugeicons/rounded-stroke/communications/mail-01.svg?raw'
import schoolSvg from '~/icons/hugeicons/rounded-stroke/education/school.svg?raw'
import classesSvg from '~/icons/hugeicons/rounded-stroke/education/desk.svg?raw'
import settingsSvg from '~/icons/hugeicons/rounded-stroke/settings/setting-01.svg?raw'
import switchSvg from '~/icons/hugeicons/rounded-stroke/users/user-switch.svg?raw'
import searchSvg from '~/icons/hugeicons/rounded-stroke/search/search.svg?raw'
import extracurricularSvg from '~/icons/hugeicons/rounded-stroke/award-reward/medal-01.svg?raw'
import packagesSvg from '~/icons/hugeicons/rounded-stroke/location-map/maps-location-01.svg?raw'
import proposalsSvg from '~/icons/hugeicons/rounded-stroke/note-task/note-edit.svg?raw'
import directorySvg from '~/icons/hugeicons/rounded-stroke/education/library.svg?raw'
import regionSvg from '~/icons/hugeicons/rounded-stroke/location-map/location-01.svg?raw'
import addSvg from '~/icons/hugeicons/rounded-stroke/add-remove-delete/add-01.svg?raw'
import deleteSvg from '~/icons/hugeicons/rounded-stroke/add-remove-delete/delete-02.svg?raw'
import undoSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-turn-backward-round.svg?raw'
import inboxSvg from '~/icons/hugeicons/rounded-stroke/communications/inbox.svg?raw'
import checkSvg from '~/icons/hugeicons/rounded-stroke/check-validation/tick-02.svg?raw'
import calendarSolidSvg from '~/icons/hugeicons/rounded-solid/date-and-time/calendar-03.svg?raw'
import timetableSolidSvg from '~/icons/hugeicons/rounded-solid/date-and-time/time-schedule.svg?raw'
import schoolYearsSolidSvg from '~/icons/hugeicons/rounded-solid/date-and-time/calendar-04.svg?raw'
import todaySolidSvg from '~/icons/hugeicons/rounded-solid/home/home-01.svg?raw'
import homeSolidSvg from '~/icons/hugeicons/rounded-solid/dashboard/dashboard-square-01.svg?raw'
import listSolidSvg from '~/icons/hugeicons/rounded-solid/edit-formatting/check-list.svg?raw'
import gridSolidSvg from '~/icons/hugeicons/rounded-solid/dashboard/dashboard-square-02.svg?raw'
import labSolidSvg from '~/icons/hugeicons/rounded-solid/science-technology/test-tube.svg?raw'
import userSolidSvg from '~/icons/hugeicons/rounded-solid/users/user.svg?raw'
import usersSolidSvg from '~/icons/hugeicons/rounded-solid/users/user-group.svg?raw'
import teachersSolidSvg from '~/icons/hugeicons/rounded-solid/users/user-multiple.svg?raw'
import schoolSolidSvg from '~/icons/hugeicons/rounded-solid/education/school.svg?raw'
import classesSolidSvg from '~/icons/hugeicons/rounded-solid/education/desk.svg?raw'
import settingsSolidSvg from '~/icons/hugeicons/rounded-solid/settings/setting-01.svg?raw'
import extracurricularSolidSvg from '~/icons/hugeicons/rounded-solid/award-reward/medal-01.svg?raw'
import packagesSolidSvg from '~/icons/hugeicons/rounded-solid/location-map/maps-location-01.svg?raw'
import proposalsSolidSvg from '~/icons/hugeicons/rounded-solid/note-task/note-edit.svg?raw'
import directorySolidSvg from '~/icons/hugeicons/rounded-solid/education/library.svg?raw'
import regionSolidSvg from '~/icons/hugeicons/rounded-solid/location-map/location-01.svg?raw'
import staffSvg from '~/icons/hugeicons/rounded-stroke/users/user-shield-01.svg?raw'
import staffSolidSvg from '~/icons/hugeicons/rounded-solid/users/user-shield-01.svg?raw'
import accessSvg from '~/icons/hugeicons/rounded-stroke/security/security-check.svg?raw'
import accessSolidSvg from '~/icons/hugeicons/rounded-solid/security/security-check.svg?raw'
import integrationsSvg from '~/icons/hugeicons/rounded-stroke/devices/electric-plugs.svg?raw'
import integrationsSolidSvg from '~/icons/hugeicons/rounded-solid/devices/electric-plugs.svg?raw'
import aiModelsSvg from '~/icons/hugeicons/rounded-stroke/education/brain.svg?raw'
import aiModelsSolidSvg from '~/icons/hugeicons/rounded-solid/education/brain.svg?raw'
import activitySvg from '~/icons/hugeicons/rounded-stroke/note-task/task-daily-01.svg?raw'
import activitySolidSvg from '~/icons/hugeicons/rounded-solid/note-task/task-daily-01.svg?raw'
import healthSvg from '~/icons/hugeicons/rounded-stroke/medical/cardiogram-01.svg?raw'
import healthSolidSvg from '~/icons/hugeicons/rounded-solid/medical/cardiogram-01.svg?raw'
import curriculumSvg from '~/icons/hugeicons/rounded-stroke/education/books-01.svg?raw'
import curriculumSolidSvg from '~/icons/hugeicons/rounded-solid/education/books-01.svg?raw'
import newsSvg from '~/icons/hugeicons/rounded-stroke/files-folders/news.svg?raw'
import newsSolidSvg from '~/icons/hugeicons/rounded-solid/files-folders/news.svg?raw'
import eventSvg from '~/icons/hugeicons/rounded-stroke/date-and-time/calendar-check-in-01.svg?raw'
import eventSolidSvg from '~/icons/hugeicons/rounded-solid/date-and-time/calendar-check-in-01.svg?raw'
import storySvg from '~/icons/hugeicons/rounded-stroke/education/book-open-01.svg?raw'
import storySolidSvg from '~/icons/hugeicons/rounded-solid/education/book-open-01.svg?raw'
import legalSvg from '~/icons/hugeicons/rounded-stroke/legal/legal-01.svg?raw'
import legalSolidSvg from '~/icons/hugeicons/rounded-solid/legal/legal-01.svg?raw'
import notificationSvg from '~/icons/hugeicons/rounded-stroke/alert-notification/notification-03.svg?raw'
import externalSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-up-right-01-round.svg?raw'
import helpSvg from '~/icons/hugeicons/rounded-stroke/alert-notification/help-circle.svg?raw'
import supportSvg from '~/icons/hugeicons/rounded-stroke/communications/customer-service.svg?raw'
import supportSolidSvg from '~/icons/hugeicons/rounded-solid/communications/customer-service.svg?raw'
import schoolViewSvg from '~/icons/hugeicons/rounded-stroke/users/user-full-view.svg?raw'
import schoolViewSolidSvg from '~/icons/hugeicons/rounded-solid/users/user-full-view.svg?raw'
import chevronUpSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-up-01-round.svg?raw'
import problemSvg from '~/icons/hugeicons/rounded-stroke/alert-notification/alert-diamond.svg?raw'
import problemSolidSvg from '~/icons/hugeicons/rounded-solid/alert-notification/alert-diamond.svg?raw'
import practiceSvg from '~/icons/hugeicons/rounded-stroke/education/idea.svg?raw'
import practiceSolidSvg from '~/icons/hugeicons/rounded-solid/education/idea.svg?raw'
import forumSvg from '~/icons/hugeicons/rounded-stroke/presentation/co-present.svg?raw'
import forumSolidSvg from '~/icons/hugeicons/rounded-solid/presentation/co-present.svg?raw'
import mergeSvg from '~/icons/hugeicons/rounded-stroke/git/git-merge.svg?raw'
import gitPullRequestSvg from '~/icons/hugeicons/rounded-stroke/git/git-pull-request.svg?raw'
import mapSvg from '~/icons/hugeicons/rounded-stroke/location-map/maps.svg?raw'
import mapSolidSvg from '~/icons/hugeicons/rounded-solid/location-map/maps.svg?raw'
import deviceSvg from '~/icons/hugeicons/rounded-stroke/devices/smart-phone-01.svg?raw'
import pauseSvg from '~/icons/hugeicons/rounded-stroke/media/pause.svg?raw'
import sparklesSvg from '~/icons/hugeicons/rounded-stroke/weather/sparkles.svg?raw'
import minusSvg from '~/icons/hugeicons/rounded-stroke/add-remove-delete/remove-01.svg?raw'
import unfoldSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/unfold-more-round.svg?raw'
import dragHandleSvg from '~/icons/hugeicons/rounded-stroke/edit-formatting/vertical-drag-drop.svg?raw'
import arrowUpSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-up-02-round.svg?raw'
import arrowDownSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-down-02-round.svg?raw'
import cloudUploadSvg from '~/icons/hugeicons/rounded-stroke/download-upload/cloud-upload.svg?raw'
import downloadSvg from '~/icons/hugeicons/rounded-stroke/download-upload/download-01.svg?raw'
import uploadSvg from '~/icons/hugeicons/rounded-stroke/download-upload/upload-01.svg?raw'
import offlineSvg from '~/icons/hugeicons/rounded-stroke/wifi-signal/wifi-off-02.svg?raw'
import callSvg from '~/icons/hugeicons/rounded-stroke/communications/call.svg?raw'
import keyboardSvg from '~/icons/hugeicons/rounded-stroke/devices/keyboard.svg?raw'
import chartUpSvg from '~/icons/hugeicons/rounded-stroke/business-and-finance/chart-increase.svg?raw'
// Public site (UX-12)
import arrowRightSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-right-02-round.svg?raw'
import printerSvg from '~/icons/hugeicons/rounded-stroke/devices/printer.svg?raw'
import keySvg from '~/icons/hugeicons/rounded-stroke/security/lock-key.svg?raw'
import chartSvg from '~/icons/hugeicons/rounded-stroke/business-and-finance/chart-line-data-01.svg?raw'
import gameSvg from '~/icons/hugeicons/rounded-stroke/game-sports/game-controller-03.svg?raw'
import morningSvg from '~/icons/hugeicons/rounded-stroke/weather/sun-03.svg?raw'
import afternoonSvg from '~/icons/hugeicons/rounded-stroke/weather/sunset.svg?raw'
import writeSvg from '~/icons/hugeicons/rounded-stroke/edit-formatting/quill-write-02.svg?raw'
import phoneSvg from '~/icons/hugeicons/rounded-stroke/devices/smart-phone-01.svg?raw'
import documentSvg from '~/icons/hugeicons/rounded-stroke/files-folders/file-02.svg?raw'
import doneSvg from '~/icons/hugeicons/rounded-stroke/note-task/task-done-01.svg?raw'
import graduationSvg from '~/icons/hugeicons/rounded-stroke/education/graduation-scroll.svg?raw'
import bookSvg from '~/icons/hugeicons/rounded-stroke/education/book-open-01.svg?raw'
import lockSvg from '~/icons/hugeicons/rounded-stroke/security/lock.svg?raw'
import globeSvg from '~/icons/hugeicons/rounded-stroke/education/global-education.svg?raw'
import ideaSvg from '~/icons/hugeicons/rounded-stroke/education/idea.svg?raw'
// App shell (UX-03)
import sidebarSvg from '~/icons/hugeicons/rounded-stroke/dashboard/sidebar-left.svg?raw'
// Data table (UX-05)
import filterSvg from '~/icons/hugeicons/rounded-stroke/filter-sorting/filter-horizontal.svg?raw'
import sortSvg from '~/icons/hugeicons/rounded-stroke/arrows-round/arrow-up-down-round.svg?raw'
import columnsSvg from '~/icons/hugeicons/rounded-stroke/layout-borders/layout-3-column.svg?raw'
import densitySvg from '~/icons/hugeicons/rounded-stroke/layout-borders/layout-3-row.svg?raw'
import pinSvg from '~/icons/hugeicons/rounded-stroke/location-map/pin.svg?raw'
import pinSolidSvg from '~/icons/hugeicons/rounded-solid/location-map/pin.svg?raw'
import bookmarkSvg from '~/icons/hugeicons/rounded-stroke/bookmark-favorite/bookmark-02.svg?raw'
import bookmarkSolidSvg from '~/icons/hugeicons/rounded-solid/bookmark-favorite/bookmark-02.svg?raw'
import starSvg from '~/icons/hugeicons/rounded-stroke/bookmark-favorite/star.svg?raw'
import starSolidSvg from '~/icons/hugeicons/rounded-solid/bookmark-favorite/star.svg?raw'
import editSvg from '~/icons/hugeicons/rounded-stroke/edit-formatting/edit-02.svg?raw'
import archiveSvg from '~/icons/hugeicons/rounded-stroke/files-folders/archive-02.svg?raw'
import toggleSvg from '~/icons/hugeicons/rounded-stroke/settings/toggle-on.svg?raw'
import toggleSolidSvg from '~/icons/hugeicons/rounded-solid/settings/toggle-on.svg?raw'
import emergencyOffSvg from '~/icons/hugeicons/rounded-stroke/image-camera-video/flash-off.svg?raw'
import copySvg from '~/icons/hugeicons/rounded-stroke/edit-formatting/copy-01.svg?raw'
import whatsappSvg from '~/icons/hugeicons/rounded-stroke/brand-logo/whatsapp.svg?raw'
import userAddSvg from '~/icons/hugeicons/rounded-stroke/users/user-add-01.svg?raw'

/** SIGRAK icon names → Rounded Stroke file. */
const strokeIcons = {
  'calendar': calendarSvg,
  'timetable': timetableSvg,
  'school-years': schoolYearsSvg,
  'today': todaySvg,
  'home': homeSvg,
  'chevron-left': chevronLeftSvg,
  'chevron-right': chevronRightSvg,
  'chevron-down': chevronDownSvg,
  'menu': menuSvg,
  'more': moreSvg,
  'list': listSvg,
  'grid': gridSvg,
  'logout': logoutSvg,
  'success': successSvg,
  'error': errorSvg,
  'info': infoSvg,
  'warning': warningSvg,
  'loading': loadingSvg,
  'close': closeSvg,
  'eye': eyeSvg,
  'eye-off': eyeOffSvg,
  'lab': labSvg,
  'user': userSvg,
  'users': usersSvg,
  'teachers': teachersSvg,
  'mail': mailSvg,
  'school': schoolSvg,
  'classes': classesSvg,
  'settings': settingsSvg,
  'switch': switchSvg,
  'search': searchSvg,
  'extracurricular': extracurricularSvg,
  'packages': packagesSvg,
  'proposals': proposalsSvg,
  'directory': directorySvg,
  'region': regionSvg,
  'add': addSvg,
  'delete': deleteSvg,
  'undo': undoSvg,
  'archive': archiveSvg,
  'inbox': inboxSvg,
  'check': checkSvg,
  'staff': staffSvg,
  'access': accessSvg,
  'integrations': integrationsSvg,
  'ai-models': aiModelsSvg,
  'activity': activitySvg,
  'health': healthSvg,
  'curriculum': curriculumSvg,
  'news': newsSvg,
  'event': eventSvg,
  'story': storySvg,
  'legal': legalSvg,
  'notification': notificationSvg,
  'external': externalSvg,
  'help': helpSvg,
  'support': supportSvg,
  'school-view': schoolViewSvg,
  'chevron-up': chevronUpSvg,
  'problem': problemSvg,
  'practice': practiceSvg,
  'forum': forumSvg,
  'merge': mergeSvg,
  'git-pull-request': gitPullRequestSvg,
  'map': mapSvg,
  'device': deviceSvg,
  'pause': pauseSvg,
  'sparkles': sparklesSvg,
  'minus': minusSvg,
  'unfold': unfoldSvg,
  'drag-handle': dragHandleSvg,
  'arrow-up': arrowUpSvg,
  'arrow-down': arrowDownSvg,
  'cloud-upload': cloudUploadSvg,
  'download': downloadSvg,
  'upload': uploadSvg,
  'offline': offlineSvg,
  'call': callSvg,
  'keyboard': keyboardSvg,
  'chart-up': chartUpSvg,
  'arrow-right': arrowRightSvg,
  'printer': printerSvg,
  'key': keySvg,
  'chart': chartSvg,
  'game': gameSvg,
  'morning': morningSvg,
  'afternoon': afternoonSvg,
  'write': writeSvg,
  'phone': phoneSvg,
  'document': documentSvg,
  'done': doneSvg,
  'graduation': graduationSvg,
  'book': bookSvg,
  'lock': lockSvg,
  'globe': globeSvg,
  'idea': ideaSvg,
  'sidebar': sidebarSvg,
  'filter': filterSvg,
  'sort': sortSvg,
  'columns': columnsSvg,
  'density': densitySvg,
  'pin': pinSvg,
  'bookmark': bookmarkSvg,
  'edit': editSvg,
  'toggle': toggleSvg,
  'emergency-off': emergencyOffSvg,
  'star': starSvg,
  'copy': copySvg,
  'whatsapp': whatsappSvg,
  'user-add': userAddSvg,
} as const

export type IconName = keyof typeof strokeIcons

export const iconNames = Object.keys(strokeIcons) as IconName[]

/** Rounded Solid twins, for the icons that can mark an active item. */
const solidIcons: Partial<Record<IconName, string>> = {
  'toggle': toggleSolidSvg,
  'calendar': calendarSolidSvg,
  'timetable': timetableSolidSvg,
  'school-years': schoolYearsSolidSvg,
  'today': todaySolidSvg,
  'home': homeSolidSvg,
  'list': listSolidSvg,
  'grid': gridSolidSvg,
  'lab': labSolidSvg,
  'user': userSolidSvg,
  'users': usersSolidSvg,
  'teachers': teachersSolidSvg,
  'school': schoolSolidSvg,
  'classes': classesSolidSvg,
  'settings': settingsSolidSvg,
  'extracurricular': extracurricularSolidSvg,
  'packages': packagesSolidSvg,
  'proposals': proposalsSolidSvg,
  'directory': directorySolidSvg,
  'region': regionSolidSvg,
  'map': mapSolidSvg,
  'staff': staffSolidSvg,
  'access': accessSolidSvg,
  'integrations': integrationsSolidSvg,
  'ai-models': aiModelsSolidSvg,
  'activity': activitySolidSvg,
  'health': healthSolidSvg,
  'curriculum': curriculumSolidSvg,
  'news': newsSolidSvg,
  'event': eventSolidSvg,
  'story': storySolidSvg,
  'legal': legalSolidSvg,
  'support': supportSolidSvg,
  'school-view': schoolViewSolidSvg,
  'problem': problemSolidSvg,
  'practice': practiceSolidSvg,
  'forum': forumSolidSvg,
  'pin': pinSolidSvg,
  'bookmark': bookmarkSolidSvg,
  'star': starSolidSvg,
}

type ParsedIcon = { viewBox: string; body: string }

const parsed = new Map<string, ParsedIcon>()

/**
 * The licensed files draw in #141B34; the colour becomes currentColor
 * so icons follow the text colour and the dark theme.
 */
function parse(raw: string): ParsedIcon {
  const cached = parsed.get(raw)
  if (cached) return cached
  const viewBox = /viewBox="([^"]+)"/.exec(raw)?.[1] ?? '0 0 24 24'
  const body = raw
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/#141B34/gi, 'currentColor')
    .trim()
  const icon = { viewBox, body }
  parsed.set(raw, icon)
  return icon
}

type IconProps = Omit<SVGProps<SVGSVGElement>, 'name' | 'dangerouslySetInnerHTML'> & {
  name: IconName
  /** Pixel size; 20 by default, 24 in the bottom nav (design system). */
  size?: number
  /** Rounded Solid, for an active or selected item (D-434). */
  active?: boolean
  /** Accessible label. Without it the icon is decorative (aria-hidden). */
  label?: string
}

export function Icon({ name, size = 20, active = false, label, className, ...props }: IconProps) {
  const raw = (active ? solidIcons[name] : undefined) ?? strokeIcons[name]
  const { viewBox, body } = parse(raw)

  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      data-icon={name}
      data-active={active || undefined}
      className={cn(
        'shrink-0',
        name === 'loading' && 'animate-spin motion-reduce:animate-none',
        className
      )}
      // The SVG bodies are the licensed files checked at import (no
      // scripts, handlers or links); see inertia/icons/hugeicons/README.md.
      dangerouslySetInnerHTML={{ __html: body }}
      {...props}
    />
  )
}
