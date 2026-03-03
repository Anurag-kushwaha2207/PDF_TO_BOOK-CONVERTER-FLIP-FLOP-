/// <reference types="vite/client" />

declare module 'react-pageflip' {
    import type { Component, ReactNode, CSSProperties } from 'react';

    interface FlipEvent {
        data: number;
        object: any;
    }

    interface HTMLFlipBookProps {
        width: number;
        height: number;
        size?: 'fixed' | 'stretch';
        minWidth?: number;
        maxWidth?: number;
        minHeight?: number;
        maxHeight?: number;
        drawShadow?: boolean;
        flippingTime?: number;
        usePortrait?: boolean;
        startZIndex?: number;
        autoSize?: boolean;
        maxShadowOpacity?: number;
        showCover?: boolean;
        mobileScrollSupport?: boolean;
        clickEventForward?: boolean;
        useMouseEvents?: boolean;
        swipeDistance?: number;
        showPageCorners?: boolean;
        disableFlipByClick?: boolean;
        style?: CSSProperties;
        className?: string;
        startPage?: number;
        onFlip?: (e: FlipEvent) => void;
        onChangeOrientation?: (e: any) => void;
        onChangeState?: (e: any) => void;
        onInit?: (e: any) => void;
        onUpdate?: (e: any) => void;
        children: ReactNode;
        ref?: any;
    }

    export default class HTMLFlipBook extends Component<HTMLFlipBookProps> {
        pageFlip(): {
            flipNext(corner?: string): void;
            flipPrev(corner?: string): void;
            flip(pageNum: number, corner?: string): void;
            turnToPage(pageNum: number): void;
            getPageCount(): number;
            getCurrentPageIndex(): number;
            turnToNextPage(): void;
            turnToPrevPage(): void;
        };
    }
}

declare module 'howler' {
    export class Howl {
        constructor(options: {
            src: string[];
            volume?: number;
            rate?: number;
            preload?: boolean;
            html5?: boolean;
        });
        play(): number;
        rate(rate: number): this;
        volume(vol: number): this;
        stop(): this;
        unload(): void;
    }
}
