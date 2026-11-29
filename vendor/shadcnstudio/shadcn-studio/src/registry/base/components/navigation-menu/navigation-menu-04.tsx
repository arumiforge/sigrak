import Link from 'next/link'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger
} from '@/registry/base/ui/navigation-menu'

const sections = [
  {
    title: 'Getting Started',
    items: [
      {
        icon: (
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
          />
        ),
        label: 'Introduction',
        description: 'Learn the basics and core concepts',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='SparklesIcon'
            tabler='IconSparkles'
            hugeicons='SparklesIcon'
            phosphor='SparkleIcon'
            remixicon='RiSparkling2Line'
          />
        ),
        label: 'Quick Start',
        description: 'Get up and running in minutes',
        href: '#'
      }
    ]
  },
  {
    title: 'Components',
    items: [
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
        label: 'UI Elements',
        description: 'Browse pre-built components',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='ZapIcon'
            tabler='IconBolt'
            hugeicons='FlashIcon'
            phosphor='LightningIcon'
            remixicon='RiFlashlightLine'
          />
        ),
        label: 'Interactive',
        description: 'Dynamic and responsive elements',
        href: '#'
      }
    ]
  },
  {
    title: 'Customization',
    items: [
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
        label: 'Themes',
        description: 'Customize colors and styles',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='SettingsIcon'
            tabler='IconSettings'
            hugeicons='SettingsIcon'
            phosphor='GearIcon'
            remixicon='RiSettings3Line'
          />
        ),
        label: 'Configuration',
        description: 'Advanced settings and options',
        href: '#'
      }
    ]
  }
]

const NavigationMenuExploreDemo = () => (
  <div className='flex items-center justify-center'>
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger className='[&>svg]:size-4'>Explore</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className='w-80 p-2'>
              <div className='space-y-4'>
                {sections.map(section => (
                  <div key={section.title}>
                    <h4 className='mb-2 text-sm font-medium'>{section.title}</h4>
                    <div className='space-y-1'>
                      {section.items.map(item => (
                        <NavigationMenuLink
                          render={<Link href={item.href} />}
                          key={item.label}
                          className='flex items-start gap-2 *:[svg]:mt-1 *:[svg]:size-4'
                        >
                          {item.icon}
                          <div>
                            <p className='font-medium'>{item.label}</p>
                            <p className='text-muted-foreground'>{item.description}</p>
                          </div>
                        </NavigationMenuLink>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
)

export default NavigationMenuExploreDemo
