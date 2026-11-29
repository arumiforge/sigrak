'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type InfinitePage<T> = {
  data: T[]
  nextCursor: string | null
  total: number
}

type UseInfiniteRowsOptions = {
  endpoint: string
  params?: Record<string, string>
  limit: number
  refreshKey?: number
}

export const useInfiniteRows = <T extends { id: string }>({
  endpoint,
  params,
  limit,
  refreshKey = 0
}: UseInfiniteRowsOptions) => {
  const [rows, setRows] = useState<T[]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const cursorRef = useRef<string | null>(null)
  const hasMoreRef = useRef(true)
  const inFlightRef = useRef(false)
  const controllerRef = useRef<AbortController | null>(null)
  const seenIdsRef = useRef(new Set<string>())

  const paramsKey = new URLSearchParams(params).toString()

  const loadMore = useCallback(async () => {
    if (inFlightRef.current || !hasMoreRef.current) return

    const controller = new AbortController()

    controllerRef.current = controller
    inFlightRef.current = true
    setIsLoading(true)
    setError(null)

    try {
      const searchParams = new URLSearchParams(paramsKey)

      searchParams.set('limit', String(limit))
      if (cursorRef.current !== null) searchParams.set('cursor', cursorRef.current)

      const response = await fetch(`${endpoint}?${searchParams.toString()}`, { signal: controller.signal })

      if (!response.ok) throw new Error(`Request failed with status ${response.status}`)

      const page = (await response.json()) as InfinitePage<T>
      const freshRows = page.data.filter(row => !seenIdsRef.current.has(row.id))

      freshRows.forEach(row => seenIdsRef.current.add(row.id))

      cursorRef.current = page.nextCursor
      hasMoreRef.current = page.nextCursor !== null

      setRows(previous => [...previous, ...freshRows])
      setTotal(page.total)
      setHasMore(hasMoreRef.current)
    } catch (caught) {
      if (controller.signal.aborted) return

      setError(caught instanceof Error ? caught.message : 'Something went wrong')
    } finally {
      // A superseded request must not clear the loading state of the request that replaced it.
      if (controllerRef.current === controller) {
        inFlightRef.current = false
        setIsLoading(false)
      }
    }
  }, [endpoint, paramsKey, limit])

  useEffect(() => {
    controllerRef.current?.abort()

    cursorRef.current = null
    hasMoreRef.current = true
    inFlightRef.current = false
    seenIdsRef.current = new Set()

    setRows([])
    setTotal(null)
    setHasMore(true)

    void loadMore()

    return () => controllerRef.current?.abort()
  }, [loadMore, refreshKey])

  return { rows, total, hasMore, isLoading, error, loadMore }
}
