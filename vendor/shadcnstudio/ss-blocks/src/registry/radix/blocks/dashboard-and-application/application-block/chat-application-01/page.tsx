// Third-party Imports
import { subDays, subHours, subMinutes } from 'date-fns'

// Component Imports
import ChatApplication01 from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Type Imports
import type { ChatUser, Conversation } from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

const now = new Date()
const minutesAgo = (minutes: number) => subMinutes(now, minutes)
const hoursAgo = (hours: number) => subHours(now, hours)
const daysAgo = (days: number) => subDays(now, days)

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

export const CURRENT_USER_ID = 'user-me'

const currentUser: ChatUser = {
  id: CURRENT_USER_ID,
  name: 'John Admin',
  avatar: `${AVATAR_BASE_URL}/avatar-1.png`,
  role: 'Administrator',
  status: 'online',
  about: 'Building great admin experiences and leading the platform team at WebLabs Studio.',
  email: 'john.admin@example.com',
  phone: '+1 (555) 010-2000',
  company: 'WebLabs Studio',
  country: 'United States',
  website: 'https://weblabs.studio',
  timezone: 'EST (UTC-5)',
  location: 'New York, NY',
  availability: 'Mon – Fri, 9 AM – 6 PM'
}

const contacts: ChatUser[] = [
  {
    id: 'contact-1',
    name: 'Sarah Johnson',
    avatar: `${AVATAR_BASE_URL}/avatar-3.png`,
    role: 'Marketing Lead',
    status: 'online',
    about: 'Passionate about brand storytelling and growth.',
    email: 'sarah.johnson@example.com',
    phone: '+1 (555) 010-2001',
    company: 'WebLabs Studio',
    country: 'United States',
    website: 'https://weblabs.studio',
    timezone: 'EST (UTC-5)',
    location: 'New York, NY',
    availability: 'Mon – Fri, 9 AM – 6 PM',
    tags: ['Marketing', 'Enterprise']
  },
  {
    id: 'contact-2',
    name: 'Michael Chen',
    avatar: `${AVATAR_BASE_URL}/avatar-4.png`,
    role: 'Product Manager',
    status: 'away',
    about: 'Shipping products users love.',
    email: 'michael.chen@example.com',
    phone: '+1 (555) 010-2002',
    company: 'WebLabs Studio',
    country: 'United States',
    website: 'https://weblabs.studio/product',
    timezone: 'PST (UTC-8)',
    location: 'San Francisco, CA',
    availability: 'Mon – Fri, 10 AM – 7 PM',
    tags: ['Product', 'Roadmap']
  },
  {
    id: 'contact-3',
    name: 'Emma Wilson',
    avatar: `${AVATAR_BASE_URL}/avatar-6.png`,
    role: 'UX Designer',
    status: 'busy',
    about: 'Design systems and delightful interfaces.',
    email: 'emma.wilson@example.com',
    phone: '+1 (555) 010-2003',
    company: 'WebLabs Studio',
    country: 'United Kingdom',
    website: 'https://emma.design',
    timezone: 'GMT (UTC+0)',
    location: 'London, UK',
    availability: 'Mon – Thu, 9 AM – 5 PM',
    tags: ['Design', 'UX']
  },
  {
    id: 'contact-4',
    name: 'David Park',
    avatar: `${AVATAR_BASE_URL}/avatar-7.png`,
    role: 'Senior Engineer',
    status: 'online',
    about: 'Full-stack developer, coffee enthusiast.',
    email: 'david.park@example.com',
    phone: '+1 (555) 010-2004',
    company: 'WebLabs Studio',
    country: 'Canada',
    website: 'https://github.com/davidpark',
    timezone: 'EST (UTC-5)',
    location: 'Toronto, ON',
    availability: 'Mon – Fri, 8 AM – 4 PM',
    tags: ['Engineering', 'Full-stack']
  },
  {
    id: 'contact-5',
    name: 'Jessica Martinez',
    avatar: `${AVATAR_BASE_URL}/avatar-8.png`,
    role: 'Finance Director',
    status: 'offline',
    about: 'Numbers, strategy, and quarterly planning.',
    email: 'jessica.martinez@example.com',
    phone: '+1 (555) 010-2005',
    company: 'WebLabs Studio',
    country: 'United States',
    website: 'https://weblabs.studio',
    timezone: 'CST (UTC-6)',
    location: 'Chicago, IL',
    availability: 'Mon – Fri, 9 AM – 5 PM',
    tags: ['Finance', 'Strategy']
  },
  {
    id: 'contact-6',
    name: 'Alex Thompson',
    avatar: `${AVATAR_BASE_URL}/avatar-10.png`,
    role: 'IT Operations',
    status: 'away',
    about: 'Keeping systems running smoothly.',
    email: 'alex.thompson@example.com',
    phone: '+1 (555) 010-2006',
    company: 'WebLabs Studio',
    country: 'United States',
    website: 'https://weblabs.studio',
    timezone: 'MST (UTC-7)',
    location: 'Denver, CO',
    availability: 'Mon – Fri, 7 AM – 3 PM',
    tags: ['IT', 'Infrastructure']
  },
  {
    id: 'contact-7',
    name: 'Lisa Nguyen',
    avatar: `${AVATAR_BASE_URL}/avatar-11.png`,
    role: 'HR Manager',
    status: 'online',
    about: 'People ops, hiring, and team culture.',
    email: 'lisa.nguyen@example.com',
    phone: '+1 (555) 010-2007',
    company: 'WebLabs Studio',
    country: 'United States',
    website: 'https://weblabs.studio/careers',
    timezone: 'EST (UTC-5)',
    location: 'Boston, MA',
    availability: 'Mon – Fri, 9 AM – 6 PM',
    tags: ['HR', 'Culture']
  },
  {
    id: 'contact-8',
    name: 'Tom Bradley',
    avatar: `${AVATAR_BASE_URL}/avatar-16.png`,
    role: 'Legal Counsel',
    status: 'offline',
    about: 'Contracts, compliance, and vendor reviews.',
    email: 'tom.bradley@example.com',
    phone: '+1 (555) 010-2012',
    company: 'WebLabs Studio',
    country: 'United States',
    website: 'https://weblabs.studio/legal',
    timezone: 'EST (UTC-5)',
    location: 'Washington, DC',
    availability: 'Mon – Fri, 9 AM – 5 PM',
    tags: ['Legal', 'Compliance']
  },
  {
    id: 'contact-9',
    name: 'Nora Kim',
    avatar: `${AVATAR_BASE_URL}/avatar-9.png`,
    role: 'Customer Success',
    status: 'online',
    about: 'Onboarding, retention, and support escalations.',
    email: 'nora.kim@example.com',
    phone: '+1 (555) 010-2011',
    company: 'WebLabs Studio',
    country: 'South Korea',
    website: 'https://weblabs.studio/support',
    timezone: 'KST (UTC+9)',
    location: 'Seoul, South Korea',
    availability: 'Mon – Fri, 9 AM – 6 PM',
    tags: ['Support', 'CS']
  },
  {
    id: 'contact-10',
    name: 'Rachel Green',
    avatar: `${AVATAR_BASE_URL}/avatar-12.png`,
    role: 'Sales Director',
    status: 'online',
    about: 'Building pipeline and closing enterprise deals.',
    email: 'rachel.green@example.com',
    phone: '+1 (555) 010-2013',
    company: 'WebLabs Studio',
    country: 'United States',
    website: 'https://weblabs.studio/sales',
    timezone: 'EST (UTC-5)',
    location: 'Miami, FL',
    availability: 'Mon – Fri, 9 AM – 6 PM',
    tags: ['Sales', 'Enterprise']
  },
  {
    id: 'contact-11',
    name: 'Kevin Rodriguez',
    avatar: `${AVATAR_BASE_URL}/avatar-13.png`,
    role: 'Support Engineer',
    status: 'away',
    about: 'Troubleshooting issues and keeping customers happy.',
    email: 'kevin.rodriguez@example.com',
    phone: '+1 (555) 010-2014',
    company: 'WebLabs Studio',
    country: 'United States',
    website: 'https://weblabs.studio/support',
    timezone: 'CST (UTC-6)',
    location: 'Austin, TX',
    availability: 'Mon – Fri, 8 AM – 5 PM',
    tags: ['Support', 'Escalations']
  }
]

