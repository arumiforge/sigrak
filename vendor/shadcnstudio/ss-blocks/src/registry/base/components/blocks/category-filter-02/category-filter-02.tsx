'use client'

import { useEffect, useState } from 'react'

import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

type CategoryFilterProps = {
  className?: string
}

const items = [
  { label: 'Apple', value: 'apple' },
  { label: 'IBM', value: 'ibm' },
  { label: 'Amazon', value: 'amazon' },
  { label: 'Meta', value: 'meta' },
  { label: 'ByteDance', value: 'byteDance' }
]

const CategoryFilter = ({ className }: CategoryFilterProps) => {
  const [open, setOpen] = useState(false)
  const isCompactScreen = useMedia('(max-width: 767px)', false)

  useEffect(() => {
    if (!isCompactScreen) {
      setOpen(false)
    }
  }, [isCompactScreen])

  const filterContent = (
    <>
      <div>
        {/* List */}
        <Collapsible className='data-open:bg-muted flex w-full flex-col border-b px-4'>
          <div className='flex items-center justify-between gap-4 py-4'>
            <div className='text-muted-foreground text-lg font-medium'>List</div>
            <CollapsibleTrigger>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-5.5 [[aria-expanded=true]>&]:hidden'
              />
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
                className='text-muted-foreground hidden size-5.5 [[aria-expanded=true]>&]:block'
              />
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='jobs' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='jobs'>Jobs</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='profile' className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='profile'>Profile</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='community' className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='community'>Community</Label>
            </div>
          </CollapsibleContent>
        </Collapsible>
        {/* Company */}
        <Collapsible className='data-open:bg-muted flex w-full flex-col border-b px-4'>
          <div className='flex items-center justify-between gap-4 py-4'>
            <div className='text-muted-foreground text-lg font-medium'>Company</div>
            <CollapsibleTrigger>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-5.5 [[aria-expanded=true]>&]:hidden'
              />
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
                className='text-muted-foreground hidden size-5.5 [[aria-expanded=true]>&]:block'
              />
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
            <div className='flex flex-col gap-4 px-1 py-3'>
              <div className='flex items-center gap-3'>
                <Checkbox id='isAnyOf' defaultChecked className='size-6 **:[svg]:size-5!' />
                <Label htmlFor='isAnyOf'>Is any of</Label>
              </div>
              <div className='flex w-full max-w-xs flex-col gap-2'>
                <Label htmlFor='companySelect' className='sr-only'>
                  Select company
                </Label>
                <Select items={items} defaultValue='apple'>
                  <SelectTrigger id='companySelect' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='data-open:zoom-in-0! origin-center duration-400'>
                    <SelectGroup>
                      {items.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='isNotAnyOf' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='isNotAnyOf'>Is not any of</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='isKnown' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='isKnown'>Is known</Label>
            </div>
          </CollapsibleContent>
        </Collapsible>
        {/* Headquarter Location */}
        <Collapsible className='data-open:bg-muted flex w-full flex-col border-b px-4'>
          <div className='flex items-center justify-between gap-4 py-4'>
            <div className='text-muted-foreground text-lg font-medium'>Account HQ Location</div>
            <CollapsibleTrigger>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-5.5 [[aria-expanded=true]>&]:hidden'
              />
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
                className='text-muted-foreground hidden size-5.5 [[aria-expanded=true]>&]:block'
              />
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
            <div className='flex flex-col gap-2 px-1 py-4'>
              <Label htmlFor='country'>Country</Label>
              <Input id='country' type='text' placeholder='USA' />
            </div>
            <div className='flex flex-col gap-2 px-1 py-4'>
              <Label htmlFor='state'>State</Label>
              <Input id='state' type='text' placeholder='California' />
            </div>
            <div className='flex flex-col gap-2 px-1 py-4'>
              <Label htmlFor='region'>Region</Label>
              <Input id='region' type='text' placeholder='Northern' />
            </div>
            <div className='flex flex-col gap-2 px-1 py-4'>
              <Label htmlFor='city'>City</Label>
              <Input id='city' type='text' placeholder='San Francisco' />
            </div>
          </CollapsibleContent>
        </Collapsible>
        {/* Employees */}
        <Collapsible className='data-open:bg-muted flex w-full flex-col border-b px-4'>
          <div className='flex items-center justify-between gap-4 py-4'>
            <div className='text-muted-foreground text-lg font-medium'>Employees</div>
            <CollapsibleTrigger>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-5.5 [[aria-expanded=true]>&]:hidden'
              />
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
                className='text-muted-foreground hidden size-5.5 [[aria-expanded=true]>&]:block'
              />
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='1-10' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='1-10'>1-10</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='11-20' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='11-20'>11-20</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='21-30' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='21-30'>21-30</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='31-50' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='31-50'>31-50</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='>50' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='>50'>50+</Label>
            </div>
          </CollapsibleContent>
        </Collapsible>
        {/* Owner */}
        <Collapsible className='data-open:bg-muted flex w-full flex-col border-b px-4'>
          <div className='flex items-center justify-between gap-4 py-4'>
            <div className='text-muted-foreground text-lg font-medium'>Owner</div>
            <CollapsibleTrigger>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-5.5 [[aria-expanded=true]>&]:hidden'
              />
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
                className='text-muted-foreground hidden size-5.5 [[aria-expanded=true]>&]:block'
              />
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='admins' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='admins'>Admins</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='salesReps' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='salesReps'>Sales reps</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='accountManagers' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='accountManagers'>Account managers</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='sdrs' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='sdrs'>SDRs</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='customRoles' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='customRoles'>Custom roles</Label>
            </div>
          </CollapsibleContent>
        </Collapsible>
        {/* Stage */}
        <Collapsible className='data-open:bg-muted flex w-full flex-col border-b px-4'>
          <div className='flex items-center justify-between gap-4 py-4'>
            <div className='text-muted-foreground text-lg font-medium'>Stage</div>
            <CollapsibleTrigger>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-5.5 [[aria-expanded=true]>&]:hidden'
              />
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
                className='text-muted-foreground hidden size-5.5 [[aria-expanded=true]>&]:block'
              />
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='lead' defaultChecked className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='lead'>Lead</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='opportunity' className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='opportunity'>Opportunity</Label>
            </div>
            <div className='flex items-center gap-3 px-1 py-3'>
              <Checkbox id='customer' className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='customer'>Customer</Label>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* More filters */}
      <Collapsible className='flex w-full flex-col'>
        <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
          <Collapsible className='data-open:bg-muted flex w-full flex-col border-b px-4' disabled>
            <div className='flex items-center justify-between gap-4 py-4'>
              <div className='text-muted-foreground text-lg font-medium'>Technologies</div>
              <CollapsibleTrigger>
                <IconPlaceholder
                  lucide='LockKeyholeIcon'
                  tabler='IconLock'
                  hugeicons='SquareLock02Icon'
                  phosphor='LockKeyIcon'
                  remixicon='RiLockLine'
                  className='size-5.5'
                />
              </CollapsibleTrigger>
            </div>
            <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
              <div className='flex items-center gap-3 px-1 py-3'>
                <Checkbox id='react' defaultChecked className='size-6 **:[svg]:size-5!' />
                <Label htmlFor='react'>React</Label>
              </div>
              <div className='flex items-center gap-3 px-1 py-3'>
                <Checkbox id='vue' className='size-6 **:[svg]:size-5!' />
                <Label htmlFor='vue'>Vue</Label>
              </div>
              <div className='flex items-center gap-3 px-1 py-3'>
                <Checkbox id='android' className='size-6 **:[svg]:size-5!' />
                <Label htmlFor='android'>Android</Label>
              </div>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible className='data-open:bg-muted flex w-full flex-col border-b px-4' disabled>
            <div className='flex items-center justify-between gap-4 py-4'>
              <div className='text-muted-foreground text-lg font-medium'>Revenue</div>
              <CollapsibleTrigger>
                <IconPlaceholder
                  lucide='LockKeyholeIcon'
                  tabler='IconLock'
                  hugeicons='SquareLock02Icon'
                  phosphor='LockKeyIcon'
                  remixicon='RiLockLine'
                  className='size-5.5'
                />
              </CollapsibleTrigger>
            </div>
            <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
              <div className='flex items-center gap-3 px-1 py-3'>
                <Checkbox id='1M' defaultChecked className='size-6 **:[svg]:size-5!' />
                <Label htmlFor='1M'>$1M</Label>
              </div>
              <div className='flex items-center gap-3 px-1 py-3'>
                <Checkbox id='10M' className='size-6 **:[svg]:size-5!' />
                <Label htmlFor='10M'>$10M</Label>
              </div>
              <div className='flex items-center gap-3 px-1 py-3'>
                <Checkbox id='100M' className='size-6 **:[svg]:size-5!' />
                <Label htmlFor='100M'>$100M</Label>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CollapsibleContent>
        <div className='px-4 pt-4'>
          <CollapsibleTrigger
            className={cn(
              buttonVariants({
                variant: 'default',
                size: 'lg'
              }),
              'mt-20 w-full aria-expanded:hidden'
            )}
          >
            Show more filters
          </CollapsibleTrigger>
          <CollapsibleTrigger
            className={cn(
              buttonVariants({
                variant: 'default',
                size: 'lg'
              }),
              'mt-20 hidden w-full aria-expanded:inline-flex'
            )}
          >
            Show less filters
          </CollapsibleTrigger>
        </div>
      </Collapsible>
    </>
  )

  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Mobile Filter Trigger */}
        <div className='mb-4 md:hidden'>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant='outline' className='w-full md:hidden' />}>
              <IconPlaceholder
                lucide='FilterIcon'
                tabler='IconFilter'
                hugeicons='FilterIcon'
                phosphor='Funnel'
                remixicon='RiFilterLine'
                className='mr-2'
              />
              Filter
            </SheetTrigger>
            <SheetContent
              side='left'
              className='gap-0 overflow-y-auto data-[side=left]:w-75 data-[side=left]:sm:w-100 data-[side=left]:sm:max-w-none'
            >
              <SheetHeader className='border-b'>
                <SheetTitle className='text-2xl'>Filter</SheetTitle>
                <div className='w-full'>
                  <Label htmlFor='search-mobile' className='sr-only'>
                    Search
                  </Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <IconPlaceholder
                        lucide='SearchIcon'
                        tabler='IconSearch'
                        hugeicons='SearchIcon'
                        phosphor='MagnifyingGlassIcon'
                        remixicon='RiSearchLine'
                        className='size-4'
                      />
                      <span className='sr-only'>Search</span>
                    </InputGroupAddon>
                    <InputGroupInput id='search-mobile' placeholder='Search here...' />
                  </InputGroup>
                </div>
              </SheetHeader>
              <div className='mb-4 flex flex-1 flex-col justify-between'>{filterContent}</div>
            </SheetContent>
          </Sheet>
        </div>

        <div className='grid grid-cols-6 gap-2.5'>
          {/* Desktop Filter Card */}
          <Card
            className={cn(
              'ring-foreground/10 col-span-2 hidden gap-0 py-4 shadow-none md:inline-flex md:max-lg:col-span-3',
              className
            )}
          >
            <CardHeader className='gap-4 border-b px-4 pb-4!'>
              <CardTitle className='text-2xl'>Filter</CardTitle>

              <div className='w-full'>
                <Label htmlFor='search' className='sr-only'>
                  Search
                </Label>
                <InputGroup>
                  <InputGroupAddon>
                    <IconPlaceholder
                      lucide='SearchIcon'
                      tabler='IconSearch'
                      hugeicons='SearchIcon'
                      phosphor='MagnifyingGlassIcon'
                      remixicon='RiSearchLine'
                      className='size-4'
                    />
                    <span className='sr-only'>Search</span>
                  </InputGroupAddon>
                  <InputGroupInput id='search' placeholder='Search here...' />
                </InputGroup>
              </div>
            </CardHeader>
            <CardContent className='px-0'>{filterContent}</CardContent>
          </Card>
          <Card className='col-span-6 min-h-100 border border-dashed shadow-none ring-0 md:col-span-4 md:max-lg:col-span-3' />
        </div>
      </div>
    </section>
  )
}

export default CategoryFilter
