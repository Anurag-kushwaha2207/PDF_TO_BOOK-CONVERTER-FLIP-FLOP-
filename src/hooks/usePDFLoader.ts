import { useState, useCallback, useRef } from 'react'
import * as pdfjsLib from 'pdfjs-dist'

// Set up the worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.mjs',
    import.meta.url
).toString()

export interface PDFPageData {
    pageNum: number
    rendered: boolean
}

export function usePDFLoader() {
    const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null)
    const [totalPages, setTotalPages] = useState(0)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [fileName, setFileName] = useState('')
    const renderCache = useRef<Map<number, HTMLCanvasElement>>(new Map())

    const loadPDF = useCallback(async (file: File) => {
        setLoading(true)
        setError(null)
        setFileName(file.name.replace('.pdf', ''))
        renderCache.current.clear()

        try {
            const arrayBuffer = await file.arrayBuffer()
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
            setPdfDoc(pdf)
            setTotalPages(pdf.numPages)
            setLoading(false)
            return pdf.numPages
        } catch (err) {
            setError('Failed to load PDF. Please ensure the file is a valid PDF.')
            setLoading(false)
            return 0
        }
    }, [])

    const renderPage = useCallback(
        async (
            pageNum: number,
            canvas: HTMLCanvasElement,
            width: number,
            height: number
        ) => {
            if (!pdfDoc || pageNum < 1 || pageNum > totalPages) return

            // Check cache
            const cached = renderCache.current.get(pageNum)
            if (cached) {
                const ctx = canvas.getContext('2d')
                if (ctx) {
                    canvas.width = cached.width
                    canvas.height = cached.height
                    ctx.drawImage(cached, 0, 0)
                    return
                }
            }

            try {
                const page = await pdfDoc.getPage(pageNum)
                const viewport = page.getViewport({ scale: 1 })

                // Calculate scale to fit
                const scaleX = width / viewport.width
                const scaleY = height / viewport.height
                const scale = Math.min(scaleX, scaleY) * 2 // 2x for retina

                const scaledViewport = page.getViewport({ scale })

                canvas.width = scaledViewport.width
                canvas.height = scaledViewport.height
                canvas.style.width = `${scaledViewport.width / 2}px`
                canvas.style.height = `${scaledViewport.height / 2}px`

                const ctx = canvas.getContext('2d')!
                ctx.clearRect(0, 0, canvas.width, canvas.height)

                await page.render({
                    canvasContext: ctx,
                    viewport: scaledViewport,
                    canvas: canvas,
                }).promise


                // Cache the rendered page
                const cacheCanvas = document.createElement('canvas')
                cacheCanvas.width = canvas.width
                cacheCanvas.height = canvas.height
                const cacheCtx = cacheCanvas.getContext('2d')!
                cacheCtx.drawImage(canvas, 0, 0)
                renderCache.current.set(pageNum, cacheCanvas)
            } catch (err) {
                console.error(`Error rendering page ${pageNum}:`, err)
            }
        },
        [pdfDoc, totalPages]
    )

    const clearCache = useCallback(() => {
        renderCache.current.clear()
    }, [])

    return {
        pdfDoc,
        totalPages,
        loading,
        error,
        fileName,
        loadPDF,
        renderPage,
        clearCache,
    }
}
