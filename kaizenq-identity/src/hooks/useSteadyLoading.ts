import { useEffect, useRef, useState } from 'react'

/**
 * Keeps a loading state on for a short minimum time, so a quick load shows
 * the loading animation properly instead of a flash.
 */
export function useSteadyLoading(loading: boolean, minimumMs = 900): boolean {
  const [held, setHeld] = useState(loading)
  const startedAt = useRef<number | null>(null)

  useEffect(() => {
    if (loading) {
      startedAt.current = performance.now()
      setHeld(true)
      return
    }
    if (startedAt.current === null) return
    const left = minimumMs - (performance.now() - startedAt.current)
    const timer = setTimeout(() => setHeld(false), Math.max(0, left))
    return () => clearTimeout(timer)
  }, [loading, minimumMs])

  return loading || held
}

export default useSteadyLoading
