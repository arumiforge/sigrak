'use client'

import { useId, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { MultiView03Props } from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'
import CouponActions from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-actions'
import CouponSelect from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-select'
import {
  filterCoupons,
  formatCouponDate,
  formatCouponDiscount
} from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-utils'

const CouponsTable = ({ coupons, statuses, discountTypes, pageSizes, icons, featuredLimit }: MultiView03Props) => {
  const id = useId()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [type, setType] = useState('all')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(0)
  const filtered = filterCoupons(coupons, search, status, type)
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const rows = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  const featuredCount = coupons.filter(coupon => coupon.isFeatured).length

  return (
    <Card className='w-full min-w-0 gap-0 overflow-hidden py-0'>
      <div className='flex flex-col gap-4 border-b p-4 sm:p-6'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <h2 className='text-xl font-semibold'>Filter</h2>
          <Badge variant='outline' className='gap-1.5 whitespace-normal'>
            {icons.star}
            {featuredCount}/{featuredLimit} Featured on Landing Page
          </Badge>
        </div>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-4'>
          <div className='flex min-w-0 flex-col gap-2 sm:col-span-2'>
            <Label htmlFor={`${id}-search`}>Search</Label>
            <div className='relative'>
              <span className='text-muted-foreground pointer-events-none absolute top-2.5 left-2.5'>
                {icons.search}
              </span>
              <Input
                id={`${id}-search`}
                value={search}
                onChange={event => {
                  setSearch(event.target.value)
                  setPage(0)
                }}
                placeholder='Search by code or title...'
                className='h-9 pl-8'
              />
            </div>
          </div>
          <div className='flex min-w-0 flex-col gap-2'>
            <Label htmlFor={`${id}-status`}>Status</Label>
            <CouponSelect
              id={`${id}-status`}
              label='Status'
              value={status}
              options={statuses}
              onValueChange={value => {
                setStatus(value)
                setPage(0)
              }}
              className='h-9 w-full'
            />
          </div>
          <div className='flex min-w-0 flex-col gap-2'>
            <Label htmlFor={`${id}-type`}>Type</Label>
            <CouponSelect
              id={`${id}-type`}
              label='Type'
              value={type}
              options={discountTypes}
              onValueChange={value => {
                setType(value)
                setPage(0)
              }}
              className='h-9 w-full'
            />
          </div>
        </div>
      </div>
      <Table className='min-w-250'>
        <TableHeader>
          <TableRow className='bg-muted h-14'>
            <TableHead className='pl-4'>Code</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Discount</TableHead>
            <TableHead>Usage Limit</TableHead>
            <TableHead>Used Count</TableHead>
            <TableHead>Validity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='px-4'>
              <span className='sr-only'>Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(coupon => {
            const style = statuses.find(status => status.value === coupon.status)

            return (
              <TableRow key={coupon.id}>
                <TableCell className='h-16 pl-4'>
                  <span className='inline-flex items-center gap-1.5'>
                    {coupon.isFeatured && (
                      <span className='inline-flex shrink-0'>
                        {icons.featured}
                        <span className='sr-only'>Featured on landing page</span>
                      </span>
                    )}
                    <span className='font-mono text-sm font-semibold'>{coupon.code}</span>
                  </span>
                </TableCell>
                <TableCell className='h-16'>
                  <div className='max-w-96'>
                    <p className='truncate text-sm font-medium' title={coupon.title}>
                      {coupon.title}
                    </p>
                    <p className='text-muted-foreground truncate text-xs' title={coupon.description}>
                      {coupon.description}
                    </p>
                  </div>
                </TableCell>
                <TableCell className='h-16 font-medium'>{formatCouponDiscount(coupon)}</TableCell>
                <TableCell className='h-16'>{coupon.usageLimit.toLocaleString('en-US')}</TableCell>
                <TableCell className='h-16'>{coupon.usedCount.toLocaleString('en-US')}</TableCell>
                <TableCell className='h-16 whitespace-nowrap'>
                  {formatCouponDate(coupon.validFrom)} – {formatCouponDate(coupon.validUntil)}
                </TableCell>
                <TableCell className='h-16'>
                  <Badge className={`gap-1.5 ${style?.className}`}>
                    <span className={`size-1.5 rounded-full ${style?.dotClassName}`} />
                    {style?.label}
                  </Badge>
                </TableCell>
                <TableCell className='h-16 px-4'>
                  <CouponActions coupon={coupon} icons={icons} />
                </TableCell>
              </TableRow>
            )
          })}
          {!rows.length && (
            <TableRow>
              <TableCell colSpan={8} className='h-64 text-center'>
                <p className='font-semibold'>No coupons found</p>
                <p className='text-muted-foreground mt-1 text-sm'>Try adjusting your search or filter criteria.</p>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className='flex flex-col items-center justify-between gap-4 border-t px-4 py-4 sm:px-6 lg:flex-row'>
        <p className='text-muted-foreground text-sm' aria-live='polite'>
          Showing <span className='font-medium'>{filtered.length ? currentPage * pageSize + 1 : 0}</span> to{' '}
          <span className='font-medium'>{Math.min((currentPage + 1) * pageSize, filtered.length)}</span> of{' '}
          <span className='font-medium'>{filtered.length}</span> entries
        </p>
        <div className='flex flex-wrap items-center justify-center gap-4'>
          <div className='flex items-center gap-2'>
            <Label htmlFor={`${id}-page-size`}>Rows per page</Label>
            <CouponSelect
              id={`${id}-page-size`}
              label='Rows per page'
              value={String(pageSize)}
              options={pageSizes}
              onValueChange={value => {
                setPageSize(Number(value))
                setPage(0)
              }}
              className='h-8 w-18'
            />
          </div>
          <div className='flex items-center gap-1'>
            <Button
              type='button'
              variant='outline'
              size='icon-sm'
              aria-label='Previous page'
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
            >
              {icons.previous}
            </Button>
            <Button
              type='button'
              variant='outline'
              size='icon-sm'
              aria-label={`Page ${currentPage + 1}`}
              aria-current='page'
            >
              {currentPage + 1}
            </Button>
            <Button
              type='button'
              variant='outline'
              size='icon-sm'
              aria-label='Next page'
              disabled={currentPage + 1 >= pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              {icons.next}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default CouponsTable
