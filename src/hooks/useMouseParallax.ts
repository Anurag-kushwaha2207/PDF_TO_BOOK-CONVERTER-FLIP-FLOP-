import { useState, useEffect, useCallback, useRef } from 'react'

interface MousePosition {
    x: number
    y: number
    normalizedX: number // -1 to 1
    normalizedY: number // -1 to 1
}

export function useMouseParallax() {
    const [mouse, setMouse] = useState<MousePosition>({
        x: 0,
        y: 0,
        normalizedX: 0,
        normalizedY: 0,
    })
    const targetRef = useRef<MousePosition>({
        x: 0, y: 0, normalizedX: 0, normalizedY: 0,
    })
    const animRef = useRef<number>(0)
    const currentRef = useRef<MousePosition>({
        x: 0, y: 0, normalizedX: 0, normalizedY: 0,
    })

    const lerp = (start: number, end: number, factor: number) =>
        start + (end - start) * factor

    const animate = useCallback(() => {
        const current = currentRef.current
        const target = targetRef.current
        const smoothFactor = 0.08

        const newPos: MousePosition = {
            x: lerp(current.x, target.x, smoothFactor),
            y: lerp(current.y, target.y, smoothFactor),
            normalizedX: lerp(current.normalizedX, target.normalizedX, smoothFactor),
            normalizedY: lerp(current.normalizedY, target.normalizedY, smoothFactor),
        }

        currentRef.current = newPos
        setMouse({ ...newPos })
        animRef.current = requestAnimationFrame(animate)
    }, [])

    useEffect(() => {
        const isMobile = window.matchMedia('(max-width: 768px)').matches
        if (isMobile) return

        const handleMouseMove = (e: MouseEvent) => {
            const w = window.innerWidth
            const h = window.innerHeight
            targetRef.current = {
                x: e.clientX,
                y: e.clientY,
                normalizedX: (e.clientX / w - 0.5) * 2,
                normalizedY: (e.clientY / h - 0.5) * 2,
            }
        }

        window.addEventListener('mousemove', handleMouseMove, { passive: true })
        animRef.current = requestAnimationFrame(animate)

        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            cancelAnimationFrame(animRef.current)
        }
    }, [animate])

    return mouse
}
