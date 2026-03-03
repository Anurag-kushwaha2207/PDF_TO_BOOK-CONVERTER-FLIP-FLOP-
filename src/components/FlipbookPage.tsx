import React, { useEffect, useRef, memo } from 'react'

interface FlipbookPageProps {
    pageNum: number
    width: number
    height: number
    renderPage: (
        pageNum: number,
        canvas: HTMLCanvasElement,
        width: number,
        height: number
    ) => Promise<void>
}

const FlipbookPage = React.forwardRef<HTMLDivElement, FlipbookPageProps>(
    ({ pageNum, width, height, renderPage }, ref) => {
        const canvasRef = useRef<HTMLCanvasElement>(null)
        const renderedRef = useRef(false)

        useEffect(() => {
            if (canvasRef.current && !renderedRef.current) {
                renderedRef.current = true
                renderPage(pageNum, canvasRef.current, width, height)
            }
        }, [pageNum, width, height, renderPage])

        return (
            <div ref={ref} className="page-content" data-density="soft">
                <div
                    className="relative w-full h-full bg-white overflow-hidden"
                    style={{ boxShadow: 'inset 0 0 30px rgba(0,0,0,0.05)' }}
                >
                    <canvas
                        ref={canvasRef}
                        className="w-full h-full object-contain"
                        style={{ display: 'block', margin: '0 auto' }}
                    />
                    {/* Paper texture overlay */}
                    <div className="absolute inset-0 paper-texture pointer-events-none" />
                    {/* Page number */}
                    <div className="absolute bottom-3 left-0 right-0 text-center">
                        <span className="text-[10px] text-gray-400 font-medium">{pageNum}</span>
                    </div>
                </div>
            </div>
        )
    }
)

FlipbookPage.displayName = 'FlipbookPage'

export default memo(FlipbookPage)
