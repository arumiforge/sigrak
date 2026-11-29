import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Integrations from '@/components/shadcn-studio/blocks/account-settings-04/account-settings-04'

const tabs = [
  { name: 'Integrations', value: 'integrations' },
  { name: 'Preferences', value: 'preferences' },
  { name: 'Users', value: 'users' }
]

const TabsUnderlineDemo = () => {
  return (
    <div className='w-full py-8'>
      <div className='mx-auto min-h-screen max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Tabs defaultValue='integrations'>
          <TabsList variant='line' className='w-full gap-2 rounded-none border-b p-0 sm:justify-start'>
            {tabs.map(tab => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className='not-data-active:hover:group-data-horizontal/tabs:after:bg-muted-foreground/30 border-0 text-base group-data-horizontal/tabs:after:-bottom-[0.5px] not-data-active:hover:group-data-horizontal/tabs:after:opacity-100 sm:flex-0'
              >
                {tab.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className='mt-4'>
          <Integrations />
        </div>
      </div>
    </div>
  )
}

export default TabsUnderlineDemo
