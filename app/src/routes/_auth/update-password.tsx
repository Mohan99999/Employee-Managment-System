import { createFileRoute, useNavigate, Link, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { API_URL } from '../../api/client'
import { Eye, EyeOff } from 'lucide-react'

type UpdatePasswordSearch = {
  email?: string
  otp?: string
}

export const Route = createFileRoute('/_auth/update-password')({
  component: UpdatePasswordPage,
  validateSearch: (search: Record<string, unknown>): UpdatePasswordSearch => {
    return {
      email: search.email as string | undefined,
      otp: search.otp as string | undefined,
    }
  },
  beforeLoad: ({ search }) => {
    if (!search.email || !search.otp) {
      throw redirect({ to: '/login' })
    }
  }
})

function UpdatePasswordPage() {
  const navigate = useNavigate()
  const searchParams = Route.useSearch()
  const email = searchParams.email as string
  const otp = searchParams.otp as string

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [status, setStatus] = useState<'idle' | 'updating' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    if (!newPassword.trim()) {
      setStatus('error')
      setErrorMessage('New Password is required')
      return
    }

    if (newPassword !== confirmPassword) {
      setStatus('error')
      setErrorMessage("Passwords don't match")
      return
    }

    if (newPassword.length < 8) {
      setStatus('error')
      setErrorMessage("Password must be at least 8 characters")
      return
    }

    setStatus('updating')
    setErrorMessage('')

    try {
      const response = await fetch(`${API_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: otp, newPassword }),
      })
      const data = await response.json()

      if (response.ok && data.success) {
        setStatus('success')
        setTimeout(() => {
          navigate({ to: '/login' })
        }, 2000)
      } else {
        setStatus('error')
        setErrorMessage(data.message || 'Failed to update password')
      }
    } catch (err) {
      setStatus('error')
      setErrorMessage('Unable to connect to the server.')
    }
  }

  return (
    <div className="w-full max-w-[460px] mx-auto animate-in fade-in duration-500">
      <div className="bg-white border border-[#c7ddb5] rounded-[24px] p-10 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        
        {/* Top Logo Center */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 border border-[#658354] rounded-full flex items-center justify-center bg-[#ddead1] text-[#658354] text-2xl font-bold mb-3">
            E
          </div>
          <h2 className="text-[#102015] font-extrabold tracking-tight text-[15px]">EmberHR</h2>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#102015] mb-2 tracking-tight">New Password</h1>
          <p className="text-[#64748B] text-[15px] font-medium">Enter your new secure password</p>
        </div>

        {status === 'success' && (
          <div className="mb-6 p-3 bg-[#ddead1] border border-[#c7ddb5] text-[#658354] text-sm font-semibold rounded-xl text-center">
            Password updated successfully! Redirecting...
          </div>
        )}
        
        {status === 'error' && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-[#D95F5F] text-sm font-semibold rounded-xl text-center">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleUpdate} className="flex flex-col gap-5" noValidate>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#64748B] tracking-widest uppercase">New Password</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e: any) => setNewPassword(e.target.value)}
                className="h-12 border border-[#c7ddb5] rounded-xl bg-white font-semibold text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4 pr-10 w-full"
                placeholder="••••••••••••"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-0 bottom-0 m-auto text-[#64748B] hover:text-[#102015] transition-colors"
              >
                {showPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#64748B] tracking-widest uppercase">Confirm Password</label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e: any) => setConfirmPassword(e.target.value)}
                className="h-12 border border-[#c7ddb5] rounded-xl bg-white font-semibold text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4 pr-10 w-full"
                placeholder="••••••••••••"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-0 bottom-0 m-auto text-[#64748B] hover:text-[#102015] transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={status === 'updating' || status === 'success'}
            className="w-full h-12 mt-2 bg-[#658354] hover:bg-[#4b6043] text-white rounded-xl font-bold text-[15px] shadow-sm transition-all"
          >
            {status === 'updating' ? 'Updating...' : 'Update Password'}
          </Button>
        </form>

        <div className="mt-8 text-center">
          <Link to="/login" className="text-[13px] font-bold text-[#64748B] hover:text-[#102015] transition-colors py-2">
            ← Cancel
          </Link>
        </div>
      </div>
    </div>
  )
}
