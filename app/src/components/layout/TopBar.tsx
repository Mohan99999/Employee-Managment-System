import { PanelLeft, User, LogOut } from 'lucide-react'
import { useLocation, Link } from '@tanstack/react-router'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { useCurrentUser } from '../../queries/auth.queries'

interface TopBarProps {
  isSidebarExpanded: boolean
  onToggleSidebar: () => void
}

export function TopBar({ isSidebarExpanded, onToggleSidebar }: TopBarProps) {
  const location = useLocation()
  const path = location.pathname

  const { data: dbUser } = useCurrentUser()

  const name = dbUser?.name || 'Loading...'
  const role = dbUser?.role || 'admin'
  const roleDisplay = role.toUpperCase().replace('_', ' ')
  const initials = name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2)

  // Map paths to page titles for a highly reactive, premium UX
  let pageTitle = 'Dashboard'

  if (path.startsWith('/employee')) {
    pageTitle = 'Employees'
  } else if (path.startsWith('/attendance')) {
    pageTitle = 'Attendance / Time'
  } else if (path.startsWith('/payroll')) {
    pageTitle = 'Pay slips'
  } else if (path.startsWith('/documents')) {
    pageTitle = 'Documents'

  } else if (path.startsWith('/me')) {
    pageTitle = 'My Profile'
  }

  return (
    <header className="h-[76px] border-b border-[#c7ddb5] bg-white flex items-center justify-between px-8 shrink-0 font-outfit select-none">
      {/* Left side: Toggle button + Dynamic Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-[#64745F] hover:text-[#87ab69] hover:bg-[#ddead1]/60 active:bg-[#ddead1] rounded-xl transition-all duration-200 border border-[#c7ddb5] shadow-sm cursor-pointer flex items-center justify-center animate-in fade-in duration-300"
          title={isSidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          <PanelLeft className="w-5 h-5 text-[#64745F] transition-transform duration-300 active:scale-95" />
        </button>
        <h1 className="text-[22px] font-extrabold text-[#102315] tracking-tight leading-none">
          {pageTitle}
        </h1>
      </div>

      {/* Right side: Dropdown selectors only */}
      <div className="flex items-center gap-3">
        {/* User profile dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-3 pl-2 pr-4 py-1.5 bg-white border border-[#c7ddb5] rounded-full cursor-pointer hover:bg-[#ddead1]/40 transition-all duration-200 shadow-sm select-none outline-none">
              <div className="w-8 h-8 rounded-full bg-[#87ab69] flex items-center justify-center text-white font-bold text-[12px] shadow-sm shrink-0">
                {initials || 'MM'}
              </div>
              <div className="flex flex-col items-start min-w-[70px]">
                <span className="text-[13px] font-bold text-[#102315] leading-none">{name}</span>
                <span className="text-[9px] font-extrabold text-[#64745F] uppercase tracking-wider mt-0.5">{roleDisplay}</span>
              </div>
              <span className="text-[#94A3B8] text-[9px] ml-1">▼</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="border border-[#c7ddb5] shadow-md rounded-xl font-medium bg-white min-w-[160px] p-1.5 mt-1 font-outfit text-[#102315] animate-in fade-in slide-in-from-top-2 duration-200 z-50">
            <DropdownMenuItem asChild>
              <Link
                to="/me"
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer text-[13px] font-medium text-[#64745F] hover:text-[#87ab69] hover:bg-[#ddead1]/60 transition-all duration-200 outline-none"
              >
                <User className="w-4 h-4 text-[#64745F]" />
                Profile
              </Link>
            </DropdownMenuItem>


            <div className="border-t border-[#F0F5EB] my-1.5 w-full" />

            <DropdownMenuItem
              onClick={() => {
                localStorage.removeItem('accessToken')
                localStorage.removeItem('refreshToken')
                localStorage.removeItem('user')
                window.location.href = '/login'
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer text-[13px] font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200 outline-none"
            >
              <LogOut className="w-4 h-4 text-red-600" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
