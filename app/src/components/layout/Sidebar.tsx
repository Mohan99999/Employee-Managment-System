import { LayoutGrid, Users, CalendarDays, Coins, FileText } from 'lucide-react'
import { Link, useLocation } from '@tanstack/react-router'

interface SidebarProps {
  isExpanded: boolean
}

export function Sidebar({ isExpanded }: SidebarProps) {
  const expanded = isExpanded

  const location = useLocation()
  const currentPath = location.pathname

  // User data removed as the top section is now dedicated to the Brand Logo

  const navItems = [
    { icon: LayoutGrid, path: '/dashboard', label: 'Dashboard', id: 'dashboard' },
    { icon: Users, path: '/employee', label: 'Employees', id: 'employees' },
    { icon: CalendarDays, path: '/attendance', label: 'Attendance / Time', id: 'attendance' },
    { icon: Coins, path: '/payroll', label: 'Pay slips', id: 'payroll' },
    { icon: FileText, path: '/documents', label: 'Documents', id: 'documents' },
  ]

  return (
    <aside
      className={`border-r border-[#c7ddb5] flex flex-col pt-3 pb-6 bg-[#FFFFFF] h-full shrink-0 font-outfit justify-between transition-all duration-300 ease-in-out select-none shadow-none ${expanded ? 'w-64 px-5' : 'w-20 px-3'
        }`}
    >
      {/* Upper part */}
      <div className="flex flex-col">
        {/* Brand Logo Card at the absolute top */}
        <div className={`flex items-center gap-3 py-1.5 mb-2 transition-all duration-300 ${expanded ? 'px-3 justify-start' : 'px-1 justify-center'}`}>
          <div className="w-11 h-11 border-2 border-[#658354] rounded-full flex items-center justify-center bg-[#ddead1] text-[#658354] text-lg font-black shrink-0 shadow-sm select-none">
            E
          </div>
          <div
            className={`flex-1 min-w-0 flex items-center justify-between transition-all duration-300 overflow-hidden ${expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0 h-0 pointer-events-none'
              }`}
          >
            <div className="whitespace-nowrap mt-0.5">
              <div className="font-extrabold text-[17px] text-[#102015] tracking-tight">EmberHR</div>
            </div>
          </div>
        </div>

        {/* Small dividing line between profile and navigation */}
        <div className="border-b border-[#c7ddb5] mb-4 w-full" />

        {/* Navigation items */}
        <nav className="flex flex-col gap-1 w-full">
          {navItems.map((item) => {
            const isActive =
              currentPath === item.path ||
              (item.id === 'dashboard' && (currentPath === '/dashboard' || currentPath === '/'))

            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center gap-3 py-2.5 rounded-xl font-medium text-[14px] transition-all duration-200 ${isActive
                    ? 'bg-[#ddead1] text-[#87ab69]'
                    : 'text-[#64745F] hover:text-[#87ab69] hover:bg-[#ddead1]/60'
                  } ${expanded ? 'px-4 justify-start' : 'px-0 justify-center'}`}
                title={!expanded ? item.label : undefined}
              >
                <item.icon className={`w-4 h-4 shrink-0 transition-transform duration-200 hover:scale-110 ${isActive ? 'text-[#87ab69]' : 'text-[#64745F]'}`} />
                <span
                  className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${expanded ? 'opacity-100 w-auto translate-x-0' : 'opacity-0 w-0 -translate-x-2 pointer-events-none'
                    }`}
                >
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
