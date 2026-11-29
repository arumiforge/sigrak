import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle
} from '@/registry/radix/ui/item'

const ListUsers = () => {
  return (
    <div className='w-full max-w-sm space-y-2'>
      <div className='mx-auto flex w-full max-w-md flex-col'>
        <ItemGroup className='gap-0'>
          <Item size='xs' asChild>
            <a href='#'>
              <ItemMedia variant='icon'>
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='User02Icon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Account</ItemTitle>
                <ItemDescription>Manage your account details</ItemDescription>
              </ItemContent>
              <ItemActions>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='text-muted-foreground size-4'
                />
              </ItemActions>
            </a>
          </Item>
          <ItemSeparator />
          <Item size='xs' asChild>
            <a href='#'>
              <ItemMedia variant='icon'>
                <IconPlaceholder
                  lucide='ShieldIcon'
                  tabler='IconShield'
                  hugeicons='ShieldIcon'
                  phosphor='ShieldIcon'
                  remixicon='RiShieldLine'
                />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Privacy</ItemTitle>
                <ItemDescription>Password and two-factor auth</ItemDescription>
              </ItemContent>
              <ItemActions>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='text-muted-foreground size-4'
                />
              </ItemActions>
            </a>
          </Item>
          <ItemSeparator />
          <Item size='xs' asChild>
            <a href='#'>
              <ItemMedia variant='icon'>
                <IconPlaceholder
                  lucide='CreditCardIcon'
                  tabler='IconCreditCard'
                  hugeicons='CreditCardIcon'
                  phosphor='CreditCardIcon'
                  remixicon='RiBankCardLine'
                />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Payment</ItemTitle>
                <ItemDescription>Plans, invoices, and payment</ItemDescription>
              </ItemContent>
              <ItemActions>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='text-muted-foreground size-4'
                />
              </ItemActions>
            </a>
          </Item>
        </ItemGroup>
      </div>
    </div>
  )
}

export default ListUsers
