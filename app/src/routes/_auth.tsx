import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { ShieldCheck, Users, CalendarDays, FileText } from 'lucide-react'
import { isTokenValid } from '../utils/auth'

export const Route = createFileRoute('/_auth')({
  ssr: false,
  beforeLoad: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken')
      if (token && isTokenValid(token)) {
        throw redirect({ to: '/' })
      }
    }
  },
  component: AuthLayout,
})

function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-white font-outfit text-[#102015] w-full">
      {/* Left Pane - Branding & Features (Hidden on small screens) */}
      <div className="hidden lg:flex flex-col w-[45%] bg-[#f2f6ee] relative overflow-hidden border-r border-[#c7ddb5]">
        
        {/* Abstract Top Curves */}
        <div className="absolute top-[-20%] right-[-10%] w-[80%] h-[50%] rounded-full border-[1px] border-[#87ab69]/20" />
        <div className="absolute top-[-10%] right-[-20%] w-[90%] h-[60%] rounded-full border-[1px] border-[#87ab69]/10" />

        <div className="relative z-10 flex flex-col h-full p-12 xl:p-16">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-20">
            <div className="w-10 h-10 border border-[#658354] rounded-xl flex items-center justify-center bg-white shadow-sm relative overflow-hidden">
              <div className="absolute inset-0 m-auto w-6 h-6 border border-[#658354] rotate-45" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-[#102015]">EmberHR</span>
          </div>

          {/* Hero Copy */}
          <div className="max-w-[420px] mb-12">
            <h1 className="text-[38px] leading-[1.1] font-bold text-[#102015] mb-4 tracking-tight">
              Manage your workforce with clarity
            </h1>
            <p className="text-[#64748B] text-[17px] font-medium leading-relaxed">
              Track employees, attendance, payslips, and documents from one calm workspace.
            </p>
          </div>

          {/* Feature List */}
          <div className="flex flex-col gap-8 max-w-[420px] relative z-10">
            <div className="flex gap-5">
              <div className="w-14 h-14 shrink-0 bg-[#ddead1] border border-[#c7ddb5] rounded-2xl flex items-center justify-center text-[#658354]">
                <Users size={24} strokeWidth={2} />
              </div>
              <div className="flex flex-col pt-1">
                <h3 className="font-bold text-[16px] text-[#658354] mb-1">Employee management</h3>
                <p className="text-[#64748B] text-[13px] font-medium leading-relaxed">Add, update and manage employee details in one place.</p>
              </div>
            </div>

            <div className="flex gap-5">
              <div className="w-14 h-14 shrink-0 bg-[#ddead1] border border-[#c7ddb5] rounded-2xl flex items-center justify-center text-[#658354]">
                <CalendarDays size={24} strokeWidth={2} />
              </div>
              <div className="flex flex-col pt-1">
                <h3 className="font-bold text-[16px] text-[#658354] mb-1">Attendance tracking</h3>
                <p className="text-[#64748B] text-[13px] font-medium leading-relaxed">Track daily attendance, leaves and late entries effortlessly.</p>
              </div>
            </div>

            <div className="flex gap-5">
              <div className="w-14 h-14 shrink-0 bg-[#ddead1] border border-[#c7ddb5] rounded-2xl flex items-center justify-center text-[#658354]">
                <FileText size={24} strokeWidth={2} />
              </div>
              <div className="flex flex-col pt-1">
                <h3 className="font-bold text-[16px] text-[#658354] mb-1">Payroll-ready workflow</h3>
                <p className="text-[#64748B] text-[13px] font-medium leading-relaxed">Generate payslips, manage payroll and stay compliant.</p>
              </div>
            </div>
          </div>

          {/* Bottom Abstract Graphics */}
          <div className="mt-auto relative z-10 hidden xl:flex gap-4 pt-10">
            <div className="h-24 w-32 border border-[#c7ddb5]/60 rounded-xl bg-white/40 backdrop-blur-sm" />
            <div className="h-24 w-32 border border-[#c7ddb5]/60 rounded-xl bg-white/40 backdrop-blur-sm" />
            <div className="h-24 w-24 border border-[#c7ddb5]/60 rounded-xl bg-white/40 backdrop-blur-sm" />
          </div>
          
          <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[40%] rounded-full bg-[#ddead1] blur-3xl opacity-60 z-0" />
        </div>
      </div>

      {/* Right Pane - Auth Outlet */}
      <div className="flex-1 flex flex-col relative bg-white">
        
        {/* Top Right Badge */}
        <div className="absolute top-8 right-8 z-20">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#c7ddb5] bg-[#ddead1]/50 text-[#658354] font-bold text-[12px]">
            <ShieldCheck size={14} strokeWidth={2.5} />
            Secure HR workspace
          </div>
        </div>

        {/* Dynamic Auth Form Content */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
