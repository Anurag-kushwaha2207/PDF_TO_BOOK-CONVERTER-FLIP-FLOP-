import { motion, AnimatePresence } from 'framer-motion'

interface CoverDialogProps {
    isOpen: boolean
    onSelect: (isCover: boolean) => void
}

export default function CoverDialog({ isOpen, onSelect }: CoverDialogProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    style={{ background: 'rgba(5, 5, 15, 0.7)', backdropFilter: 'blur(12px)' }}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 20 }}
                        transition={{ duration: 0.4, type: 'spring', stiffness: 200, damping: 25 }}
                        className="relative w-full max-w-lg overflow-hidden rounded-2xl"
                        style={{ background: '#14142c', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 40px rgba(124,58,237,0.05)' }}
                    >
                        <div className="h-1" style={{ background: 'linear-gradient(90deg, #7c3aed, #a78bfa, #7c3aed)' }} />

                        <div className="relative p-10 md:p-12 flex flex-col items-center text-center">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                                className="mb-6 flex h-16 w-16 items-center justify-center rounded-full"
                                style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)' }}
                            >
                                <i className="bi bi-book-half text-3xl" style={{ color: '#7c3aed' }}></i>
                            </motion.div>

                            <motion.h2
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="text-2xl md:text-3xl font-black tracking-tight mb-4 text-white"
                            >
                                Is the first page a cover?
                            </motion.h2>

                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="text-sm leading-relaxed mb-8 max-w-sm mx-auto"
                                style={{ color: 'rgba(255,255,255,0.45)' }}
                            >
                                Choose <strong style={{ color: '#7c3aed' }}>'Yes'</strong> for
                                Single Page mode or{' '}
                                <strong style={{ color: '#7c3aed' }}>'No'</strong> for
                                Double Page mode.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="flex flex-col sm:flex-row justify-center gap-4 w-full"
                            >
                                <button
                                    id="cover-yes-button"
                                    onClick={() => onSelect(true)}
                                    className="flex-1 min-w-[140px] cursor-pointer flex items-center justify-center gap-2 rounded-xl h-14 px-8 text-lg font-extrabold tracking-wide transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                                    style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: '#0a0a1a', boxShadow: '0 8px 25px rgba(124,58,237,0.25)' }}
                                >
                                    <i className="bi bi-check-circle-fill"></i>
                                    Yes
                                </button>
                                <button
                                    id="cover-no-button"
                                    onClick={() => onSelect(false)}
                                    className="flex-1 min-w-[140px] cursor-pointer flex items-center justify-center gap-2 rounded-xl h-14 px-8 text-lg font-extrabold tracking-wide transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                                    style={{ background: 'rgba(255,255,255,0.04)', border: '1.5px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)' }}
                                >
                                    <i className="bi bi-x-circle"></i>
                                    No
                                </button>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.7 }}
                                className="mt-10 pt-6 w-full flex flex-col items-center"
                                style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="w-4 h-4 rounded-sm flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)' }}>
                                        <i className="bi bi-book-half text-white text-[8px]"></i>
                                    </div>
                                    <p className="text-[10px] font-bold tracking-[0.15em] uppercase" style={{ color: '#7c3aed' }}>PI-SERVICE Flipbook Premium</p>
                                </div>
                                <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.2)' }}>Configure your layout for the best experience</p>
                            </motion.div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
