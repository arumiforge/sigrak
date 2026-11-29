// Component Imports
import Map02 from '@/components/shadcn-studio/blocks/map-blocks-02/map-blocks-02'

// Data Imports
import { vehicles } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

const Map02Page = () => {
  return <Map02 vehicles={vehicles} />
}

export default Map02Page
