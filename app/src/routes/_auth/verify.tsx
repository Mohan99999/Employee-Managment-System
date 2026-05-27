import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { API_URL } from '../../api/client'
import { ResendOTP } from '../../components/auth/ResendOTP'

type VerifySearch = {
  email?: string
}

export const Route = createFileRoute('/_auth/verify')({
  component: VerifyPage,
  validateSearch: (search: Record<string, unknown>): VerifySearch => {
    return {
      email: search.email as string | undefined,
    }
  },
})

function VerifyPage() {
  const navigate = useNavigate()
  const searchParams = Route.useSearch()
  const [email, setEmail] = useState(searchParams.email || '')
  const [otp, setOtp] = useState('')
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const handleResend = async () => {
    try {
      const response = await fetch(`${API_URL}/resend-verification-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await response.json()
      return { success: response.ok && data.success, message: data.message }
    } catch (err) {
      return { success: false, message: 'Unable to connect to the server.' }
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    if (!email.trim()) return setErrorMessage('Email address is required')
    if (!otp.trim()) return setErrorMessage('OTP is required')
    
    setStatus('verifying')

    try {
      const response = await fetch(`${API_URL}/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: otp }),
      })
      const data = await response.json()

      if (response.ok && data.success) {
        if (data.token) {
          localStorage.setItem('token', data.token)
          localStorage.setItem('user', JSON.stringify(data.user))
        }
        setStatus('success')
        setTimeout(() => {
          navigate({ to: '/' })
        }, 2000)
      } else {
        setStatus('error')
        setErrorMessage(data.message || 'Verification failed')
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
          <h1 className="text-3xl font-bold text-[#102015] mb-2 tracking-tight">Verify Account</h1>
          <p className="text-[#64748B] text-[15px] font-medium">Enter the 6-digit OTP sent to your email</p>
        </div>

        {status === 'success' && (
          <div className="mb-6 p-3 bg-[#ddead1] border border-[#c7ddb5] text-[#658354] text-sm font-semibold rounded-xl text-center">
            Email verified successfully! Redirecting...
          </div>
        )}


        {status === 'error' && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-[#D95F5F] text-sm font-semibold rounded-xl text-center">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleVerify} className="flex flex-col gap-6" noValidate>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#64748B] tracking-widest uppercase">Email address</label>
            <Input
              type="email"
              value={email}
              onChange={(e: any) => setEmail(e.target.value)}
              className="h-12 border border-[#c7ddb5] rounded-xl bg-white font-semibold text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4 w-full"
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#64748B] tracking-widest uppercase">6-Digit OTP</label>
            <Input
              type="text"
              value={otp}
              onChange={(e: any) => setOtp(e.target.value)}
              maxLength={6}
              className="h-12 border border-[#c7ddb5] rounded-xl bg-white font-bold text-center tracking-[0.5em] text-xl text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4 w-full"
              placeholder="------"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={status === 'verifying' || status === 'success'}
            className="w-full h-12 mt-2 bg-[#658354] hover:bg-[#4b6043] text-white rounded-xl font-bold text-[15px] shadow-sm transition-all"
          >
            {status === 'verifying' ? 'Verifying...' : 'Verify OTP'}
          </Button>

          <ResendOTP onResend={handleResend} />
        </form>

        <div className="mt-8 text-center">
          <Link to="/login" className="text-[13px] font-bold text-[#64748B] hover:text-[#102015] transition-colors py-2">
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  )
}
