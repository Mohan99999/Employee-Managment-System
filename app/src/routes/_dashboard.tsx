import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { Sidebar } from '../components/layout/Sidebar'
import { TopBar } from '../components/layout/TopBar'
import { isTokenValid } from '../utils/auth'
import { refreshTokens } from '../api/client'

// Dashboard parent layout shell - scanned by router plugin
export const Route = createFileRoute('/_dashboard')({
  ssr: false,
  beforeLoad: async () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken')
      const refreshToken = localStorage.getItem('refreshToken')
      
      if (!token || (!isTokenValid(token) && !refreshToken)) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        throw redirect({ to: '/login' })
      }

      if (!isTokenValid(token) && refreshToken) {
        const refreshed = await refreshTokens()
        if (!refreshed) {
          throw redirect({ to: '/login' })
        }
      }
    }
  },
  component: DashboardLayout,
})

function DashboardLayout() {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false)

  return (
    <div className="flex h-screen bg-[#f2f6ee] font-outfit overflow-hidden text-[#102315] selection:bg-[#87ab69] selection:text-white">
      <Sidebar isExpanded={isSidebarExpanded} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar isSidebarExpanded={isSidebarExpanded} onToggleSidebar={() => setIsSidebarExpanded(!isSidebarExpanded)} />
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
