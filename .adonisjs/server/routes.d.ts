import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'admin.school_directory.index': { paramsTuple?: []; params?: {} }
    'admin.school_directory.show': { paramsTuple: [ParamValue]; params: {'npsn': ParamValue} }
    'admin.region_changes.index': { paramsTuple?: []; params?: {} }
    'admin.region_changes.accept': { paramsTuple: [ParamValue]; params: {'review': ParamValue} }
    'admin.region_changes.reject': { paramsTuple: [ParamValue]; params: {'review': ParamValue} }
    'admin.integrations.show': { paramsTuple?: []; params?: {} }
    'admin.integrations.mail': { paramsTuple?: []; params?: {} }
    'admin.integrations.mail_test': { paramsTuple?: []; params?: {} }
    'admin.integrations.chatbot': { paramsTuple?: []; params?: {} }
    'admin.integrations.chatbot_key': { paramsTuple?: []; params?: {} }
    'admin.integrations.chatbot_key_remove': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.integrations.storage': { paramsTuple?: []; params?: {} }
    'admin.integrations.turnstile': { paramsTuple?: []; params?: {} }
    'admin.integrations.team_key': { paramsTuple?: []; params?: {} }
    'admin.integrations.team_key_remove': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.integrations.team_key_test': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.integrations.clear': { paramsTuple: [ParamValue]; params: {'integration': ParamValue} }
    'admin.ai_models.index': { paramsTuple?: []; params?: {} }
    'admin.ai_models.update': { paramsTuple: [ParamValue]; params: {'purpose': ParamValue} }
    'admin.ai_models.reset': { paramsTuple: [ParamValue]; params: {'purpose': ParamValue} }
    'admin.ai_models.test': { paramsTuple: [ParamValue]; params: {'purpose': ParamValue} }
    'admin.area_proposals.index': { paramsTuple?: []; params?: {} }
    'admin.area_proposals.store': { paramsTuple?: []; params?: {} }
    'admin.area_proposals.approve': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.area_proposals.return': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.area_proposals.reject': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.area_proposals.resubmit': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.area_proposals.withdraw': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.calendar_console.index': { paramsTuple?: []; params?: {} }
    'admin.calendar_console.import': { paramsTuple?: []; params?: {} }
    'admin.calendar_console.activate': { paramsTuple: [ParamValue]; params: {'package': ParamValue} }
    'admin.system_health.index': { paramsTuple?: []; params?: {} }
    'admin.system_health.retry': { paramsTuple: [ParamValue,ParamValue]; params: {'queue': ParamValue,'job': ParamValue} }
    'admin.system_health.remove': { paramsTuple: [ParamValue,ParamValue]; params: {'queue': ParamValue,'job': ParamValue} }
    'admin.curriculum.index': { paramsTuple?: []; params?: {} }
    'admin.curriculum.show': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.compare': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.impact': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.sign_off': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.withdraw': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.publish': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.rollback': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.help_requests.index': { paramsTuple?: []; params?: {} }
    'admin.help_requests.show': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.reply': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.note': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.status': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.assign': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.to_problem': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.support_sessions.start': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.support_sessions.show': { paramsTuple?: []; params?: {} }
    'admin.support_sessions.end': { paramsTuple?: []; params?: {} }
    'admin.support_sessions.index': { paramsTuple?: []; params?: {} }
    'admin.problems.index': { paramsTuple?: []; params?: {} }
    'admin.problems.store': { paramsTuple?: []; params?: {} }
    'admin.problems.show': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.problems.update': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.problems.move': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.problems.merge': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.problems.analyse': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.good_practices.index': { paramsTuple?: []; params?: {} }
    'admin.good_practices.store': { paramsTuple?: []; params?: {} }
    'admin.good_practices.update': { paramsTuple: [ParamValue]; params: {'practice': ParamValue} }
    'admin.good_practices.destroy': { paramsTuple: [ParamValue]; params: {'practice': ParamValue} }
    'admin.forum.index': { paramsTuple?: []; params?: {} }
    'admin.forum.store': { paramsTuple?: []; params?: {} }
    'admin.forum.show': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.update': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.agenda_add': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.agenda_remove': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.agenda_move': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.decide': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.held': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.files.download': { paramsTuple?: []; params?: {} }
    'admin.map_trial.index': { paramsTuple?: []; params?: {} }
    'admin.map_trial.tiles': { paramsTuple: [ParamValue]; params: {'file': ParamValue} }
    'admin.map_trial.regions': { paramsTuple?: []; params?: {} }
    'admin.announcements.index': { paramsTuple?: []; params?: {} }
    'admin.announcements.create': { paramsTuple?: []; params?: {} }
    'admin.announcements.target_options': { paramsTuple?: []; params?: {} }
    'admin.announcements.store': { paramsTuple?: []; params?: {} }
    'admin.announcements.destroy_drafts': { paramsTuple?: []; params?: {} }
    'admin.announcements.edit': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.announcements.update': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.announcements.unpublish': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.announcements.destroy': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.events.index': { paramsTuple?: []; params?: {} }
    'admin.events.create': { paramsTuple?: []; params?: {} }
    'admin.events.archived': { paramsTuple?: []; params?: {} }
    'admin.events.store': { paramsTuple?: []; params?: {} }
    'admin.events.archive': { paramsTuple?: []; params?: {} }
    'admin.events.restore': { paramsTuple?: []; params?: {} }
    'admin.events.edit': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.events.update': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.events.unpublish': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.events.destroy': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.stories.index': { paramsTuple?: []; params?: {} }
    'admin.stories.create': { paramsTuple?: []; params?: {} }
    'admin.stories.archived': { paramsTuple?: []; params?: {} }
    'admin.stories.store': { paramsTuple?: []; params?: {} }
    'admin.stories.archive': { paramsTuple?: []; params?: {} }
    'admin.stories.restore': { paramsTuple?: []; params?: {} }
    'admin.stories.edit': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.stories.update': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.stories.unpublish': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.stories.destroy': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.legal.index': { paramsTuple?: []; params?: {} }
    'admin.legal.start': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.legal.edit': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.legal.update': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.legal.publish': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.legal.destroy': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.contact_messages.index': { paramsTuple?: []; params?: {} }
    'admin.contact_messages.show': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.contact_messages.answer': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.contact_messages.reopen': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.contact_messages.destroy': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.schools.index': { paramsTuple?: []; params?: {} }
    'admin.schools.show': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.invite': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.invite_whatsapp': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.create_account': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.usernames': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.resend': { paramsTuple: [ParamValue,ParamValue]; params: {'school': ParamValue,'invitation': ParamValue} }
    'admin.schools.cancel': { paramsTuple: [ParamValue,ParamValue]; params: {'school': ParamValue,'invitation': ParamValue} }
    'admin.schools.give_role': { paramsTuple: [ParamValue,ParamValue]; params: {'school': ParamValue,'membership': ParamValue} }
    'admin.schools.remove_role': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'school': ParamValue,'membership': ParamValue,'peran': ParamValue} }
    'admin.schools.trial': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.beta': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.users.trial': { paramsTuple: [ParamValue]; params: {'user': ParamValue} }
    'admin.users.beta': { paramsTuple: [ParamValue]; params: {'user': ParamValue} }
    'admin.users.reset_password': { paramsTuple: [ParamValue]; params: {'user': ParamValue} }
    'admin.ip_allowlist.index': { paramsTuple?: []; params?: {} }
    'admin.ip_allowlist.store': { paramsTuple?: []; params?: {} }
    'admin.ip_allowlist.remove': { paramsTuple: [ParamValue]; params: {'entry': ParamValue} }
    'admin.settings.show': { paramsTuple?: []; params?: {} }
    'admin.settings.update': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.summary': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.confirm': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.cancel': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.history': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.restore_version': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.setting_changes.restore_request': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.setting_packages.index': { paramsTuple?: []; params?: {} }
    'admin.setting_packages.export': { paramsTuple?: []; params?: {} }
    'admin.setting_packages.import': { paramsTuple?: []; params?: {} }
    'admin.approvals.index': { paramsTuple?: []; params?: {} }
    'admin.approvals.approve': { paramsTuple?: []; params?: {} }
    'admin.approvals.reject': { paramsTuple?: []; params?: {} }
    'admin.approvals.show': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.approvals.withdraw': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.console.texts.index': { paramsTuple?: []; params?: {} }
    'admin.console.texts.store': { paramsTuple?: []; params?: {} }
    'admin.console.texts.check': { paramsTuple?: []; params?: {} }
    'admin.console.texts.preview': { paramsTuple?: []; params?: {} }
    'admin.console.texts.end_preview': { paramsTuple?: []; params?: {} }
    'admin.console.templates.index': { paramsTuple?: []; params?: {} }
    'admin.console.templates.store': { paramsTuple?: []; params?: {} }
    'admin.console.templates.check': { paramsTuple?: []; params?: {} }
    'admin.console.templates.preview': { paramsTuple?: []; params?: {} }
    'admin.console.templates.show': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.console.features.index': { paramsTuple?: []; params?: {} }
    'admin.console.features.search_regions': { paramsTuple?: []; params?: {} }
    'admin.console.features.search_schools': { paramsTuple?: []; params?: {} }
    'admin.console.features.show': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.console.features.update': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.console.features.count': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.console.features.emergency': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.console.site.update': { paramsTuple?: []; params?: {} }
    'admin.staff.index': { paramsTuple?: []; params?: {} }
    'admin.staff.store': { paramsTuple?: []; params?: {} }
    'admin.staff.scope_options': { paramsTuple?: []; params?: {} }
    'admin.staff.show': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.staff.grant': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.staff.scope': { paramsTuple: [ParamValue,ParamValue]; params: {'staff': ParamValue,'role': ParamValue} }
    'admin.staff.revoke': { paramsTuple: [ParamValue,ParamValue]; params: {'staff': ParamValue,'role': ParamValue} }
    'admin.staff.disable': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.staff.enable': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.staff.resend_link': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.activity_log.index': { paramsTuple?: []; params?: {} }
    'admin.activity_log.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.access_matrix.index': { paramsTuple?: []; params?: {} }
    'admin.access_matrix.update': { paramsTuple?: []; params?: {} }
    'admin.access_matrix.reset': { paramsTuple?: []; params?: {} }
    'admin.staff_password.edit': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'admin.staff_password.update': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'admin.two_factor.challenge': { paramsTuple?: []; params?: {} }
    'admin.two_factor.verify': { paramsTuple?: []; params?: {} }
    'admin.account.show': { paramsTuple?: []; params?: {} }
    'admin.account.display': { paramsTuple?: []; params?: {} }
    'admin.account.display.sidebar': { paramsTuple?: []; params?: {} }
    'admin.console.favorites.update': { paramsTuple?: []; params?: {} }
    'admin.console.context.update': { paramsTuple?: []; params?: {} }
    'admin.two_factor.edit': { paramsTuple?: []; params?: {} }
    'admin.two_factor.confirm': { paramsTuple?: []; params?: {} }
    'admin.two_factor.disable': { paramsTuple?: []; params?: {} }
    'admin.two_factor.reset': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.early_access.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.store': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.regions': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.revoke': { paramsTuple: [ParamValue]; params: {'invitation': ParamValue} }
    'admin.early_access.show': { paramsTuple: [ParamValue]; params: {'application': ParamValue} }
    'admin.early_access.approve': { paramsTuple: [ParamValue]; params: {'application': ParamValue} }
    'admin.early_access.decline': { paramsTuple: [ParamValue]; params: {'application': ParamValue} }
    'admin.early_access.community_links.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.community_links.store': { paramsTuple?: []; params?: {} }
    'admin.early_access.community_links.regions': { paramsTuple?: []; params?: {} }
    'admin.early_access.community_links.update': { paramsTuple: [ParamValue]; params: {'link': ParamValue} }
    'admin.early_access.community_links.destroy': { paramsTuple: [ParamValue]; params: {'link': ParamValue} }
    'admin.search': { paramsTuple?: []; params?: {} }
    'admin.console.context.search': { paramsTuple?: []; params?: {} }
    'admin.recent_items.index': { paramsTuple?: []; params?: {} }
    'admin.recent_items.store': { paramsTuple?: []; params?: {} }
    'admin.recent_items.clear': { paramsTuple?: []; params?: {} }
    'admin.table_views.index': { paramsTuple?: []; params?: {} }
    'admin.table_views.store': { paramsTuple?: []; params?: {} }
    'admin.table_views.update': { paramsTuple: [ParamValue]; params: {'view': ParamValue} }
    'admin.table_views.destroy': { paramsTuple: [ParamValue]; params: {'view': ParamValue} }
    'admin.login': { paramsTuple?: []; params?: {} }
    'admin.login.store': { paramsTuple?: []; params?: {} }
    'admin.home': { paramsTuple?: []; params?: {} }
    'admin.logout': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.index': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.store': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.propose': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.hide': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.extracurriculars.unhide': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.extracurriculars.retire': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.layer_packages.index': { paramsTuple?: []; params?: {} }
    'app.layer_packages.follow': { paramsTuple: [ParamValue]; params: {'package': ParamValue} }
    'app.layer_packages.unfollow': { paramsTuple: [ParamValue]; params: {'package': ParamValue} }
    'app.layer_notices.read': { paramsTuple: [ParamValue]; params: {'notice': ParamValue} }
    'app.layer_proposals.index': { paramsTuple?: []; params?: {} }
    'app.layer_proposals.approve': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'app.layer_proposals.reject': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'app.layer_proposals.withdraw': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'app.academic_years.index': { paramsTuple?: []; params?: {} }
    'app.academic_years.store': { paramsTuple?: []; params?: {} }
    'app.academic_years.edit': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.academic_years.update': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.academic_years.destroy': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.academic_years.copy_classes': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.classes.index': { paramsTuple?: []; params?: {} }
    'app.classes.store': { paramsTuple?: []; params?: {} }
    'app.classes.show': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.classes.update': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.classes.destroy': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.classes.assign': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.index': { paramsTuple?: []; params?: {} }
    'app.timetable.compose': { paramsTuple?: []; params?: {} }
    'app.timetable.settings': { paramsTuple?: []; params?: {} }
    'app.timetable.drafts.store': { paramsTuple?: []; params?: {} }
    'app.timetable.drafts.show': { paramsTuple: [ParamValue]; params: {'draft': ParamValue} }
    'app.timetable.drafts.reshuffle': { paramsTuple: [ParamValue]; params: {'draft': ParamValue} }
    'app.timetable.drafts.save': { paramsTuple: [ParamValue]; params: {'draft': ParamValue} }
    'app.timetable.class.show': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.class.store': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.class.update': { paramsTuple: [ParamValue,ParamValue]; params: {'class': ParamValue,'slot': ParamValue} }
    'app.timetable.class.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'class': ParamValue,'slot': ParamValue} }
    'app.timetable.class.lock': { paramsTuple: [ParamValue,ParamValue]; params: {'class': ParamValue,'slot': ParamValue} }
    'app.timetable.mine': { paramsTuple?: []; params?: {} }
    'app.calendar.index': { paramsTuple?: []; params?: {} }
    'app.calendar.store': { paramsTuple?: []; params?: {} }
    'app.calendar.update': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.calendar.destroy': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.calendar.hide': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.calendar.unhide': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.calendar.propose': { paramsTuple?: []; params?: {} }
    'app.calendar.acknowledge': { paramsTuple?: []; params?: {} }
    'app.help.create': { paramsTuple?: []; params?: {} }
    'app.help.store': { paramsTuple?: []; params?: {} }
    'app.help.index': { paramsTuple?: []; params?: {} }
    'app.help.show': { paramsTuple: [ParamValue]; params: {'helpRequest': ParamValue} }
    'app.notifications.summary': { paramsTuple?: []; params?: {} }
    'app.files.download': { paramsTuple?: []; params?: {} }
    'app.files.public': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'app.dev.components': { paramsTuple?: []; params?: {} }
    'event_stream': { paramsTuple?: []; params?: {} }
    'subscribe': { paramsTuple?: []; params?: {} }
    'unsubscribe': { paramsTuple?: []; params?: {} }
    'app.announcements.index': { paramsTuple?: []; params?: {} }
    'app.announcements.read_all': { paramsTuple?: []; params?: {} }
    'app.announcements.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'app.login': { paramsTuple?: []; params?: {} }
    'app.login.store': { paramsTuple?: []; params?: {} }
    'app.password.forgot': { paramsTuple?: []; params?: {} }
    'app.password.email': { paramsTuple?: []; params?: {} }
    'app.password.reset': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.password.update': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.sign_up': { paramsTuple?: []; params?: {} }
    'app.sign_up.store': { paramsTuple?: []; params?: {} }
    'app.invitations.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.invitations.accept': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.invitations.usernames': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.email_confirmation.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.email_confirmation.confirm': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.logout': { paramsTuple?: []; params?: {} }
    'app.account.first_password.show': { paramsTuple?: []; params?: {} }
    'app.account.first_password.update': { paramsTuple?: []; params?: {} }
    'app.account.show': { paramsTuple?: []; params?: {} }
    'app.account.update': { paramsTuple?: []; params?: {} }
    'app.account.password': { paramsTuple?: []; params?: {} }
    'app.account.display': { paramsTuple?: []; params?: {} }
    'app.account.display.sidebar': { paramsTuple?: []; params?: {} }
    'app.account.confirmation': { paramsTuple?: []; params?: {} }
    'app.role_switch.show': { paramsTuple?: []; params?: {} }
    'app.role_switch.store': { paramsTuple?: []; params?: {} }
    'app.teachers.index': { paramsTuple?: []; params?: {} }
    'app.teachers.invite': { paramsTuple?: []; params?: {} }
    'app.teachers.invite_whatsapp': { paramsTuple?: []; params?: {} }
    'app.teachers.create_account': { paramsTuple?: []; params?: {} }
    'app.teachers.usernames': { paramsTuple?: []; params?: {} }
    'app.teachers.reset_password': { paramsTuple: [ParamValue]; params: {'membership': ParamValue} }
    'app.teachers.resend': { paramsTuple: [ParamValue]; params: {'invitation': ParamValue} }
    'app.teachers.cancel': { paramsTuple: [ParamValue]; params: {'invitation': ParamValue} }
    'app.teachers.give_role': { paramsTuple: [ParamValue]; params: {'membership': ParamValue} }
    'app.teachers.remove_role': { paramsTuple: [ParamValue,ParamValue]; params: {'membership': ParamValue,'peran': ParamValue} }
    'app.school_roles.index': { paramsTuple?: []; params?: {} }
    'app.school_roles.draft': { paramsTuple?: []; params?: {} }
    'app.school_approvals.index': { paramsTuple?: []; params?: {} }
    'app.school_approvals.log': { paramsTuple?: []; params?: {} }
    'app.school_approvals.approve': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'app.school_approvals.reject': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'app.school_approvals.role_changes_seen': { paramsTuple?: []; params?: {} }
    'app.school_settings.index': { paramsTuple?: []; params?: {} }
    'app.school_settings.draft': { paramsTuple?: []; params?: {} }
    'app.school_settings.summary': { paramsTuple?: []; params?: {} }
    'app.school_settings.confirm': { paramsTuple?: []; params?: {} }
    'app.school_settings.cancel': { paramsTuple?: []; params?: {} }
    'app.school_settings.withdraw': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'app.school_settings.check_term': { paramsTuple?: []; params?: {} }
    'app.school_settings.preview_term': { paramsTuple?: []; params?: {} }
    'app.school_settings.end_term_preview': { paramsTuple?: []; params?: {} }
    'app.school_settings.print': { paramsTuple?: []; params?: {} }
    'app.school_settings.print_preview': { paramsTuple?: []; params?: {} }
    'app.school_settings.letterhead': { paramsTuple?: []; params?: {} }
    'app.school_settings.signers': { paramsTuple?: []; params?: {} }
    'app.school_settings.letterhead_image': { paramsTuple: [ParamValue]; params: {'sha256': ParamValue} }
    'app.student_import.show': { paramsTuple?: []; params?: {} }
    'app.student_import.template': { paramsTuple?: []; params?: {} }
    'app.student_import.preview': { paramsTuple?: []; params?: {} }
    'app.student_import.preview_reload': { paramsTuple?: []; params?: {} }
    'app.student_import.store': { paramsTuple?: []; params?: {} }
    'app.students.index': { paramsTuple?: []; params?: {} }
    'app.students.export': { paramsTuple?: []; params?: {} }
    'app.students.show': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.numbers': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.index': { paramsTuple?: []; params?: {} }
    'app.students.movements.show': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.create': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.edit': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.store': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.update': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.destroy': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.apply': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.return': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.early_access.sent': { paramsTuple?: []; params?: {} }
    'app.early_access.npsn': { paramsTuple: [ParamValue]; params: {'npsn': ParamValue} }
    'app.early_access.invitation': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.early_access.invitation.accept': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.search': { paramsTuple?: []; params?: {} }
    'app.recent_items.index': { paramsTuple?: []; params?: {} }
    'app.recent_items.store': { paramsTuple?: []; params?: {} }
    'app.recent_items.clear': { paramsTuple?: []; params?: {} }
    'app.table_views.index': { paramsTuple?: []; params?: {} }
    'app.table_views.store': { paramsTuple?: []; params?: {} }
    'app.table_views.update': { paramsTuple: [ParamValue]; params: {'view': ParamValue} }
    'app.table_views.destroy': { paramsTuple: [ParamValue]; params: {'view': ParamValue} }
    'app.home': { paramsTuple?: []; params?: {} }
    'app.ai_demo.index': { paramsTuple?: []; params?: {} }
    'app.ai_demo.store': { paramsTuple?: []; params?: {} }
    'app.ai_demo.cancel': { paramsTuple: [ParamValue]; params: {'generation': ParamValue} }
    'app.ai_demo.retry': { paramsTuple: [ParamValue]; params: {'generation': ParamValue} }
    'public.files.public': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'public.home': { paramsTuple?: []; params?: {} }
    'public.features': { paramsTuple?: []; params?: {} }
    'public.pricing': { paramsTuple?: []; params?: {} }
    'public.for_teachers': { paramsTuple?: []; params?: {} }
    'public.for_principals': { paramsTuple?: []; params?: {} }
    'public.for_operators': { paramsTuple?: []; params?: {} }
    'public.for_supervisors': { paramsTuple?: []; params?: {} }
    'public.level_sd': { paramsTuple?: []; params?: {} }
    'public.level_madrasah': { paramsTuple?: []; params?: {} }
    'public.about': { paramsTuple?: []; params?: {} }
    'public.help': { paramsTuple?: []; params?: {} }
    'public.security': { paramsTuple?: []; params?: {} }
    'public.ai_policy': { paramsTuple?: []; params?: {} }
    'public.sitemap': { paramsTuple?: []; params?: {} }
    'public.pricing_calculator': { paramsTuple?: []; params?: {} }
    'public.demo': { paramsTuple?: []; params?: {} }
    'public.contact': { paramsTuple?: []; params?: {} }
    'public.contact.send': { paramsTuple?: []; params?: {} }
    'public.announcements': { paramsTuple?: []; params?: {} }
    'public.announcement': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.events': { paramsTuple?: []; params?: {} }
    'public.event': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.stories': { paramsTuple?: []; params?: {} }
    'public.story': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.terms': { paramsTuple?: []; params?: {} }
    'public.privacy': { paramsTuple?: []; params?: {} }
    'public.student_data': { paramsTuple?: []; params?: {} }
    'exam.login': { paramsTuple?: []; params?: {} }
    'exam.login.store': { paramsTuple?: []; params?: {} }
    'exam.home': { paramsTuple?: []; params?: {} }
    'exam.logout': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'admin.school_directory.index': { paramsTuple?: []; params?: {} }
    'admin.school_directory.show': { paramsTuple: [ParamValue]; params: {'npsn': ParamValue} }
    'admin.region_changes.index': { paramsTuple?: []; params?: {} }
    'admin.integrations.show': { paramsTuple?: []; params?: {} }
    'admin.ai_models.index': { paramsTuple?: []; params?: {} }
    'admin.area_proposals.index': { paramsTuple?: []; params?: {} }
    'admin.calendar_console.index': { paramsTuple?: []; params?: {} }
    'admin.system_health.index': { paramsTuple?: []; params?: {} }
    'admin.curriculum.index': { paramsTuple?: []; params?: {} }
    'admin.curriculum.show': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.compare': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.impact': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.help_requests.index': { paramsTuple?: []; params?: {} }
    'admin.help_requests.show': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.support_sessions.show': { paramsTuple?: []; params?: {} }
    'admin.support_sessions.index': { paramsTuple?: []; params?: {} }
    'admin.problems.index': { paramsTuple?: []; params?: {} }
    'admin.problems.show': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.good_practices.index': { paramsTuple?: []; params?: {} }
    'admin.forum.index': { paramsTuple?: []; params?: {} }
    'admin.forum.show': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.files.download': { paramsTuple?: []; params?: {} }
    'admin.map_trial.index': { paramsTuple?: []; params?: {} }
    'admin.map_trial.tiles': { paramsTuple: [ParamValue]; params: {'file': ParamValue} }
    'admin.map_trial.regions': { paramsTuple?: []; params?: {} }
    'admin.announcements.index': { paramsTuple?: []; params?: {} }
    'admin.announcements.create': { paramsTuple?: []; params?: {} }
    'admin.announcements.target_options': { paramsTuple?: []; params?: {} }
    'admin.announcements.edit': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.events.index': { paramsTuple?: []; params?: {} }
    'admin.events.create': { paramsTuple?: []; params?: {} }
    'admin.events.archived': { paramsTuple?: []; params?: {} }
    'admin.events.edit': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.stories.index': { paramsTuple?: []; params?: {} }
    'admin.stories.create': { paramsTuple?: []; params?: {} }
    'admin.stories.archived': { paramsTuple?: []; params?: {} }
    'admin.stories.edit': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.legal.index': { paramsTuple?: []; params?: {} }
    'admin.legal.edit': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.contact_messages.index': { paramsTuple?: []; params?: {} }
    'admin.contact_messages.show': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.schools.index': { paramsTuple?: []; params?: {} }
    'admin.schools.show': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.usernames': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.ip_allowlist.index': { paramsTuple?: []; params?: {} }
    'admin.settings.show': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.summary': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.history': { paramsTuple?: []; params?: {} }
    'admin.setting_packages.index': { paramsTuple?: []; params?: {} }
    'admin.approvals.index': { paramsTuple?: []; params?: {} }
    'admin.approvals.show': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.console.texts.index': { paramsTuple?: []; params?: {} }
    'admin.console.templates.index': { paramsTuple?: []; params?: {} }
    'admin.console.templates.show': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.console.features.index': { paramsTuple?: []; params?: {} }
    'admin.console.features.search_regions': { paramsTuple?: []; params?: {} }
    'admin.console.features.search_schools': { paramsTuple?: []; params?: {} }
    'admin.console.features.show': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.staff.index': { paramsTuple?: []; params?: {} }
    'admin.staff.scope_options': { paramsTuple?: []; params?: {} }
    'admin.staff.show': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.activity_log.index': { paramsTuple?: []; params?: {} }
    'admin.activity_log.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.access_matrix.index': { paramsTuple?: []; params?: {} }
    'admin.staff_password.edit': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'admin.two_factor.challenge': { paramsTuple?: []; params?: {} }
    'admin.account.show': { paramsTuple?: []; params?: {} }
    'admin.two_factor.edit': { paramsTuple?: []; params?: {} }
    'admin.early_access.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.regions': { paramsTuple?: []; params?: {} }
    'admin.early_access.show': { paramsTuple: [ParamValue]; params: {'application': ParamValue} }
    'admin.early_access.community_links.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.community_links.regions': { paramsTuple?: []; params?: {} }
    'admin.search': { paramsTuple?: []; params?: {} }
    'admin.console.context.search': { paramsTuple?: []; params?: {} }
    'admin.recent_items.index': { paramsTuple?: []; params?: {} }
    'admin.table_views.index': { paramsTuple?: []; params?: {} }
    'admin.login': { paramsTuple?: []; params?: {} }
    'admin.home': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.index': { paramsTuple?: []; params?: {} }
    'app.layer_packages.index': { paramsTuple?: []; params?: {} }
    'app.layer_proposals.index': { paramsTuple?: []; params?: {} }
    'app.academic_years.index': { paramsTuple?: []; params?: {} }
    'app.academic_years.edit': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.classes.index': { paramsTuple?: []; params?: {} }
    'app.classes.show': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.index': { paramsTuple?: []; params?: {} }
    'app.timetable.compose': { paramsTuple?: []; params?: {} }
    'app.timetable.drafts.show': { paramsTuple: [ParamValue]; params: {'draft': ParamValue} }
    'app.timetable.class.show': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.mine': { paramsTuple?: []; params?: {} }
    'app.calendar.index': { paramsTuple?: []; params?: {} }
    'app.help.create': { paramsTuple?: []; params?: {} }
    'app.help.index': { paramsTuple?: []; params?: {} }
    'app.help.show': { paramsTuple: [ParamValue]; params: {'helpRequest': ParamValue} }
    'app.notifications.summary': { paramsTuple?: []; params?: {} }
    'app.files.download': { paramsTuple?: []; params?: {} }
    'app.files.public': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'app.dev.components': { paramsTuple?: []; params?: {} }
    'event_stream': { paramsTuple?: []; params?: {} }
    'app.announcements.index': { paramsTuple?: []; params?: {} }
    'app.announcements.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'app.login': { paramsTuple?: []; params?: {} }
    'app.password.forgot': { paramsTuple?: []; params?: {} }
    'app.password.reset': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.sign_up': { paramsTuple?: []; params?: {} }
    'app.invitations.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.invitations.usernames': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.email_confirmation.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.account.first_password.show': { paramsTuple?: []; params?: {} }
    'app.account.show': { paramsTuple?: []; params?: {} }
    'app.role_switch.show': { paramsTuple?: []; params?: {} }
    'app.teachers.index': { paramsTuple?: []; params?: {} }
    'app.teachers.usernames': { paramsTuple?: []; params?: {} }
    'app.school_roles.index': { paramsTuple?: []; params?: {} }
    'app.school_approvals.index': { paramsTuple?: []; params?: {} }
    'app.school_approvals.log': { paramsTuple?: []; params?: {} }
    'app.school_settings.index': { paramsTuple?: []; params?: {} }
    'app.school_settings.summary': { paramsTuple?: []; params?: {} }
    'app.school_settings.print': { paramsTuple?: []; params?: {} }
    'app.school_settings.letterhead_image': { paramsTuple: [ParamValue]; params: {'sha256': ParamValue} }
    'app.student_import.show': { paramsTuple?: []; params?: {} }
    'app.student_import.template': { paramsTuple?: []; params?: {} }
    'app.student_import.preview_reload': { paramsTuple?: []; params?: {} }
    'app.students.index': { paramsTuple?: []; params?: {} }
    'app.students.export': { paramsTuple?: []; params?: {} }
    'app.students.show': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.index': { paramsTuple?: []; params?: {} }
    'app.students.movements.show': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.create': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.edit': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.early_access.sent': { paramsTuple?: []; params?: {} }
    'app.early_access.npsn': { paramsTuple: [ParamValue]; params: {'npsn': ParamValue} }
    'app.early_access.invitation': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.search': { paramsTuple?: []; params?: {} }
    'app.recent_items.index': { paramsTuple?: []; params?: {} }
    'app.table_views.index': { paramsTuple?: []; params?: {} }
    'app.home': { paramsTuple?: []; params?: {} }
    'app.ai_demo.index': { paramsTuple?: []; params?: {} }
    'public.files.public': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'public.home': { paramsTuple?: []; params?: {} }
    'public.features': { paramsTuple?: []; params?: {} }
    'public.pricing': { paramsTuple?: []; params?: {} }
    'public.for_teachers': { paramsTuple?: []; params?: {} }
    'public.for_principals': { paramsTuple?: []; params?: {} }
    'public.for_operators': { paramsTuple?: []; params?: {} }
    'public.for_supervisors': { paramsTuple?: []; params?: {} }
    'public.level_sd': { paramsTuple?: []; params?: {} }
    'public.level_madrasah': { paramsTuple?: []; params?: {} }
    'public.about': { paramsTuple?: []; params?: {} }
    'public.help': { paramsTuple?: []; params?: {} }
    'public.security': { paramsTuple?: []; params?: {} }
    'public.ai_policy': { paramsTuple?: []; params?: {} }
    'public.sitemap': { paramsTuple?: []; params?: {} }
    'public.pricing_calculator': { paramsTuple?: []; params?: {} }
    'public.demo': { paramsTuple?: []; params?: {} }
    'public.contact': { paramsTuple?: []; params?: {} }
    'public.announcements': { paramsTuple?: []; params?: {} }
    'public.announcement': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.events': { paramsTuple?: []; params?: {} }
    'public.event': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.stories': { paramsTuple?: []; params?: {} }
    'public.story': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.terms': { paramsTuple?: []; params?: {} }
    'public.privacy': { paramsTuple?: []; params?: {} }
    'public.student_data': { paramsTuple?: []; params?: {} }
    'exam.login': { paramsTuple?: []; params?: {} }
    'exam.home': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'admin.school_directory.index': { paramsTuple?: []; params?: {} }
    'admin.school_directory.show': { paramsTuple: [ParamValue]; params: {'npsn': ParamValue} }
    'admin.region_changes.index': { paramsTuple?: []; params?: {} }
    'admin.integrations.show': { paramsTuple?: []; params?: {} }
    'admin.ai_models.index': { paramsTuple?: []; params?: {} }
    'admin.area_proposals.index': { paramsTuple?: []; params?: {} }
    'admin.calendar_console.index': { paramsTuple?: []; params?: {} }
    'admin.system_health.index': { paramsTuple?: []; params?: {} }
    'admin.curriculum.index': { paramsTuple?: []; params?: {} }
    'admin.curriculum.show': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.compare': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.impact': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.help_requests.index': { paramsTuple?: []; params?: {} }
    'admin.help_requests.show': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.support_sessions.show': { paramsTuple?: []; params?: {} }
    'admin.support_sessions.index': { paramsTuple?: []; params?: {} }
    'admin.problems.index': { paramsTuple?: []; params?: {} }
    'admin.problems.show': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.good_practices.index': { paramsTuple?: []; params?: {} }
    'admin.forum.index': { paramsTuple?: []; params?: {} }
    'admin.forum.show': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.files.download': { paramsTuple?: []; params?: {} }
    'admin.map_trial.index': { paramsTuple?: []; params?: {} }
    'admin.map_trial.tiles': { paramsTuple: [ParamValue]; params: {'file': ParamValue} }
    'admin.map_trial.regions': { paramsTuple?: []; params?: {} }
    'admin.announcements.index': { paramsTuple?: []; params?: {} }
    'admin.announcements.create': { paramsTuple?: []; params?: {} }
    'admin.announcements.target_options': { paramsTuple?: []; params?: {} }
    'admin.announcements.edit': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.events.index': { paramsTuple?: []; params?: {} }
    'admin.events.create': { paramsTuple?: []; params?: {} }
    'admin.events.archived': { paramsTuple?: []; params?: {} }
    'admin.events.edit': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.stories.index': { paramsTuple?: []; params?: {} }
    'admin.stories.create': { paramsTuple?: []; params?: {} }
    'admin.stories.archived': { paramsTuple?: []; params?: {} }
    'admin.stories.edit': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.legal.index': { paramsTuple?: []; params?: {} }
    'admin.legal.edit': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.contact_messages.index': { paramsTuple?: []; params?: {} }
    'admin.contact_messages.show': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.schools.index': { paramsTuple?: []; params?: {} }
    'admin.schools.show': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.usernames': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.ip_allowlist.index': { paramsTuple?: []; params?: {} }
    'admin.settings.show': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.summary': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.history': { paramsTuple?: []; params?: {} }
    'admin.setting_packages.index': { paramsTuple?: []; params?: {} }
    'admin.approvals.index': { paramsTuple?: []; params?: {} }
    'admin.approvals.show': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.console.texts.index': { paramsTuple?: []; params?: {} }
    'admin.console.templates.index': { paramsTuple?: []; params?: {} }
    'admin.console.templates.show': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.console.features.index': { paramsTuple?: []; params?: {} }
    'admin.console.features.search_regions': { paramsTuple?: []; params?: {} }
    'admin.console.features.search_schools': { paramsTuple?: []; params?: {} }
    'admin.console.features.show': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.staff.index': { paramsTuple?: []; params?: {} }
    'admin.staff.scope_options': { paramsTuple?: []; params?: {} }
    'admin.staff.show': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.activity_log.index': { paramsTuple?: []; params?: {} }
    'admin.activity_log.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.access_matrix.index': { paramsTuple?: []; params?: {} }
    'admin.staff_password.edit': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'admin.two_factor.challenge': { paramsTuple?: []; params?: {} }
    'admin.account.show': { paramsTuple?: []; params?: {} }
    'admin.two_factor.edit': { paramsTuple?: []; params?: {} }
    'admin.early_access.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.regions': { paramsTuple?: []; params?: {} }
    'admin.early_access.show': { paramsTuple: [ParamValue]; params: {'application': ParamValue} }
    'admin.early_access.community_links.index': { paramsTuple?: []; params?: {} }
    'admin.early_access.community_links.regions': { paramsTuple?: []; params?: {} }
    'admin.search': { paramsTuple?: []; params?: {} }
    'admin.console.context.search': { paramsTuple?: []; params?: {} }
    'admin.recent_items.index': { paramsTuple?: []; params?: {} }
    'admin.table_views.index': { paramsTuple?: []; params?: {} }
    'admin.login': { paramsTuple?: []; params?: {} }
    'admin.home': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.index': { paramsTuple?: []; params?: {} }
    'app.layer_packages.index': { paramsTuple?: []; params?: {} }
    'app.layer_proposals.index': { paramsTuple?: []; params?: {} }
    'app.academic_years.index': { paramsTuple?: []; params?: {} }
    'app.academic_years.edit': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.classes.index': { paramsTuple?: []; params?: {} }
    'app.classes.show': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.index': { paramsTuple?: []; params?: {} }
    'app.timetable.compose': { paramsTuple?: []; params?: {} }
    'app.timetable.drafts.show': { paramsTuple: [ParamValue]; params: {'draft': ParamValue} }
    'app.timetable.class.show': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.mine': { paramsTuple?: []; params?: {} }
    'app.calendar.index': { paramsTuple?: []; params?: {} }
    'app.help.create': { paramsTuple?: []; params?: {} }
    'app.help.index': { paramsTuple?: []; params?: {} }
    'app.help.show': { paramsTuple: [ParamValue]; params: {'helpRequest': ParamValue} }
    'app.notifications.summary': { paramsTuple?: []; params?: {} }
    'app.files.download': { paramsTuple?: []; params?: {} }
    'app.files.public': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'app.dev.components': { paramsTuple?: []; params?: {} }
    'event_stream': { paramsTuple?: []; params?: {} }
    'app.announcements.index': { paramsTuple?: []; params?: {} }
    'app.announcements.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'app.login': { paramsTuple?: []; params?: {} }
    'app.password.forgot': { paramsTuple?: []; params?: {} }
    'app.password.reset': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.sign_up': { paramsTuple?: []; params?: {} }
    'app.invitations.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.invitations.usernames': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.email_confirmation.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.account.first_password.show': { paramsTuple?: []; params?: {} }
    'app.account.show': { paramsTuple?: []; params?: {} }
    'app.role_switch.show': { paramsTuple?: []; params?: {} }
    'app.teachers.index': { paramsTuple?: []; params?: {} }
    'app.teachers.usernames': { paramsTuple?: []; params?: {} }
    'app.school_roles.index': { paramsTuple?: []; params?: {} }
    'app.school_approvals.index': { paramsTuple?: []; params?: {} }
    'app.school_approvals.log': { paramsTuple?: []; params?: {} }
    'app.school_settings.index': { paramsTuple?: []; params?: {} }
    'app.school_settings.summary': { paramsTuple?: []; params?: {} }
    'app.school_settings.print': { paramsTuple?: []; params?: {} }
    'app.school_settings.letterhead_image': { paramsTuple: [ParamValue]; params: {'sha256': ParamValue} }
    'app.student_import.show': { paramsTuple?: []; params?: {} }
    'app.student_import.template': { paramsTuple?: []; params?: {} }
    'app.student_import.preview_reload': { paramsTuple?: []; params?: {} }
    'app.students.index': { paramsTuple?: []; params?: {} }
    'app.students.export': { paramsTuple?: []; params?: {} }
    'app.students.show': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.index': { paramsTuple?: []; params?: {} }
    'app.students.movements.show': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.create': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.edit': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.early_access.sent': { paramsTuple?: []; params?: {} }
    'app.early_access.npsn': { paramsTuple: [ParamValue]; params: {'npsn': ParamValue} }
    'app.early_access.invitation': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.search': { paramsTuple?: []; params?: {} }
    'app.recent_items.index': { paramsTuple?: []; params?: {} }
    'app.table_views.index': { paramsTuple?: []; params?: {} }
    'app.home': { paramsTuple?: []; params?: {} }
    'app.ai_demo.index': { paramsTuple?: []; params?: {} }
    'public.files.public': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'public.home': { paramsTuple?: []; params?: {} }
    'public.features': { paramsTuple?: []; params?: {} }
    'public.pricing': { paramsTuple?: []; params?: {} }
    'public.for_teachers': { paramsTuple?: []; params?: {} }
    'public.for_principals': { paramsTuple?: []; params?: {} }
    'public.for_operators': { paramsTuple?: []; params?: {} }
    'public.for_supervisors': { paramsTuple?: []; params?: {} }
    'public.level_sd': { paramsTuple?: []; params?: {} }
    'public.level_madrasah': { paramsTuple?: []; params?: {} }
    'public.about': { paramsTuple?: []; params?: {} }
    'public.help': { paramsTuple?: []; params?: {} }
    'public.security': { paramsTuple?: []; params?: {} }
    'public.ai_policy': { paramsTuple?: []; params?: {} }
    'public.sitemap': { paramsTuple?: []; params?: {} }
    'public.pricing_calculator': { paramsTuple?: []; params?: {} }
    'public.demo': { paramsTuple?: []; params?: {} }
    'public.contact': { paramsTuple?: []; params?: {} }
    'public.announcements': { paramsTuple?: []; params?: {} }
    'public.announcement': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.events': { paramsTuple?: []; params?: {} }
    'public.event': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.stories': { paramsTuple?: []; params?: {} }
    'public.story': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.terms': { paramsTuple?: []; params?: {} }
    'public.privacy': { paramsTuple?: []; params?: {} }
    'public.student_data': { paramsTuple?: []; params?: {} }
    'exam.login': { paramsTuple?: []; params?: {} }
    'exam.home': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'admin.region_changes.accept': { paramsTuple: [ParamValue]; params: {'review': ParamValue} }
    'admin.region_changes.reject': { paramsTuple: [ParamValue]; params: {'review': ParamValue} }
    'admin.integrations.mail': { paramsTuple?: []; params?: {} }
    'admin.integrations.mail_test': { paramsTuple?: []; params?: {} }
    'admin.integrations.chatbot': { paramsTuple?: []; params?: {} }
    'admin.integrations.chatbot_key': { paramsTuple?: []; params?: {} }
    'admin.integrations.chatbot_key_remove': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.integrations.storage': { paramsTuple?: []; params?: {} }
    'admin.integrations.turnstile': { paramsTuple?: []; params?: {} }
    'admin.integrations.team_key': { paramsTuple?: []; params?: {} }
    'admin.integrations.team_key_remove': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.integrations.team_key_test': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.integrations.clear': { paramsTuple: [ParamValue]; params: {'integration': ParamValue} }
    'admin.ai_models.update': { paramsTuple: [ParamValue]; params: {'purpose': ParamValue} }
    'admin.ai_models.reset': { paramsTuple: [ParamValue]; params: {'purpose': ParamValue} }
    'admin.ai_models.test': { paramsTuple: [ParamValue]; params: {'purpose': ParamValue} }
    'admin.area_proposals.store': { paramsTuple?: []; params?: {} }
    'admin.area_proposals.approve': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.area_proposals.return': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.area_proposals.reject': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.area_proposals.resubmit': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.area_proposals.withdraw': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'admin.calendar_console.import': { paramsTuple?: []; params?: {} }
    'admin.calendar_console.activate': { paramsTuple: [ParamValue]; params: {'package': ParamValue} }
    'admin.system_health.retry': { paramsTuple: [ParamValue,ParamValue]; params: {'queue': ParamValue,'job': ParamValue} }
    'admin.system_health.remove': { paramsTuple: [ParamValue,ParamValue]; params: {'queue': ParamValue,'job': ParamValue} }
    'admin.curriculum.sign_off': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.withdraw': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.publish': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.curriculum.rollback': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.help_requests.reply': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.note': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.status': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.assign': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.help_requests.to_problem': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.support_sessions.start': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.support_sessions.end': { paramsTuple?: []; params?: {} }
    'admin.problems.store': { paramsTuple?: []; params?: {} }
    'admin.problems.update': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.problems.move': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.problems.merge': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.problems.analyse': { paramsTuple: [ParamValue]; params: {'problem': ParamValue} }
    'admin.good_practices.store': { paramsTuple?: []; params?: {} }
    'admin.good_practices.update': { paramsTuple: [ParamValue]; params: {'practice': ParamValue} }
    'admin.good_practices.destroy': { paramsTuple: [ParamValue]; params: {'practice': ParamValue} }
    'admin.forum.store': { paramsTuple?: []; params?: {} }
    'admin.forum.update': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.agenda_add': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.agenda_remove': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.agenda_move': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.decide': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.forum.held': { paramsTuple: [ParamValue]; params: {'meeting': ParamValue} }
    'admin.announcements.store': { paramsTuple?: []; params?: {} }
    'admin.announcements.destroy_drafts': { paramsTuple?: []; params?: {} }
    'admin.announcements.update': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.announcements.unpublish': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.announcements.destroy': { paramsTuple: [ParamValue]; params: {'announcement': ParamValue} }
    'admin.events.store': { paramsTuple?: []; params?: {} }
    'admin.events.archive': { paramsTuple?: []; params?: {} }
    'admin.events.restore': { paramsTuple?: []; params?: {} }
    'admin.events.update': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.events.unpublish': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.events.destroy': { paramsTuple: [ParamValue]; params: {'event': ParamValue} }
    'admin.stories.store': { paramsTuple?: []; params?: {} }
    'admin.stories.archive': { paramsTuple?: []; params?: {} }
    'admin.stories.restore': { paramsTuple?: []; params?: {} }
    'admin.stories.update': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.stories.unpublish': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.stories.destroy': { paramsTuple: [ParamValue]; params: {'story': ParamValue} }
    'admin.legal.start': { paramsTuple: [ParamValue]; params: {'key': ParamValue} }
    'admin.legal.update': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.legal.publish': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.legal.destroy': { paramsTuple: [ParamValue]; params: {'document': ParamValue} }
    'admin.contact_messages.answer': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.contact_messages.reopen': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.contact_messages.destroy': { paramsTuple: [ParamValue]; params: {'message': ParamValue} }
    'admin.schools.invite': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.invite_whatsapp': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.create_account': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.resend': { paramsTuple: [ParamValue,ParamValue]; params: {'school': ParamValue,'invitation': ParamValue} }
    'admin.schools.cancel': { paramsTuple: [ParamValue,ParamValue]; params: {'school': ParamValue,'invitation': ParamValue} }
    'admin.schools.give_role': { paramsTuple: [ParamValue,ParamValue]; params: {'school': ParamValue,'membership': ParamValue} }
    'admin.schools.remove_role': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'school': ParamValue,'membership': ParamValue,'peran': ParamValue} }
    'admin.schools.trial': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.schools.beta': { paramsTuple: [ParamValue]; params: {'school': ParamValue} }
    'admin.users.trial': { paramsTuple: [ParamValue]; params: {'user': ParamValue} }
    'admin.users.beta': { paramsTuple: [ParamValue]; params: {'user': ParamValue} }
    'admin.users.reset_password': { paramsTuple: [ParamValue]; params: {'user': ParamValue} }
    'admin.ip_allowlist.store': { paramsTuple?: []; params?: {} }
    'admin.ip_allowlist.remove': { paramsTuple: [ParamValue]; params: {'entry': ParamValue} }
    'admin.settings.update': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.confirm': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.cancel': { paramsTuple?: []; params?: {} }
    'admin.setting_changes.restore_version': { paramsTuple: [ParamValue]; params: {'version': ParamValue} }
    'admin.setting_changes.restore_request': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.setting_packages.export': { paramsTuple?: []; params?: {} }
    'admin.setting_packages.import': { paramsTuple?: []; params?: {} }
    'admin.approvals.approve': { paramsTuple?: []; params?: {} }
    'admin.approvals.reject': { paramsTuple?: []; params?: {} }
    'admin.approvals.withdraw': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'admin.console.texts.store': { paramsTuple?: []; params?: {} }
    'admin.console.texts.check': { paramsTuple?: []; params?: {} }
    'admin.console.texts.preview': { paramsTuple?: []; params?: {} }
    'admin.console.texts.end_preview': { paramsTuple?: []; params?: {} }
    'admin.console.templates.store': { paramsTuple?: []; params?: {} }
    'admin.console.templates.check': { paramsTuple?: []; params?: {} }
    'admin.console.templates.preview': { paramsTuple?: []; params?: {} }
    'admin.console.features.update': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.console.features.count': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.console.features.emergency': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'admin.console.site.update': { paramsTuple?: []; params?: {} }
    'admin.staff.store': { paramsTuple?: []; params?: {} }
    'admin.staff.grant': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.staff.scope': { paramsTuple: [ParamValue,ParamValue]; params: {'staff': ParamValue,'role': ParamValue} }
    'admin.staff.revoke': { paramsTuple: [ParamValue,ParamValue]; params: {'staff': ParamValue,'role': ParamValue} }
    'admin.staff.disable': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.staff.enable': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.staff.resend_link': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.access_matrix.update': { paramsTuple?: []; params?: {} }
    'admin.access_matrix.reset': { paramsTuple?: []; params?: {} }
    'admin.staff_password.update': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'admin.two_factor.verify': { paramsTuple?: []; params?: {} }
    'admin.account.display': { paramsTuple?: []; params?: {} }
    'admin.account.display.sidebar': { paramsTuple?: []; params?: {} }
    'admin.two_factor.confirm': { paramsTuple?: []; params?: {} }
    'admin.two_factor.disable': { paramsTuple?: []; params?: {} }
    'admin.two_factor.reset': { paramsTuple: [ParamValue]; params: {'staff': ParamValue} }
    'admin.early_access.invitations.store': { paramsTuple?: []; params?: {} }
    'admin.early_access.invitations.revoke': { paramsTuple: [ParamValue]; params: {'invitation': ParamValue} }
    'admin.early_access.approve': { paramsTuple: [ParamValue]; params: {'application': ParamValue} }
    'admin.early_access.decline': { paramsTuple: [ParamValue]; params: {'application': ParamValue} }
    'admin.early_access.community_links.store': { paramsTuple?: []; params?: {} }
    'admin.early_access.community_links.update': { paramsTuple: [ParamValue]; params: {'link': ParamValue} }
    'admin.early_access.community_links.destroy': { paramsTuple: [ParamValue]; params: {'link': ParamValue} }
    'admin.recent_items.store': { paramsTuple?: []; params?: {} }
    'admin.recent_items.clear': { paramsTuple?: []; params?: {} }
    'admin.table_views.store': { paramsTuple?: []; params?: {} }
    'admin.table_views.update': { paramsTuple: [ParamValue]; params: {'view': ParamValue} }
    'admin.table_views.destroy': { paramsTuple: [ParamValue]; params: {'view': ParamValue} }
    'admin.login.store': { paramsTuple?: []; params?: {} }
    'admin.logout': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.store': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.propose': { paramsTuple?: []; params?: {} }
    'app.extracurriculars.hide': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.extracurriculars.unhide': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.extracurriculars.retire': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.layer_packages.follow': { paramsTuple: [ParamValue]; params: {'package': ParamValue} }
    'app.layer_packages.unfollow': { paramsTuple: [ParamValue]; params: {'package': ParamValue} }
    'app.layer_notices.read': { paramsTuple: [ParamValue]; params: {'notice': ParamValue} }
    'app.layer_proposals.approve': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'app.layer_proposals.reject': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'app.layer_proposals.withdraw': { paramsTuple: [ParamValue]; params: {'proposal': ParamValue} }
    'app.academic_years.store': { paramsTuple?: []; params?: {} }
    'app.academic_years.update': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.academic_years.destroy': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.academic_years.copy_classes': { paramsTuple: [ParamValue]; params: {'academicYear': ParamValue} }
    'app.classes.store': { paramsTuple?: []; params?: {} }
    'app.classes.update': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.classes.destroy': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.classes.assign': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.settings': { paramsTuple?: []; params?: {} }
    'app.timetable.drafts.store': { paramsTuple?: []; params?: {} }
    'app.timetable.drafts.reshuffle': { paramsTuple: [ParamValue]; params: {'draft': ParamValue} }
    'app.timetable.drafts.save': { paramsTuple: [ParamValue]; params: {'draft': ParamValue} }
    'app.timetable.class.store': { paramsTuple: [ParamValue]; params: {'class': ParamValue} }
    'app.timetable.class.update': { paramsTuple: [ParamValue,ParamValue]; params: {'class': ParamValue,'slot': ParamValue} }
    'app.timetable.class.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'class': ParamValue,'slot': ParamValue} }
    'app.timetable.class.lock': { paramsTuple: [ParamValue,ParamValue]; params: {'class': ParamValue,'slot': ParamValue} }
    'app.calendar.store': { paramsTuple?: []; params?: {} }
    'app.calendar.update': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.calendar.destroy': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.calendar.hide': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.calendar.unhide': { paramsTuple: [ParamValue]; params: {'item': ParamValue} }
    'app.calendar.propose': { paramsTuple?: []; params?: {} }
    'app.calendar.acknowledge': { paramsTuple?: []; params?: {} }
    'app.help.store': { paramsTuple?: []; params?: {} }
    'subscribe': { paramsTuple?: []; params?: {} }
    'unsubscribe': { paramsTuple?: []; params?: {} }
    'app.announcements.read_all': { paramsTuple?: []; params?: {} }
    'app.login.store': { paramsTuple?: []; params?: {} }
    'app.password.email': { paramsTuple?: []; params?: {} }
    'app.password.update': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.sign_up.store': { paramsTuple?: []; params?: {} }
    'app.invitations.accept': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.email_confirmation.confirm': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.logout': { paramsTuple?: []; params?: {} }
    'app.account.first_password.update': { paramsTuple?: []; params?: {} }
    'app.account.update': { paramsTuple?: []; params?: {} }
    'app.account.password': { paramsTuple?: []; params?: {} }
    'app.account.display': { paramsTuple?: []; params?: {} }
    'app.account.display.sidebar': { paramsTuple?: []; params?: {} }
    'app.account.confirmation': { paramsTuple?: []; params?: {} }
    'app.role_switch.store': { paramsTuple?: []; params?: {} }
    'app.teachers.invite': { paramsTuple?: []; params?: {} }
    'app.teachers.invite_whatsapp': { paramsTuple?: []; params?: {} }
    'app.teachers.create_account': { paramsTuple?: []; params?: {} }
    'app.teachers.reset_password': { paramsTuple: [ParamValue]; params: {'membership': ParamValue} }
    'app.teachers.resend': { paramsTuple: [ParamValue]; params: {'invitation': ParamValue} }
    'app.teachers.cancel': { paramsTuple: [ParamValue]; params: {'invitation': ParamValue} }
    'app.teachers.give_role': { paramsTuple: [ParamValue]; params: {'membership': ParamValue} }
    'app.teachers.remove_role': { paramsTuple: [ParamValue,ParamValue]; params: {'membership': ParamValue,'peran': ParamValue} }
    'app.school_roles.draft': { paramsTuple?: []; params?: {} }
    'app.school_approvals.approve': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'app.school_approvals.reject': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'app.school_approvals.role_changes_seen': { paramsTuple?: []; params?: {} }
    'app.school_settings.draft': { paramsTuple?: []; params?: {} }
    'app.school_settings.confirm': { paramsTuple?: []; params?: {} }
    'app.school_settings.cancel': { paramsTuple?: []; params?: {} }
    'app.school_settings.withdraw': { paramsTuple: [ParamValue]; params: {'request': ParamValue} }
    'app.school_settings.check_term': { paramsTuple?: []; params?: {} }
    'app.school_settings.preview_term': { paramsTuple?: []; params?: {} }
    'app.school_settings.end_term_preview': { paramsTuple?: []; params?: {} }
    'app.school_settings.print_preview': { paramsTuple?: []; params?: {} }
    'app.school_settings.letterhead': { paramsTuple?: []; params?: {} }
    'app.school_settings.signers': { paramsTuple?: []; params?: {} }
    'app.student_import.preview': { paramsTuple?: []; params?: {} }
    'app.student_import.store': { paramsTuple?: []; params?: {} }
    'app.students.numbers': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.store': { paramsTuple: [ParamValue]; params: {'student': ParamValue} }
    'app.students.movements.update': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.destroy': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.apply': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.students.movements.return': { paramsTuple: [ParamValue]; params: {'movement': ParamValue} }
    'app.early_access.invitation.accept': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'app.recent_items.store': { paramsTuple?: []; params?: {} }
    'app.recent_items.clear': { paramsTuple?: []; params?: {} }
    'app.table_views.store': { paramsTuple?: []; params?: {} }
    'app.table_views.update': { paramsTuple: [ParamValue]; params: {'view': ParamValue} }
    'app.table_views.destroy': { paramsTuple: [ParamValue]; params: {'view': ParamValue} }
    'app.ai_demo.store': { paramsTuple?: []; params?: {} }
    'app.ai_demo.cancel': { paramsTuple: [ParamValue]; params: {'generation': ParamValue} }
    'app.ai_demo.retry': { paramsTuple: [ParamValue]; params: {'generation': ParamValue} }
    'public.contact.send': { paramsTuple?: []; params?: {} }
    'exam.login.store': { paramsTuple?: []; params?: {} }
    'exam.logout': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'admin.console.favorites.update': { paramsTuple?: []; params?: {} }
    'admin.console.context.update': { paramsTuple?: []; params?: {} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}