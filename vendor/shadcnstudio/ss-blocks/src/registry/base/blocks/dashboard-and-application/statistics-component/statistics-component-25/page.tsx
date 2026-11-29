// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsRolesPermissions from '@/components/shadcn-studio/blocks/statistics-roles-permissions'

const roles = [
  {
    id: 'admin',
    name: 'Admin',
    users: 5,
    permissions: {
      read: 9,
      write: 9,
      create: 9,
      delete: 9,
      total: 9
    }
  },
  {
    id: 'editor',
    name: 'Editor',
    users: 8,
    permissions: {
      read: 9,
      write: 3,
      create: 2,
      delete: 0,
      total: 9
    }
  },
  {
    id: 'maintainer',
    name: 'Maintainer',
    users: 10,
    permissions: {
      read: 9,
      write: 3,
      create: 3,
      delete: 2,
      total: 9
    }
  },
  {
    id: 'subscriber',
    name: 'Subscriber',
    users: 10,
    permissions: {
      read: 2,
      write: 0,
      create: 0,
      delete: 0,
      total: 9
    }
  },
  {
    id: 'guest',
    name: 'Guest',
    users: 7,
    permissions: {
      read: 1,
      write: 0,
      create: 0,
      delete: 0,
      total: 9
    }
  }
]

const icons = {
  more: (
    <IconPlaceholder
      lucide='EllipsisVerticalIcon'
      tabler='IconDotsVertical'
      hugeicons='MoreVerticalCircle01Icon'
      phosphor='DotsThreeVerticalIcon'
      remixicon='RiMore2Fill'
      className='size-4'
    />
  ),

  edit: (
    <IconPlaceholder
      lucide='PencilIcon'
      tabler='IconPencil'
      hugeicons='PencilEdit01Icon'
      phosphor='PencilSimpleIcon'
      remixicon='RiPencilLine'
      className='size-4'
    />
  ),

  delete: (
    <IconPlaceholder
      lucide='Trash2Icon'
      tabler='IconTrash'
      hugeicons='Delete02Icon'
      phosphor='TrashIcon'
      remixicon='RiDeleteBinLine'
      className='size-4'
    />
  ),

  plus: (
    <IconPlaceholder
      lucide='PlusIcon'
      tabler='IconPlus'
      hugeicons='Add01Icon'
      phosphor='PlusIcon'
      remixicon='RiAddLine'
      className='size-4'
    />
  )
}

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <StatisticsRolesPermissions roles={roles} icons={icons} />
      </div>
    </div>
  )
}

export default StatisticsCardPreview
