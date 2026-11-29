// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Error from '@/components/shadcn-studio/blocks/error-page-08/error-page-08'

const orbit = [
  {
    key: 'search',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='text-muted-foreground size-5'
      />
    ),
    at: '-top-4 -left-24 lg:-left-32',
    delay: '0s',
    duration: '7s'
  },
  {
    key: 'companies',
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingsIcon'
        remixicon='RiBuilding4Line'
        className='size-5 text-blue-600 dark:text-blue-400'
      />
    ),
    at: '-top-10 -right-16 lg:-right-24',
    delay: '-2.4s',
    duration: '8s'
  },
  {
    key: 'reports',
    icon: (
      <IconPlaceholder
        lucide='PieChartIcon'
        tabler='IconChartPie2'
        hugeicons='PieChartIcon'
        phosphor='ChartPieIcon'
        remixicon='RiPieChartLine'
        className='text-muted-foreground size-5'
      />
    ),
    at: 'top-20 -right-28 lg:-right-40',
    delay: '-4.1s',
    duration: '6.5s'
  },
  {
    key: 'notes',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className='size-5 text-teal-600 dark:text-teal-400'
      />
    ),
    at: 'bottom-0 -left-32 lg:-left-44',
    delay: '-1.2s',
    duration: '7.5s'
  }
]

const icons = {
  home: (
    <IconPlaceholder
      lucide='HouseIcon'
      tabler='IconHome'
      hugeicons='Home03Icon'
      phosphor='HouseIcon'
      remixicon='RiHome4Line'
      className='size-4'
    />
  ),

  back: (
    <IconPlaceholder
      lucide='ArrowLeftIcon'
      tabler='IconArrowLeft'
      hugeicons='ArrowLeft01Icon'
      phosphor='ArrowLeftIcon'
      remixicon='RiArrowLeftLine'
      className='size-4'
    />
  ),

  metrics: (
    <IconPlaceholder
      lucide='LayoutDashboardIcon'
      tabler='IconLayoutDashboard'
      hugeicons='DashboardSquare02Icon'
      phosphor='SquaresFourIcon'
      remixicon='RiDashboardLine'
      className='size-4 text-sky-600 dark:text-sky-400'
    />
  ),

  people: (
    <IconPlaceholder
      lucide='UsersIcon'
      tabler='IconUsers'
      hugeicons='UserMultiple03Icon'
      phosphor='UsersIcon'
      remixicon='RiGroupLine'
      className='size-4 text-purple-600 dark:text-purple-400'
    />
  ),

  accounts: (
    <IconPlaceholder
      lucide='Building2Icon'
      tabler='IconBuilding'
      hugeicons='Building02Icon'
      phosphor='BuildingsIcon'
      remixicon='RiBuilding4Line'
      className='size-4 text-blue-600 dark:text-blue-400'
    />
  ),

  pipeline: (
    <IconPlaceholder
      lucide='TargetIcon'
      tabler='IconTarget'
      hugeicons='Target01Icon'
      phosphor='TargetIcon'
      remixicon='RiFocus2Line'
      className='text-destructive size-4'
    />
  )
}

const ErrorPage = () => {
  return <Error orbit={orbit} icons={icons} />
}

export default ErrorPage
