import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger
} from '@/registry/radix/ui/navigation-menu'

const features = [
  {
    icon: (
      <IconPlaceholder
        lucide='PaletteIcon'
        tabler='IconPalette'
        hugeicons='PaintBoardIcon'
        phosphor='PaletteIcon'
        remixicon='RiPaletteLine'
      />
    ),
    label: 'Color Picker',
    description: 'Intuitive color selection with hex, RGB, and HSL support',
    badge: { label: 'New', variant: 'default' as const },
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TypeIcon'
        tabler='IconTextSize'
        hugeicons='TextIcon'
        phosphor='TextTIcon'
        remixicon='RiText'
      />
    ),
    label: 'Typography Editor',
    description: 'Fine-tune fonts, sizes, and spacing for perfect text hierarchy',
    badge: { label: 'Beta', variant: 'secondary' as const },
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BoxIcon'
        tabler='IconBox'
        hugeicons='Blockchain01Icon'
        phosphor='CubeIcon'
        remixicon='RiBox3Line'
      />
    ),
    label: 'Component Library',
    description: 'Pre-built components with customizable variants and states',
    badge: { label: 'Pro', variant: 'outline' as const },
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='PaintbrushIcon'
        tabler='IconPaint'
        hugeicons='PaintBrush04Icon'
        phosphor='PaintBrushHouseholdIcon'
        remixicon='RiBrush2Line'
      />
    ),
    label: 'Theme Builder',
    description: 'Create and manage design themes with live preview',
    badge: { label: 'Preview', variant: 'outline' as const },
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
      />
    ),
    label: 'Code Generator',
    description: 'Automatically generate clean, production-ready code',
    badge: { label: 'New', variant: 'default' as const },
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ViewIcon'
        phosphor='EyeIcon'
        remixicon='RiEyeLine'
      />
    ),
    label: 'Accessibility Checker',
    description: 'Ensure your designs meet WCAG guidelines and best practices',
    badge: { label: 'Beta', variant: 'secondary' as const },
    href: '#'
  }
]

const NavigationMenuFeatureDemo = () => (
  <div className='flex items-center justify-center'>
    <NavigationMenu className='max-md:*:last:left-auto lg:*:last:left-auto'>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger className='[&>svg]:size-4'>Features</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className='w-70 space-y-1 p-1 sm:w-100'>
              {features.map(feature => (
                <NavigationMenuLink
                  className='flex items-start gap-2 *:[svg]:mt-1 *:[svg]:size-5'
                  href={feature.href}
                  key={feature.label}
                >
                  {feature.icon}
                  <div className='flex-1'>
                    <div className='flex items-center gap-2'>
                      <span className='font-medium'>{feature.label}</span>
                      <Badge variant={feature.badge.variant}>{feature.badge.label}</Badge>
                    </div>
                    <span className='text-muted-foreground'>{feature.description}</span>
                  </div>
                </NavigationMenuLink>
              ))}
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
)

export default NavigationMenuFeatureDemo
