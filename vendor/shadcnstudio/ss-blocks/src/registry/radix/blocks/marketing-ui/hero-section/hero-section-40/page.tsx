import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Header from '@/components/shadcn-studio/blocks/hero-section-40/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-40/hero-section-40'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-section-40/hero-navigation'

const navigationData: Navigation[] = [
  {
    title: 'Features',
    href: '#'
  },
  {
    title: 'Use cases',
    contentClassName: '!w-141 grid-cols-2',
    splitItems: true,
    items: [
      {
        type: 'section',
        title: 'Sales & Customer Operations',
        items: [
          {
            title: 'Pipeline Management',
            href: '#',
            description: 'Track movement, update statuses, and flag stalled deals.',
            icon: (
              <IconPlaceholder
                lucide='GitPullRequestDraftIcon'
                tabler='IconGitPullRequestDraft'
                hugeicons='GitPullRequestDraftIcon'
                phosphor='GitPullRequest'
                remixicon='RiGitPrDraftLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Customer Onboarding',
            href: '#',
            description: 'Automate welcome emails, account setup, and key guidance.',
            icon: (
              <IconPlaceholder
                lucide='UserIcon'
                tabler='IconUser'
                hugeicons='User02Icon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Support Escalations',
            href: '#',
            description: 'Detect urgency and route issues to the right team faster.',
            icon: (
              <IconPlaceholder
                lucide='HeadphonesIcon'
                tabler='IconHeadphones'
                hugeicons='HeadphonesIcon'
                phosphor='HeadphonesIcon'
                remixicon='RiHeadphoneLine'
                className='size-4'
              />
            )
          }
        ]
      },
      {
        type: 'section',
        title: 'Internal Productivity Workflows',
        items: [
          {
            title: 'Knowledge Retrieval',
            href: '#',
            description: 'Ask AI and get instant answers from your tools/docs.',
            icon: (
              <IconPlaceholder
                lucide='BrainCircuitIcon'
                tabler='IconBrain'
                hugeicons='AiBrain04Icon'
                phosphor='HeadCircuitIcon'
                remixicon='RiBrainLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Task Automation',
            href: '#',
            description: 'Convert messages into tasks and assign them automatically.',
            icon: (
              <IconPlaceholder
                lucide='GitCompareArrowsIcon'
                tabler='IconGitCompare'
                hugeicons='GitCompareArrows'
                phosphor='GitDiffIcon'
                remixicon='RiGitPullRequestLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Data Cleanup',
            href: '#',
            description: 'Auto-correct entries, remove duplicates, sync records.',
            icon: (
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />
            )
          }
        ]
      }
    ]
  },
  {
    title: 'Testimonials',
    href: '#'
  },
  {
    title: 'Pricing',
    href: '#'
  }
]

const HeroSectionPage = () => {
  return (
    <>
      {/* Header Section */}
      <Header navigationData={navigationData} />

      {/* Main Content */}
      <main className='flex flex-col'>
        <HeroSection />
      </main>
    </>
  )
}

export default HeroSectionPage
