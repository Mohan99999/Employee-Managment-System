import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { API_URL } from '../../api/client'
import { Eye, EyeOff } from 'lucide-react'

export const Route = createFileRoute('/_auth/login')({
  component: Login,
})

type AuthView = 'login' | 'recovery'

function Login() {
  const navigate = useNavigate()
  const [view, setView] = useState<AuthView>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [showVerifyPrompt, setShowVerifyPrompt] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const newFieldErrors: Record<string, string> = {}
    if (!email.trim()) newFieldErrors.email = 'Email address is required'
    if (view === 'login' && !password.trim()) newFieldErrors.password = 'Password is required'

    if (Object.keys(newFieldErrors).length > 0) {
      return setFieldErrors(newFieldErrors)
    }

    setFieldErrors({})
    setShowVerifyPrompt(false)

    if (view === 'login') {
      setIsLoading(true)
      try {
        const response = await fetch(`${API_URL}/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          if (data.accessToken) {
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
            localStorage.setItem('user', JSON.stringify(data.user));
          }
          navigate({ to: '/' })
        } else if (response.status === 403) {
          setShowVerifyPrompt(true)
        } else {
          if (data.errors) {
            setFieldErrors(data.errors)
          } else {
            setError(data.message || 'Login failed')
          }
        }
      } catch (err) {
        console.error('Login error:', err)
        setError('Unable to connect to the server. Please try again.')
      } finally {
        setIsLoading(false)
      }
    } else if (view === 'recovery') {
      setIsLoading(true)
      try {
        const response = await fetch(`${API_URL}/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await response.json();

        if (response.ok && data.success) {
          navigate({ to: '/verify-reset', search: { email } })
        } else {
          if (data.errors) {
            setFieldErrors(data.errors)
          } else {
            setError(data.message || 'Request failed')
          }
        }
      } catch (err) {
        setError('Unable to connect to the server.')
      } finally {
        setIsLoading(false)
      }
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

        {view === 'login' && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-[#102015] mb-2 tracking-tight">Welcome back</h1>
              <p className="text-[#64748B] text-[15px] font-medium">Sign in to continue to your workspace</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5" autoComplete="off" noValidate>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-[#64748B] tracking-widest uppercase">Email address</label>
                <div className="relative">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e: any) => {
                      setEmail(e.target.value)
                      setShowVerifyPrompt(false)
                    }}
                    className="h-12 border border-[#c7ddb5] rounded-xl bg-white font-semibold text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4 w-full"
                    placeholder="name@example.com"
                    required
                    autoComplete="off"
                  />
                  {showVerifyPrompt && !fieldErrors.email && (
                    <div className="mt-1">
                      <Link
                        to="/verify"
                        search={{ email }}
                        className="text-xs text-[#D95F5F] font-semibold hover:underline"
                      >
                        Email not verified! Click here to verify
                      </Link>
                    </div>
                  )}
                </div>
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
                    placeholder="Enter your password"
                    required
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
                {fieldErrors.password && <span className="text-xs text-[#D95F5F] font-semibold">{fieldErrors.password}</span>}
                {error && <div className="text-sm text-[#D95F5F] font-bold mt-1 text-center bg-red-50 p-2 rounded-lg border border-red-100">{error}</div>}
              </div>

              <div className="flex items-center justify-end mt-1 mb-2">

                <button
                  type="button"
                  onClick={() => {
                    setView('recovery')
                    setError(null)
                    setFieldErrors({})
                  }}
                  className="text-[13px] font-bold text-[#658354] hover:text-[#4b6043] transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-[#658354] hover:bg-[#4b6043] text-white rounded-xl font-bold text-[15px] shadow-sm transition-all"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </Button>

            </form>

            <div className="mt-8 text-center">
              <span className="text-[13px] font-medium text-[#64748B]">
                Don't have an account?{' '}
              </span>
              <Link to="/signup" className="text-[13px] font-bold text-[#658354] hover:underline">
                Sign up
              </Link>
            </div>
          </>
        )}

        {view === 'recovery' && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-[#102015] mb-2 tracking-tight">Reset password</h1>
              <p className="text-[#64748B] text-[15px] font-medium">We'll email a 6-digit OTP</p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 text-[#D95F5F] text-sm font-semibold rounded-xl text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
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
                {fieldErrors.email && <span className="text-xs text-[#D95F5F] font-semibold">{fieldErrors.email}</span>}
              </div>

              <div className="flex flex-col gap-4 mt-2">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 bg-[#658354] hover:bg-[#4b6043] text-white rounded-xl font-bold text-[15px] shadow-sm transition-all"
                >
                  {isLoading ? 'Sending...' : 'Send OTP'}
                </Button>
                <button
                  type="button"
                  className="text-[13px] font-bold text-[#64748B] hover:text-[#102015] transition-colors py-2"
                  onClick={() => {
                    setView('login')
                    setError(null)
                    setFieldErrors({})
                  }}
                >
                  ← Back to login
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
