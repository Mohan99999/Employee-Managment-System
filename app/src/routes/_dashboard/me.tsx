import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { apiFetch } from '../../api/client'
import { User, Mail, Shield, Key } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card'

export const Route = createFileRoute('/_dashboard/me')({
  component: ProfilePage,
  head: () => ({
    meta: [
      { title: 'My Profile | EmberHR' },
    ],
    link: [
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap' }
    ]
  }),
})

function ProfilePage() {
  const [dbUser, setDbUser] = useState<any>(null)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await apiFetch('/me')
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setDbUser(data.user)
          }
        }
      } catch (err) {
        console.error('Error fetching profile:', err)
      }
    }

    fetchProfile()
  }, [])

  // Local storage backup if backend is loading or unavailable
  const localUserStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null
  const localUser = localUserStr ? JSON.parse(localUserStr) : null
  
  const displayUser = dbUser || localUser || { name: 'EmberHR Admin', email: 'admin@emberhr.com', role: 'admin' }
  
  const initials = displayUser.name
    ? displayUser.name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'HR'

  return (
    <main className="flex-1 p-8 bg-[#f2f6ee] font-outfit overflow-y-auto flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-6">
        
        {/* Profile Card */}
        <Card className="border border-[#c7ddb5] rounded-3xl bg-white shadow-xs overflow-hidden">
          <CardHeader className="bg-[#ddead1]/50 border-b border-[#c7ddb5]/40 py-8 px-8">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Avatar with dynamic initials */}
              <div className="w-20 h-20 rounded-full bg-[#87ab69] border-4 border-white flex items-center justify-center text-white font-extrabold text-2xl shadow-sm shrink-0 select-none">
                {initials}
              </div>
              <div className="text-center sm:text-left space-y-1">
                <CardTitle className="text-2xl font-black text-[#102315] tracking-tight">{displayUser.name}</CardTitle>
                <CardDescription className="text-sm font-semibold text-[#64745F] uppercase tracking-wider">
                  {displayUser.role?.replace('_', ' ')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-8 space-y-6">
            <h3 className="text-xs font-black uppercase text-[#64745F] tracking-widest border-b border-[#c7ddb5]/50 pb-2">Profile Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#ddead1] text-[#87ab69] rounded-xl shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-[#64745F] uppercase tracking-wider">Full Name</p>
                  <p className="text-sm font-bold text-[#102315]">{displayUser.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#ddead1] text-[#87ab69] rounded-xl shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-[#64745F] uppercase tracking-wider">Email Address</p>
                  <p className="text-sm font-bold text-[#102315]">{displayUser.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#ddead1] text-[#87ab69] rounded-xl shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-[#64745F] uppercase tracking-wider">Workspace Role</p>
                  <p className="text-sm font-bold text-[#102315] capitalize">{displayUser.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#ddead1] text-[#87ab69] rounded-xl shrink-0">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-[#64745F] uppercase tracking-wider">Account ID</p>
                  <p className="text-sm font-bold text-[#102315]">#{displayUser.id || 'N/A'}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </main>
  )
}
