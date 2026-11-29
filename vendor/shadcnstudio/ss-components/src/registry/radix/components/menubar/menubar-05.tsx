import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger
} from '@/registry/radix/ui/menubar'

const MenuBarIconsDemo = () => {
  return (
    <div className='flex flex-col items-center justify-center space-y-4'>
      <div className='text-muted-foreground text-sm font-medium'>Icons Variant - Spreadsheet App</div>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Data</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              <IconPlaceholder
                lucide='DatabaseIcon'
                tabler='IconDatabase'
                hugeicons='DatabaseIcon'
                phosphor='DatabaseIcon'
                remixicon='RiDatabase2Line'
              />
              Import Data <MenubarShortcut>⌘I</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <IconPlaceholder
                lucide='TableIcon'
                tabler='IconTable'
                hugeicons='LayoutTable01Icon'
                phosphor='GridNineIcon'
                remixicon='RiTable3'
              />
              New Table
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              <IconPlaceholder
                lucide='FilterIcon'
                tabler='IconFilter'
                hugeicons='FilterIcon'
                phosphor='Funnel'
                remixicon='RiFilterLine'
              />
              Filter <MenubarShortcut>⌘F</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Charts</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarItem>
                <IconPlaceholder
                  lucide='BarChartIcon'
                  tabler='IconChartBar'
                  hugeicons='ChartNoAxesColumnIncreasingIcon'
                  phosphor='CellSignalFullIcon'
                  remixicon='RiSignalCellular3Line'
                />
                Bar Chart
              </MenubarItem>
              <MenubarItem>
                <IconPlaceholder
                  lucide='PieChartIcon'
                  tabler='IconChartPie2'
                  hugeicons='PieChartIcon'
                  phosphor='ChartPie'
                  remixicon='RiPieChartLine'
                />
                Pie Chart
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem>
                <IconPlaceholder
                  lucide='CalculatorIcon'
                  tabler='IconCalculator'
                  hugeicons='Calculator01Icon'
                  phosphor='CalculatorIcon'
                  remixicon='RiCalculatorLine'
                />
                Formulas
              </MenubarItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}

export default MenuBarIconsDemo
