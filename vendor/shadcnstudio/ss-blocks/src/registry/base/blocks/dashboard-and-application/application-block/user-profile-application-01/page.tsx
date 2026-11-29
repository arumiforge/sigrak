// Component Imports
import UserProfileApplication01 from '@/components/shadcn-studio/blocks/user-profile-application-01/user-profile-application-01'

// Type Imports
import type { UserProfileData } from '@/components/shadcn-studio/blocks/user-profile-application-01/user-profile-application-01'

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'
const BRAND_LOGO_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo'

const data: UserProfileData = {
  user: {
    name: 'Sophia Bennett',
    avatar: `${AVATAR_BASE_URL}/avatar-5.png`,
    role: 'UX Designer',
    location: 'United States',
    joinedDate: 'April 2021'
  },
  infoSections: [
    {
      title: 'About',
      items: [
        { icon: 'user', label: 'Full Name', value: 'Sophia Bennett' },
        { icon: 'check-check', label: 'Status', value: 'Active' },
        { icon: 'star', label: 'Role', value: 'UX Designer' },
        { icon: 'flag', label: 'Country', value: 'United States' },
        { icon: 'languages', label: 'Languages', value: 'English' }
      ]
    },
    {
      title: 'Contacts',
      items: [
        { icon: 'phone', label: 'Contact', value: '(415) 555-0198' },
        { icon: 'messages-square', label: 'Skype', value: 'sophia.bennett' },
        { icon: 'mail', label: 'Email', value: 'sophia.bennett@example.com' }
      ]
    },
    {
      title: 'Teams',
      items: [
        { label: 'Backend Developer', value: '(126 Members)' },
        { label: 'React Developer', value: '(34 Members)' }
      ]
    }
  ],
  overviewSections: [
    {
      title: 'Overview',
      items: [
        { icon: 'check', label: 'Task Compiled', value: '13.5k' },
        { icon: 'user', label: 'Connections', value: '897' },
        { icon: 'layout-grid', label: 'Projects Compiled', value: '146' }
      ]
    }
  ],
  activityLog: [
    {
      id: 'act-001',
      description: '12 Invoices have been paid',
      timestamp: '12 min ago',
      detail: 'Invoices have been paid to the company.',
      attachment: { name: 'invoice.pdf', fileType: 'pdf' }
    },
    {
      id: 'act-002',
      description: 'Client Meeting',
      timestamp: '45 min ago',
      detail: 'Project meeting with john @10:15am',
      person: {
        name: 'Lester McCarthy (Client)',
        initials: 'LM',
        role: 'CEO of Pixinvent',
        avatar: `${AVATAR_BASE_URL}/avatar-3.png`
      }
    },
    {
      id: 'act-003',
      description: 'Created a new project for client',
      timestamp: '2 days ago',
      detail: '6 team members added to the project',
      teamMembers: [
        { name: 'Alex Carter', initials: 'AC', avatar: `${AVATAR_BASE_URL}/avatar-1.png` },
        { name: 'Mia Stewart', initials: 'MS', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
        { name: 'Noah Wilson', initials: 'NW', avatar: `${AVATAR_BASE_URL}/avatar-4.png` }
      ],
      teamExtraCount: 3
    }
  ],
  connectionsWidget: {
    actions: ['Share', 'Suggest Edits', 'Report Bug'],
    items: [
      {
        id: 'conn-001',
        name: 'Cecilia Payne',
        initials: 'CP',
        avatar: `${AVATAR_BASE_URL}/avatar-1.png`,
        totalConnections: '45 Connections',
        isConnected: false
      },
      {
        id: 'conn-002',
        name: 'Curtis Fletcher',
        initials: 'CF',
        avatar: `${AVATAR_BASE_URL}/avatar-2.png`,
        totalConnections: '1.32k Connections',
        isConnected: true
      },
      {
        id: 'conn-003',
        name: 'Alice Stone',
        initials: 'AS',
        avatar: `${AVATAR_BASE_URL}/avatar-3.png`,
        totalConnections: '125 Connections',
        isConnected: true
      },
      {
        id: 'conn-004',
        name: 'Darrell Barnes',
        initials: 'DB',
        avatar: `${AVATAR_BASE_URL}/avatar-4.png`,
        totalConnections: '456 Connections',
        isConnected: false
      },
      {
        id: 'conn-005',
        name: 'Eugenia Moore',
        initials: 'EM',
        avatar: `${AVATAR_BASE_URL}/avatar-5.png`,
        totalConnections: '1.2k Connections',
        isConnected: false
      }
    ]
  },
  teamsWidget: {
    actions: ['Share Teams', 'Suggest Edits', 'Report Bug'],
    items: [
      {
        id: 'team-w-001',
        name: 'React Developers',
        initials: 'RD',
        avatar: `${AVATAR_BASE_URL}/avatar-1.png`,
        totalMembers: '72 Members',
        badgeLabel: 'Developer'
      },
      {
        id: 'team-w-002',
        name: 'Vue Developers',
        initials: 'VD',
        avatar: `${AVATAR_BASE_URL}/avatar-2.png`,
        totalMembers: '58 Members',
        badgeLabel: 'Developer'
      },
      {
        id: 'team-w-003',
        name: 'Angular Developers',
        initials: 'AD',
        avatar: `${AVATAR_BASE_URL}/avatar-3.png`,
        totalMembers: '65 Members',
        badgeLabel: 'Developer'
      },
      {
        id: 'team-w-004',
        name: 'UI Designers',
        initials: 'UD',
        avatar: `${AVATAR_BASE_URL}/avatar-4.png`,
        totalMembers: '72 Members',
        badgeLabel: 'Designer'
      },
      {
        id: 'team-w-005',
        name: 'Digital Marketing',
        initials: 'DM',
        avatar: `${AVATAR_BASE_URL}/avatar-2.png`,
        totalMembers: '58 Members',
        badgeLabel: 'Marketing'
      }
    ]
  },
  projectTable: [
    {
      id: 'upp-001',
      name: 'Atlas CRM Revamp',
      type: 'Figma Project',
      logo: `${BRAND_LOGO_BASE_URL}/figma-icon.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/figma-icon.png`,
      leader: 'Olivia Reed',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-1.png`, initials: 'OR' },
        { avatar: `${AVATAR_BASE_URL}/avatar-3.png`, initials: 'JD' }
      ],
      teamExtraCount: 2,
      progress: 82
    },
    {
      id: 'upp-002',
      name: 'Nimbus Analytics Portal',
      type: 'Next.js Project',
      logo: `${BRAND_LOGO_BASE_URL}/nextjs-logo.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/nextjs-logo-dark.png`,
      leader: 'Liam Cooper',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-2.png`, initials: 'LC' },
        { avatar: `${AVATAR_BASE_URL}/avatar-4.png`, initials: 'MP' }
      ],
      teamExtraCount: 1,
      progress: 64
    },
    {
      id: 'upp-003',
      name: 'Shadcn UI Admin Dashboard',
      type: 'Shadcn Project',
      logo: `${BRAND_LOGO_BASE_URL}/shadcn-logo.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/shadcn-logo.png`,
      leader: 'Sophia Patel',
      team: [{ avatar: `${AVATAR_BASE_URL}/avatar-5.png`, initials: 'SP' }, { initials: 'AL' }],
      teamExtraCount: 3,
      progress: 47
    },
    {
      id: 'upp-004',
      name: 'Vertex System',
      type: 'Laravel Project',
      logo: `${BRAND_LOGO_BASE_URL}/laravel-icon.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/laravel-icon.png`,
      leader: 'Noah Bennett',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-7.png`, initials: 'NB' },
        { avatar: `${AVATAR_BASE_URL}/avatar-8.png`, initials: 'EA' }
      ],
      teamExtraCount: 2,
      progress: 91
    },
    {
      id: 'upp-005',
      name: 'Pulse API Gateway',
      type: 'MCP Project',
      logo: `${BRAND_LOGO_BASE_URL}/mcp-icon.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/mcp-icon.png`,
      leader: 'Ava Collins',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-9.png`, initials: 'AC' },
        { avatar: `${AVATAR_BASE_URL}/avatar-10.png`, initials: 'DN' }
      ],
      teamExtraCount: 1,
      progress: 58
    },
    {
      id: 'upp-006',
      name: 'eCommerce Website',
      type: 'React Project',
      logo: `${BRAND_LOGO_BASE_URL}/react-logo.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/react-logo.png`,
      leader: 'Ethan Miles',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-11.png`, initials: 'EM' },
        { avatar: `${AVATAR_BASE_URL}/avatar-12.png`, initials: 'HS' }
      ],
      teamExtraCount: 4,
      progress: 36
    },
    {
      id: 'upp-007',
      name: 'Mercury Billing Engine',
      type: 'MCP Project',
      logo: `${BRAND_LOGO_BASE_URL}/mcp-icon.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/mcp-icon.png`,
      leader: 'Mia Turner',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-1.png`, initials: 'MT' },
        { avatar: `${AVATAR_BASE_URL}/avatar-6.png`, initials: 'CK' },
        { initials: 'FG' }
      ],
      progress: 73
    },
    {
      id: 'upp-008',
      name: 'Quasar Support Desk',
      type: 'Next.js Project',
      logo: `${BRAND_LOGO_BASE_URL}/nextjs-logo.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/nextjs-logo-dark.png`,
      leader: 'Jacob Lee',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-3.png`, initials: 'JL' },
        { avatar: `${AVATAR_BASE_URL}/avatar-8.png`, initials: 'RW' },
        { initials: 'NH' }
      ],
      progress: 69
    },
    {
      id: 'upp-009',
      name: 'Beacon Knowledge Base',
      type: 'GitHub Project',
      logo: `${BRAND_LOGO_BASE_URL}/github-icon.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/github-white.png`,
      leader: 'Isabella Gray',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-4.png`, initials: 'IG' },
        { avatar: `${AVATAR_BASE_URL}/avatar-9.png`, initials: 'PS' }
      ],
      teamExtraCount: 3,
      progress: 54
    },
    {
      id: 'upp-010',
      name: 'Figma Design System',
      type: 'UI Project',
      logo: `${BRAND_LOGO_BASE_URL}/figma-icon.png`,
      logoDark: `${BRAND_LOGO_BASE_URL}/figma-icon.png`,
      leader: 'Henry Foster',
      team: [
        { avatar: `${AVATAR_BASE_URL}/avatar-2.png`, initials: 'HF' },
        { avatar: `${AVATAR_BASE_URL}/avatar-5.png`, initials: 'KT' },
        { initials: 'UE' }
      ],
      teamExtraCount: 2,
      progress: 88
    }
  ],
  teamCards: {
    actions: ['Rename Team', 'View Details', 'Add to Favorite', 'Delete'],
    items: [
      {
        id: 'team-c-001',
        title: 'React Developers',
        description: "We don't make assumptions about your technology stack, so you can develop features in React.",
        logo: `${BRAND_LOGO_BASE_URL}/react-logo.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/react-logo.png`,
        members: [
          { name: 'Ava Moore', initials: 'AM', avatar: `${AVATAR_BASE_URL}/avatar-1.png` },
          { name: 'Liam Clark', initials: 'LC', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
          { name: 'Noah Wilson', initials: 'NW', avatar: `${AVATAR_BASE_URL}/avatar-4.png` }
        ],
        extraMembersCount: 9,
        tags: [{ label: 'React' }, { label: 'Vite' }]
      },
      {
        id: 'team-c-002',
        title: 'Shadcn Team',
        description:
          'The development of Shadcn and its ecosystem is guided by an international team, some of whom have chosen.',
        logo: `${BRAND_LOGO_BASE_URL}/shadcn-logo.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/shadcn-logo.png`,
        members: [
          { name: 'Ethan Ross', initials: 'ER', avatar: `${AVATAR_BASE_URL}/avatar-8.png` },
          { name: 'Mia Stewart', initials: 'MS', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
          { name: 'David Park', initials: 'DP', avatar: `${AVATAR_BASE_URL}/avatar-7.png` }
        ],
        extraMembersCount: 4,
        tags: [{ label: 'Shadcn' }, { label: 'TypeScript' }]
      },
      {
        id: 'team-c-003',
        title: 'Creative Designers',
        description:
          'A design or product team is more than just the people on it. A team includes the people, the roles they play.',
        logo: `${BRAND_LOGO_BASE_URL}/figma-icon.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/figma-icon.png`,
        members: [
          { name: 'Ella King', initials: 'EK', avatar: `${AVATAR_BASE_URL}/avatar-1.png` },
          { name: 'Iris Hill', initials: 'IH', avatar: `${AVATAR_BASE_URL}/avatar-3.png` },
          { name: 'Owen Gray', initials: 'OG', avatar: `${AVATAR_BASE_URL}/avatar-4.png` }
        ],
        tags: [{ label: 'Figma' }, { label: 'Sketch' }]
      },
      {
        id: 'team-c-004',
        title: 'Support Team',
        description:
          'Support your team. Your customer support team is fielding the good, the bad, and the ugly day in and day out.',
        logo: `${BRAND_LOGO_BASE_URL}/discord-icon.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/discord-icon.png`,
        members: [
          { name: 'Luke James', initials: 'LJ', avatar: `${AVATAR_BASE_URL}/avatar-8.png` },
          { name: 'Aiden Cole', initials: 'AC', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
          { name: 'Jade Scott', initials: 'JS', avatar: `${AVATAR_BASE_URL}/avatar-7.png` }
        ],
        tags: [{ label: 'Support' }]
      },
      {
        id: 'team-c-005',
        title: 'Digital Marketing',
        description:
          'Digital marketing refers to advertising delivered through digital channels such as search engines, websites...',
        logo: `${BRAND_LOGO_BASE_URL}/twitter-icon.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/twitter-icon.png`,
        members: [
          { name: 'Nina Wood', initials: 'NW', avatar: `${AVATAR_BASE_URL}/avatar-1.png` },
          { name: 'Hugo Price', initials: 'HP', avatar: `${AVATAR_BASE_URL}/avatar-3.png` },
          { name: 'Tom Shaw', initials: 'TS', avatar: `${AVATAR_BASE_URL}/avatar-4.png` }
        ],
        extraMembersCount: 7,
        tags: [{ label: 'Twitter' }, { label: 'Social Media' }]
      },
      {
        id: 'team-c-006',
        title: 'Event',
        description:
          'Event marketing is a strategy that involves face-to-face contact between companies and their customers at special events like concerts, festivals, and conferences.',
        logo: `${BRAND_LOGO_BASE_URL}/google-icon.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/google-icon.png`,
        members: [
          { name: 'Leo Dunn', initials: 'LD', avatar: `${AVATAR_BASE_URL}/avatar-8.png` },
          { name: 'Ruby Bell', initials: 'RB', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
          { name: 'Max Ford', initials: 'MF', avatar: `${AVATAR_BASE_URL}/avatar-7.png` }
        ],
        tags: [{ label: 'Event' }]
      },
      {
        id: 'team-c-007',
        title: 'Next.js Team',
        description:
          'Next.js is a React framework that enables functionality such as server-side rendering and generating static websites for React-based web applications.',
        logo: `${BRAND_LOGO_BASE_URL}/nextjs-logo.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/nextjs-logo-dark.png`,
        members: [
          { name: 'John Burns', initials: 'JB', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
          { name: 'Jacob Doe', initials: 'JD', avatar: `${AVATAR_BASE_URL}/avatar-5.png` },
          { name: 'Maxton Hall', initials: 'MH', avatar: `${AVATAR_BASE_URL}/avatar-1.png` }
        ],
        tags: [{ label: 'Next.js' }]
      },
      {
        id: 'team-c-008',
        title: 'Animation Team',
        description:
          'Animation is a creative process that involves creating moving images and visual effects for various media, including films, television, and digital platforms.',
        logo: `${BRAND_LOGO_BASE_URL}/motion-logo.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/motion-logo.png`,
        members: [
          { name: 'Dutt M', initials: 'DM', avatar: `${AVATAR_BASE_URL}/avatar-6.png` },
          { name: 'Michaela Brown', initials: 'MB', avatar: `${AVATAR_BASE_URL}/avatar-9.png` },
          { name: 'Hardy Stone', initials: 'HS', avatar: `${AVATAR_BASE_URL}/avatar-3.png` }
        ],
        tags: [{ label: 'Animation' }]
      },
      {
        id: 'team-c-009',
        title: 'MCP Team',
        description:
          'A cross-functional team that develops and manages Model Context Protocol solutions and scalable communication between AI applications',
        logo: `${BRAND_LOGO_BASE_URL}/mcp-icon.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/mcp-icon.png`,
        extraMembersCount: 4,
        members: [
          { name: 'Jordon Cox', initials: 'JC', avatar: `${AVATAR_BASE_URL}/avatar-7.png` },
          { name: 'Jane Doe', initials: 'JD', avatar: `${AVATAR_BASE_URL}/avatar-10.png` },
          { name: 'Harry Smith', initials: 'HS', avatar: `${AVATAR_BASE_URL}/avatar-11.png` }
        ],
        tags: [{ label: 'MCP' }]
      }
    ]
  },
  projectCards: {
    actions: ['Rename Project', 'View Details', 'Add to Favorite', 'Delete'],
    items: [
      {
        id: 'proj-c-001',
        title: 'Social Banners',
        client: 'Christian Jimenez',
        logo: `${BRAND_LOGO_BASE_URL}/twitter-icon.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/twitter-icon.png`,
        budgetSpent: '$24.8k',
        budgetTotal: '$18.2k',
        startDate: '14/2/21',
        deadline: '28/2/22',
        description: 'We are Consulting, Software Development and Web Development Services.',
        allHours: '380/244',
        tasks: '328/344',
        completion: 95,
        daysLeftLabel: '28 days left',
        members: [
          { name: 'Ava Moore', initials: 'AM', avatar: `${AVATAR_BASE_URL}/avatar-1.png` },
          { name: 'Mia Stewart', initials: 'MS', avatar: `${AVATAR_BASE_URL}/avatar-3.png` },
          { name: 'Noah Wilson', initials: 'NW', avatar: `${AVATAR_BASE_URL}/avatar-4.png` }
        ],
        membersLabel: '280 members',
        commentsCount: '15'
      },
      {
        id: 'proj-c-002',
        title: 'Create Website',
        client: 'Hulda Wright',
        logo: `${BRAND_LOGO_BASE_URL}/react-logo.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/react-logo.png`,
        budgetSpent: '$8.5k',
        budgetTotal: '$2.43k',
        startDate: '10/2/19',
        deadline: '12/9/22',
        description: 'Your domain name should reflect your products or services so that your...',
        allHours: '380/820',
        tasks: '302/420',
        completion: 72,
        daysLeftLabel: '126 days left',
        members: [
          { name: 'Aiden Cole', initials: 'AC', avatar: `${AVATAR_BASE_URL}/avatar-3.png` },
          { name: 'Tom Shaw', initials: 'TS', avatar: `${AVATAR_BASE_URL}/avatar-4.png` },
          { name: 'Ruby Bell', initials: 'RB', avatar: `${AVATAR_BASE_URL}/avatar-2.png` }
        ],
        membersLabel: '137 members',
        commentsCount: '120'
      },
      {
        id: 'proj-c-003',
        title: 'Admin Template',
        client: 'Jeffrey Phillips',
        logo: `${BRAND_LOGO_BASE_URL}/nextjs-logo.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/nextjs-logo-dark.png`,
        budgetSpent: '$2.4k',
        budgetTotal: '$1.8k',
        startDate: '18/8/21',
        deadline: '21/6/22',
        description: "Time is our most valuable asset, that's why we want to help you save it.",
        allHours: '98/135',
        tasks: '38/90',
        completion: 42,
        daysLeftLabel: '15 days left',
        members: [
          { name: 'Ethan Ross', initials: 'ER', avatar: `${AVATAR_BASE_URL}/avatar-8.png` },
          { name: 'Liam Clark', initials: 'LC', avatar: `${AVATAR_BASE_URL}/avatar-1.png` },
          { name: 'Ruby Bell', initials: 'RB', avatar: `${AVATAR_BASE_URL}/avatar-2.png` }
        ],
        membersLabel: '1.1k members',
        commentsCount: '236'
      },
      {
        id: 'proj-c-004',
        title: 'Figma Dashboard',
        client: 'Jerry Greene',
        logo: `${BRAND_LOGO_BASE_URL}/figma-icon.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/figma-icon.png`,
        budgetSpent: '$52.7k',
        budgetTotal: '$28.4k',
        startDate: '12/12/20',
        deadline: '25/12/21',
        description: "Time is our most valuable asset, that's why we want to help you save it.",
        allHours: '142/420',
        tasks: '100/285',
        completion: 35,
        daysLeftLabel: '5 days left',
        members: [
          { name: 'Luke James', initials: 'LJ', avatar: `${AVATAR_BASE_URL}/avatar-8.png` },
          { name: 'Mia Stewart', initials: 'MS', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
          { name: 'Jade Scott', initials: 'JS', avatar: `${AVATAR_BASE_URL}/avatar-7.png` }
        ],
        membersLabel: '82 members',
        commentsCount: '20'
      },
      {
        id: 'proj-c-005',
        title: 'CI/CD Pipeline',
        client: 'Ricky McDonald',
        logo: `${BRAND_LOGO_BASE_URL}/github-icon.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/github-white.png`,
        budgetSpent: '$980',
        budgetTotal: '$420',
        startDate: '24/7/21',
        deadline: '8/10/21',
        description: 'CI/CD pipeline to automate the software delivery process and ensure faster reliable releases.',
        allHours: '880/421',
        tasks: '95/140',
        completion: 68,
        daysLeftLabel: '45 days left',
        members: [
          { name: 'David Park', initials: 'DP', avatar: `${AVATAR_BASE_URL}/avatar-7.png` },
          { name: 'Iris Hill', initials: 'IH', avatar: `${AVATAR_BASE_URL}/avatar-6.png` },
          { name: 'Ruby Bell', initials: 'RB', avatar: `${AVATAR_BASE_URL}/avatar-2.png` }
        ],
        membersLabel: '458 members',
        commentsCount: '98'
      },
      {
        id: 'proj-c-006',
        title: 'Logo Design',
        client: 'Olive Strickland',
        logo: `${BRAND_LOGO_BASE_URL}/sketch-logo.png`,
        logoDark: `${BRAND_LOGO_BASE_URL}/sketch-logo.png`,
        budgetSpent: '$1.3k',
        budgetTotal: '$655',
        startDate: '17/8/21',
        deadline: '02/11/21',
        description: 'Premium logo designs created by top logo designers. Create the branding.',
        allHours: '580/445',
        tasks: '290/290',
        completion: 100,
        daysLeftLabel: '4 days left',
        members: [
          { name: 'Jade Scott', initials: 'JS', avatar: `${AVATAR_BASE_URL}/avatar-6.png` },
          { name: 'Mia Stewart', initials: 'MS', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
          { name: 'Aiden Cole', initials: 'AC', avatar: `${AVATAR_BASE_URL}/avatar-3.png` }
        ],
        membersLabel: '16 members',
        commentsCount: '98'
      }
    ]
  },
  connectionCards: {
    actions: ['Share Connection', 'Block Connection', 'Delete'],
    items: [
      {
        id: 'conn-c-001',
        name: 'Mark Gilbert',
        role: 'UI Designer',
        initials: 'MG',
        avatar: `${AVATAR_BASE_URL}/avatar-1.png`,
        tags: [{ label: 'Figma' }, { label: 'Sketch' }],
        stats: { projects: '18', tasks: '834', connections: '129' },
        isConnected: true
      },
      {
        id: 'conn-c-002',
        name: 'Eugenia Parsons',
        role: 'Developer',
        initials: 'EP',
        avatar: `${AVATAR_BASE_URL}/avatar-2.png`,
        tags: [{ label: 'Angular' }, { label: 'React' }],
        stats: { projects: '112', tasks: '2.31k', connections: '1.28k' },
        isConnected: false
      },
      {
        id: 'conn-c-003',
        name: 'Francis Byrd',
        role: 'Developer',
        initials: 'FB',
        avatar: `${AVATAR_BASE_URL}/avatar-3.png`,
        tags: [{ label: 'HTML' }, { label: 'React' }],
        stats: { projects: '32', tasks: '1.25k', connections: '890' },
        isConnected: false
      },
      {
        id: 'conn-c-004',
        name: 'Leon Lucas',
        role: 'UI/UX Designer',
        initials: 'LL',
        avatar: `${AVATAR_BASE_URL}/avatar-4.png`,
        tags: [{ label: 'Figma' }, { label: 'Sketch' }, { label: 'Photoshop' }],
        stats: { projects: '86', tasks: '12.4k', connections: '890' },
        isConnected: false
      },
      {
        id: 'conn-c-005',
        name: 'Jayden Rogers',
        role: 'Full Stack Developer',
        initials: 'JR',
        avatar: `${AVATAR_BASE_URL}/avatar-5.png`,
        tags: [{ label: 'React' }, { label: 'HTML' }, { label: 'Node.js' }],
        stats: { projects: '244', tasks: '23.8k', connections: '2.14k' },
        isConnected: true
      },
      {
        id: 'conn-c-006',
        name: 'Jeanette Powell',
        role: 'SEO',
        initials: 'JP',
        avatar: `${AVATAR_BASE_URL}/avatar-6.png`,
        tags: [{ label: 'Analysis' }, { label: 'Writing' }],
        stats: { projects: '32', tasks: '1.28k', connections: '1.27k' },
        isConnected: false
      }
    ]
  }
}

const UserProfileApplication01Page = () => {
  return <UserProfileApplication01 data={data} />
}

export default UserProfileApplication01Page
