import { useEffect, useRef } from 'react'
import { AlertTriangle, X } from 'lucide-react'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onCancel: () => void
  isDestructive?: boolean
}

export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  isDestructive = false,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // Sync <dialog> open/close
  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (isOpen) {
      if (!el.open) el.showModal()
    } else {
      if (el.open) el.close()
    }
  }, [isOpen])

  // Close on backdrop click
  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    const handler = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const clickedOutside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      if (clickedOutside) onCancel()
    }
    el.addEventListener('click', handler)
    return () => el.removeEventListener('click', handler)
  }, [onCancel])

  // Trap Escape key
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onCancel() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onCancel])

  if (!isOpen) return null

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      className="m-auto p-0 rounded-2xl border-0 shadow-[0_8px_40px_rgba(0,35,111,0.18)] bg-white w-[min(92vw,400px)] backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
      style={{ animation: 'modal-in 0.22s cubic-bezier(.16,1,.3,1) both' }}
    >
      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.93) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div className="flex items-start justify-between px-5 pt-5 pb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isDestructive ? 'bg-rose-100 text-rose-600' : 'bg-primary-light text-primary-container'}`}>
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface m-0 mb-0.5">{title}</h2>
          </div>
        </div>
        <button
          onClick={onCancel}
          aria-label="Close modal"
          className="ml-3 shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-on-surface-muted border border-outline bg-white cursor-pointer hover:bg-surface-mid hover:text-primary-container transition-colors duration-150"
        >
          <X size={14} />
        </button>
      </div>

      {/* Content */}
      <div className="px-5 pb-6">
        <p className="text-sm text-on-surface-muted m-0 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 flex justify-end gap-3">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg text-sm font-semibold border border-outline bg-white text-on-surface-muted cursor-pointer hover:bg-surface-mid transition-colors duration-150"
        >
          {cancelText}
        </button>
        <button
          onClick={onConfirm}
          className={`px-4 py-2 rounded-lg text-sm font-semibold text-white border-none cursor-pointer transition-colors duration-150 ${
            isDestructive 
              ? 'bg-rose-600 hover:bg-rose-700 shadow-[0_4px_14px_rgba(225,29,72,0.2)]' 
              : 'bg-primary-container hover:bg-primary shadow-[0_4px_14px_rgba(0,35,111,0.2)]'
          }`}
        >
          {confirmText}
        </button>
      </div>
    </dialog>
  )
}
