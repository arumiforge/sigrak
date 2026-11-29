'use client'

// React Imports
import { useRef } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { AnimatedBeam } from '@/components/ui/animated-beam'

import FigmaIcon from '@/assets/svg/figma-icon'

const WorkflowAutomation = () => {
  // Vars
  const containerRef = useRef<HTMLDivElement>(null)
  const div1Ref = useRef<HTMLDivElement>(null)
  const div2Ref = useRef<HTMLDivElement>(null)
  const div3Ref = useRef<HTMLDivElement>(null)
  const div4Ref = useRef<HTMLDivElement>(null)
  const div5Ref = useRef<HTMLDivElement>(null)
  const div6Ref = useRef<HTMLDivElement>(null)
  const div7Ref = useRef<HTMLDivElement>(null)
  const span1Ref = useRef<HTMLSpanElement>(null)
  const span2Ref = useRef<HTMLSpanElement>(null)
  const span3Ref = useRef<HTMLSpanElement>(null)
  const span4Ref = useRef<HTMLSpanElement>(null)

  return (
    <div ref={containerRef} className='relative z-1 px-8'>
      <div className='flex flex-col items-center justify-between gap-6'>
        <div
          ref={div1Ref}
          className='bg-card flex w-fit items-center gap-1.5 rounded-full border px-1.5 py-1 shadow-md'
        >
          <FigmaIcon className='size-4.5' />
          <span className='text-card-foreground text-sm'>Design</span>
        </div>
        <div className='w-ful flex items-center justify-between gap-15.5'>
          <span ref={span1Ref} className='size-0.5' />
          <div ref={div2Ref} className='bg-card size-4.5 rotate-45 rounded-xs border'></div>
          <span ref={span2Ref} className='size-0.5' />
        </div>
        <div className='flex items-center justify-between gap-6'>
          <div ref={div3Ref} className='flex w-30 justify-center'>
            <div className='bg-card flex items-center gap-1.5 rounded-full border px-1.5 py-1 shadow-md'>
              <IconPlaceholder
                lucide='BrainCircuitIcon'
                tabler='IconBrain'
                hugeicons='AiBrain04Icon'
                phosphor='HeadCircuitIcon'
                remixicon='RiBrainLine'
                className='size-4.5'
              />
              <span className='text-card-foreground text-sm'>AI</span>
            </div>
          </div>
          <div ref={div4Ref} className='flex w-30 justify-center'>
            <div className='bg-card flex items-center gap-1.5 rounded-full border px-1.5 py-1 shadow-md'>
              <IconPlaceholder
                lucide='NotepadTextIcon'
                tabler='IconClipboardText'
                hugeicons='Note01Icon'
                phosphor='NotepadIcon'
                remixicon='RiBookletLine'
                className='size-4.5'
              />
              <span className='text-card-foreground text-sm'>Instructions</span>
            </div>
          </div>
        </div>
        <div className='flex items-center justify-between gap-15.5'>
          <span ref={span3Ref} className='size-0.5' />
          <div ref={div5Ref} className='bg-card size-4.5 rotate-45 rounded-xs border'></div>
          <span ref={span4Ref} className='size-0.5' />
        </div>
        <div
          ref={div6Ref}
          className='bg-card flex w-fit items-center gap-1.5 rounded-full border px-1.5 py-1 shadow-md'
        >
          <IconPlaceholder
            lucide='CodeIcon'
            tabler='IconCode'
            hugeicons='CodeIcon'
            phosphor='CodeSimpleIcon'
            remixicon='RiCodeLine'
            className='size-4.5'
          />
          <span className='text-card-foreground text-sm'>Code</span>
        </div>
        <div
          ref={div7Ref}
          className='bg-card flex w-fit items-center gap-1.5 rounded-full border px-1.5 py-1 shadow-md'
        >
          <IconPlaceholder
            lucide='LayoutDashboardIcon'
            tabler='IconLayoutDashboard'
            hugeicons='DashboardSquare02Icon'
            phosphor='SquaresFourIcon'
            remixicon='RiDashboardLine'
            className='size-4.5'
          />
          <span className='text-card-foreground text-sm'>Result</span>
        </div>
      </div>

      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div1Ref}
        toRef={div2Ref}
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div2Ref}
        toRef={span1Ref}
        reverse
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div2Ref}
        toRef={span2Ref}
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={span1Ref}
        toRef={div3Ref}
        reverse
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={span2Ref}
        toRef={div4Ref}
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div3Ref}
        toRef={span3Ref}
        reverse
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div4Ref}
        toRef={span4Ref}
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={span3Ref}
        toRef={div5Ref}
        delay={1.85}
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={span4Ref}
        toRef={div5Ref}
        reverse
        delay={1.85}
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div5Ref}
        toRef={div6Ref}
        delay={1.85}
        className='text-primary -z-1'
        duration={4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div6Ref}
        toRef={div7Ref}
        delay={1.85}
        className='text-primary -z-1'
        duration={4}
      />
    </div>
  )
}

export default WorkflowAutomation
