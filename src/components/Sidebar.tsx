import { signOut } from '#/utils/auth'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import {
  Briefcase,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  X
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard',    icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Applications', icon: Briefcase,        to: '/applications' },
  { label: 'Settings',    icon: Settings,          to: '/settings' },
]

interface SidebarProps {
  open?: boolean
  onClose?: () => void
}




export function Sidebar({ open = false, onClose }: SidebarProps) {
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate({ to: '/login' })
  }

  return (
    <>
      {/* Backdrop — mobile only */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-screen bg-white border-r border-outline flex flex-col px-4 py-6 z-50
          w-60 transition-transform duration-300
          lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:flex lg:flex-col
        `}
        aria-label="Sidebar navigation"
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 pb-5 mb-4 border-b border-outline">
          <div className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
            <Briefcase size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-primary m-0 leading-tight">Job Tracker</p>
            <p className="text-[0.6rem] text-on-surface-muted m-0 font-medium tracking-wide">Never Miss an Opportunity</p>
          </div>
          {/* Close button — mobile only */}
          <button
            onClick={onClose}
            className="lg:hidden w-7 h-7 rounded flex items-center justify-center text-on-surface-muted hover:bg-surface-low transition-colors cursor-pointer border-none bg-transparent"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>
        <div className="mb-5">
           {currentPath !== '/add-job' && (
             <Link
              to="/add-job"
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 w-full px-4 py-2 bg-primary-container text-white text-sm font-semibold rounded-lg no-underline hover:bg-primary hover:shadow-[0_4px_20px_rgba(0,35,111,0.10)] transition-all duration-150"
            >
              <Plus size={16} />
              <span>New Application</span>
            </Link>
           )}
          </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map(({ label, icon: Icon, to }) => {
            const isActive = currentPath === to || (to === '/dashboard' && currentPath === '/dashboard')
            return (
              <Link
                key={to}
                to={to}
                onClick={onClose}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium no-underline transition-colors duration-150 ${
                  isActive
                    ? 'bg-primary-light text-primary font-semibold'
                    : 'text-on-surface-muted hover:bg-surface-low hover:text-primary'
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="pt-4 mt-auto border-t border-outline">
          <button className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium w-full text-left text-red-700 hover:bg-red-50 transition-colors duration-150 cursor-pointer border-none bg-transparent"
          onClick={handleSignOut}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
