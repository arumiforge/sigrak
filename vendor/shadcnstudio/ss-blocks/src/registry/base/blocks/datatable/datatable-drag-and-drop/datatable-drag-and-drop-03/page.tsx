import { Card } from '@/components/ui/card'

import HelpCenterTree, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-drag-and-drop-03/datatable-drag-and-drop-03'

const articles: Item[] = [
  {
    id: 'cat-onboard',
    title: 'Onboarding',
    kind: 'category',
    parentId: null,
    views: 0,
    readMinutes: 0,
    author: 'Ava Brooks',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    updated: '1h ago'
  },
  {
    id: 'art-workspace',
    title: 'Create a workspace',
    kind: 'article',
    parentId: 'cat-onboard',
    status: 'published',
    views: 5320,
    readMinutes: 4,
    helpful: 94,
    author: 'Ava Brooks',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    updated: '1h ago'
  },
  {
    id: 'art-profile',
    title: 'Complete your profile',
    kind: 'article',
    parentId: 'cat-onboard',
    status: 'published',
    views: 2740,
    readMinutes: 3,
    helpful: 88,
    author: 'Jonas Weber',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    updated: 'Yesterday'
  },
  {
    id: 'art-roles',
    title: 'Choose team roles',
    kind: 'article',
    parentId: 'cat-onboard',
    status: 'draft',
    views: 0,
    readMinutes: 6,
    author: 'Jonas Weber',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    updated: '3d ago'
  },
  {
    id: 'art-tour',
    title: 'Take the product tour',
    kind: 'article',
    parentId: 'cat-onboard',
    status: 'published',
    views: 1190,
    readMinutes: 2,
    helpful: 91,
    author: 'Sofia Marin',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    updated: '1w ago'
  },
  {
    id: 'cat-billing',
    title: 'Billing and plans',
    kind: 'category',
    parentId: null,
    views: 0,
    readMinutes: 0,
    author: 'Marcus Lee',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    updated: '4d ago'
  },
  {
    id: 'art-plans',
    title: 'Compare plans',
    kind: 'article',
    parentId: 'cat-billing',
    status: 'published',
    views: 3475,
    readMinutes: 5,
    helpful: 79,
    author: 'Marcus Lee',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    updated: '4d ago'
  },
  {
    id: 'art-invoices',
    title: 'Download past invoices',
    kind: 'article',
    parentId: 'cat-billing',
    status: 'archived',
    views: 640,
    readMinutes: 2,
    helpful: 72,
    author: 'Marcus Lee',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    updated: '2w ago'
  },
  {
    id: 'art-card',
    title: 'Update the payment card',
    kind: 'article',
    parentId: 'cat-billing',
    status: 'published',
    views: 2215,
    readMinutes: 3,
    helpful: 85,
    author: 'Hana Sato',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    updated: '5d ago'
  },
  {
    id: 'cat-security',
    title: 'Security and access',
    kind: 'category',
    parentId: null,
    views: 0,
    readMinutes: 0,
    author: 'Noor Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    updated: '6h ago'
  },
  {
    id: 'art-sso',
    title: 'Single sign-on with SAML',
    kind: 'article',
    parentId: 'cat-security',
    status: 'published',
    views: 1260,
    readMinutes: 7,
    helpful: 83,
    author: 'Noor Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    updated: '6h ago'
  },
  {
    id: 'art-2fa',
    title: 'Set up two-factor login',
    kind: 'article',
    parentId: 'cat-security',
    status: 'published',
    views: 4082,
    readMinutes: 3,
    helpful: 96,
    author: 'Elif Demir',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    updated: '2d ago'
  },
  {
    id: 'art-audit',
    title: 'Audit log retention',
    kind: 'article',
    parentId: 'cat-security',
    status: 'draft',
    views: 0,
    readMinutes: 4,
    author: 'Noor Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    updated: '1d ago'
  },
  {
    id: 'cat-integrations',
    title: 'Integrations',
    kind: 'category',
    parentId: null,
    views: 0,
    readMinutes: 0,
    author: 'Leo Grant',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    updated: '1d ago'
  },
  {
    id: 'art-slack',
    title: 'Connect Slack alerts',
    kind: 'article',
    parentId: 'cat-integrations',
    status: 'published',
    views: 2930,
    readMinutes: 4,
    helpful: 90,
    author: 'Leo Grant',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    updated: '1d ago'
  },
  {
    id: 'art-zapier',
    title: 'Automate with Zapier',
    kind: 'article',
    parentId: 'cat-integrations',
    status: 'published',
    views: 1575,
    readMinutes: 5,
    helpful: 86,
    author: 'Yuki Tanaka',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    updated: '4d ago'
  },
  {
    id: 'art-webhooks',
    title: 'Webhook retry policy',
    kind: 'article',
    parentId: 'cat-integrations',
    status: 'draft',
    views: 0,
    readMinutes: 6,
    author: 'Yuki Tanaka',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    updated: '6d ago'
  },
  {
    id: 'cat-trouble',
    title: 'Troubleshooting',
    kind: 'category',
    parentId: null,
    views: 0,
    readMinutes: 0,
    author: 'Ruth Adeyemi',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    updated: '3h ago'
  },
  {
    id: 'art-login',
    title: 'Fix login loops on Safari',
    kind: 'article',
    parentId: 'cat-trouble',
    status: 'published',
    views: 3300,
    readMinutes: 3,
    helpful: 93,
    author: 'Ruth Adeyemi',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    updated: '3h ago'
  },
  {
    id: 'art-export',
    title: 'Export failing with timeout',
    kind: 'article',
    parentId: 'cat-trouble',
    status: 'draft',
    views: 0,
    readMinutes: 4,
    author: 'Ruth Adeyemi',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    updated: '1d ago'
  },
  {
    id: 'art-changelog',
    title: 'Product changelog',
    kind: 'article',
    parentId: null,
    status: 'published',
    views: 8905,
    readMinutes: 5,
    helpful: 81,
    author: 'Ava Brooks',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    updated: 'Today'
  },
  {
    id: 'art-status',
    title: 'Service status and uptime',
    kind: 'article',
    parentId: null,
    status: 'published',
    views: 6120,
    readMinutes: 2,
    helpful: 97,
    author: 'Omar Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    updated: 'Today'
  },
  {
    id: 'art-contact',
    title: 'Contact support',
    kind: 'article',
    parentId: null,
    status: 'published',
    views: 4410,
    readMinutes: 1,
    helpful: 89,
    author: 'Sofia Marin',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    updated: '2w ago'
  }
]

const HelpCenterPreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <HelpCenterTree
            data={articles}
            publishedBy={{
              name: 'Ava Brooks',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
              time: '2h ago'
            }}
          />
        </Card>
      </div>
    </div>
  )
}

export default HelpCenterPreview
