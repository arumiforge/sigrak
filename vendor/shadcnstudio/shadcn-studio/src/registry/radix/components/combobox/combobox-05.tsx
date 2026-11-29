'use client'

import { useId } from 'react'

import { Combobox as ComboboxPrimitive } from '@base-ui/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxList } from '@/registry/radix/ui/combobox'
import { Label } from '@/registry/radix/ui/label'

const frameworks = ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro'] as const

const ComboboxCustomCheckIconDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Combobox with custom check icon</Label>
      <Combobox id={id} items={frameworks}>
        <ComboboxInput placeholder='Select a framework' />
        <ComboboxContent>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {item => (
              <ComboboxPrimitive.Item
                key={item}
                value={item}
                className='data-highlighted:bg-accent data-highlighted:text-accent-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0'
              >
                {item}
                <ComboboxPrimitive.ItemIndicator
                  data-slot='combobox-item-indicator'
                  render={
                    <span className='pointer-events-none absolute right-2 flex size-4 items-center justify-center' />
                  }
                >
                  <IconPlaceholder
                    lucide='CircleCheckIcon'
                    tabler='IconCircleCheck'
                    hugeicons='CheckmarkCircle02Icon'
                    phosphor='CheckCircleIcon'
                    remixicon='RiCheckboxCircleLine'
                    className='pointer-events-none size-4 fill-blue-500 stroke-white pointer-coarse:size-5'
                  />
                </ComboboxPrimitive.ItemIndicator>
              </ComboboxPrimitive.Item>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

export default ComboboxCustomCheckIconDemo
