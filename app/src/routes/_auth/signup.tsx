import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { API_URL } from '../../api/client'
import { Eye, EyeOff } from 'lucide-react'
import { PasswordStrengthMeter } from '../../components/ui/password-strength'

export const Route = createFileRoute('/_auth/signup')({
  component: Signup,
})

function Signup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const newFieldErrors: Record<string, string> = {}
    if (!name.trim()) newFieldErrors.name = 'Name is required'
    if (!email.trim()) newFieldErrors.email = 'Email address is required'
    if (!password.trim()) newFieldErrors.password = 'Password is required'
    
    if (Object.keys(newFieldErrors).length > 0) {
      return setFieldErrors(newFieldErrors)
    }

    setFieldErrors({})

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: "Passwords do not match" })
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        navigate({ to: '/verify', search: { email: data.email || email } })
      } else {
        if (data.errors) {
          setFieldErrors(data.errors)
        } else {
          setError(data.message || 'Signup failed')
        }
      }
    } catch (err) {
      console.error('Signup error:', err)
      setError('Unable to connect to the server. Please try again.')
    } finally {
      setIsLoading(false)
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
          <h1 className="text-3xl font-bold text-[#102015] mb-2 tracking-tight">Create account</h1>
          <p className="text-[#64748B] text-[15px] font-medium">Join your secure workspace today</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-[#D95F5F] text-sm font-semibold rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" autoComplete="off" noValidate>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#64748B] tracking-widest uppercase">Full Name</label>
            <Input
              type="text"
              value={name}
              onChange={(e: any) => setName(e.target.value)}
              className="h-12 border border-[#c7ddb5] rounded-xl bg-white font-semibold text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4 w-full"
              placeholder="Jane Doe"
              required
              autoComplete="off"
            />
            {fieldErrors.name && <span className="text-xs text-[#D95F5F] font-semibold">{fieldErrors.name}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#64748B] tracking-widest uppercase">Email address</label>
            <Input
              type="email"
              value={email}
              onChange={(e: any) => setEmail(e.target.value)}
              className="h-12 border border-[#c7ddb5] rounded-xl bg-white font-semibold text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4 w-full"
              placeholder="name@example.com"
              required
              autoComplete="off"
            />
            {fieldErrors.email && <span className="text-xs text-[#D95F5F] font-semibold">{fieldErrors.email}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#64748B] tracking-widest uppercase">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e: any) => setPassword(e.target.value)}
                className="h-12 border border-[#c7ddb5] rounded-xl bg-white font-semibold text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4 pr-10 w-full"
                placeholder="••••••••••••"
                required
                minLength={6}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-0 bottom-0 m-auto text-[#64748B] hover:text-[#102015] transition-colors"
              >
                {showPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
              </button>
            </div>
            <PasswordStrengthMeter password={password} />
            {fieldErrors.password && <span className="text-xs text-[#D95F5F] font-semibold">{fieldErrors.password}</span>}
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
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-0 bottom-0 m-auto text-[#64748B] hover:text-[#102015] transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
              </button>
            </div>
            {fieldErrors.confirmPassword && <span className="text-xs text-[#D95F5F] font-semibold">{fieldErrors.confirmPassword}</span>}
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 mt-2 bg-[#658354] hover:bg-[#4b6043] text-white rounded-xl font-bold text-[15px] shadow-sm transition-all"
          >
            {isLoading ? 'Creating account...' : 'Sign up'}
          </Button>
        </form>

        <div className="mt-8 text-center">
          <span className="text-[13px] font-medium text-[#64748B]">
            Already have an account?{' '}
          </span>
          <Link to="/login" className="text-[13px] font-bold text-[#658354] hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