const conversations: Conversation[] = [
  {
    id: 'conv-1',
    type: 'direct',
    contactId: 'contact-1',
    isPinned: true,
    isMuted: false,
    isFavourite: true,
    unreadCount: 2,
    autoReplies: [
      'Got it — I will review the deck today.',
      'Thanks for the update!',
      'Let us sync on Monday.',
      'I will share the metrics shortly.',
      'Appreciate the quick turnaround.'
    ],
    messages: [
      {
        id: 'msg-1-1',
        senderId: 'contact-1',
        content: 'Hi John, do you have a moment to review the Q1 marketing deck?',
        type: 'text',
        timestamp: daysAgo(2),
        status: 'read'
      },
      {
        id: 'msg-1-2',
        senderId: CURRENT_USER_ID,
        content: 'Sure Sarah — send it over and I will take a look this afternoon.',
        type: 'text',
        timestamp: daysAgo(2),
        status: 'read'
      },
      {
        id: 'msg-1-3',
        senderId: 'contact-1',
        content: 'Here is the latest version with your feedback incorporated.',
        type: 'file',
        timestamp: daysAgo(1),
        status: 'read',
        attachments: [
          {
            id: 'att-1-1',
            name: 'Q1-Marketing-Deck.pdf',
            size: '2.4 MB',
            type: 'file'
          }
        ]
      },
      {
        id: 'msg-1-4',
        senderId: CURRENT_USER_ID,
        content: 'Looks **great** — just one note on slide 12.',
        type: 'text',
        timestamp: daysAgo(1),
        status: 'read'
      },
      {
        id: 'msg-1-5',
        senderId: 'contact-1',
        content: 'Thanks! I updated slide 12 — let me know if it works now.',
        type: 'text',
        timestamp: hoursAgo(20),
        status: 'read'
      },
      {
        id: 'msg-1-6',
        senderId: 'contact-1',
        content: 'Also, the engagement numbers are up 35% — exciting news!',
        type: 'text',
        timestamp: hoursAgo(4),
        status: 'delivered'
      },
      {
        id: 'msg-1-7',
        senderId: 'contact-1',
        content: 'Can we present this to leadership on Friday?',
        type: 'text',
        timestamp: minutesAgo(20),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-2',
    type: 'direct',
    contactId: 'contact-2',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 0,
    autoReplies: [
      'Phase 1 is on schedule.',
      'No blockers on my end.',
      'Let us review tomorrow.',
      'I will update the roadmap doc.',
      'Sounds good, thanks!'
    ],
    messages: [
      {
        id: 'msg-2-1',
        senderId: 'contact-2',
        content: "Hey, just a quick update on the dashboard project's timeline.",
        type: 'text',
        timestamp: daysAgo(3),
        status: 'read'
      },
      {
        id: 'msg-2-2',
        senderId: 'contact-2',
        content: "We're on track to complete Phase 1 by the end of this month.",
        type: 'text',
        timestamp: daysAgo(3),
        status: 'read'
      },
      {
        id: 'msg-2-3',
        senderId: CURRENT_USER_ID,
        content: 'Great to hear — keep me posted on the API integration.',
        type: 'text',
        timestamp: daysAgo(2),
        status: 'read'
      },
      {
        id: 'msg-2-4',
        senderId: 'contact-2',
        content: 'Will do. Next steps: finish the UI review, then the backend integration.',
        type: 'text',
        timestamp: daysAgo(2),
        status: 'read'
      },
      {
        id: 'msg-2-5',
        senderId: CURRENT_USER_ID,
        content: 'Sounds like a solid plan. Ping me if you hit any blockers.',
        type: 'text',
        timestamp: daysAgo(1),
        status: 'read'
      }
    ]
  },
  {
    id: 'conv-3',
    type: 'direct',
    contactId: 'contact-3',
    isPinned: false,
    isMuted: true,
    isFavourite: false,
    unreadCount: 1,
    autoReplies: [
      'Love that direction, let us iterate.',
      'I can have new mockups by tomorrow.',
      'Good catch, updating the spacing now.',
      'Ready for handoff once approved.',
      'Thanks for the quick feedback!'
    ],
    messages: [
      {
        id: 'msg-3-1',
        senderId: 'contact-3',
        content: 'Here is a preview of the new chat module design.',
        type: 'image',
        timestamp: hoursAgo(6),
        status: 'read',
        attachments: [
          {
            id: 'att-3-1',
            name: 'chat-module-preview.png',
            size: '1.1 MB',
            type: 'image',
            url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/chat-bubble/image-01.png'
          }
        ]
      },
      {
        id: 'msg-3-2',
        senderId: 'contact-3',
        content: 'Let me know if the spacing on the sidebar feels right.',
        type: 'text',
        timestamp: hoursAgo(6),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-4',
    type: 'group',
    groupName: 'Product Team',
    groupAvatar: `${AVATAR_BASE_URL}/avatar-5.png`,
    memberIds: [CURRENT_USER_ID, 'contact-1', 'contact-2', 'contact-3'],
    isPinned: true,
    isMuted: false,
    isFavourite: false,
    unreadCount: 3,
    autoReplies: [
      'Sounds good to me.',
      'I will add that to the sprint.',
      'Can everyone review the roadmap?',
      'Standup at 10 AM tomorrow.',
      'Updated the shared doc.'
    ],
    messages: [
      {
        id: 'msg-4-1',
        senderId: 'contact-2',
        content: 'Team — sprint planning is tomorrow at 2 PM.',
        type: 'text',
        timestamp: daysAgo(1),
        status: 'read'
      },
      {
        id: 'msg-4-2',
        senderId: 'contact-1',
        content: 'I will bring the marketing priorities list.',
        type: 'text',
        timestamp: daysAgo(1),
        status: 'read'
      },
      {
        id: 'msg-4-3',
        senderId: CURRENT_USER_ID,
        content: 'I added the admin template milestones to the shared doc.',
        type: 'text',
        timestamp: hoursAgo(8),
        status: 'read'
      },
      {
        id: 'msg-4-4',
        senderId: 'contact-3',
        content: 'Design handoff for the chat module is ready.',
        type: 'text',
        timestamp: hoursAgo(1),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-5',
    type: 'direct',
    contactId: 'contact-4',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 1,
    autoReplies: [
      'LGTM — merging now.',
      'Left a couple of comments on the PR.',
      'I will pick this up after lunch.',
      'Good catch, fixing it now.',
      'Tests are passing on my end.'
    ],
    messages: [
      {
        id: 'msg-5-1',
        senderId: CURRENT_USER_ID,
        content: 'Can you review my PR for the auth module when you get a chance?',
        type: 'text',
        timestamp: daysAgo(1),
        status: 'read'
      },
      {
        id: 'msg-5-2',
        senderId: 'contact-4',
        content: "Sure thing, I'll take a look this afternoon.",
        type: 'text',
        timestamp: hoursAgo(18),
        status: 'read'
      },
      {
        id: 'msg-5-3',
        senderId: 'contact-4',
        content: 'Reviewed — looks solid, left one small comment on the token refresh logic.',
        type: 'text',
        timestamp: hoursAgo(2),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-6',
    type: 'group',
    groupName: 'Engineering',
    groupAvatar: `${AVATAR_BASE_URL}/avatar-2.png`,
    memberIds: [CURRENT_USER_ID, 'contact-4', 'contact-6'],
    isPinned: false,
    isMuted: false,
    isFavourite: true,
    unreadCount: 2,
    autoReplies: [
      'Deploy went smoothly.',
      'Monitoring looks stable.',
      'I will check the logs.',
      'Rollback is ready if needed.',
      'All green on the dashboards.'
    ],
    messages: [
      {
        id: 'msg-6-1',
        senderId: 'contact-6',
        content: 'Heads up — scheduled maintenance this Saturday from 2 AM to 6 AM.',
        type: 'text',
        timestamp: daysAgo(2),
        status: 'read'
      },
      {
        id: 'msg-6-2',
        senderId: 'contact-4',
        content: 'Noted. I will hold off on any deploys that morning.',
        type: 'text',
        timestamp: daysAgo(2),
        status: 'read'
      },
      {
        id: 'msg-6-3',
        senderId: 'contact-6',
        content: 'Maintenance is complete, all services are back up.',
        type: 'text',
        timestamp: hoursAgo(10),
        status: 'delivered'
      },
      {
        id: 'msg-6-4',
        senderId: 'contact-4',
        content: 'Confirmed everything looks healthy on my end too.',
        type: 'text',
        timestamp: hoursAgo(9),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-7',
    type: 'direct',
    contactId: 'contact-7',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 4,
    autoReplies: [
      'I will loop in the hiring manager.',
      'Onboarding docs are ready to share.',
      'Let us schedule the interview for next week.',
      'Great, I will send the offer letter.',
      'Thanks for the quick turnaround!'
    ],
    messages: [
      {
        id: 'msg-7-1',
        senderId: 'contact-7',
        content: 'Hi John, we have three strong candidates for the platform engineer role.',
        type: 'text',
        timestamp: daysAgo(1),
        status: 'read'
      },
      {
        id: 'msg-7-2',
        senderId: 'contact-7',
        content: 'Can you join the final round interviews on Thursday?',
        type: 'text',
        timestamp: hoursAgo(12),
        status: 'delivered'
      },
      {
        id: 'msg-7-3',
        senderId: 'contact-7',
        content: 'Also, new hire onboarding for the design team starts Monday.',
        type: 'text',
        timestamp: hoursAgo(3),
        status: 'delivered'
      },
      {
        id: 'msg-7-4',
        senderId: 'contact-7',
        content: 'Let me know if you want to add anything to the onboarding checklist.',
        type: 'text',
        timestamp: minutesAgo(45),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-8',
    type: 'direct',
    contactId: 'contact-5',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 0,
    autoReplies: [
      'Budget is approved.',
      'I will send the updated forecast.',
      'Numbers look good this quarter.',
      'Let us review in the next finance sync.',
      'Approved from my side.'
    ],
    messages: [
      {
        id: 'msg-8-1',
        senderId: 'contact-5',
        content: 'The Q1 budget request has been approved by finance.',
        type: 'text',
        timestamp: daysAgo(4),
        status: 'read'
      },
      {
        id: 'msg-8-2',
        senderId: CURRENT_USER_ID,
        content: 'Great news, thanks for pushing that through Jessica.',
        type: 'text',
        timestamp: daysAgo(3),
        status: 'read'
      }
    ]
  },
  {
    id: 'conv-9',
    type: 'direct',
    contactId: 'contact-6',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 1,
    autoReplies: [
      'All servers are healthy.',
      'I will keep monitoring overnight.',
      'Backup completed successfully.',
      'No incidents to report.',
      'Patch rollout is complete.'
    ],
    messages: [
      {
        id: 'msg-9-1',
        senderId: 'contact-6',
        content: 'Quick heads up — CPU usage spiked on the staging server earlier.',
        type: 'text',
        timestamp: hoursAgo(15),
        status: 'read'
      },
      {
        id: 'msg-9-2',
        senderId: 'contact-6',
        content: 'It has since stabilized, but I am keeping an eye on it.',
        type: 'text',
        timestamp: hoursAgo(1),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-10',
    type: 'direct',
    contactId: 'contact-8',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 0,
    autoReplies: [
      'Reviewing the contract now.',
      'I will have redlines back to you today.',
      'This looks compliant.',
      'Let us schedule a call with the vendor.',
      'Approved for signature.'
    ],
    messages: [
      {
        id: 'msg-10-1',
        senderId: CURRENT_USER_ID,
        content: 'Can you review the new vendor contract before we sign?',
        type: 'text',
        timestamp: daysAgo(2),
        status: 'read'
      },
      {
        id: 'msg-10-2',
        senderId: 'contact-8',
        content: "I've reviewed it — a couple of clauses need adjusting, sending redlines shortly.",
        type: 'text',
        timestamp: daysAgo(1),
        status: 'read'
      }
    ]
  },
  {
    id: 'conv-11',
    type: 'direct',
    contactId: 'contact-9',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 2,
    autoReplies: [
      'I will follow up with the customer.',
      'Escalation has been resolved.',
      'Renewal call is scheduled for Friday.',
      'Customer satisfaction is trending up.',
      'Thanks for the quick help!'
    ],
    messages: [
      {
        id: 'msg-11-1',
        senderId: 'contact-9',
        content: 'We have an enterprise customer escalation — can we hop on a call?',
        type: 'text',
        timestamp: hoursAgo(5),
        status: 'read'
      },
      {
        id: 'msg-11-2',
        senderId: 'contact-9',
        content: 'They are unblocked now, but want a follow-up next week.',
        type: 'text',
        timestamp: hoursAgo(1),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-12',
    type: 'direct',
    contactId: 'contact-10',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 1,
    autoReplies: [
      'Pipeline is looking strong this quarter.',
      'I will send the updated deal sheet.',
      'That deal is close to closing.',
      'Let us align on pricing before the call.',
      'Great news on the renewal!'
    ],
    messages: [
      {
        id: 'msg-12-1',
        senderId: 'contact-10',
        content: 'Just closed the Meridian Corp deal — biggest one this quarter!',
        type: 'text',
        timestamp: hoursAgo(9),
        status: 'read'
      },
      {
        id: 'msg-12-2',
        senderId: 'contact-10',
        content: 'Two more enterprise deals are close to signing as well.',
        type: 'text',
        timestamp: minutesAgo(90),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-13',
    type: 'direct',
    contactId: 'contact-11',
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 0,
    autoReplies: [
      'Ticket has been resolved.',
      'I will escalate this internally.',
      'Customer confirmed the fix worked.',
      'Response time is looking good this week.',
      'Thanks for flagging that!'
    ],
    messages: [
      {
        id: 'msg-13-1',
        senderId: 'contact-11',
        content: 'Resolved the billing sync ticket from this morning.',
        type: 'text',
        timestamp: daysAgo(1),
        status: 'read'
      },
      {
        id: 'msg-13-2',
        senderId: CURRENT_USER_ID,
        content: 'Nice work, that one had been open for a while.',
        type: 'text',
        timestamp: hoursAgo(20),
        status: 'read'
      }
    ]
  },
  {
    id: 'conv-14',
    type: 'group',
    groupName: 'Marketing Squad',
    groupAvatar: `${AVATAR_BASE_URL}/avatar-14.png`,
    memberIds: [CURRENT_USER_ID, 'contact-1', 'contact-10'],
    isPinned: false,
    isMuted: false,
    isFavourite: false,
    unreadCount: 3,
    autoReplies: [
      'Campaign is performing well.',
      'I will update the creative brief.',
      'Let us align on messaging.',
      'Launch date is confirmed.',
      'Great collaboration on this one!'
    ],
    messages: [
      {
        id: 'msg-14-1',
        senderId: 'contact-1',
        content: 'The new campaign creative is ready for review.',
        type: 'text',
        timestamp: hoursAgo(7),
        status: 'read'
      },
      {
        id: 'msg-14-2',
        senderId: 'contact-10',
        content: 'Sales team loves the new messaging, should convert well.',
        type: 'text',
        timestamp: hoursAgo(3),
        status: 'delivered'
      },
      {
        id: 'msg-14-3',
        senderId: 'contact-1',
        content: 'Launching next Monday — final assets going out today.',
        type: 'text',
        timestamp: minutesAgo(30),
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-15',
    type: 'group',
    groupName: 'Leadership Sync',
    groupAvatar: `${AVATAR_BASE_URL}/avatar-15.png`,
    memberIds: [CURRENT_USER_ID, 'contact-5', 'contact-8', 'contact-9'],
    isPinned: false,
    isMuted: false,
    isFavourite: true,
    unreadCount: 0,
    autoReplies: [
      'Agreed, let us proceed.',
      'I will circulate the notes.',
      'Great alignment on priorities.',
      'Next sync is in two weeks.',
      'Thanks everyone for joining.'
    ],
    messages: [
      {
        id: 'msg-15-1',
        senderId: 'contact-5',
        content: 'Quarterly review notes are in the shared folder.',
        type: 'text',
        timestamp: daysAgo(5),
        status: 'read'
      },
      {
        id: 'msg-15-2',
        senderId: 'contact-9',
        content: 'Customer health scores are trending positive across the board.',
        type: 'text',
        timestamp: daysAgo(4),
        status: 'read'
      },
      {
        id: 'msg-15-3',
        senderId: CURRENT_USER_ID,
        content: 'Great alignment this quarter — thanks everyone.',
        type: 'text',
        timestamp: daysAgo(4),
        status: 'read'
      }
    ]
  }
]

const Application02Page = () => {
  return <ChatApplication01 currentUser={currentUser} contacts={contacts} conversations={conversations} />
}

export default Application02Page
