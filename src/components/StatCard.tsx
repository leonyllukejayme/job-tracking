import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: string
  trendUp?: boolean
  accent?: 'blue' | 'green' | 'amber' | 'rose'
}

const accentBorder: Record<string, string> = {
  blue:  'border-l-primary-container',
  green: 'border-l-emerald-700',
  amber: 'border-l-[#F59E0B]',
  rose:  'border-l-[#E11D48]',
}

const iconBg: Record<string, string> = {
  blue:  'bg-surface-mid text-primary-container',
  green: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-800',
  rose:  'bg-rose-100 text-rose-600',
}

export function StatCard({ label, value, icon: Icon, trend, trendUp, accent = 'blue' }: StatCardProps) {
  return (
    <div className={`bg-white rounded-xl p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)] border-l-[3px] border-transparent ${accentBorder[accent]} transition-all duration-200 hover:shadow-[0_4px_20px_rgba(0,35,111,0.10)] hover:-translate-y-px`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBg[accent]}`}>
          <Icon size={20} />
        </div>
        {trend && (
          <span className={`text-[0.7rem] font-semibold px-2 py-0.5 rounded-full ${trendUp ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
            {trendUp ? '↑' : '↓'} {trend}
          </span>
        )}
      </div>
      <p className="text-3xl font-bold text-on-surface m-0 mb-1 tracking-tight">{value}</p>
      <p className="text-xs text-on-surface-muted m-0 font-medium uppercase tracking-widest">{label}</p>
    </div>
  )
}
