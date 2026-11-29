'use client'

import { useState } from 'react'
import type { ChangeEvent } from 'react'

import type { ColumnDef, PaginationState } from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Pagination, PaginationContent, PaginationItem } from '@/components/ui/pagination'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

type SavedCard = {
  id: string
  name: string
  expiry: string
  logo: string
}

type Invoice = {
  id: string
  date: string
  amount: number
  status: 'Paid' | 'Refunded'
}

const savedCards: SavedCard[] = [
  {
    id: 'visa-1234',
    name: 'Visa •••• 1234',
    expiry: '11/2028',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-8.png'
  },
  {
    id: 'mastercard-5678',
    name: 'Mastercard •••• 5678',
    expiry: '10/2028',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-9.png'
  }
]

const invoices: Invoice[] = [
  { id: 'INV-2461', date: 'Jul 1, 2026', amount: 49, status: 'Paid' },
  { id: 'INV-2398', date: 'Jun 1, 2026', amount: 49, status: 'Paid' },
  { id: 'INV-2312', date: 'May 1, 2026', amount: 49, status: 'Paid' },
  { id: 'INV-2245', date: 'Apr 1, 2026', amount: 29, status: 'Refunded' },
  { id: 'INV-2187', date: 'Mar 1, 2026', amount: 49, status: 'Paid' },
  { id: 'INV-2119', date: 'Feb 1, 2026', amount: 49, status: 'Paid' },
  { id: 'INV-2054', date: 'Jan 1, 2026', amount: 49, status: 'Paid' },
  { id: 'INV-1998', date: 'Dec 1, 2025', amount: 49, status: 'Paid' }
]

const STATUS_CLASSNAME: Record<Invoice['status'], string> = {
  Paid: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  Refunded: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
}

const AddCardDialog = () => {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [expiry, setExpiry] = useState('')

  const reset = () => {
    setName('')
    setNumber('')
    setExpiry('')
  }

  const handleNumberChange = (e: ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16)

    setNumber(digits.replace(/(.{4})/g, '$1 ').trim())
  }

  const handleExpiryChange = (e: ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4)

    setExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={value => {
        setOpen(value)
        if (!value) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
          />
          Add Card
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-110'>
        <DialogHeader>
          <DialogTitle>Add a new card</DialogTitle>
          <DialogDescription>Save a card for faster checkout next time</DialogDescription>
        </DialogHeader>
        <div className='grid gap-4'>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='account-settings-08-card-name'>Cardholder Name</Label>
            <Input
              id='account-settings-08-card-name'
              placeholder='John Doe'
              autoComplete='cc-name'
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='account-settings-08-card-number'>Card Number</Label>
            <Input
              id='account-settings-08-card-number'
              placeholder='0000 0000 0000 0000'
              inputMode='numeric'
              autoComplete='cc-number'
              maxLength={19}
              value={number}
              onChange={handleNumberChange}
            />
          </div>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='account-settings-08-card-expiry'>Expiry Date</Label>
            <Input
              id='account-settings-08-card-expiry'
              placeholder='MM/YY'
              inputMode='numeric'
              autoComplete='cc-exp'
              maxLength={5}
              value={expiry}
              onChange={handleExpiryChange}
            />
          </div>
        </div>
        <div className='flex flex-col-reverse gap-4 sm:flex-row sm:justify-end'>
          <DialogClose asChild>
            <Button variant='outline'>Cancel</Button>
          </DialogClose>
          <Button type='button' onClick={() => setOpen(false)}>
            Save Card
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const SavedCards = () => {
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between'>
        <h2 className='text-base font-semibold'>Saved Cards</h2>
        <AddCardDialog />
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        {savedCards.map(card => (
          <div key={card.id} className='border-input flex flex-col gap-3 rounded-xl border p-4'>
            <div>
              <p className='text-base leading-6 font-semibold'>{card.name}</p>
              <p className='text-muted-foreground text-sm'>Expiry {card.expiry}</p>
            </div>
            <div className='flex items-center justify-between'>
              <Button type='button' variant='outline' size='sm'>
                Remove
              </Button>
              <img src={card.logo} alt={card.name} className='h-6 w-auto object-contain' />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const invoiceColumns: ColumnDef<Invoice>[] = [
  {
    accessorKey: 'id',
    header: 'Invoice',
    cell: ({ row }) => <span className='font-medium'>{row.getValue('id')}</span>
  },
  {
    accessorKey: 'date',
    header: 'Date',
    cell: ({ row }) => <span className='text-muted-foreground'>{row.getValue('date')}</span>
  },
  {
    accessorKey: 'amount',
    header: () => <div className='text-right'>Amount</div>,
    cell: ({ row }) => <div className='text-right'>${(row.getValue('amount') as number).toFixed(2)}</div>
  },
  {
    accessorKey: 'status',
    header: () => <div className='text-right'>Status</div>,
    cell: ({ row }) => {
      const status = row.getValue('status') as Invoice['status']

      return (
        <div className='text-right'>
          <Badge className={cn('rounded-sm', STATUS_CLASSNAME[status])}>{status}</Badge>
        </div>
      )
    }
  },
  {
    id: 'receipt',
    header: () => <div className='text-right'>Receipt</div>,
    enableSorting: false,
    enableHiding: false,
    cell: () => (
      <div className='flex justify-end'>
        <Button variant='ghost' size='icon'>
          <IconPlaceholder
            lucide='DownloadIcon'
            tabler='IconDownload'
            hugeicons='Download04Icon'
            phosphor='DownloadSimpleIcon'
            remixicon='RiDownloadLine'
            className='size-4'
          />
          <span className='sr-only'>Download receipt</span>
        </Button>
      </div>
    )
  }
]

const TransactionHistory = () => {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })

  const table = useReactTable({
    data: invoices,
    columns: invoiceColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onPaginationChange: setPagination,
    state: { pagination }
  })

  const { pages } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: table.getPageCount()
  })

  return (
    <div className='flex flex-col gap-4'>
      <h2 className='text-base font-semibold'>Transaction History</h2>
      <div className='overflow-hidden rounded-lg border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='bg-muted'>
                {headerGroup.headers.map(header => (
                  <TableHead key={header.id} className='px-4'>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map(row => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id} className='px-4'>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className='flex items-center justify-between gap-3 border-t px-4 py-3 max-sm:flex-col'>
          <p className='text-muted-foreground text-center text-sm text-nowrap'>
            {`Showing ${table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} - ${Math.min(
              table.getState().pagination.pageIndex * table.getState().pagination.pageSize +
                table.getState().pagination.pageSize,
              table.getRowCount()
            )} of ${table.getRowCount()} invoices`}
          </p>
          <Pagination className='md:justify-end'>
            <PaginationContent>
              <PaginationItem>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  Previous
                </Button>
              </PaginationItem>
              {pages.map(page => {
                const isActive = page === table.getState().pagination.pageIndex + 1

                return (
                  <PaginationItem key={page}>
                    <Button
                      size='icon'
                      variant={isActive ? 'default' : 'ghost'}
                      onClick={() => table.setPageIndex(page - 1)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {page}
                    </Button>
                  </PaginationItem>
                )
              })}
              <PaginationItem>
                <Button variant='ghost' size='sm' onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                  Next
                </Button>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  )
}

const Transactions = () => {
  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h1 className='text-2xl font-bold'>Transactions &amp; Cards</h1>
        <p className='text-muted-foreground text-sm'>Manage your saved payment methods and view past transactions</p>
      </div>

      <SavedCards />
      <TransactionHistory />
    </div>
  )
}

export default Transactions
