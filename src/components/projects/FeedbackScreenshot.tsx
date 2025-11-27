"use client"

import { useState, useRef, useEffect } from "react"
import { X, ZoomIn, ZoomOut, Maximize, Minimize } from "lucide-react"

interface FeedbackScreenshotProps {
    src: string
    alt: string
    children?: React.ReactNode
}

export default function FeedbackScreenshot({ src, alt, children }: FeedbackScreenshotProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [scale, setScale] = useState(1)
    const [position, setPosition] = useState({ x: 0, y: 0 })
    const [isDragging, setIsDragging] = useState(false)
    const [startPos, setStartPos] = useState({ x: 0, y: 0 })
    const imageRef = useRef<HTMLImageElement>(null)

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden"
        } else {
            document.body.style.overflow = "unset"
            setScale(1)
            setPosition({ x: 0, y: 0 })
        }
        return () => {
            document.body.style.overflow = "unset"
        }
    }, [isOpen])

    const handleZoomIn = () => setScale(prev => Math.min(prev + 0.5, 4))
    const handleZoomOut = () => setScale(prev => Math.max(prev - 0.5, 1))
    const handleReset = () => {
        setScale(1)
        setPosition({ x: 0, y: 0 })
    }

    const handleMouseDown = (e: React.MouseEvent) => {
        if (scale > 1) {
            setIsDragging(true)
            setStartPos({ x: e.clientX - position.x, y: e.clientY - position.y })
        }
    }

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging && scale > 1) {
            setPosition({
                x: e.clientX - startPos.x,
                y: e.clientY - startPos.y
            })
        }
    }

    const handleMouseUp = () => setIsDragging(false)

    return (
        <>
            {/* Trigger */}
            {children ? (
                <div onClick={() => setIsOpen(true)} className="cursor-pointer">
                    {children}
                </div>
            ) : (
                <div
                    className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 cursor-zoom-in group"
                    onClick={() => setIsOpen(true)}
                >
                    <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Screenshot</h3>
                        <span className="text-xs text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex items-center gap-1">
                            <Maximize size={14} /> Click to expand
                        </span>
                    </div>
                    <div className="p-4 bg-gray-100 dark:bg-gray-900/50">
                        <div className="relative h-[400px] w-full flex items-center justify-center">
                            <img
                                src={src}
                                alt={alt}
                                className="object-contain max-w-full max-h-full rounded shadow-sm transition-transform duration-200 group-hover:scale-[1.01]"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 dark:bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
                    {/* Controls */}
                    <div className="absolute top-4 right-4 flex items-center gap-2 z-50">
                        <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-1 flex items-center gap-1 border border-gray-200 dark:border-gray-700 shadow-sm">
                            <button onClick={handleZoomOut} className="p-2 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Zoom Out">
                                <ZoomOut size={20} />
                            </button>
                            <span className="text-xs text-gray-500 dark:text-gray-300 w-12 text-center font-medium">{Math.round(scale * 100)}%</span>
                            <button onClick={handleZoomIn} className="p-2 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Zoom In">
                                <ZoomIn size={20} />
                            </button>
                            <div className="w-px h-4 bg-gray-200 dark:bg-gray-600 mx-1"></div>
                            <button onClick={handleReset} className="p-2 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Reset">
                                <Minimize size={20} />
                            </button>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-3 bg-white/80 dark:bg-gray-800/80 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-white rounded-full transition-colors border border-gray-200 dark:border-gray-700 shadow-sm"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Image Container */}
                    <div
                        className="w-full h-full overflow-hidden flex items-center justify-center cursor-move"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                    >
                        <img
                            ref={imageRef}
                            src={src}
                            alt={alt}
                            style={{
                                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                                transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                                cursor: scale > 1 ? 'grab' : 'default'
                            }}
                            className="max-w-[90vw] max-h-[90vh] object-contain select-none"
                            draggable={false}
                        />
                    </div>
                </div>
            )}
        </>
    )
}
