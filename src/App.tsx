import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import LandingPage from './components/LandingPage'
import CoverDialog from './components/CoverDialog'
import FlipbookViewer from './components/FlipbookViewer'
import LoadingOverlay from './components/LoadingOverlay'
import { usePDFLoader } from './hooks/usePDFLoader'

type AppView = 'landing' | 'viewer'

export default function App() {
    const [view, setView] = useState<AppView>('landing')
    const [showCoverDialog, setShowCoverDialog] = useState(false)
    const [isCoverMode, setIsCoverMode] = useState(false)
    const [pendingFile, setPendingFile] = useState<File | null>(null)

    const { totalPages, loading, fileName, loadPDF, renderPage, clearCache } =
        usePDFLoader()

    const handleUpload = useCallback((file: File) => {
        setPendingFile(file)
        setShowCoverDialog(true)
    }, [])

    const handleCoverSelect = useCallback(
        async (isCover: boolean) => {
            setIsCoverMode(isCover)
            setShowCoverDialog(false)

            if (pendingFile) {
                const numPages = await loadPDF(pendingFile)
                if (numPages > 0) {
                    // Small delay for smooth transition
                    setTimeout(() => {
                        setView('viewer')
                    }, 300)
                }
            }
        },
        [pendingFile, loadPDF]
    )

    const handleBack = useCallback(() => {
        setView('landing')
        setPendingFile(null)
        clearCache()
    }, [clearCache])

    return (
        <div className="min-h-screen">
            <AnimatePresence mode="wait">
                {view === 'landing' && (
                    <motion.div
                        key="landing"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <LandingPage onUpload={handleUpload} />
                    </motion.div>
                )}

                {view === 'viewer' && totalPages > 0 && (
                    <motion.div
                        key="viewer"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <FlipbookViewer
                            totalPages={totalPages}
                            isCoverMode={isCoverMode}
                            fileName={fileName}
                            renderPage={renderPage}
                            onBack={handleBack}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Cover Dialog */}
            <CoverDialog isOpen={showCoverDialog} onSelect={handleCoverSelect} />

            {/* Loading Overlay */}
            <AnimatePresence>
                {loading && <LoadingOverlay />}
            </AnimatePresence>
        </div>
    )
}
