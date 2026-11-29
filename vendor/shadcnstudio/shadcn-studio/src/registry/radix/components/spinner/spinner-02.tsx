import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const SpinnerIconDemo = () => {
  return (
    <div className='flex items-center gap-6'>
      <IconPlaceholder
        lucide='RotateCwIcon'
        tabler='IconRotateClockwise'
        hugeicons='RedoIcon'
        phosphor='ArrowClockwiseIcon'
        remixicon='RiResetRightLine'
        role='status'
        aria-label='Loading'
        className='size-6 animate-spin'
      />
      <IconPlaceholder
        lucide='LoaderPinwheelIcon'
        tabler='IconAperture'
        hugeicons='LoaderPinwheelIcon'
        phosphor='SpinnerBallIcon'
        remixicon='RiCameraLensLine'
        role='status'
        aria-label='Loading'
        className='size-6 animate-spin'
      />
      <IconPlaceholder
        lucide='RefreshCcwIcon'
        tabler='IconRefresh'
        hugeicons='Refresh03Icon'
        phosphor='ArrowsCounterClockwiseIcon'
        remixicon='RiLoopLeftLine'
        role='status'
        aria-label='Loading'
        className='direction-[reverse] size-6 animate-spin'
      />
    </div>
  )
}

export default SpinnerIconDemo
