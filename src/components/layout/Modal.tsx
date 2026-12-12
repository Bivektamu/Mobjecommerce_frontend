import { ReactNode, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Close from '../ui/Close'

type Props = {
    close: () => void
    children: ReactNode
    isOpen: boolean
    label?: string
}

const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

const Modal = ({ children, close, isOpen, label = 'Dialog' }: Props) => {
    const dialogRef = useRef<HTMLDivElement>(null)
    const openerRef = useRef<HTMLElement | null>(null)
    const closeRef = useRef(close)

    // The keydown listener must call the current close prop, but keying the
    // dialog effect on it would re-run the effect on every parent render.
    useEffect(() => {
        closeRef.current = close
    })

    useEffect(() => {
        if (!isOpen) return

        const active = document.activeElement
        openerRef.current = active instanceof HTMLElement ? active : null
        const previousOverflow = document.body.style.overflow

        document.body.style.overflow = 'hidden'
        dialogRef.current?.focus()

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault()
                closeRef.current()
                return
            }

            if (event.key !== 'Tab') return

            const dialog = dialogRef.current
            if (!dialog) return

            const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE))
            if (focusable.length === 0) {
                event.preventDefault()
                dialog.focus()
                return
            }

            const first = focusable[0]
            const last = focusable[focusable.length - 1]
            const focused = document.activeElement

            if (event.shiftKey && (focused === dialog || focused === first)) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && focused === last) {
                event.preventDefault()
                first.focus()
            }
        }

        document.addEventListener('keydown', onKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener('keydown', onKeyDown)

            if (openerRef.current?.isConnected) {
                openerRef.current.focus()
            }
        }
    }, [isOpen])

    if (!isOpen) return null
    return createPortal(
        <section className="w-full h-dvh fixed top-0 left-0 bg-black/30 z-50 flex items-center justify-center px-4 py-8 ">
            <div
                ref={dialogRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-label={label}
                className="px-4 py-8 md:p-12 bg-white rounded-lg w-full md:w-[500px] max-w-full text-center relative max-h-full overflow-auto"
            >
                <button
                    type="button"
                    aria-label="Close dialog"
                    className="size-3 md:size-6 absolute right-2 md:right-4 top-4"
                    onClick={close}
                >
                    <Close classN="bg-black w-full" />
                </button>
                {children}
            </div>
        </section>,
        document.body,
    )
}

export default Modal
