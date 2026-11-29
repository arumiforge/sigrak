import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger
} from '@/registry/radix/ui/navigation-menu'

const tools = [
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
    label: 'Code Editor',
    description: 'Advanced code editing features',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TerminalIcon'
        tabler='IconTerminal'
        hugeicons='Terminal'
        phosphor='TerminalIcon'
        remixicon='RiTerminalLine'
      />
    ),
    label: 'Terminal',
    description: 'Integrated command line interface',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='GitBranchIcon'
        tabler='IconGitBranch'
        hugeicons='GitBranchIcon'
        phosphor='GitBranchIcon'
        remixicon='RiGitBranchLine'
      />
    ),
    label: 'Version Control',
    description: 'Git integration and management',
    href: '#'
  }
]

const integrations = [
  {
    icon: (
      <IconPlaceholder
        lucide='GlobeIcon'
        tabler='IconWorld'
        hugeicons='Globe02Icon'
        phosphor='GlobeIcon'
        remixicon='RiGlobalLine'
      />
    ),
    label: 'API Access',
    description: 'RESTful API endpoints',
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
    label: 'Webhooks',
    description: 'Real-time event notifications',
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
    label: 'Plugins',
    description: 'Extend functionality with plugins',
    href: '#'
  }
]

const resources = [
  {
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
      />
    ),
    label: 'API Docs',
    href: '#'
  },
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
    label: 'Guides',
    href: '#'
  }
]

const support = [
  { label: 'Help Center', href: '#' },
  { label: 'Changelog', href: '#' }
]

const NavigationMenuDevToolDemo = () => (
  <div className='flex items-center justify-center'>
    <NavigationMenu className='max-xl:*:last:left-auto md:max-lg:*:last:left-0'>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger className='[&>svg]:size-4'>Dev Tools</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className='w-50 p-2 sm:w-120'>
              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6'>
                <div>
                  <h4 className='text-muted-foreground mb-3 text-sm font-medium'>TOOLS</h4>
                  <div className='space-y-1'>
                    {tools.map(feature => (
                      <NavigationMenuLink
                        className='flex items-center gap-2 *:[svg]:size-4'
                        href={feature.href}
                        key={feature.label}
                      >
                        {feature.icon}
                        <span className='text-sm font-medium'>{feature.label}</span>
                      </NavigationMenuLink>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className='text-muted-foreground mb-3 text-sm font-medium'>INTEGRATIONS</h4>
                  <div className='space-y-1'>
                    {integrations.map(feature => (
                      <NavigationMenuLink
                        className='flex items-center gap-2 *:[svg]:size-4'
                        href={feature.href}
                        key={feature.label}
                      >
                        {feature.icon}
                        <span className='text-sm font-medium'>{feature.label}</span>
                      </NavigationMenuLink>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className='text-muted-foreground mb-3 text-sm font-medium'>RESOURCES</h4>
                  <div className='space-y-1'>
                    {resources.map(resource => (
                      <NavigationMenuLink
                        className='flex items-center gap-2 *:[svg]:size-4'
                        href={resource.href}
                        key={resource.label}
                      >
                        {resource.icon}
                        <span className='text-sm font-medium'>{resource.label}</span>
                      </NavigationMenuLink>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className='text-muted-foreground mb-3 text-sm font-medium'>SUPPORT</h4>
                  <div className='space-y-1'>
                    {support.map(item => (
                      <NavigationMenuLink href={item.href} key={item.label}>
                        <span className='text-sm font-medium'>{item.label}</span>
                      </NavigationMenuLink>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
)

export default NavigationMenuDevToolDemo
