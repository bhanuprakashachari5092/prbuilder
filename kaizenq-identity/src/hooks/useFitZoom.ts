import { useEffect, useRef, useState } from 'react'

/** How much to shrink a page of the given width so it fits inside the element. Never enlarges. */
export function useFitZoom<T extends HTMLElement>(pageWidth: number) {
  const ref = useRef<T>(null)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const style = getComputedStyle(el)
      const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      if (room > 0) setZoom(Math.min(1, room / pageWidth))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [pageWidth])

  return { ref, zoom }
}
