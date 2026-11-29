import { Card } from '@/components/ui/card'

import TicketDatatable, {
  type Ticket
} from '@/components/shadcn-studio/blocks/datatable-advanced-03/datatable-advanced-03'

type TicketSeed = {
  id: string
  ticketId: string
  subject: string
  requester: Ticket['requester']
  priority: Ticket['priority']
  status: Ticket['status']
  assignee: Ticket['assignee']
  channel: Ticket['channel']
  category: string
  createdOffsetHours: number
  slaOffsetHours: number
  slaType: Ticket['slaType']
  activity: {
    id: string
    type: Ticket['activity'][number]['type']
    author: string
    offsetMinutes: number
    message: string
  }[]
}

const ticketSeeds: TicketSeed[] = [
  {
    id: '1',
    ticketId: 'TKT-3001',
    subject: 'Unable to log in after password reset',
    requester: {
      name: 'Olivia Bennett',
      email: 'olivia.bennett@northwindlabs.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
      avatarFallback: 'OB',
      company: 'Northwind Labs'
    },
    priority: 'high',
    status: 'pending',
    assignee: {
      name: 'Owen Brooks',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'OB'
    },
    channel: 'chat',
    category: 'Technical',
    createdOffsetHours: 40.0,
    slaOffsetHours: 30.848,
    slaType: 'resolution',
    activity: [
      { id: 't1-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't1-a2',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 22.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't1-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Owen Brooks' }
    ]
  },
  {
    id: '2',
    ticketId: 'TKT-3002',
    subject: 'Invoice shows incorrect tax amount',
    requester: {
      name: 'Marcus Webb',
      email: 'marcus.webb@acmecorp.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
      avatarFallback: 'MW',
      company: 'Acme Corp'
    },
    priority: 'normal',
    status: 'resolved',
    assignee: {
      name: 'Priya Nair',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
      avatarFallback: 'PN'
    },
    channel: 'phone',
    category: 'Account',
    createdOffsetHours: 139.0,
    slaOffsetHours: 10.401,
    slaType: 'first-response',
    activity: [
      { id: 't2-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      { id: 't2-a2', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Priya Nair' },
      {
        id: 't2-a3',
        type: 'reply',
        author: 'Priya Nair',
        offsetMinutes: 45.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      {
        id: 't2-a4',
        type: 'note',
        author: 'Priya Nair',
        offsetMinutes: 210.0,
        message: 'Confirmed the correct tax rate and reissued the invoice.'
      }
    ]
  },
  {
    id: '3',
    ticketId: 'TKT-3003',
    subject: 'API returning 500 on webhook endpoint',
    requester: {
      name: 'Sofia Reyes',
      email: 'sofia.reyes@vercelify.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
      avatarFallback: 'SR',
      company: 'Vercelify'
    },
    priority: 'low',
    status: 'open',
    assignee: {
      name: 'Lucas Ferreira',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
      avatarFallback: 'LF'
    },
    channel: 'web',
    category: 'Feature Request',
    createdOffsetHours: 131.0,
    slaOffsetHours: 18.599,
    slaType: 'resolution',
    activity: [
      { id: 't3-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't3-a2',
        type: 'reply',
        author: 'Lucas Ferreira',
        offsetMinutes: 32.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't3-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Lucas Ferreira' }
    ]
  },
  {
    id: '4',
    ticketId: 'TKT-3004',
    subject: 'Feature request: bulk export for reports',
    requester: {
      name: 'Ethan Clarke',
      email: 'ethan.clarke@orbitfinance.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
      avatarFallback: 'EC',
      company: 'Orbit Finance'
    },
    priority: 'urgent',
    status: 'resolved',
    assignee: {
      name: 'Maya Chen',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
      avatarFallback: 'MC'
    },
    channel: 'email',
    category: 'Billing',
    createdOffsetHours: 19.0,
    slaOffsetHours: 20.365,
    slaType: 'first-response',
    activity: [
      { id: 't4-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't4-a2',
        type: 'reply',
        author: 'Maya Chen',
        offsetMinutes: 151.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't4-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Maya Chen' }
    ]
  },
  {
    id: '5',
    ticketId: 'TKT-3005',
    subject: 'Dashboard charts not loading on Safari',
    requester: {
      name: 'Hana Suzuki',
      email: 'hana.suzuki@meridianhealth.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
      avatarFallback: 'HS',
      company: 'Meridian Health'
    },
    priority: 'high',
    status: 'pending',
    assignee: {
      name: 'Owen Brooks',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'OB'
    },
    channel: 'chat',
    category: 'Technical',
    createdOffsetHours: 213.0,
    slaOffsetHours: 2.023,
    slaType: 'resolution',
    activity: [
      { id: 't5-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't5-a2',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 67.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't5-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Owen Brooks' },
      {
        id: 't5-a4',
        type: 'note',
        author: 'Owen Brooks',
        offsetMinutes: 140.0,
        message: 'Reproduced the rendering bug and filed it with the charts vendor.'
      }
    ]
  },
  {
    id: '6',
    ticketId: 'TKT-3006',
    subject: 'Need to update billing address',
    requester: {
      name: 'Daniel Osei',
      email: 'daniel.osei@canvasco.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
      avatarFallback: 'DO',
      company: 'Canvas Co'
    },
    priority: 'normal',
    status: 'resolved',
    assignee: null,
    channel: 'phone',
    category: 'Account',
    createdOffsetHours: 151.0,
    slaOffsetHours: 68.444,
    slaType: 'first-response',
    activity: [
      { id: 't6-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't6-a2',
        type: 'reply',
        author: 'Support Team',
        offsetMinutes: 157.0,
        message: 'Thanks for reaching out - looking into this now.'
      }
    ]
  },
  {
    id: '7',
    ticketId: 'TKT-3007',
    subject: 'SSO integration failing for new users',
    requester: {
      name: 'Grace Liu',
      email: 'grace.liu@northstarlabs.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
      avatarFallback: 'GL',
      company: 'Northstar Labs'
    },
    priority: 'urgent',
    status: 'on-hold',
    assignee: {
      name: 'Lucas Ferreira',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
      avatarFallback: 'LF'
    },
    channel: 'web',
    category: 'Feature Request',
    createdOffsetHours: 14.0,
    slaOffsetHours: 70.385,
    slaType: 'resolution',
    activity: [
      { id: 't7-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't7-a2',
        type: 'reply',
        author: 'Lucas Ferreira',
        offsetMinutes: 21.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't7-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Lucas Ferreira' }
    ]
  },
  {
    id: '8',
    ticketId: 'TKT-3008',
    subject: 'Request to increase API rate limit',
    requester: {
      name: 'Jonas Berg',
      email: 'jonas.berg@mosaicstudio.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
      avatarFallback: 'JB',
      company: 'Mosaic Studio'
    },
    priority: 'urgent',
    status: 'on-hold',
    assignee: {
      name: 'Maya Chen',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
      avatarFallback: 'MC'
    },
    channel: 'email',
    category: 'Billing',
    createdOffsetHours: 36.0,
    slaOffsetHours: 23.693,
    slaType: 'first-response',
    activity: [
      { id: 't8-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't8-a2',
        type: 'reply',
        author: 'Maya Chen',
        offsetMinutes: 46.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't8-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Maya Chen' }
    ]
  },
  {
    id: '9',
    ticketId: 'TKT-3009',
    subject: 'Data sync delay between environments',
    requester: {
      name: 'Amara Johnson',
      email: 'amara.johnson@acmecorp.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
      avatarFallback: 'AJ',
      company: 'Acme Corp'
    },
    priority: 'high',
    status: 'on-hold',
    assignee: {
      name: 'Owen Brooks',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'OB'
    },
    channel: 'chat',
    category: 'Technical',
    createdOffsetHours: 148.0,
    slaOffsetHours: -4.211,
    slaType: 'resolution',
    activity: [
      { id: 't9-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't9-a2',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 56.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't9-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Owen Brooks' }
    ]
  },
  {
    id: '10',
    ticketId: 'TKT-3010',
    subject: 'Cannot download PDF receipts',
    requester: {
      name: 'Felix Moreau',
      email: 'felix.moreau@vercelify.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'FM',
      company: 'Vercelify'
    },
    priority: 'normal',
    status: 'open',
    assignee: {
      name: 'Priya Nair',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
      avatarFallback: 'PN'
    },
    channel: 'phone',
    category: 'Account',
    createdOffsetHours: 148.0,
    slaOffsetHours: 2.272,
    slaType: 'first-response',
    activity: [
      { id: 't10-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      { id: 't10-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Priya Nair' }
    ]
  },
  {
    id: '11',
    ticketId: 'TKT-3011',
    subject: 'Mobile app crashes on checkout',
    requester: {
      name: 'Nadia Petrova',
      email: 'nadia.petrova@orbitfinance.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
      avatarFallback: 'NP',
      company: 'Orbit Finance'
    },
    priority: 'low',
    status: 'resolved',
    assignee: {
      name: 'Lucas Ferreira',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
      avatarFallback: 'LF'
    },
    channel: 'web',
    category: 'Feature Request',
    createdOffsetHours: 184.0,
    slaOffsetHours: 8.27,
    slaType: 'resolution',
    activity: [
      { id: 't11-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      { id: 't11-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Lucas Ferreira' }
    ]
  },
  {
    id: '12',
    ticketId: 'TKT-3012',
    subject: 'Question about enterprise plan pricing',
    requester: {
      name: 'Tariq Hassan',
      email: 'tariq.hassan@canvasco.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
      avatarFallback: 'TH',
      company: 'Canvas Co'
    },
    priority: 'urgent',
    status: 'on-hold',
    assignee: null,
    channel: 'email',
    category: 'Billing',
    createdOffsetHours: 129.0,
    slaOffsetHours: 50.267,
    slaType: 'first-response',
    activity: [
      { id: 't12-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't12-a2',
        type: 'reply',
        author: 'Support Team',
        offsetMinutes: 119.0,
        message: 'Thanks for reaching out - looking into this now.'
      }
    ]
  },
  {
    id: '13',
    ticketId: 'TKT-3013',
    subject: 'Two-factor authentication not sending codes',
    requester: {
      name: 'Isla MacLeod',
      email: 'isla.macleod@meridianhealth.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
      avatarFallback: 'IM',
      company: 'Meridian Health'
    },
    priority: 'high',
    status: 'resolved',
    assignee: {
      name: 'Owen Brooks',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'OB'
    },
    channel: 'chat',
    category: 'Technical',
    createdOffsetHours: 121.0,
    slaOffsetHours: 43.818,
    slaType: 'resolution',
    activity: [
      { id: 't13-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't13-a2',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 126.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't13-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Owen Brooks' },
      {
        id: 't13-a4',
        type: 'note',
        author: 'Owen Brooks',
        offsetMinutes: 170.0,
        message: 'Reset the 2FA enrollment and re-sent the verification code.'
      },
      {
        id: 't13-a5',
        type: 'status-change',
        author: 'Owen Brooks',
        offsetMinutes: 216.0,
        message: 'Marked as resolved'
      }
    ]
  },
  {
    id: '14',
    ticketId: 'TKT-3014',
    subject: 'Export job stuck at 0 percent',
    requester: {
      name: 'Victor Alves',
      email: 'victor.alves@northwindlabs.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
      avatarFallback: 'VA',
      company: 'Northwind Labs'
    },
    priority: 'urgent',
    status: 'pending',
    assignee: {
      name: 'Priya Nair',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
      avatarFallback: 'PN'
    },
    channel: 'phone',
    category: 'Account',
    createdOffsetHours: 65.0,
    slaOffsetHours: 58.018,
    slaType: 'first-response',
    activity: [
      { id: 't14-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't14-a2',
        type: 'reply',
        author: 'Priya Nair',
        offsetMinutes: 72.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't14-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Priya Nair' }
    ]
  },
  {
    id: '15',
    ticketId: 'TKT-3015',
    subject: 'Request for custom role permissions',
    requester: {
      name: 'Priya Desai',
      email: 'priya.desai@mosaicstudio.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
      avatarFallback: 'PD',
      company: 'Mosaic Studio'
    },
    priority: 'low',
    status: 'open',
    assignee: {
      name: 'Lucas Ferreira',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
      avatarFallback: 'LF'
    },
    channel: 'web',
    category: 'Feature Request',
    createdOffsetHours: 78.0,
    slaOffsetHours: 1.886,
    slaType: 'resolution',
    activity: [
      { id: 't15-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't15-a2',
        type: 'reply',
        author: 'Lucas Ferreira',
        offsetMinutes: 97.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't15-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Lucas Ferreira' }
    ]
  },
  {
    id: '16',
    ticketId: 'TKT-3016',
    subject: 'Duplicate charges on last invoice',
    requester: {
      name: 'Caleb Novak',
      email: 'caleb.novak@acmecorp.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
      avatarFallback: 'CN',
      company: 'Acme Corp'
    },
    priority: 'urgent',
    status: 'resolved',
    assignee: {
      name: 'Maya Chen',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
      avatarFallback: 'MC'
    },
    channel: 'email',
    category: 'Billing',
    createdOffsetHours: 75.0,
    slaOffsetHours: 45.409,
    slaType: 'first-response',
    activity: [
      { id: 't16-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't16-a2',
        type: 'reply',
        author: 'Maya Chen',
        offsetMinutes: 28.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't16-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Maya Chen' },
      {
        id: 't16-a4',
        type: 'status-change',
        author: 'Maya Chen',
        offsetMinutes: 4470.0,
        message: 'Marked as resolved'
      }
    ]
  },
  {
    id: '17',
    ticketId: 'TKT-3017',
    subject: 'Slow page load on reports dashboard',
    requester: {
      name: 'Mei Lin Tan',
      email: 'mei.tan@vercelify.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
      avatarFallback: 'MT',
      company: 'Vercelify'
    },
    priority: 'high',
    status: 'open',
    assignee: {
      name: 'Owen Brooks',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'OB'
    },
    channel: 'chat',
    category: 'Technical',
    createdOffsetHours: 109.0,
    slaOffsetHours: 15.217,
    slaType: 'resolution',
    activity: [
      { id: 't17-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      { id: 't17-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Owen Brooks' }
    ]
  },
  {
    id: '18',
    ticketId: 'TKT-3018',
    subject: 'Need help migrating from legacy plan',
    requester: {
      name: 'Arjun Kapoor',
      email: 'arjun.kapoor@northstarlabs.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
      avatarFallback: 'AK',
      company: 'Northstar Labs'
    },
    priority: 'normal',
    status: 'closed',
    assignee: null,
    channel: 'phone',
    category: 'Account',
    createdOffsetHours: 127.0,
    slaOffsetHours: -3.554,
    slaType: 'first-response',
    activity: [
      { id: 't18-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't18-a2',
        type: 'reply',
        author: 'Support Team',
        offsetMinutes: 29.0,
        message: 'Thanks for reaching out - looking into this now.'
      }
    ]
  },
  {
    id: '19',
    ticketId: 'TKT-3019',
    subject: 'Webhook payload missing required fields',
    requester: {
      name: 'Ruby Fitzgerald',
      email: 'ruby.fitzgerald@canvasco.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
      avatarFallback: 'RF',
      company: 'Canvas Co'
    },
    priority: 'low',
    status: 'resolved',
    assignee: {
      name: 'Lucas Ferreira',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
      avatarFallback: 'LF'
    },
    channel: 'web',
    category: 'Feature Request',
    createdOffsetHours: 148.0,
    slaOffsetHours: 57.658,
    slaType: 'resolution',
    activity: [
      { id: 't19-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't19-a2',
        type: 'reply',
        author: 'Lucas Ferreira',
        offsetMinutes: 90.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't19-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Lucas Ferreira' },
      {
        id: 't19-a4',
        type: 'note',
        author: 'Lucas Ferreira',
        offsetMinutes: 140.0,
        message: 'Confirmed the fix with the customer before closing out.'
      },
      {
        id: 't19-a5',
        type: 'status-change',
        author: 'Lucas Ferreira',
        offsetMinutes: 180.0,
        message: 'Marked as resolved'
      }
    ]
  },
  {
    id: '20',
    ticketId: 'TKT-3020',
    subject: 'Account suspended unexpectedly',
    requester: {
      name: 'Samuel Okafor',
      email: 'samuel.okafor@orbitfinance.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png',
      avatarFallback: 'SO',
      company: 'Orbit Finance'
    },
    priority: 'urgent',
    status: 'pending',
    assignee: {
      name: 'Maya Chen',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
      avatarFallback: 'MC'
    },
    channel: 'email',
    category: 'Billing',
    createdOffsetHours: 91.0,
    slaOffsetHours: 2.121,
    slaType: 'first-response',
    activity: [
      { id: 't20-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't20-a2',
        type: 'reply',
        author: 'Maya Chen',
        offsetMinutes: 158.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't20-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Maya Chen' }
    ]
  },
  {
    id: '21',
    ticketId: 'TKT-3021',
    subject: 'Request to merge two workspaces',
    requester: {
      name: 'Elena Marchetti',
      email: 'elena.marchetti@meridianhealth.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
      avatarFallback: 'EM',
      company: 'Meridian Health'
    },
    priority: 'urgent',
    status: 'resolved',
    assignee: {
      name: 'Owen Brooks',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'OB'
    },
    channel: 'chat',
    category: 'Technical',
    createdOffsetHours: 19.0,
    slaOffsetHours: 61.118,
    slaType: 'resolution',
    activity: [
      { id: 't21-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't21-a2',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 79.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't21-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Owen Brooks' },
      {
        id: 't21-a4',
        type: 'status-change',
        author: 'Owen Brooks',
        offsetMinutes: 1110.0,
        message: 'Marked as resolved'
      }
    ]
  },
  {
    id: '22',
    ticketId: 'TKT-3022',
    subject: 'Search results not matching filters',
    requester: {
      name: 'Noah Kristiansen',
      email: 'noah.kristiansen@mosaicstudio.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
      avatarFallback: 'NK',
      company: 'Mosaic Studio'
    },
    priority: 'normal',
    status: 'pending',
    assignee: {
      name: 'Priya Nair',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
      avatarFallback: 'PN'
    },
    channel: 'phone',
    category: 'Account',
    createdOffsetHours: 172.0,
    slaOffsetHours: 8.42,
    slaType: 'first-response',
    activity: [
      { id: 't22-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't22-a2',
        type: 'reply',
        author: 'Priya Nair',
        offsetMinutes: 89.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't22-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Priya Nair' }
    ]
  },
  {
    id: '23',
    ticketId: 'TKT-3023',
    subject: 'Unable to invite team members',
    requester: {
      name: 'Layla Haddad',
      email: 'layla.haddad@acmecorp.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
      avatarFallback: 'LH',
      company: 'Acme Corp'
    },
    priority: 'low',
    status: 'resolved',
    assignee: {
      name: 'Lucas Ferreira',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
      avatarFallback: 'LF'
    },
    channel: 'web',
    category: 'Feature Request',
    createdOffsetHours: 176.0,
    slaOffsetHours: 59.891,
    slaType: 'resolution',
    activity: [
      { id: 't23-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't23-a2',
        type: 'reply',
        author: 'Lucas Ferreira',
        offsetMinutes: 82.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't23-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Lucas Ferreira' }
    ]
  },
  {
    id: '24',
    ticketId: 'TKT-3024',
    subject: 'API key regeneration not working',
    requester: {
      name: 'Kenji Watanabe',
      email: 'kenji.watanabe@northwindlabs.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
      avatarFallback: 'KW',
      company: 'Northwind Labs'
    },
    priority: 'urgent',
    status: 'resolved',
    assignee: null,
    channel: 'email',
    category: 'Billing',
    createdOffsetHours: 229.0,
    slaOffsetHours: 49.468,
    slaType: 'first-response',
    activity: [
      { id: 't24-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't24-a2',
        type: 'reply',
        author: 'Support Team',
        offsetMinutes: 15.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      {
        id: 't24-a4',
        type: 'status-change',
        author: 'Support Team',
        offsetMinutes: 105.0,
        message: 'Marked as resolved'
      }
    ]
  },
  {
    id: '25',
    ticketId: 'TKT-3025',
    subject: 'Custom domain SSL certificate error',
    requester: {
      name: 'Freya Larsen',
      email: 'freya.larsen@vercelify.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
      avatarFallback: 'FL',
      company: 'Vercelify'
    },
    priority: 'high',
    status: 'closed',
    assignee: {
      name: 'Owen Brooks',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'OB'
    },
    channel: 'chat',
    category: 'Technical',
    createdOffsetHours: 92.0,
    slaOffsetHours: 0.671,
    slaType: 'resolution',
    activity: [
      { id: 't25-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't25-a2',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 39.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't25-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Owen Brooks' },
      {
        id: 't25-a4',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 85.0,
        message: 'Reissued the certificate - should propagate within the hour.'
      },
      { id: 't25-a5', type: 'status-change', author: 'Owen Brooks', offsetMinutes: 129.0, message: 'Marked as closed' }
    ]
  },
  {
    id: '26',
    ticketId: 'TKT-3026',
    subject: 'Notification emails going to spam',
    requester: {
      name: 'Diego Fernandez',
      email: 'diego.fernandez@canvasco.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
      avatarFallback: 'DF',
      company: 'Canvas Co'
    },
    priority: 'normal',
    status: 'closed',
    assignee: {
      name: 'Priya Nair',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
      avatarFallback: 'PN'
    },
    channel: 'phone',
    category: 'Account',
    createdOffsetHours: 57.0,
    slaOffsetHours: 56.24,
    slaType: 'first-response',
    activity: [
      { id: 't26-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't26-a2',
        type: 'reply',
        author: 'Priya Nair',
        offsetMinutes: 43.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't26-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Priya Nair' }
    ]
  },
  {
    id: '27',
    ticketId: 'TKT-3027',
    subject: 'Request for GDPR data export',
    requester: {
      name: 'Chloe Martin',
      email: 'chloe.martin@northstarlabs.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
      avatarFallback: 'CM',
      company: 'Northstar Labs'
    },
    priority: 'low',
    status: 'resolved',
    assignee: {
      name: 'Lucas Ferreira',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
      avatarFallback: 'LF'
    },
    channel: 'web',
    category: 'Feature Request',
    createdOffsetHours: 103.0,
    slaOffsetHours: -3.732,
    slaType: 'resolution',
    activity: [
      { id: 't27-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't27-a2',
        type: 'reply',
        author: 'Lucas Ferreira',
        offsetMinutes: 137.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't27-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Lucas Ferreira' },
      {
        id: 't27-a4',
        type: 'status-change',
        author: 'Lucas Ferreira',
        offsetMinutes: 227.0,
        message: 'Marked as resolved'
      }
    ]
  },
  {
    id: '28',
    ticketId: 'TKT-3028',
    subject: 'Timezone settings not saving',
    requester: {
      name: 'Ibrahim Saleh',
      email: 'ibrahim.saleh@orbitfinance.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
      avatarFallback: 'IS',
      company: 'Orbit Finance'
    },
    priority: 'urgent',
    status: 'open',
    assignee: {
      name: 'Maya Chen',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
      avatarFallback: 'MC'
    },
    channel: 'email',
    category: 'Billing',
    createdOffsetHours: 116.0,
    slaOffsetHours: 31.312,
    slaType: 'first-response',
    activity: [
      { id: 't28-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      { id: 't28-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Maya Chen' }
    ]
  },
  {
    id: '29',
    ticketId: 'TKT-3029',
    subject: 'Integration with Salesforce broken',
    requester: {
      name: 'Astrid Nilsson',
      email: 'astrid.nilsson@meridianhealth.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
      avatarFallback: 'AN',
      company: 'Meridian Health'
    },
    priority: 'high',
    status: 'resolved',
    assignee: {
      name: 'Owen Brooks',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
      avatarFallback: 'OB'
    },
    channel: 'chat',
    category: 'Technical',
    createdOffsetHours: 211.0,
    slaOffsetHours: 33.275,
    slaType: 'resolution',
    activity: [
      { id: 't29-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't29-a2',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 150.0,
        message: 'Thanks for reaching out - looking into this now.'
      },
      { id: 't29-a3', type: 'assignment', author: 'System', offsetMinutes: 5.0, message: 'Assigned to Owen Brooks' },
      {
        id: 't29-a4',
        type: 'reply',
        author: 'Owen Brooks',
        offsetMinutes: 190.0,
        message: 'Reconnected the Salesforce OAuth token - syncing again now.'
      },
      {
        id: 't29-a5',
        type: 'status-change',
        author: 'Owen Brooks',
        offsetMinutes: 240.0,
        message: 'Marked as resolved'
      }
    ]
  },
  {
    id: '30',
    ticketId: 'TKT-3030',
    subject: 'Onboarding checklist stuck incomplete',
    requester: {
      name: "Liam O'Brien",
      email: 'liam.obrien@mosaicstudio.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
      avatarFallback: 'LO',
      company: 'Mosaic Studio'
    },
    priority: 'normal',
    status: 'resolved',
    assignee: null,
    channel: 'phone',
    category: 'Account',
    createdOffsetHours: 108.0,
    slaOffsetHours: 3.454,
    slaType: 'first-response',
    activity: [
      { id: 't30-a1', type: 'status-change', author: 'System', offsetMinutes: 0.0, message: 'Ticket created' },
      {
        id: 't30-a2',
        type: 'reply',
        author: 'Support Team',
        offsetMinutes: 107.0,
        message: 'Thanks for reaching out - looking into this now.'
      }
    ]
  }
]

const now = Date.now()

const ticketData: Ticket[] = ticketSeeds.map(seed => {
  const createdAt = new Date(now - seed.createdOffsetHours * 3600 * 1000).toISOString()

  const activity = seed.activity.map(entry => ({
    id: entry.id,
    type: entry.type,
    author: entry.author,
    timestamp: new Date(now - seed.createdOffsetHours * 3600 * 1000 + entry.offsetMinutes * 60 * 1000).toISOString(),
    message: entry.message
  }))

  return {
    id: seed.id,
    ticketId: seed.ticketId,
    subject: seed.subject,
    requester: seed.requester,
    priority: seed.priority,
    status: seed.status,
    assignee: seed.assignee,
    channel: seed.channel,
    category: seed.category,
    createdAt,
    slaTarget: new Date(now + seed.slaOffsetHours * 3600 * 1000).toISOString(),
    slaType: seed.slaType,
    lastActivityAt: activity.at(-1)?.timestamp ?? createdAt,
    activity
  }
})

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <TicketDatatable data={ticketData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
