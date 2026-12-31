import React, { useState } from 'react'
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import { useFitZoom } from '../../../hooks/useFitZoom.ts'
import type { ResumeData } from '../types.ts'
import { ResumeDocument } from './templates/ResumeDocument.tsx'

export interface ResumePreviewProps {
  data: ResumeData
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ data }) => {
  const [zoomLevel, setZoomLevel] = useState<number>(100)

  // A4 is 794px wide on screen. The whole page shrinks to fit, so line breaks match the PDF.
  const { ref, zoom } = useFitZoom<HTMLDivElement>(794)

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 10, 130))
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 10, 60))
  const handleZoomReset = () => setZoomLevel(100)

  return (
    <div className="flex flex-col h-full bg-[#F1F5F9]">
      {/* Top Preview Controls Bar (Hidden in Print) */}
      <div className="no-print bg-white border-b border-[#E2E8F0] px-4 py-1.5 flex items-center justify-between text-xs text-[#64748B]">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-[#334155]">A4 page, as it will print</span>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 bg-[#F8FAFC] px-2 py-1 rounded-lg border border-[#E2E8F0]">
          <button
            onClick={handleZoomOut}
            disabled={zoomLevel <= 60}
            className="p-1 text-[#64748B] hover:text-[#111827] disabled:opacity-30 transition-colors cursor-pointer"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="w-10 text-center font-mono text-[11px] text-[#111827]">
            {zoomLevel}%
          </span>
          <button
            onClick={handleZoomIn}
            disabled={zoomLevel >= 130}
            className="p-1 text-[#64748B] hover:text-[#111827] disabled:opacity-30 transition-colors cursor-pointer"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleZoomReset}
            className="p-1 text-[#64748B] hover:text-[#111827] transition-colors cursor-pointer ml-1 border-l border-[#E2E8F0] pl-1.5"
            title="Reset Zoom to 100%"
            aria-label="Reset Zoom"
          >
            <RotateCcw className="w-3 h-3 text-[#64748B]" />
          </button>
        </div>
      </div>

      {/* Sheet Viewport Scroll Area */}
      <div ref={ref} className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F1F5F9] resume-preview-viewport">
        {/* Printable Paper Wrapper */}
        <div
          id="printable-resume"
          className="resume-sheet-container mx-auto w-[794px] bg-white text-gray-950 shadow-md shadow-slate-300/60 overflow-visible"
          style={{
            zoom: (zoom * zoomLevel) / 100,
            minHeight: '297mm',
          }}
        >
          <div className="p-12 print:p-0 print:m-0 bg-white">
            <ResumeDocument data={data} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResumePreview
