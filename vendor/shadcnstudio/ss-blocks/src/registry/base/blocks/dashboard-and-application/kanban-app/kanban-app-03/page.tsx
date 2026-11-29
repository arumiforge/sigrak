// Component Imports
import KanbanApp03 from '@/components/shadcn-studio/blocks/kanban-app-03/kanban-app-03'

// Type Imports
import type { KanbanApp03Data } from '@/components/shadcn-studio/blocks/kanban-app-03/kanban-app-03'

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

const data: KanbanApp03Data = {
  columns: [
    {
      id: 'new',
      title: 'New',
      orders: [
        {
          id: '#1042',
          type: 'dine-in',
          label: 'Table 4',
          createdAt: minutesAgo(2),
          items: [
            { name: 'Margherita Pizza', quantity: 1 },
            {
              name: 'Caesar Salad',
              quantity: 1,
              addons: [{ group: 'Dressing', values: 'Extra on the side' }]
            }
          ]
        },
        {
          id: '#1043',
          type: 'takeaway',
          label: 'Alex Morgan',
          createdAt: minutesAgo(1),
          items: [
            { name: 'Chicken Burger', quantity: 2 },
            { name: 'Fries', quantity: 1 }
          ]
        }
      ]
    },
    {
      id: 'preparing',
      title: 'Preparing',
      orders: [
        {
          id: '#1039',
          type: 'delivery',
          label: 'Sarah Chen',
          createdAt: minutesAgo(9),
          items: [
            {
              name: 'Farmhouse Pizza',
              quantity: 1,
              addons: [{ group: 'Crust', values: 'Thin crust' }]
            },
            { name: 'Garlic Bread', quantity: 1 }
          ]
        },
        {
          id: '#1040',
          type: 'dine-in',
          label: 'Table 7',
          createdAt: minutesAgo(6),
          items: [
            { name: 'Grilled Salmon', quantity: 1 },
            { name: 'Iced Tea', quantity: 2 }
          ]
        },
        {
          id: '#1041',
          type: 'dine-in',
          label: 'Table 2',
          createdAt: minutesAgo(4),
          items: [{ name: 'Veggie Wrap', quantity: 1 }]
        }
      ]
    },
    {
      id: 'ready',
      title: 'Ready',
      orders: [
        {
          id: '#1036',
          type: 'takeaway',
          label: 'Michael Rodriguez',
          createdAt: minutesAgo(14),
          items: [
            {
              name: 'Double Cheese Burger',
              quantity: 1,
              addons: [{ group: 'Add-ons', values: 'Bacon, No pickles' }]
            },
            { name: 'Onion Rings', quantity: 1 }
          ]
        }
      ]
    },
    {
      id: 'served',
      title: 'Served',
      orders: [
        {
          id: '#1030',
          type: 'dine-in',
          label: 'Table 1',
          createdAt: minutesAgo(25),
          items: [
            { name: 'Pepperoni Pizza', quantity: 1 },
            { name: 'Coke', quantity: 2 }
          ]
        },
        {
          id: '#1032',
          type: 'delivery',
          label: 'Emma Wilson',
          createdAt: minutesAgo(22),
          items: [
            { name: 'Paneer Tikka Wrap', quantity: 1 },
            { name: 'Lemonade', quantity: 1 }
          ]
        }
      ]
    }
  ]
}

const KanbanApp03Page = () => {
  return <KanbanApp03 data={data} />
}

export default KanbanApp03Page
