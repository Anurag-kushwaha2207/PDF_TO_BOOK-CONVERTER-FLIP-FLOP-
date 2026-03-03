import { useRef, useCallback } from 'react'

/**
 * Synthesizes a professionally mastered, realistic paper flip sound.
 * Implements: Loudness normalization, dynamic compression, mid-body enhancement.
 */
export function useFlipSound() {
    const audioCtxRef = useRef<AudioContext | null>(null)
    const isPlayingRef = useRef(false)

    const getCtx = useCallback(() => {
        if (!audioCtxRef.current) {
            audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
        }
        if (audioCtxRef.current.state === 'suspended') {
            audioCtxRef.current.resume()
        }
        return audioCtxRef.current
    }, [])

    const playFlip = useCallback(() => {
        if (isPlayingRef.current) return
        isPlayingRef.current = true

        try {
            const ctx = getCtx()
            const now = ctx.currentTime
            const duration = 0.5 // Short, snappy duration matched to corner folds/flips

            // === MASTERING CHAIN (Compression + Gain) ===
            const masterGain = ctx.createGain()
            masterGain.gain.value = 0.35 // Halved again for less aggressive sound on hover

            const compressor = ctx.createDynamicsCompressor()
            compressor.threshold.value = -12 // Control peaks
            compressor.knee.value = 10
            compressor.ratio.value = 4
            compressor.attack.value = 0.005
            compressor.release.value = 0.1

            masterGain.connect(compressor)
            compressor.connect(ctx.destination)

            // === LAYER 1: Core Mid-Body Rustle (Enhanced Mids) ===
            const rustleLen = ctx.sampleRate * duration
            const rustleBuf = ctx.createBuffer(1, rustleLen, ctx.sampleRate)
            const rustleData = rustleBuf.getChannelData(0)

            for (let i = 0; i < rustleLen; i++) {
                const envelope = (Math.sin(i * 0.08) * Math.sin(i * 0.005)) > 0.5 ? 1 : 0.3
                rustleData[i] = (Math.random() * 2 - 1) * envelope
            }

            const rustleSrc = ctx.createBufferSource()
            rustleSrc.buffer = rustleBuf

            // Bandpass to focus on the mid frequencies for body & presence
            const rustleFilter = ctx.createBiquadFilter()
            rustleFilter.type = 'bandpass'
            rustleFilter.frequency.value = 1200
            rustleFilter.Q.value = 0.8

            const rustleGain = ctx.createGain()
            rustleGain.gain.setValueAtTime(0, now)
            rustleGain.gain.linearRampToValueAtTime(0.6, now + 0.03) // Hard attack
            rustleGain.gain.setValueAtTime(0.6, now + duration - 0.1) // Strong consistent body
            rustleGain.gain.linearRampToValueAtTime(0, now + duration) // Clean exit

            rustleSrc.connect(rustleFilter)
            rustleFilter.connect(rustleGain)
            rustleGain.connect(masterGain)

            // === LAYER 2: Crisp Top-End (Controlled Transients) ===
            const crispBuf = ctx.createBuffer(1, rustleLen, ctx.sampleRate)
            const crispData = crispBuf.getChannelData(0)
            for (let i = 0; i < rustleLen; i++) crispData[i] = (Math.random() * 2 - 1)

            const crispSrc = ctx.createBufferSource()
            crispSrc.buffer = crispBuf

            const crispFilter = ctx.createBiquadFilter()
            crispFilter.type = 'highpass'
            crispFilter.frequency.value = 4500

            const crispGain = ctx.createGain()
            crispGain.gain.setValueAtTime(0, now)
            crispGain.gain.linearRampToValueAtTime(0.15, now + 0.02)
            crispGain.gain.exponentialRampToValueAtTime(0.01, now + duration)

            crispSrc.connect(crispFilter)
            crispFilter.connect(crispGain)
            crispGain.connect(masterGain)

            // === LAYER 3: Low Swoosh (Weight & Momentum) ===
            const swooshBuf = ctx.createBuffer(1, rustleLen, ctx.sampleRate)
            const swooshData = swooshBuf.getChannelData(0)
            for (let i = 0; i < rustleLen; i++) swooshData[i] = (Math.random() * 2 - 1)

            const swooshSrc = ctx.createBufferSource()
            swooshSrc.buffer = swooshBuf

            const swooshFilter = ctx.createBiquadFilter()
            swooshFilter.type = 'lowpass'
            swooshFilter.Q.value = 1.0

            swooshFilter.frequency.setValueAtTime(800, now)
            swooshFilter.frequency.exponentialRampToValueAtTime(100, now + duration)

            const swooshGain = ctx.createGain()
            swooshGain.gain.setValueAtTime(0, now)
            swooshGain.gain.linearRampToValueAtTime(0.3, now + 0.1)
            swooshGain.gain.linearRampToValueAtTime(0, now + duration)

            swooshSrc.connect(swooshFilter)
            swooshFilter.connect(swooshGain)
            swooshGain.connect(masterGain)

            // === START AND STOP ===
            rustleSrc.start(now)
            rustleSrc.stop(now + duration)
            crispSrc.start(now)
            crispSrc.stop(now + duration)
            swooshSrc.start(now)
            swooshSrc.stop(now + duration)

            setTimeout(() => { isPlayingRef.current = false }, duration * 1000)
        } catch {
            isPlayingRef.current = false
        }
    }, [getCtx])

    return { playFlip }
}
