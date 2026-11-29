'use client'

import { useEffect, useState } from 'react'

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Kanban, KanbanBoard, KanbanOverlay } from '@/components/ui/kanban-component'
import { BoardHeader } from '@/components/shadcn-studio/blocks/kanban-app-03/content/board-header'
import { OrderCard } from '@/components/shadcn-studio/blocks/kanban-app-03/content/order-card'
import { OrderColumn } from '@/components/shadcn-studio/blocks/kanban-app-03/content/order-column'
import { OrderDialog } from '@/components/shadcn-studio/blocks/kanban-app-03/content/order-dialog'

export type OrderType = 'dine-in' | 'takeaway' | 'delivery'

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'served'

export interface OrderItemAddon {
  group: string
  values: string
}

export interface OrderItem {
  name: string
  quantity: number
  addons?: OrderItemAddon[]
}

export interface KanbanOrder {
  id: string
  type: OrderType
  label: string
  createdAt: string
  items: OrderItem[]
}

export interface KanbanOrderColumnData {
  id: OrderStatus
  title: string
  orders: KanbanOrder[]
}

export interface KanbanApp03Data {
  columns: KanbanOrderColumnData[]
}

interface KanbanApp03Props {
  data: KanbanApp03Data
}

const KanbanApp03 = ({ data }: KanbanApp03Props) => {
  const orderedColumnIds = data.columns.map(column => column.id)

  const [columns, setColumns] = useState<Record<string, KanbanOrder[]>>(() =>
    Object.fromEntries(data.columns.map(column => [column.id, column.orders]))
  )

  const [columnTitles] = useState<Record<string, string>>(() =>
    Object.fromEntries(data.columns.map(column => [column.id, column.title]))
  )

  const [now, setNow] = useState<Date>(() => new Date())
  const [orderDialogOpen, setOrderDialogOpen] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000)

    return () => clearInterval(id)
  }, [])

  function addOrder(order: { type: OrderType; label: string; items: OrderItem[] }) {
    const usedNumbers = Object.values(columns)
      .flat()
      .map(existing => Number.parseInt(existing.id.replace('#', ''), 10))
      .filter(value => !Number.isNaN(value))

    const nextNumber = (usedNumbers.length > 0 ? Math.max(...usedNumbers) : 1000) + 1

    const newOrder: KanbanOrder = {
      id: `#${nextNumber}`,
      type: order.type,
      label: order.label,
      createdAt: new Date().toISOString(),
      items: order.items
    }

    setColumns(prev => ({ ...prev, new: [...(prev.new ?? []), newOrder] }))
  }

  function advanceOrder(orderId: string, nextStatus: OrderStatus) {
    setColumns(prev => {
      const next: Record<string, KanbanOrder[]> = {}
      let movedOrder: KanbanOrder | undefined

      for (const columnId of orderedColumnIds) {
        next[columnId] = (prev[columnId] ?? []).filter(order => {
          if (order.id !== orderId) return true

          movedOrder = order

          return false
        })
      }

      if (movedOrder) next[nextStatus] = [...(next[nextStatus] ?? []), movedOrder]

      return next
    })
  }

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto max-w-7xl space-y-5 2xl:px-6'>
        <BoardHeader now={now} />

        <Kanban value={columns} onValueChange={setColumns} getItemValue={(order: KanbanOrder) => order.id}>
          <ScrollArea className='w-full'>
            <div className='flex items-start gap-4 pb-4'>
              <KanbanBoard className='flex items-start gap-4 p-0'>
                {orderedColumnIds.map(columnId => (
                  <OrderColumn
                    key={columnId}
                    value={columnId as OrderStatus}
                    title={columnTitles[columnId] ?? columnId}
                    orders={columns[columnId] ?? []}
                    now={now}
                    onAdvance={advanceOrder}
                    onAddOrder={columnId === 'new' ? () => setOrderDialogOpen(true) : undefined}
                  />
                ))}
              </KanbanBoard>
            </div>
            <ScrollBar orientation='horizontal' />
          </ScrollArea>

          <KanbanOverlay>
            {({ value, variant }) => {
              if (variant === 'column') {
                const columnId = String(value) as OrderStatus

                return (
                  <OrderColumn
                    value={columnId}
                    title={columnTitles[columnId] ?? columnId}
                    orders={columns[columnId] ?? []}
                    now={now}
                    isOverlay
                  />
                )
              }

              const activeColumnId = orderedColumnIds.find(columnId =>
                columns[columnId]?.some(order => order.id === value)
              )

              const activeOrder = Object.values(columns)
                .flat()
                .find(order => order.id === value)

              if (!activeOrder || !activeColumnId) return null

              return <OrderCard order={activeOrder} status={activeColumnId} now={now} isOverlay />
            }}
          </KanbanOverlay>
        </Kanban>
      </div>

      <OrderDialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen} onSave={addOrder} />
    </section>
  )
}

export default KanbanApp03
