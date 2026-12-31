import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { useFitZoom } from '../../hooks/useFitZoom.ts'

export interface DeviceFrameProps {
  /** Width of the pretend screen in pixels. */
  width: number
  title: string
  children: React.ReactNode
}

/**
 * Shows a page as it looks on a screen of the given width, shrunk to fit.
 * It lives in its own frame so the page's phone and tablet layouts really apply.
 */
export const DeviceFrame: React.FC<DeviceFrameProps> = ({ width, title, children }) => {
  const { ref, zoom } = useFitZoom<HTMLDivElement>(width)
  const [body, setBody] = useState<HTMLElement | null>(null)

  const prepare = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    const doc = e.currentTarget.contentDocument
    if (!doc) return
    doc.documentElement.lang = document.documentElement.lang
    doc.head.replaceChildren(
      ...[...document.querySelectorAll('style, link[rel="stylesheet"]')].map((node) => node.cloneNode(true)),
    )
    setBody(doc.body)
  }

  return (
    <div ref={ref} className="h-[calc(100dvh-12rem)] min-h-[24rem] p-4 bg-[#EEF3FB] lg:h-auto lg:min-h-0 lg:flex-1">
      <div className="mx-auto h-full overflow-hidden rounded-xl bg-white ring-1 ring-[#D5DFEE]" style={{ width: width * zoom }}>
        <iframe
          title={title}
          srcDoc="<!doctype html><html><head></head><body></body></html>"
          onLoad={prepare}
          className="block origin-top-left border-0"
          style={{ width, height: `${100 / zoom}%`, transform: `scale(${zoom})` }}
        />
        {body && createPortal(children, body)}
      </div>
    </div>
  )
}

export default DeviceFrame
