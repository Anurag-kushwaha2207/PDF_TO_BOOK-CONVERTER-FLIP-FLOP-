import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMouseParallax } from '../hooks/useMouseParallax'
import CursorAlphabets from './CursorAlphabets'

interface LandingPageProps {
    onUpload: (file: File) => void
}

export default function LandingPage({ onUpload }: LandingPageProps) {
    const mouse = useMouseParallax()
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [activeSection, setActiveSection] = useState<'features' | 'about' | 'contact' | null>(null)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') return localStorage.getItem('pi-theme') !== 'light'
        return true
    })
    useEffect(() => {
        localStorage.setItem('pi-theme', isDark ? 'dark' : 'light')
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
    }, [isDark])

    const handleFileSelect = () => fileInputRef.current?.click()
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file && file.type === 'application/pdf') onUpload(file)
    }

    const scrollTo = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }

    // Colors adjusted per SaaS strict color scheme
    const c = isDark ? {
        text: '#ffffff', sub: 'rgba(255,255,255,0.7)', faint: 'rgba(255,255,255,0.3)',
        purple: '#7c3aed', purpleSoft: '#a78bfa', purpleBg: 'rgba(124,58,237,0.1)', purpleBd: 'rgba(124,58,237,0.2)',
        navBg: 'rgba(11,15,31,0.92)', panelBg: '#151A2E', coverBg: 'linear-gradient(145deg, #2B2F77, #3F2E8C)',
        heroBg: 'linear-gradient(180deg, #0B0F1F 0%, #11162A 100%)',
    } : {
        text: '#1a1a2e', sub: 'rgba(0,0,0,0.7)', faint: 'rgba(0,0,0,0.3)',
        purple: '#7c3aed', purpleSoft: '#6d28d9', purpleBg: 'rgba(124,58,237,0.06)', purpleBd: 'rgba(124,58,237,0.12)',
        navBg: 'rgba(244,246,251,0.95)', panelBg: '#F4F5F8', coverBg: 'linear-gradient(145deg, #4f46e5, #281483)', // Distinct vibrant purple-blue for light mode
        heroBg: 'linear-gradient(to bottom, #F4F6FB, #E9ECF5)', // Soft neutral gradient
    }

    return (
        <div className="min-h-screen font-sans" style={{ color: c.text }}>
            <CursorAlphabets />

            {/* BG Video / Grain */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-noise opacity-30 mix-blend-overlay"></div>
                <video autoPlay muted loop playsInline className="w-full h-full object-cover" style={{ opacity: isDark ? 0.03 : 0.02, filter: 'grayscale(100%)' }}>
                    <source src="https://cdn.pixabay.com/video/2020/08/09/46902-449349498_large.mp4" type="video/mp4" />
                </video>
            </div>

            {/* ===================== NAVBAR ===================== */}
            <header className="fixed top-0 w-full z-50 transition-colors duration-300"
                style={{
                    background: isDark ? 'rgba(11,15,31,0.85)' : 'rgba(244,246,251,0.92)',
                    backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
                    borderBottom: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.04)',
                    boxShadow: isDark ? 'none' : '0 4px 20px rgba(0,0,0,0.02)'
                }}>
                <div className="site-container nav-container flex items-center justify-between py-4">
                    {/* nav-left */}
                    <div className="flex items-center gap-3 cursor-pointer group" onClick={() => scrollTo('hero')}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105" style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)', boxShadow: '0 4px 15px rgba(124,58,237,0.3)' }}>
                            <i className="bi bi-book-half text-white text-lg lg:text-xl"></i>
                        </div>
                        <span className="font-black text-lg sm:text-xl tracking-tight leading-none">PI-SERVICE <span style={{ color: c.purpleSoft }}>Flipbook</span></span>
                    </div>

                    {/* nav-center (optional tagline) */}
                    <div className="hidden md:block opacity-70 text-sm font-semibold tracking-widest text-[color:var(--text-color)] text-center">
                        THE FUTURE OF PDFS
                    </div>

                    {/* nav-right Desktop */}
                    <div className="hidden md:flex items-center gap-6">
                        {(['features', 'about', 'contact'] as const).map(s => (
                            <button key={s} onClick={() => setActiveSection(activeSection === s ? null : s)}
                                className="relative text-sm font-semibold cursor-pointer transition-colors hover:text-purple-500 group"
                                style={{ color: activeSection === s ? c.purpleSoft : c.text }}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                                <span className={`absolute left-0 -bottom-1 w-full h-0.5 rounded-full bg-purple-500 transition-all duration-300 ${activeSection === s ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-50'}`} origin-x="left"></span>
                            </button>
                        ))}
                        <div className="w-px h-6 bg-white/10 dark:bg-black/10 mx-2" />
                        <button onClick={() => setIsDark(!isDark)}
                            className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                            style={{ background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}>
                            <i className={`bi ${isDark ? 'bi-sun-fill text-amber-300' : 'bi-moon-fill text-purple-600'} text-base`}></i>
                        </button>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <div className="md:hidden flex items-center gap-3">
                        <button onClick={() => setIsDark(!isDark)}
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}>
                            <i className={`bi ${isDark ? 'bi-sun-fill text-amber-300' : 'bi-moon-fill text-purple-600'} text-base`}></i>
                        </button>
                        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-2xl">
                            <i className={`bi ${isMobileMenuOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
                        </button>
                    </div>
                </div>

                {/* Mobile Menu Dropdown */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden overflow-hidden bg-black/5 dark:bg-white/5 backdrop-blur-md">
                            <div className="flex flex-col p-4 gap-4 border-t border-white/5">
                                {(['features', 'about', 'contact'] as const).map(s => (
                                    <button key={s} onClick={() => { setActiveSection(s); setIsMobileMenuOpen(false) }}
                                        className="text-left font-bold text-lg p-2 rounded-lg" style={{ color: activeSection === s ? c.purpleSoft : c.text }}>
                                        {s.charAt(0).toUpperCase() + s.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* SNAP SCROLL WRAPPER */}
            <div className="snap-wrapper">

                {/* ===================== HERO (Navy / Light Gradient) ===================== */}
                <section id="hero" className="section flex items-center justify-center overflow-hidden" style={{ background: c.heroBg, paddingTop: '80px' }}>
                    <div className="absolute rounded-full float-gentle pointer-events-none" style={{ width: 800, height: 800, top: '-20%', left: '50%', transform: 'translateX(-50%)', background: 'radial-gradient(circle, rgba(124,58,237,0.08), transparent 60%)', filter: 'blur(100px)' }} />

                    <div className="site-container text-center relative z-10 w-full mt-10">
                        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8" style={{ background: c.purpleBg, border: `1px solid ${c.purpleBd}` }}>
                            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: c.purpleSoft }}>The Future of PDFs</span>
                        </motion.div>

                        <motion.h1 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
                            className="text-5xl sm:text-6xl md:text-7xl lg:text-[80px] font-black tracking-tight leading-[1.05] mb-6">
                            PI-SERVICE<br />
                            <span className="gradient-text">Flipbook</span>
                        </motion.h1>

                        <motion.p initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
                            className="section-subtitle text-lg sm:text-xl max-w-2xl mx-auto" style={{ color: c.sub }}>
                            Experience PDFs like a real book. Premium digital magazine feel with realistic 3D page-turning effects designed for modern reading.
                        </motion.p>

                        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
                            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
                            <button onClick={handleFileSelect} className="upload-btn px-8 py-4 rounded-xl text-base w-full sm:w-auto flex justify-center items-center gap-3">
                                <i className="bi bi-box-arrow-in-up text-lg"></i> Upload PDF Now
                            </button>
                            <button onClick={() => scrollTo('features')} className="outline-btn px-8 py-4 rounded-xl text-base w-full sm:w-auto flex justify-center items-center gap-3">
                                <i className="bi bi-arrow-down-circle text-lg"></i> Discover More
                            </button>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, duration: 0.8 }}
                            className="flex justify-center h-[360px]">
                            <div className="relative float-gentle group cursor-pointer" onClick={handleFileSelect}>
                                {/* Realistic drop shadow */}
                                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[320px] h-12 rounded-[100%]" style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.8) 0%, transparent 70%)', filter: 'blur(12px)', transition: 'transform 0.3s', transform: 'translateX(-50%) scale(1)' }} />
                                {/* Under-glow for separation */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[380px] rounded-lg pointer-events-none" style={{ background: isDark ? 'auto' : 'none', boxShadow: isDark ? '0 0 60px rgba(124,58,237,0.25)' : 'none', zIndex: -1 }} />

                                <div style={{ perspective: 1500 }}>
                                    <div style={{
                                        width: 260, height: 360, transformStyle: 'preserve-3d',
                                        transform: `rotateX(${4 + mouse.normalizedY * -4}deg) rotateY(${-16 + mouse.normalizedX * 12}deg)`,
                                        transition: 'transform 0.2s ease-out'
                                    }}>
                                        {/* Cover Face (Stronger contrast and edges) */}
                                        <div className="absolute inset-0 rounded-r-xl rounded-l-md" style={{
                                            background: c.coverBg,
                                            boxShadow: isDark
                                                ? 'inset 1px 1px 1px rgba(255,255,255,0.2), inset -2px 0 10px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.8)'
                                                : 'inset 2px 2px 4px rgba(255,255,255,0.4), inset -2px 0 10px rgba(0,0,0,0.3), 0 15px 40px rgba(0,0,0,0.4)'
                                        }}>
                                            <div className="absolute inset-6 rounded border border-white/20 flex flex-col items-center justify-center p-6 text-center" style={{ background: isDark ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)' }}>
                                                <div className="w-14 h-14 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center mb-6">
                                                    <i className="bi bi-book-half text-2xl text-purple-400"></i>
                                                </div>
                                                <h3 className="text-xl font-black text-white tracking-widest mb-2 border-b-2 border-purple-500/50 pb-2 mix-blend-overlay">PI-SERVICE</h3>
                                                <p className="text-[10px] uppercase tracking-[0.3em] text-purple-300 font-bold mix-blend-overlay">Volume 01</p>
                                            </div>
                                        </div>
                                        {/* Page Thickness Right */}
                                        <div className="absolute top-2 bottom-2 right-0 w-4 rounded-r-sm translate-x-full" style={{ background: isDark ? '#1a1d30' : '#ffffff', transform: 'rotateY(90deg) translateZ(2px)', transformOrigin: 'left center', borderRight: '1px solid rgba(0,0,0,0.1)' }} />
                                        {/* Spine */}
                                        <div className="absolute top-0 bottom-0 left-0 w-8 rounded-l-md" style={{ background: isDark ? `linear-gradient(90deg, #0a0b14, #2B2F77)` : `linear-gradient(90deg, #cbd5e1, #eef2ff)`, transform: 'rotateY(-90deg) translateZ(4px)', transformOrigin: 'right center', boxShadow: 'inset 2px 0 10px rgba(0,0,0,0.4)' }} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* ===================== FEATURES GRID (#111827) ===================== */}
                <section id="features" className="section" style={{ background: isDark ? '#111827' : '#FFFFFF' }}>
                    <div className="site-container w-full">
                        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-2xl mx-auto mb-16">
                            <h2 className="section-title text-4xl sm:text-5xl">Engineered for Perfection</h2>
                            <p className="section-subtitle text-lg" style={{ color: c.sub }}>Advanced 3D graphics meet high-performance document rendering.</p>
                        </motion.div>

                        <div className="feature-grid">
                            {[
                                { icon: 'bi-lightning-charge', title: '60FPS Performance', desc: 'Hardware accelerated WebGL pipeline ensures buttery-smooth page turns on any device.' },
                                { icon: 'bi-badge-3d', title: 'Physically Based', desc: 'Real-time ray-marched shadows, paper curl physics, and specular light reflections.' },
                                { icon: 'bi-grid-1x2', title: 'Smart Auto-Spreads', desc: 'Detects covers automatically. Renders first & last pages isolated, middle pages paired.' },
                                { icon: 'bi-hand-index-thumb', title: 'Gesture Native', desc: 'Swipe, drag, edge tap, and keyboard arrows are seamlessly natively supported.' },
                                { icon: 'bi-volume-up', title: 'Spatial Audio', desc: 'Continuous paper physics sound synthesis. Pitch and texture adjust dynamically.' },
                                { icon: 'bi-fullscreen', title: 'Immersive Focus', desc: 'True OS-level fullscreen API integration strips away all browser UI distractions.' },
                            ].map((item, i) => (
                                <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1, duration: 0.6 }} viewport={{ margin: "100px" }}
                                    className="feature-card group">
                                    <div className="feature-icon-box group-hover:scale-110 transition-transform duration-300">
                                        <i className={item.icon}></i>
                                    </div>
                                    <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                                    <p className="text-sm font-medium opacity-70 leading-relaxed text-balance">{item.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>


                {/* ===================== ABOUT / HOW IT HELPS (#1A1F38) ===================== */}
                <section id="about" className="section overflow-hidden" style={{ background: isDark ? '#1A1F38' : '#F4F5F8' }}>
                    <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 rounded-full bg-purple-600/5 blur-[120px] pointer-events-none" />
                    <div className="site-container w-full">
                        <div className="flex flex-col lg:flex-row gap-16 items-center">
                            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }} className="w-full lg:w-5/12">
                                <h2 className="section-title text-4xl sm:text-5xl">Why use Flipbook?</h2>
                                <p className="section-subtitle text-lg" style={{ color: c.sub }}>
                                    Endless vertical scrolling breaks concentration. Flipbooks bring back the tactile, focused reading experience of physical media.
                                </p>
                                <button onClick={handleFileSelect} className="outline-btn px-6 py-3 rounded-lg text-sm flex items-center gap-2">
                                    <i className="bi bi-file-earmark-pdf"></i> Try converting a PDF
                                </button>
                            </motion.div>
                            <div className="w-full lg:w-7/12">
                                <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                                    {[
                                        { title: 'Higher Retention', desc: 'Readers spend up to 300% more time engaging with spatial book interfaces.', icon: 'bi-graph-up-arrow' },
                                        { title: 'Premium Branding', desc: 'Elevate your agency portfolios or client reports above simple document links.', icon: 'bi-briefcase' },
                                        { title: 'Distraction Free', desc: 'Hides confusing browser scrollbars. Enforces a 1-to-1 reading cadence.', icon: 'bi-focus' },
                                        { title: 'Academic Focus', desc: 'A superior way to read long-form academic theses and exhaustive whitepapers.', icon: 'bi-mortarboard' }
                                    ].map((item, i) => (
                                        <motion.div key={i} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15, duration: 0.6 }} viewport={{ margin: "100px" }}
                                            className="feature-card p-6" style={{ background: 'rgba(255,255,255,0.015)' }}>
                                            <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center mb-4 text-lg">
                                                <i className={item.icon}></i>
                                            </div>
                                            <h4 className="text-base font-bold mb-2">{item.title}</h4>
                                            <p className="text-xs opacity-70 leading-relaxed">{item.desc}</p>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>


                {/* ===================== CTA / CONTACT ===================== */}
                <section id="contact" className="section flex flex-col items-center justify-center overflow-hidden relative" style={{ background: isDark ? '#121626' : 'linear-gradient(to bottom, #F4F6FB, #e2e8f0)', minHeight: '100vh' }}>
                    <div className="absolute inset-0 bg-purple-500/5 blur-[150px] pointer-events-none" />

                    <div className="site-container w-full max-w-[900px] text-center relative z-10 flex flex-col items-center">
                        <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                            className="text-5xl sm:text-6xl font-black mb-4">Start Flipping.</motion.h2>

                        <motion.p initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
                            className="text-xl max-w-lg mx-auto mb-10 opacity-70">
                            No installation. No accounts. Total privacy. Your files process 100% locally in your browser frame.
                        </motion.p>

                        <motion.button initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}
                            onClick={handleFileSelect} className="upload-btn px-12 py-5 rounded-2xl text-lg font-bold flex items-center justify-center gap-3 mb-16 shadow-[0_10px_40px_rgba(124,58,237,0.3)] hover:shadow-[0_15px_50px_rgba(124,58,237,0.5)] transition-all hover:-translate-y-1">
                            <i className="bi bi-cloud-arrow-up text-2xl"></i> Initialize Engine
                        </motion.button>

                        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
                            className="w-full flex-1 mb-8" style={{ borderTop: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.05)', paddingTop: '40px' }}>
                            <h3 className="text-sm font-bold uppercase tracking-widest opacity-50 mb-8">Connect With Me</h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" style={{ textAlign: 'left' }}>
                                <a href="https://youtube.com/@anuragtalkies" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-xl transition-all hover:-translate-y-1" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }}>
                                    <div className="w-10 h-10 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center text-xl"><i className="bi bi-youtube"></i></div>
                                    <div><p className="text-xs opacity-50 font-bold uppercase">YouTube</p><p className="font-bold text-sm truncate">@anuragtalkies</p></div>
                                </a>
                                <a href="https://www.instagram.com/anuragkushwaha2207" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-xl transition-all hover:-translate-y-1" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }}>
                                    <div className="w-10 h-10 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center text-xl"><i className="bi bi-instagram"></i></div>
                                    <div><p className="text-xs opacity-50 font-bold uppercase">Instagram</p><p className="font-bold text-sm truncate">@anuragkushwaha2207</p></div>
                                </a>
                                <a href="https://www.facebook.com/Anuragkushwaha2207/" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-xl transition-all hover:-translate-y-1" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }}>
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center text-xl"><i className="bi bi-facebook"></i></div>
                                    <div><p className="text-xs opacity-50 font-bold uppercase">Facebook</p><p className="font-bold text-sm truncate">Anuragkushwaha2207</p></div>
                                </a>
                                <a href="https://x.com/anuragkush2207" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-xl transition-all hover:-translate-y-1" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }}>
                                    <div className="w-10 h-10 rounded-lg bg-slate-500/10 text-slate-400 flex items-center justify-center text-xl"><i className="bi bi-twitter-x"></i></div>
                                    <div><p className="text-xs opacity-50 font-bold uppercase">X (Twitter)</p><p className="font-bold text-sm truncate">@anuragkush2207</p></div>
                                </a>
                                <a href="https://pi-services.netlify.app/" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-xl transition-all hover:-translate-y-1" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }}>
                                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xl"><i className="bi bi-globe"></i></div>
                                    <div><p className="text-xs opacity-50 font-bold uppercase">Website</p><p className="font-bold text-sm truncate">pi-services.netlify.app</p></div>
                                </a>
                                <div className="flex items-center gap-4 p-4 rounded-xl transition-all" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }}>
                                    <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center text-xl"><i className="bi bi-envelope-fill"></i></div>
                                    <div><p className="text-xs opacity-50 font-bold uppercase">Email</p><p className="font-bold text-sm truncate">anuragkushwaha2207<br />@outlook.com</p></div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* ===================== FOOTER ===================== */}
                    <footer className="w-full py-8 absolute bottom-0" style={{ background: isDark ? 'rgba(0,0,0,0.4)' : '#f1f5f9', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        <div className="site-container flex flex-col md:flex-row justify-between items-center gap-6">
                            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
                                <div className="flex items-center gap-2">
                                    <i className="bi bi-book-half text-purple-500 text-xl"></i>
                                    <span className="font-bold tracking-tight">PI-SERVICE</span>
                                </div>
                                <p className="text-xs font-medium opacity-50 uppercase tracking-widest">© 2026 PI-SERVICE. All Protocol Rights Reserved.</p>
                            </div>
                            <div className="flex gap-6">
                                {['twitter-x', 'github', 'discord'].map((icon, i) => (
                                    <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 hover:-translate-y-1 transition-all">
                                        <i className={`bi bi-${icon} text-sm opacity-70 hover:opacity-100`}></i>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </footer>
                </section>

            </div>

            {/* ===================== BOOK PANELS (Features/About/Contact Docs) ===================== */}
            <div className={`book-panel-backdrop ${activeSection ? 'active' : ''}`} onClick={() => setActiveSection(null)} />
            <div className={`book-panel ${activeSection ? 'open' : ''}`} style={{ background: c.panelBg, color: c.text }}>
                <div className="book-panel-inner">
                    <button onClick={() => setActiveSection(null)}
                        className="absolute top-4 right-4 w-10 h-10 rounded-lg flex items-center justify-center z-20 cursor-pointer bg-white/5 hover:bg-white/10 transition-colors border border-black/5 dark:border-white/5 text-inherit">
                        <i className="bi bi-x-Lg text-lg opacity-70"></i>
                    </button>
                    <AnimatePresence mode="wait">
                        {activeSection === 'features' && (
                            <motion.div key="f" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col justify-start py-8">
                                <div className="max-w-[1100px] mx-auto w-full">
                                    <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">Powerful Features Built for Immersive Reading</h2>
                                    <p className="text-lg opacity-70 mb-12 italic">Experience realistic <span className="text-purple-400 font-medium">3D</span> page flipping, smooth performance, and professional presentation tools.</p>

                                    <div className="feature-grid !grid-cols-1 sm:!grid-cols-2 lg:!grid-cols-3">
                                        {[
                                            { title: 'Realistic 3D Page Engine', desc: 'Ultra-smooth <span class="text-purple-400 font-medium tracking-wide">60fps</span> page-turn animations with dynamic shadows and depth.', icon: 'bi-window-stack' },
                                            { title: 'Instant PDF Conversion', desc: 'Upload once and transform your PDF into an <span class="text-purple-400 font-medium">Interactive</span> flipbook within seconds.', icon: 'bi-lightning-charge' },
                                            { title: 'Fully Responsive Viewer', desc: 'Optimized for desktop, tablet, and mobile devices.', icon: 'bi-phone' },
                                            { title: 'Light & Dark Reading Modes', desc: 'Adaptive themes designed for comfortable reading in any environment.', icon: 'bi-moon-stars' },
                                            { title: 'Built-in Annotation Tools', desc: 'Highlight, draw, and adjust pen thickness in real time.', icon: 'bi-pen' },
                                            { title: 'Local File Processing', desc: '100% <span class="text-purple-400 font-medium tracking-wide">Privacy</span> — your files are processed directly in your browser.', icon: 'bi-shield-check' },
                                            { title: 'Optional Page Sound Effects', desc: 'Realistic page flip sounds for immersive reading.', icon: 'bi-volume-up' },
                                            { title: 'High Performance Rendering', desc: 'Optimized engine for smooth and <span class="text-purple-400 font-medium tracking-wide">Performance</span>-driven interaction.', icon: 'bi-speedometer2' }
                                        ].map((item, i) => (
                                            <div key={i} className="feature-card group cursor-default">
                                                <div className="feature-icon-box group-hover:scale-110 transition-transform duration-300">
                                                    <i className={item.icon}></i>
                                                </div>
                                                <h3 className="text-xl font-bold mb-3 transition-colors">{item.title}</h3>
                                                <p className="text-sm font-medium opacity-90 leading-relaxed italic" dangerouslySetInnerHTML={{ __html: item.desc }}></p>
                                                <div className="absolute bottom-0 left-0 h-1 w-0 bg-purple-500 group-hover:w-full transition-all duration-300 opacity-60"></div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        {activeSection === 'about' && (
                            <motion.div key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col justify-center py-8">
                                <div className="max-w-[900px] mx-auto w-full text-center">
                                    <h2 className="text-4xl md:text-5xl font-black mb-12 tracking-tight">About PI-SERVICE</h2>

                                    <div className="text-lg leading-relaxed space-y-8 text-left italic">
                                        <p className="opacity-90">
                                            PI-SERVICE Flipbook was founded and developed by <span className="font-bold text-purple-400 not-italic">Anurag Kushwaha</span>, a frontend developer and Figma expert focused on crafting immersive user experiences. He designed the complete UI architecture, animation engine, and interactive system behind the Flipbook platform.
                                        </p>
                                        <p className="opacity-90">
                                            The backend system and technical foundation are led by <span className="font-bold text-purple-400 not-italic">Anurag Verma</span>, CEO of PI-SERVICE, specializing in backend development and machine learning. He ensures performance, scalability, and intelligent system optimization.
                                        </p>
                                    </div>

                                    <div className="mt-16 pt-10 border-t border-white/5 relative">
                                        <p className="font-bold text-2xl sm:text-3xl italic" style={{
                                            background: 'linear-gradient(90deg, #6C63FF, #8E7CFF)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            textShadow: isDark ? '0px 0px 20px rgba(108, 99, 255, 0.2)' : 'none'
                                        }}>
                                            "To redefine digital reading with performance, precision, and premium experience."
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        {activeSection === 'contact' && (
                            <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col justify-center">
                                <h2 className="text-4xl font-black mb-6">Connect With Me</h2>
                                <p className="text-sm opacity-70 mb-6">Feel free to reach out via any of the platforms below.</p>
                                <div className="space-y-3">
                                    <a href="https://youtube.com/@anuragtalkies" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <div className="text-red-500 text-xl"><i className="bi bi-youtube"></i></div>
                                        <div><p className="text-[10px] opacity-50 font-bold uppercase">YouTube</p><p className="font-bold text-sm">@anuragtalkies</p></div>
                                    </a>
                                    <a href="https://www.instagram.com/anuragkushwaha2207" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <div className="text-pink-500 text-xl"><i className="bi bi-instagram"></i></div>
                                        <div><p className="text-[10px] opacity-50 font-bold uppercase">Instagram</p><p className="font-bold text-sm">@anuragkushwaha2207</p></div>
                                    </a>
                                    <a href="https://www.facebook.com/Anuragkushwaha2207/" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <div className="text-blue-500 text-xl"><i className="bi bi-facebook"></i></div>
                                        <div><p className="text-[10px] opacity-50 font-bold uppercase">Facebook</p><p className="font-bold text-sm">Anuragkushwaha2207</p></div>
                                    </a>
                                    <a href="https://x.com/anuragkush2207" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <div className="text-slate-400 text-xl"><i className="bi bi-twitter-x"></i></div>
                                        <div><p className="text-[10px] opacity-50 font-bold uppercase">X (Twitter)</p><p className="font-bold text-sm">@anuragkush2207</p></div>
                                    </a>
                                    <a href="https://pi-services.netlify.app/" target="_blank" rel="noreferrer" className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <div className="text-emerald-500 text-xl"><i className="bi bi-globe"></i></div>
                                        <div><p className="text-[10px] opacity-50 font-bold uppercase">Website</p><p className="font-bold text-sm">pi-services.netlify.app</p></div>
                                    </a>
                                    <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <div className="text-purple-500 text-xl"><i className="bi bi-envelope-fill"></i></div>
                                        <div><p className="text-[10px] opacity-50 font-bold uppercase">Email</p><p className="font-bold text-sm">anuragkushwaha2207@outlook.com</p></div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" onChange={handleFileChange} className="hidden" id="pdf-file-input" />
        </div>
    )
}
