import { Link } from '@tanstack/react-router'
import { MapPin, Clock, ExternalLink, Pencil } from 'lucide-react'
import type { JobStatus } from './UpdateStatusModal'

interface JobCardProps {
  jobId?: string
  company: string
  role: string
  location: string
  appliedDate: string
  status: JobStatus
  logoInitials?: string
  logoColor?: string
  onStatusClick?: () => void
}

const statusStyles: Record<JobStatus, string> = {
  Applied:   'bg-primary-light text-primary',
  Interview: 'bg-amber-100 text-amber-800',
  Offer:     'bg-emerald-100 text-emerald-800',
  Rejected:  'bg-rose-100 text-rose-900',
  Saved:     'bg-surface-mid text-on-surface-muted',
}

export function JobCard({
  jobId,
  company,
  role,
  location,
  appliedDate,
  status,
  logoInitials,
  logoColor = '#1E3A8A',
  onStatusClick,
}: JobCardProps) {
  return (
    <div className="flex items-center justify-between p-3.5 rounded-lg bg-surface-low gap-3 transition-all duration-150 hover:bg-surface-mid hover:shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)]">
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
          style={{ background: logoColor }}
        >
          {logoInitials ?? company.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-on-surface m-0 mb-0.5 truncate">{role}</p>
          <p className="text-[0.8125rem] text-on-surface-muted m-0 mb-1">{company}</p>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <span className="flex items-center gap-1 text-xs text-on-surface-muted">
              <MapPin size={12} />{location}
            </span>
            <span className="flex items-center gap-1 text-xs text-on-surface-muted">
              <Clock size={12} />{appliedDate}
            </span>
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Clickable status badge */}
        <button
          onClick={onStatusClick}
          aria-label={`Update status (currently ${status})`}
          title="Click to change status"
          className={`group inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[0.7rem] font-bold tracking-wide whitespace-nowrap cursor-pointer transition-all duration-150 hover:ring-2 hover:ring-offset-1 hover:ring-primary-container/40 ${statusStyles[status]}`}
        >
          {status}
          <Pencil size={10} className="opacity-0 group-hover:opacity-60 transition-opacity duration-150" />
        </button>

        {jobId ? (
          <Link
            to="/job/$jobId"
            params={{ jobId }}
            className="w-7 h-7 rounded flex items-center justify-center border border-outline bg-white text-on-surface-muted transition-colors duration-150 hover:bg-surface-mid hover:text-primary-container"
            aria-label="View job details"
            title="View job details"
          >
            <ExternalLink size={14} />
          </Link>
        ) : (
          <button
            className="w-7 h-7 rounded flex items-center justify-center border border-outline bg-white text-on-surface-muted cursor-pointer transition-colors duration-150 hover:bg-surface-mid hover:text-primary-container"
            aria-label="View job"
          >
            <ExternalLink size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
