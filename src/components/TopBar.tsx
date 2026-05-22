  import { Menu } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

interface TopBarProps {
  onMenuOpen: () => void
}

export function TopBar({ onMenuOpen }: TopBarProps) {
  const { user } = useAuth()

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'User'



  return (
    <>
      {/* Fixed top bar */}
      <header className="fixed top-0 right-0 left-0 lg:left-60 z-20 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3 bg-surface border-b border-outline">

        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuOpen}
          className="lg:hidden w-9 h-9 rounded-full border border-outline bg-white flex items-center justify-center text-on-surface-muted cursor-pointer hover:bg-surface-low transition-colors shrink-0 shadow-sm"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        {/* Search spacer */}
        <div className="relative flex-1 max-w-xs sm:max-w-sm" />

        {/* Right actions */}
        <div className="flex items-center gap-3 shrink-0">
          {/* User greeting */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary-container flex items-center justify-center shrink-0">
              <span className="text-white text-[11px] font-bold leading-none uppercase">
                {displayName.charAt(0)}
              </span>
            </div>
            <p className="text-sm font-semibold text-on-surface m-0 leading-tight hidden sm:block">
              {displayName}
            </p>
          </div>

          {/* Sign out */}
          {/* <button
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="w-9 h-9 rounded-full border border-outline bg-white flex items-center justify-center text-on-surface-muted cursor-pointer hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors shadow-sm"
          >
            <LogOut size={16} />
          </button> */}
        </div>
      </header>

      {/* Spacer so page content is pushed below the fixed bar */}
      <div className="h-[57px]" aria-hidden="true" />
    </>
  )
}
