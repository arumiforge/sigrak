import { Fragment } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import CompareUILib from '@/components/shadcn-studio/blocks/compare-03/compare-03'

const rowdata = [
  {
    name: 'Features',
    isKey: true,
    columnData: [
      'Model Quality',
      'Response Speed',
      'Long Context Window',
      'Creative Writing & Ideation',
      'Language Support',
      'Coding & Debugging',
      'Best Use Case Fit',
      'Math & Logical Problem Solving',
      'Real-Time Web Search',
      'Multimodal Support (Image/Audio)',
      'Fine-Tuning Availability'
    ]
  },
  {
    name: 'ChatGPT',
    iconUrl: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-04.png',
    isHighlighted: true,
    columnData: [
      'Balanced, strong across tasks',
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='chatgpt-speed'
        className='size-6 text-green-600'
      />,
      'Up to 1M tokens',
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='chatgpt-creative'
        className='size-6 text-green-600'
      />,
      'Wide multilingual support',
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='chatgpt-coding'
        className='size-6 text-green-600'
      />,
      'Generalist',
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='chatgpt-math'
        className='size-6 text-green-600'
      />,
      <Fragment key='chatgpt-web'>
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-6 text-red-600'
        />{' '}
        <span className='text-muted-foreground'>(Depends on plan)</span>
      </Fragment>,
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='chatgpt-multimodal'
        className='size-6 text-green-600'
      />,
      'Yes'
    ]
  },
  {
    name: 'Claude',
    iconUrl: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-05.png',
    columnData: [
      'Exceptional reasoning',
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='claude-speed'
        className='size-6 text-green-600'
      />,
      <Fragment key='claude-context'>
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-6 text-green-600'
        />{' '}
        <span className='text-muted-foreground'>(Industry - Leading)</span>
      </Fragment>,
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='claude-creative'
        className='size-6 text-green-600'
      />,
      'Strong multilingual reasoning',
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='claude-coding'
        className='size-6 text-green-600'
      />,
      'Reasoning',
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='claude-math'
        className='size-6 text-green-600'
      />,
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='claude-web'
        className='size-6 text-green-600'
      />,
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='claude-multimodal'
        className='size-6 text-green-600'
      />,
      'Limited'
    ]
  },
  {
    name: 'DeepSeek',
    iconUrl: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-06.png',
    columnData: [
      'Optimized for logic & speed',
      <IconPlaceholder
        lucide='XIcon'
        tabler='IconX'
        hugeicons='Cancel01Icon'
        phosphor='XIcon'
        remixicon='RiCloseLine'
        key='deepseek-speed'
        className='size-6 text-red-600'
      />,
      'Good handling',
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='deepseek-creative'
        className='size-6 text-green-600'
      />,
      <Fragment key='deepseek-language'>
        <span className='text-muted-foreground'>Excellent Chinese & English</span>
      </Fragment>,
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='deepseek-coding'
        className='size-6 text-green-600'
      />,
      'Coding',
      <Fragment key='deepseek-math'>
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-6 text-green-600'
        />{' '}
        <span className='text-muted-foreground'>(Strongest)</span>
      </Fragment>,
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        key='deepseek-web'
        className='size-6 text-green-600'
      />,
      <IconPlaceholder
        lucide='XIcon'
        tabler='IconX'
        hugeicons='Cancel01Icon'
        phosphor='XIcon'
        remixicon='RiCloseLine'
        key='deepseek-multimodal'
        className='size-6 text-red-600'
      />,
      'Yes'
    ]
  }
]

const CompareUILibPage = () => {
  return <CompareUILib rowdata={rowdata} />
}

export default CompareUILibPage
