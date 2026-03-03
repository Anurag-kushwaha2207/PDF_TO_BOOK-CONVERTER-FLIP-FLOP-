import { useState, useRef, useCallback, useEffect, useMemo } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { motion, AnimatePresence } from 'framer-motion'
import FlipbookPage from './FlipbookPage'
import { useFlipSound } from '../hooks/useFlipSound'

interface FlipbookViewerProps {
    totalPages: number
    isCoverMode: boolean
    fileName: string
    renderPage: (pageNum: number, canvas: HTMLCanvasElement, width: number, height: number) => Promise<void>
    onBack: () => void
}

export default function FlipbookViewer({ totalPages, isCoverMode, fileName, renderPage, onBack }: FlipbookViewerProps) {
    const [currentPage, setCurrentPage] = useState(0)
    const [controlsVisible, setControlsVisible] = useState(true)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [zoom, setZoom] = useState(1.5)
    const [toast, setToast] = useState<string | null>(null)
    const [showSettings, setShowSettings] = useState(false)
    const [bookmarks, setBookmarks] = useState<number[]>([])
    const [showBookmarks, setShowBookmarks] = useState(false)
    const [showNotes, setShowNotes] = useState(false)
    const [notes, setNotes] = useState<Record<number, string>>({})
    const [currentNote, setCurrentNote] = useState('')

    // Draw / Highlight state
    const [isDrawMode, setIsDrawMode] = useState(false)
    const [drawColor, setDrawColor] = useState('#ffea00') // Yellow highlighter
    const [drawSize, setDrawSize] = useState(14)
    const drawCanvasRef = useRef<HTMLCanvasElement>(null)
    const isDrawingRef = useRef(false)
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null)

    const bookRef = useRef<any>(null)
    const controlsTimerRef = useRef<ReturnType<typeof setTimeout>>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const { playFlip } = useFlipSound()

    const bookWidth = useMemo(() => Math.max(300, Math.min(window.innerWidth * 0.4, 500)), [])
    const bookHeight = useMemo(() => Math.round(bookWidth * 1.414), [bookWidth])

    // Toast helper
    const showToast = useCallback((msg: string) => {
        setToast(msg)
        setTimeout(() => setToast(null), 2500)
    }, [])

    // Auto-hide controls
    const resetControlsTimer = useCallback(() => {
        setControlsVisible(true)
        if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current)
        controlsTimerRef.current = setTimeout(() => setControlsVisible(false), 3000)
    }, [])

    useEffect(() => {
        resetControlsTimer()
        return () => { if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current) }
    }, [resetControlsTimer])

    useEffect(() => {
        const h = () => resetControlsTimer()
        window.addEventListener('mousemove', h, { passive: true })
        return () => window.removeEventListener('mousemove', h)
    }, [resetControlsTimer])

    // Prevent body bounce/shake
    useEffect(() => {
        document.body.style.overflow = 'hidden'
        document.documentElement.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = ''
            document.documentElement.style.overflow = ''
        }
    }, [])

    // Drawing Canvas initialization
    useEffect(() => {
        if (!isDrawMode || !drawCanvasRef.current) return
        const canvas = drawCanvasRef.current
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
        const ctx = canvas.getContext('2d')
        if (ctx) {
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'
            ctxRef.current = ctx
        }
    }, [isDrawMode, isFullscreen])

    const startDraw = (e: React.PointerEvent) => {
        if (!isDrawMode || !ctxRef.current) return
        isDrawingRef.current = true
        ctxRef.current.beginPath()
        ctxRef.current.moveTo(e.clientX, e.clientY)
        ctxRef.current.strokeStyle = drawColor
        ctxRef.current.lineWidth = drawSize
        ctxRef.current.globalAlpha = 0.5 // Highlighter transparency
    }

    const draw = (e: React.PointerEvent) => {
        if (!isDrawingRef.current || !ctxRef.current) return
        ctxRef.current.lineTo(e.clientX, e.clientY)
        ctxRef.current.stroke()
    }

    const endDraw = () => { isDrawingRef.current = false }
    const clearDraw = () => {
        if (!drawCanvasRef.current || !ctxRef.current) return
        ctxRef.current.clearRect(0, 0, drawCanvasRef.current.width, drawCanvasRef.current.height)
    }

    // Keyboard
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (showNotes || showBookmarks || showSettings) return
            if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); flipNext() }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); flipPrev() }
            else if (e.key === 'Escape' && isFullscreen) exitFullscreen()
            else if (e.key === '+' || e.key === '=') { e.preventDefault(); handleZoomIn() }
            else if (e.key === '-') { e.preventDefault(); handleZoomOut() }
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
    }, [isFullscreen, zoom, showNotes, showBookmarks, showSettings])

    // Ctrl+Wheel zoom
    useEffect(() => {
        const h = (e: WheelEvent) => {
            if (e.ctrlKey) { e.preventDefault(); e.deltaY < 0 ? handleZoomIn() : handleZoomOut() }
        }
        window.addEventListener('wheel', h, { passive: false })
        return () => window.removeEventListener('wheel', h)
    }, [zoom])

    // Fullscreen change listener
    useEffect(() => {
        const h = () => setIsFullscreen(!!document.fullscreenElement)
        document.addEventListener('fullscreenchange', h)
        return () => document.removeEventListener('fullscreenchange', h)
    }, [])

    const flipNext = () => bookRef.current?.pageFlip().flipNext('top')
    const flipPrev = () => bookRef.current?.pageFlip().flipPrev('top')

    const onFlip = useCallback((e: any) => {
        setCurrentPage(e.data)
        resetControlsTimer()
    }, [resetControlsTimer])

    const onChangeState = useCallback((e: any) => {
        // Trigger sound when page starts lifting (hover corner, dragging, or flipping)
        if (e.data === 'fold_corner' || e.data === 'flipping' || e.data === 'user_fold') {
            playFlip()
        }
    }, [playFlip])

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const page = parseInt(e.target.value)
        bookRef.current?.pageFlip().flip(page)
    }

    const handleZoomIn = () => setZoom(p => Math.min(p + 0.15, 2.5))
    const handleZoomOut = () => setZoom(p => Math.max(p - 0.15, 0.5))
    const handleZoomReset = () => setZoom(1)

    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                // Use document.documentElement for TRUE Windows fullscreen
                // This hides taskbar, browser tabs, address bar - everything
                await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
            } else {
                await document.exitFullscreen()
            }
        } catch (err) {
            showToast('Fullscreen not supported')
        }
    }

    const exitFullscreen = async () => {
        if (document.fullscreenElement) await document.exitFullscreen()
    }

    // Share
    const handleShare = async () => {
        const url = window.location.href
        if (navigator.share) {
            try {
                await navigator.share({ title: `${fileName} - PI-SERVICE Flipbook`, url })
                showToast('Shared successfully!')
            } catch { showToast('Share cancelled') }
        } else {
            await navigator.clipboard.writeText(url)
            showToast('Link copied to clipboard!')
        }
    }

    // Download - trigger re-download of original file
    const handleDownload = () => {
        showToast('Download feature: use browser print (Ctrl+P) to save as PDF')
    }

    // Bookmark
    const toggleBookmark = () => {
        const page = currentPage
        setBookmarks(prev => {
            if (prev.includes(page)) {
                showToast(`Bookmark removed from page ${page + 1}`)
                return prev.filter(p => p !== page)
            } else {
                showToast(`Page ${page + 1} bookmarked!`)
                return [...prev, page].sort((a, b) => a - b)
            }
        })
    }

    // Notes
    const handleSaveNote = () => {
        if (currentNote.trim()) {
            setNotes(prev => ({ ...prev, [currentPage]: currentNote.trim() }))
            showToast(`Note saved for page ${currentPage + 1}`)
            setShowNotes(false)
            setCurrentNote('')
        }
    }

    const openNotes = () => {
        setCurrentNote(notes[currentPage] || '')
        setShowNotes(true)
    }

    const pages = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages])
    const displayPageNum = isCoverMode ? currentPage : currentPage + 1
    const zoomPercent = Math.round(zoom * 100)
    const isBookmarked = bookmarks.includes(currentPage)

    return (
        <motion.div ref={containerRef} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}
            className="relative flex h-screen w-full flex-col overflow-hidden"
            style={{ background: '#050505' }}
            onMouseMove={resetControlsTimer}
        >
            <div className="grain-overlay" />
            <div className="vignette fixed inset-0 pointer-events-none z-[1]" />

            {/* Toast */}
            <AnimatePresence>
                {toast && (
                    <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}
                        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg text-sm font-medium text-white"
                        style={{ background: 'rgba(124,58,237,0.9)', backdropFilter: 'blur(8px)', boxShadow: '0 8px 25px rgba(0,0,0,0.3)', color: '#0a0a1a' }}>
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ===== HEADER ===== */}
            <AnimatePresence>
                {controlsVisible && (
                    <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.25 }}
                        className="z-20 flex items-center justify-between px-3 sm:px-5 py-2 glass">
                        <div className="flex items-center gap-3">
                            <button id="back-button" onClick={onBack} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-slate-300 hover:text-white">
                                <i className="bi bi-arrow-left text-lg"></i>
                            </button>
                            <div className="flex items-center gap-2">
                                <i className="bi bi-book-half text-xl" style={{ color: '#7c3aed' }}></i>
                                <div>
                                    <h1 className="text-slate-100 text-xs sm:text-sm font-bold leading-tight tracking-tight">PI-SERVICE Flipbook</h1>
                                    <p className="text-[9px] text-slate-400 font-medium uppercase tracking-widest truncate max-w-[120px] sm:max-w-[200px]">{fileName}</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            {/* Zoom controls */}
                            <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-md" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                <button onClick={handleZoomOut} className="p-1 hover:bg-white/10 rounded text-slate-300 hover:text-white transition-colors" title="Zoom Out (-)">
                                    <i className="bi bi-zoom-out"></i>
                                </button>
                                <button onClick={handleZoomReset} className="px-1.5 text-[10px] font-bold text-slate-300 hover:text-white hover:bg-white/10 rounded transition-colors min-w-[38px] text-center" title="Reset Zoom">
                                    {zoomPercent}%
                                </button>
                                <button onClick={handleZoomIn} className="p-1 hover:bg-white/10 rounded text-slate-300 hover:text-white transition-colors" title="Zoom In (+)">
                                    <i className="bi bi-zoom-in"></i>
                                </button>
                            </div>

                            <div className="h-4 w-px bg-white/10 mx-0.5" />

                            {/* Drawer / Highlighter */}
                            <button onClick={() => setIsDrawMode(!isDrawMode)}
                                className={`p-1.5 rounded-lg transition-colors ${isDrawMode ? 'bg-[#7c3aed] text-white' : 'hover:bg-white/10 text-slate-300 hover:text-white'}`}
                                title="Highlighter Pen">
                                <i className="bi bi-pen"></i>
                            </button>
                            {isDrawMode && (
                                <div className="flex items-center gap-2 mr-1 px-2 py-1 bg-black/40 rounded-lg">
                                    <div className="flex items-center gap-1 border-r border-white/10 pr-2">
                                        {['#ffea00', '#00ff00', '#00e5ff', '#ff0055'].map(c => (
                                            <button key={c} onClick={() => setDrawColor(c)} className="w-4 h-4 rounded-full border border-white/20" style={{ background: c, transform: drawColor === c ? 'scale(1.2)' : 'none' }} />
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-1 border-r border-white/10 pr-2">
                                        <button onClick={() => setDrawSize(6)} className={`text-[10px] px-1.5 rounded ${drawSize === 6 ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'}`}>Thin</button>
                                        <button onClick={() => setDrawSize(14)} className={`text-[10px] px-1.5 rounded ${drawSize === 14 ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'}`}>Med</button>
                                        <button onClick={() => setDrawSize(24)} className={`text-[10px] px-1.5 rounded ${drawSize === 24 ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'}`}>Thick</button>
                                    </div>
                                    <button onClick={clearDraw} className="p-1 text-xs text-red-400 hover:text-red-300 ml-1" title="Clear All"><i className="bi bi-eraser-fill"></i></button>
                                </div>
                            )}

                            <div className="h-4 w-px bg-white/10 mx-0.5" />
                            <button onClick={handleDownload} className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors" title="Download (Ctrl+P)">
                                <i className="bi bi-download"></i>
                            </button>
                            <button onClick={handleShare} className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors" title="Share / Copy Link">
                                <i className="bi bi-share"></i>
                            </button>
                            <div className="h-4 w-px bg-white/10 mx-0.5" />
                            <button onClick={toggleFullscreen}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md font-semibold text-[10px] transition-all"
                                style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: '#0a0a1a', boxShadow: '0 0 15px rgba(124,58,237,0.15)' }}>
                                <i className={`bi ${isFullscreen ? 'bi-fullscreen-exit' : 'bi-arrows-fullscreen'}`}></i>
                                <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
                            </button>
                        </div>
                    </motion.header>
                )}
            </AnimatePresence>

            {/* ===== MAIN BOOK ===== */}
            <main className="relative flex-1 flex items-center justify-center z-10 overflow-hidden" style={{ touchAction: isDrawMode ? 'none' : 'auto' }}>
                <div className={`absolute left-0 top-0 bottom-0 w-1/5 z-30 ${isDrawMode ? 'pointer-events-none' : 'cursor-pointer'}`} onClick={flipPrev} />
                <div className={`absolute right-0 top-0 bottom-0 w-1/5 z-30 ${isDrawMode ? 'pointer-events-none' : 'cursor-pointer'}`} onClick={flipNext} />

                <AnimatePresence>
                    {controlsVisible && (
                        <>
                            <motion.button initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                                onClick={flipPrev} className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full glass flex items-center justify-center text-white transition-all hover:scale-110">
                                <i className="bi bi-chevron-left text-xl"></i>
                            </motion.button>
                            <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                                onClick={flipNext} className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full glass flex items-center justify-center text-white transition-all hover:scale-110">
                                <i className="bi bi-chevron-right text-xl"></i>
                            </motion.button>
                        </>
                    )}
                </AnimatePresence>

                {/* Flipbook with Zoom */}
                <div className="relative transition-transform duration-300 ease-out" style={{ transform: `scale(${zoom})`, transformOrigin: 'center center', perspective: '2000px' }}>
                    {/* @ts-ignore react-pageflip types */}
                    <HTMLFlipBook ref={bookRef} width={bookWidth} height={bookHeight} size="stretch"
                        minWidth={280} maxWidth={600} minHeight={400} maxHeight={900}
                        drawShadow={true} flippingTime={800} usePortrait={false} startZIndex={0} autoSize={true}
                        maxShadowOpacity={0.8} showCover={isCoverMode} mobileScrollSupport={!isDrawMode}
                        clickEventForward={false} useMouseEvents={!isDrawMode} swipeDistance={30}
                        showPageCorners={true} disableFlipByClick={true}
                        className="flipbook-container drop-shadow-2xl" style={{}} startPage={0}
                        onFlip={onFlip} onChangeState={onChangeState}>
                        {pages.map((pageNum) => (
                            <FlipbookPage key={pageNum} pageNum={pageNum} width={bookWidth} height={bookHeight} renderPage={renderPage} />
                        ))}
                    </HTMLFlipBook>
                </div>

                {/* Overlay Canvas for Drawing */}
                {isDrawMode && (
                    <canvas ref={drawCanvasRef}
                        onPointerDown={startDraw} onPointerMove={draw} onPointerUp={endDraw} onPointerLeave={endDraw}
                        className="absolute inset-0 z-50 cursor-crosshair touch-none" />
                )}
                {(!isCoverMode || (currentPage > 0 && currentPage < totalPages - 1)) && (
                    <div className="absolute left-1/2 top-0 bottom-0 w-8 -ml-4 z-20 spine-gradient pointer-events-none" />
                )}
            </main>
            {/* ===== COMPACT BOTTOM BAR ===== */}
            <AnimatePresence>
                {controlsVisible && (
                    <motion.footer initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }} transition={{ duration: 0.25 }}
                        className="absolute bottom-3 left-1/2 -translate-x-1/2 w-full max-w-2xl z-30 px-4">
                        <div className="glass rounded-xl px-3 py-2 flex items-center gap-3">
                            {/* Page info */}
                            <div className="flex flex-col items-center flex-shrink-0 min-w-[80px]">
                                <span className="text-xs font-semibold text-slate-100">{displayPageNum} / {totalPages}</span>
                                <span className="text-[8px] font-bold uppercase tracking-wider" style={{ color: '#7c3aed' }}>{isCoverMode ? 'Cover' : 'Standard'}</span>
                            </div>
                            {/* Slider */}
                            <div className="flex items-center gap-2 flex-1">
                                <span className="text-[10px] text-slate-500">1</span>
                                <input id="page-slider" type="range" min={0} max={totalPages - 1} value={currentPage} onChange={handleSliderChange}
                                    className="w-full h-1 rounded-full cursor-pointer"
                                    style={{ background: `linear-gradient(to right, #7c3aed ${(currentPage / Math.max(totalPages - 1, 1)) * 100}%, rgba(255,255,255,0.1) ${(currentPage / Math.max(totalPages - 1, 1)) * 100}%)` }} />
                                <span className="text-[10px] text-slate-500">{totalPages}</span>
                            </div>
                        </div>
                    </motion.footer>
                )}
            </AnimatePresence>

            {/* ===== SIDE TOOLS ===== */}
            <AnimatePresence>
                {controlsVisible && (
                    <motion.div initial={{ opacity: 0, x: -15 }} animate={{ opacity: 0.6, x: 0 }} exit={{ opacity: 0, x: -15 }}
                        whileHover={{ opacity: 1 }} className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
                        <button onClick={toggleBookmark}
                            className={`p-2 glass rounded-lg transition-colors ${isBookmarked ? 'text-amber-400' : 'text-slate-400 hover:text-amber-400'}`}
                            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark this page'}>
                            <i className={`bi ${isBookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'} text-base`}></i>
                        </button>
                        {bookmarks.length > 0 && (
                            <button onClick={() => setShowBookmarks(!showBookmarks)}
                                className="p-2 glass rounded-lg hover:text-amber-400 transition-colors text-slate-400 relative" title="View Bookmarks">
                                <i className="bi bi-bookmarks text-base"></i>
                                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[8px] font-bold flex items-center justify-center text-white" style={{ background: '#7c3aed' }}>{bookmarks.length}</span>
                            </button>
                        )}
                        <button onClick={openNotes}
                            className={`p-2 glass rounded-lg transition-colors ${notes[currentPage] ? 'text-yellow-400' : 'text-slate-400 hover:text-amber-400'}`}
                            title="Add Note">
                            <i className={`bi ${notes[currentPage] ? 'bi-pencil-fill' : 'bi-pencil'} text-base`}></i>
                        </button>
                        <button onClick={() => setShowSettings(!showSettings)}
                            className="p-2 glass rounded-lg hover:text-amber-400 transition-colors text-slate-400" title="Settings">
                            <i className="bi bi-gear text-base"></i>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ===== BOOKMARKS PANEL ===== */}
            <AnimatePresence>
                {showBookmarks && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="absolute left-14 top-1/2 -translate-y-1/2 z-30 w-48 glass rounded-xl p-3">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xs font-bold text-slate-200"><i className="bi bi-bookmarks mr-1"></i>Bookmarks</h3>
                            <button onClick={() => setShowBookmarks(false)} className="text-slate-400 hover:text-white"><i className="bi bi-x"></i></button>
                        </div>
                        {bookmarks.length === 0 ? <p className="text-[10px] text-slate-500">No bookmarks yet</p> : (
                            <div className="space-y-1 max-h-48 overflow-y-auto">
                                {bookmarks.map(p => (
                                    <button key={p} onClick={() => { bookRef.current?.pageFlip().flip(p); setShowBookmarks(false) }}
                                        className="w-full text-left px-2 py-1.5 rounded-md text-xs text-slate-300 hover:bg-white/10 transition-colors flex items-center gap-2">
                                        <i className="bi bi-bookmark-fill text-amber-400 text-[10px]"></i>
                                        Page {p + 1}
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ===== NOTES PANEL ===== */}
            <AnimatePresence>
                {showNotes && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
                        <div className="glass rounded-xl p-5 w-full max-w-sm">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-bold text-slate-200"><i className="bi bi-pencil mr-1"></i>Note — Page {currentPage + 1}</h3>
                                <button onClick={() => setShowNotes(false)} className="text-slate-400 hover:text-white"><i className="bi bi-x-lg"></i></button>
                            </div>
                            <textarea value={currentNote} onChange={(e) => setCurrentNote(e.target.value)} placeholder="Write your note here..."
                                className="w-full h-32 rounded-lg p-3 text-sm text-white placeholder:text-slate-500 resize-none outline-none"
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                            <div className="flex gap-2 mt-3">
                                <button onClick={handleSaveNote} className="flex-1 py-2 rounded-lg text-xs font-bold text-white" style={{ background: '#7c3aed' }}>
                                    <i className="bi bi-check2 mr-1"></i>Save Note
                                </button>
                                <button onClick={() => setShowNotes(false)} className="px-4 py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ===== SETTINGS PANEL ===== */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="absolute left-14 top-1/2 -translate-y-1/2 z-30 w-52 glass rounded-xl p-3">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-xs font-bold text-slate-200"><i className="bi bi-gear mr-1"></i>Settings</h3>
                            <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white"><i className="bi bi-x"></i></button>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-300">Mode</span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ background: 'rgba(124,58,237,0.15)', color: '#7c3aed' }}>{isCoverMode ? 'Cover' : 'Standard'}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-300">Total Pages</span>
                                <span className="text-[10px] font-bold text-slate-400">{totalPages}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-300">Zoom</span>
                                <span className="text-[10px] font-bold text-slate-400">{zoomPercent}%</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-300">Bookmarks</span>
                                <span className="text-[10px] font-bold text-slate-400">{bookmarks.length}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-300">Notes</span>
                                <span className="text-[10px] font-bold text-slate-400">{Object.keys(notes).length}</span>
                            </div>
                            <div className="pt-2 mt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                <p className="text-[9px] text-slate-500 text-center">
                                    <i className="bi bi-keyboard mr-1"></i>
                                    ← → arrows | +/- zoom | Space next
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div >
    )
}
