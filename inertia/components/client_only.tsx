import {
  Component,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

/**
 * What a heavy client-only block receives from `ClientOnly`.
 * - `reducedMotion`: show a still frame (no auto-rotation, no flights).
 * - `active`: the block is on screen and the tab is visible; render only
 *   while this is true (`frameloop="demand"` or a paused loop).
 * - `onFail`: call on a lost WebGL context or any runtime failure; the
 *   wrapper goes back to the poster.
 */
export type ClientOnlyBlockProps = {
  reducedMotion: boolean
  active: boolean
  onFail: () => void
}

type Loader = () => Promise<{ default: ComponentType<ClientOnlyBlockProps> }>

type Props = {
  /** Dynamic import of the block: `() => import('./hero_globe')`. Never a static import. */
  load: Loader
  /** Still image or skeleton of the same shape, shown on the server and on the first paint. */
  poster: ReactNode
  /** Fixed aspect ratio of the box, e.g. "1 / 1", so nothing shifts when the block arrives. */
  aspectRatio: string
  /** 3D and maps start only when a WebGL context can be made. */
  needsWebgl?: boolean
  className?: string
}

/** A `webgl2`, else `webgl`, context can be created on this device. */
export function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

class BlockBoundary extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(_error: unknown, _info: ErrorInfo) {
    this.props.onFail()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * The shared wrapper for 3D (three.js, react-three-fiber, cobe), MapLibre
 * and canvas charts under SSR (D-503, design-system.md "Client-only
 * blocks"): the poster first (server and first paint, fixed ratio), the
 * heavy chunk imported only when the box comes within about one screen
 * of the viewport and WebGL is there, a still frame under reduced
 * motion, the poster again on any error, and `active` false while the
 * box is offscreen or the tab is hidden so the block can stop drawing.
 * The block disposes its GPU resources on unmount. This file is the only
 * place that loads such blocks.
 */
export function ClientOnly({ load, poster, aspectRatio, needsWebgl = true, className }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotionPreference()
  const [Block, setBlock] = useState<ComponentType<ClientOnlyBlockProps> | null>(null)
  const [failed, setFailed] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [tabVisible, setTabVisible] = useState(true)
  const [ready, setReady] = useState(false)

  // Import the chunk once the box is near the viewport.
  useEffect(() => {
    const element = box.current
    if (!element || Block || failed) return
    let cancelled = false
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        if (needsWebgl && !webglAvailable()) {
          setFailed(true)
          return
        }
        load()
          .then((module) => {
            if (!cancelled) setBlock(() => module.default)
          })
          .catch(() => {
            if (!cancelled) setFailed(true)
          })
      },
      { rootMargin: '100% 0px' }
    )
    observer.observe(element)
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [Block, failed, load, needsWebgl])

  // Pause while offscreen or while the tab is hidden.
  useEffect(() => {
    const element = box.current
    if (!element || !Block) return
    const observer = new IntersectionObserver((entries) =>
      setOnScreen(entries.some((entry) => entry.isIntersecting))
    )
    observer.observe(element)
    const onVisibility = () => setTabVisible(document.visibilityState === 'visible')
    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [Block])

  const fail = () => setFailed(true)
  const live = Block !== null && !failed

  // Cross-fade from the poster on the frame after the block mounted.
  useEffect(() => {
    if (!live) return
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [live])

  return (
    <div ref={box} className={cn('relative', className)} style={{ aspectRatio }}>
      <div
        aria-hidden={live && ready ? true : undefined}
        className={cn(
          'absolute inset-0 transition-opacity duration-(--duration-slow)',
          live && ready ? 'opacity-0' : 'opacity-100'
        )}
      >
        {poster}
      </div>
      {live && (
        <BlockBoundary onFail={fail}>
          <div
            className={cn(
              'absolute inset-0 transition-opacity duration-(--duration-slow)',
              ready ? 'opacity-100' : 'opacity-0'
            )}
          >
            <Block reducedMotion={reducedMotion} active={onScreen && tabVisible} onFail={fail} />
          </div>
        </BlockBoundary>
      )}
    </div>
  )
}
