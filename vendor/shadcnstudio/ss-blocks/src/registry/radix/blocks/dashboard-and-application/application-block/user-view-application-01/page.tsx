// Component Imports
import UserViewApplication01 from '@/components/shadcn-studio/blocks/user-view-application-01/user-view-application-01'

// Type Imports
import type { AppUser } from '@/components/shadcn-studio/blocks/user-view-application-01/user-view-application-01'

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const user: AppUser = {
  id: 'user-001',
  name: 'Isabella Nguyen',
  email: 'isabella.nguyen@example.com',
  avatar: `${AVATAR_BASE_URL}/avatar-5.png`,
  role: 'Admin',
  plan: 'Enterprise',
  status: 'Active',
  billing: 'Auto Debit',
  company: 'WebLabs Studio',
  country: 'United States',
  contact: '+1 (555) 010-2005',
  joinedDate: '2023-03-12T00:00:00.000Z',
  username: 'isabella.nguyen',
  billingEmail: 'billing@weblabs.studio',
  taxId: 'TAX-88213-US',
  language: 'English',
  tasksDone: 128,
  projectsDone: 1420,
  projects: [
    {
      id: 'proj-001',
      name: 'BGC eCommerce App',
      type: 'React Project',
      leader: 'Eileen Torres',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-1.png`, initials: 'ET' },
        { avatar: `${AVATAR_BASE_URL}/avatar-2.png`, initials: 'MC' },
        { avatar: `${AVATAR_BASE_URL}/avatar-3.png`, initials: 'EW' }
      ],
      teamExtraCount: 2,
      progress: 45,
      updatedAt: 'Updated 1 day ago'
    },
    {
      id: 'proj-002',
      name: 'Support Desk Revamp',
      type: 'Next.js Project',
      leader: 'David Park',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-4.png`, initials: 'DP' },
        { avatar: `${AVATAR_BASE_URL}/avatar-6.png`, initials: 'AT' }
      ],
      progress: 72,
      updatedAt: 'Updated 3 days ago'
    },
    {
      id: 'proj-003',
      name: 'Marketing Site Redesign',
      type: 'Figma Project',
      leader: 'Sarah Johnson',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-7.png`, initials: 'SJ' },
        { avatar: `${AVATAR_BASE_URL}/avatar-8.png`, initials: 'LN' },
        { avatar: `${AVATAR_BASE_URL}/avatar-9.png`, initials: 'NK' }
      ],
      teamExtraCount: 1,
      progress: 30,
      updatedAt: 'Updated 5 days ago'
    },
    {
      id: 'proj-004',
      name: 'Mobile Onboarding Flow',
      type: 'React Native Project',
      leader: 'Jessica Martinez',
      team: [{ avatar: `${AVATAR_BASE_URL}/avatar-10.png`, initials: 'JM' }],
      progress: 88,
      updatedAt: 'Updated 1 week ago'
    },
    {
      id: 'proj-005',
      name: 'Internal Analytics Dashboard',
      type: 'Vue Project',
      leader: 'Alex Thompson',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-11.png`, initials: 'AT' },
        { avatar: `${AVATAR_BASE_URL}/avatar-12.png`, initials: 'RG' }
      ],
      progress: 15,
      updatedAt: 'Updated 2 weeks ago'
    },
    {
      id: 'proj-006',
      name: 'Customer Feedback Portal',
      type: 'React Project',
      leader: 'Lisa Nguyen',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-13.png`, initials: 'LN' },
        { avatar: `${AVATAR_BASE_URL}/avatar-14.png`, initials: 'TB' }
      ],
      progress: 60,
      updatedAt: 'Updated 3 weeks ago'
    }
  ],
  activityLog: [
    {
      id: 'act-001',
      description: 'Created project proposal',
      detail: 'Drafted the initial proposal document for the Q3 marketing campaign.',
      timestamp: '2 hours ago',
      attachment: { name: 'Q3-Proposal.pdf', fileType: 'pdf' }
    },
    {
      id: 'act-002',
      description: 'Client Meeting',
      detail: 'Project meeting with john @10:15am',
      timestamp: '45 min ago',
      person: {
        name: 'Lester McCarthy (Client)',
        role: 'CEO of Pixinvent',
        avatar: `${AVATAR_BASE_URL}/avatar-15.png`,
        initials: 'LM'
      }
    },
    {
      id: 'act-005',
      description: 'Assigned new team members',
      detail: 'Added three engineers to the Support Desk Revamp project.',
      timestamp: '2 days ago',
      teamMembers: [
        { name: 'David Park', initials: 'DP', avatar: `${AVATAR_BASE_URL}/avatar-4.png` },
        { name: 'Alex Thompson', initials: 'AT', avatar: `${AVATAR_BASE_URL}/avatar-11.png` },
        { name: 'Rachel Green', initials: 'RG', avatar: `${AVATAR_BASE_URL}/avatar-12.png` }
      ],
      teamExtraCount: 2
    }
  ],
  billingPlan: {
    name: 'Enterprise',
    price: 499,
    period: 'month',
    isPopular: false,
    features: ['Unlimited Users', '1TB storage', '24/7 Support', 'Advanced Analytics', 'SLA', 'Custom Integrations'],
    daysUsed: 8,
    totalDays: 30
  },
  invoices: [
    { id: 'inv-001', number: '#5030', status: 'paid', total: 500, issuedDate: '2026-06-15T00:00:00.000Z' },
    { id: 'inv-002', number: '#5031', status: 'pending', total: 500, issuedDate: '2026-07-15T00:00:00.000Z' },
    { id: 'inv-003', number: '#5032', status: 'cancelled', total: 250, issuedDate: '2026-05-01T00:00:00.000Z' },
    { id: 'inv-004', number: '#5033', status: 'draft', total: 500, issuedDate: '2026-08-01T00:00:00.000Z' }
  ],
  socialLinks: [
    { platform: 'twitter', url: 'https://twitter.com/isabellanguyen' },
    { platform: 'linkedin', url: 'https://linkedin.com/in/isabellanguyen' }
  ],
  recentDevices: [
    {
      id: 'device-001-1',
      browser: 'Chrome on Windows',
      device: 'Dell XPS 15',
      location: 'United States',
      lastActive: 'Active now',
      isCurrentDevice: true
    },
    {
      id: 'device-001-2',
      browser: 'Safari on iPhone',
      device: 'iPhone 15 Pro',
      location: 'United States',
      lastActive: '2 days ago'
    },
    {
      id: 'device-001-3',
      browser: 'Firefox on macOS',
      device: 'MacBook Pro 16"',
      location: 'Canada',
      lastActive: '1 week ago'
    }
  ],
  twoFactorEnabled: true,
  notificationSettings: [
    {
      id: 'new-for-you',
      title: 'New for you',
      description: 'Email when someone follows you or mentions you.',
      email: true,
      browser: true,
      app: false
    },
    {
      id: 'account-activity',
      title: 'Account activity',
      description: 'Notify when there is unusual account activity.',
      email: true,
      browser: true,
      app: true
    },
    {
      id: 'billing-updates',
      title: 'Billing updates',
      description: 'Get notified about invoices and billing changes.',
      email: true,
      browser: false,
      app: false
    },
    {
      id: 'product-updates',
      title: 'Product updates',
      description: 'Occasional announcements about new features.',
      email: false,
      browser: true,
      app: false
    }
  ]
}

const UserViewApplication01Page = () => {
  return <UserViewApplication01 user={user} />
}

export default UserViewApplication01Page
