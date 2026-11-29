import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-26/features-section-26'

const tabsData = [
  {
    id: 'describe-workflow',
    icon: (
      <IconPlaceholder
        lucide='WorkflowIcon'
        tabler='IconSubtask'
        hugeicons='HierarchySquare01Icon'
        phosphor='TreeViewIcon'
        remixicon='RiNodeTree'
      />
    ),
    title: 'Describe your workflow',
    description:
      'Inform the agent about what you wish to automate, ranging from daily team summaries to lead follow-ups, ensuring clarity in your request.'
  },
  {
    id: 'connect-tools',
    icon: (
      <IconPlaceholder
        lucide='FolderSyncIcon'
        tabler='IconFolder'
        hugeicons='FolderSyncIcon'
        phosphor='Folder'
        remixicon='RiFolderLine'
      />
    ),
    title: 'Connect your tools',
    description:
      'Link Gmail, Slack, Notion, or any app your team already uses. The agent syncs data between them and builds context automatically.'
  },
  {
    id: 'review-and-refine',
    icon: (
      <IconPlaceholder
        lucide='PencilIcon'
        tabler='IconPencil'
        hugeicons='Edit03Icon'
        phosphor='PencilIcon'
        remixicon='RiPencilLine'
      />
    ),
    title: 'Review and refine',
    description:
      'Every run is transparent. Approve, edit, or rerun workflows anytime — the agent learns from feedback to perform even better next time.'
  }
]

const FeaturesPage = () => {
  return <Features data={tabsData} />
}

export default FeaturesPage
