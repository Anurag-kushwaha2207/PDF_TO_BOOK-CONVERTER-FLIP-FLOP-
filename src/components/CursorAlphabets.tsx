import { useEffect, useRef, useCallback } from 'react'

interface Particle {
    id: number
    x: number
    y: number
    char: string
    opacity: number
    vx: number
    vy: number
}

const HINDI_CHARS = 'अआइईउऊएऐओऔकखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह!'
const ENGLISH_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz123456789'
const ALL_CHARS = HINDI_CHARS + ENGLISH_CHARS

let nextId = 0

export default function CursorAlphabets() {
    const particles = useRef<Particle[]>([])
    const containerRef = useRef<HTMLDivElement>(null)
    const lastMoveRef = useRef(0)
    const frameRef = useRef<number>(0)
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

    const addParticle = useCallback((x: number, y: number) => {
        const angle = Math.random() * Math.PI * 2
        const speed = 1.0 + Math.random() * 2.5
        particles.current.push({
            id: nextId++,
            x,
            y,
            char: ALL_CHARS[Math.floor(Math.random() * ALL_CHARS.length)],
            opacity: 0.5 + Math.random() * 0.3,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.0,
        })
        if (particles.current.length > 35) {
            particles.current.shift()
        }
    }, [])

    useEffect(() => {
        if (isMobile) return

        const handleMouseMove = (e: MouseEvent) => {
            const now = Date.now()
            if (now - lastMoveRef.current > 60) {
                lastMoveRef.current = now
                addParticle(e.clientX, e.clientY)
            }
        }

        window.addEventListener('mousemove', handleMouseMove, { passive: true })
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [addParticle, isMobile])

    useEffect(() => {
        if (isMobile) return

        const animate = () => {
            const container = containerRef.current
            if (!container) { frameRef.current = requestAnimationFrame(animate); return }

            const toRemove: number[] = []
            particles.current.forEach((p, i) => {
                p.x += p.vx
                p.y += p.vy
                p.vy -= 0.02
                p.opacity -= 0.012
                if (p.opacity <= 0) toRemove.push(i)
            })

            toRemove.reverse().forEach(i => particles.current.splice(i, 1))

            const existingEls = container.children
            while (existingEls.length > particles.current.length) {
                container.removeChild(container.lastChild!)
            }

            particles.current.forEach((p, i) => {
                let el = existingEls[i] as HTMLElement
                if (!el) {
                    el = document.createElement('span')
                    el.className = 'cursor-alpha'
                    container.appendChild(el)
                }
                el.textContent = p.char
                el.style.left = p.x + 'px'
                el.style.top = p.y + 'px'
                el.style.opacity = String(p.opacity)
                el.style.color = '#ff3333'
                el.style.textShadow = '0 0 8px rgba(255, 0, 0, 0.4)'
            })

            frameRef.current = requestAnimationFrame(animate)
        }

        frameRef.current = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(frameRef.current)
    }, [isMobile])

    if (isMobile) return null

    return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-[9998]" />
}
