import { useEffect, useRef } from 'react'
import { X, CheckCircle2 } from 'lucide-react'

export type JobStatus = 'Applied' | 'Interview' | 'Offer' | 'Rejected' | 'Saved'

const ALL_STATUSES: JobStatus[] = ['Applied', 'Interview', 'Offer', 'Rejected', 'Saved']

const statusMeta: Record<
  JobStatus,
  { label: string; description: string; dot: string; pill: string }
> = {
  Applied: {
    label: 'Applied',
    description: 'Application submitted, awaiting response.',
    dot: 'bg-blue-500',
    pill: 'bg-primary-light text-primary',
  },
  Interview: {
    label: 'Interview',
    description: 'You have been invited to interview.',
    dot: 'bg-amber-400',
    pill: 'bg-amber-100 text-amber-800',
  },
  Offer: {
    label: 'Offer',
    description: 'An offer has been extended.',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-100 text-emerald-800',
  },
  Rejected: {
    label: 'Rejected',
    description: 'Application was not successful this time.',
    dot: 'bg-rose-500',
    pill: 'bg-rose-100 text-rose-900',
  },
  Saved: {
    label: 'Saved',
    description: 'Saved for later — not yet applied.',
    dot: 'bg-slate-400',
    pill: 'bg-surface-mid text-on-surface-muted',
  },
}

interface UpdateStatusModalProps {
  isOpen: boolean
  company: string
  role: string
  currentStatus: JobStatus
  onClose: () => void
  onSave: (newStatus: JobStatus) => void
}

export function UpdateStatusModal({
  isOpen,
  company,
  role,
  currentStatus,
  onClose,
  onSave,
}: UpdateStatusModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selectedRef = useRef<JobStatus>(currentStatus)
  selectedRef.current = currentStatus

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
      if (clickedOutside) onClose()
    }
    el.addEventListener('click', handler)
    return () => el.removeEventListener('click', handler)
  }, [onClose])

  // Trap Escape key
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <dialog
      ref={dialogRef}
      id="update-status-modal"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="m-auto p-0 rounded-2xl border-0 shadow-[0_8px_40px_rgba(0,35,111,0.18)] bg-white w-[min(92vw,420px)] backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
      style={{ animation: 'modal-in 0.22s cubic-bezier(.16,1,.3,1) both' }}
    >
      {/* Inline keyframe — Tailwind can't do this */}
      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.93) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-outline">
        <div className="min-w-0">
          <h2 id="modal-title" className="text-base font-bold text-on-surface m-0 mb-0.5 truncate">
            Update Application Status
          </h2>
          <p className="text-xs text-on-surface-muted m-0 truncate">
            {role} · <span className="font-medium">{company}</span>
          </p>
        </div>
        <button
          id="modal-close-btn"
          onClick={onClose}
          aria-label="Close modal"
          className="ml-3 shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-on-surface-muted border border-outline bg-white cursor-pointer hover:bg-surface-mid hover:text-primary-container transition-colors duration-150"
        >
          <X size={14} />
        </button>
      </div>

      {/* Status options */}
      <div className="px-5 py-4 flex flex-col gap-2">
        {ALL_STATUSES.map((status) => {
          const meta = statusMeta[status]
          const isSelected = currentStatus === status
          return (
            <button
              key={status}
              id={`status-option-${status.toLowerCase()}`}
              onClick={() => onSave(status)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left cursor-pointer transition-all duration-150 ${
                isSelected
                  ? 'border-primary-container bg-surface-low shadow-sm'
                  : 'border-outline bg-white hover:border-primary-container hover:bg-surface-low'
              }`}
            >
              {/* Colour dot */}
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dot}`} />

              {/* Text */}
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold text-on-surface">{meta.label}</span>
                <span className="block text-xs text-on-surface-muted mt-0.5">{meta.description}</span>
              </span>

              {/* Pill badge */}
              <span className={`shrink-0 text-[0.68rem] font-bold px-2 py-0.5 rounded-full ${meta.pill}`}>
                {meta.label}
              </span>

              {/* Checkmark */}
              {isSelected && (
                <CheckCircle2 size={16} className="shrink-0 text-primary-container" />
              )}
            </button>
          )
        })}
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 flex justify-end gap-2">
        <button
          id="modal-cancel-btn"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm font-semibold border border-outline bg-white text-on-surface-muted cursor-pointer hover:bg-surface-mid transition-colors duration-150"
        >
          Cancel
        </button>
      </div>
    </dialog>
  )
}
