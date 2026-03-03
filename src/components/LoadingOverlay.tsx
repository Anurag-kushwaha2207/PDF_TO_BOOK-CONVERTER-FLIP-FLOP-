import { motion } from 'framer-motion'

interface LoadingOverlayProps {
    message?: string
}

export default function LoadingOverlay({ message = 'Preparing your book...' }: LoadingOverlayProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center"
            style={{ background: 'rgba(10, 10, 26, 0.97)', backdropFilter: 'blur(20px)' }}
        >
            <motion.div
                animate={{ rotateY: [0, 180, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="mb-8"
                style={{ perspective: '600px' }}
            >
                <i className="bi bi-book-half text-6xl" style={{ color: '#7c3aed' }}></i>
            </motion.div>

            <motion.p
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-base font-medium text-white/70"
            >
                {message}
            </motion.p>

            <div className="mt-6 w-48 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, #7c3aed, #a78bfa)' }}
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                />
            </div>

            <div className="absolute bottom-8 flex items-center gap-2">
                <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)' }}>
                    <i className="bi bi-book-half text-white text-[10px]"></i>
                </div>
                <p className="text-[10px] font-bold tracking-[0.15em] uppercase" style={{ color: '#7c3aed' }}>PI-SERVICE</p>
            </div>
        </motion.div>
    )
}
