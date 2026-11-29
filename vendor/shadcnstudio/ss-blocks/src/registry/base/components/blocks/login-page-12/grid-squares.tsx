'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Util Imports
import { cn } from '@/lib/utils'

type GridType = { cols: number; rows: number; cell: number }
type SquareType = { col: number; row: number; visible: boolean }

const SQUARE_COUNT = 6
const FADE_DURATION = 700
const STAY_DURATION = 3000
const CELL_REM = 4

const pickCell = ({ cols, rows }: GridType, occupied: Set<string>) => {
  for (let attempt = 0; attempt < 20; attempt++) {
    const col = Math.floor(Math.random() * cols)
    const row = Math.floor(Math.random() * rows)

    if (!occupied.has(`${col}-${row}`)) return { col, row }
  }

  return null
}

const GridSquares = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [grid, setGrid] = useState<GridType | null>(null)
  const [squares, setSquares] = useState<SquareType[]>([])

  useEffect(() => {
    const container = containerRef.current

    if (!container) return

    const cell = parseFloat(getComputedStyle(document.documentElement).fontSize) * CELL_REM

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect

      setGrid({ cols: Math.ceil(width / cell), rows: Math.ceil(height / cell), cell })
    })

    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!grid) return

    const occupied = new Set<string>()
    const isStatic = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    setSquares(
      Array.from({ length: SQUARE_COUNT }, () => {
        const { col, row } = pickCell(grid, occupied) ?? { col: 0, row: 0 }

        occupied.add(`${col}-${row}`)

        return { col, row, visible: isStatic }
      })
    )

    if (isStatic) return

    const timers = new Set<ReturnType<typeof setTimeout>>()

    const later = (callback: () => void, delay: number) => {
      timers.add(setTimeout(callback, delay))
    }

    const setVisible = (index: number, visible: boolean) =>
      setSquares(prev => prev.map((square, i) => (i === index ? { ...square, visible } : square)))

    const relocate = (index: number) =>
      setSquares(prev => {
        const taken = new Set(prev.filter((_, i) => i !== index).map(({ col, row }) => `${col}-${row}`))
        const nextCell = pickCell(grid, taken)

        return prev.map((square, i) => (i === index ? { ...square, ...nextCell, visible: true } : square))
      })

    const cycle = (index: number) => {
      later(() => {
        setVisible(index, false)

        later(() => {
          relocate(index)
          cycle(index)
        }, FADE_DURATION)
      }, STAY_DURATION)
    }

    for (let index = 0; index < SQUARE_COUNT; index++) {
      later(
        () => {
          setVisible(index, true)
          cycle(index)
        },
        index * (STAY_DURATION / SQUARE_COUNT)
      )
    }

    return () => timers.forEach(clearTimeout)
  }, [grid])

  return (
    <div ref={containerRef} aria-hidden className='pointer-events-none absolute inset-0 -z-1 overflow-hidden'>
      {grid &&
        squares.map(({ col, row, visible }, index) => (
          <span
            key={index}
            style={{ left: col * grid.cell, bottom: row * grid.cell, width: grid.cell, height: grid.cell }}
            className={cn(
              'bg-foreground/5 absolute transition-opacity duration-700 ease-in-out',
              visible ? 'opacity-100' : 'opacity-0'
            )}
          />
        ))}
    </div>
  )
}

export default GridSquares
