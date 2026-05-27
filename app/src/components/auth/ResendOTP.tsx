import { useState, useEffect } from 'react';

interface ResendOTPProps {
  onResend: () => Promise<{ success: boolean; message?: string }>;
}

export function ResendOTP({ onResend }: ResendOTPProps) {
  const [timeLeft, setTimeLeft] = useState(60)
  const [isResending, setIsResending] = useState(false)
  const [resendMessage, setResendMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timerId)
    }
  }, [timeLeft])

  const handleResend = async () => {
    if (timeLeft > 0 || isResending) return
    setIsResending(true)
    setResendMessage(null)
    
    try {
      const response = await onResend();
      if (response.success) {
        setTimeLeft(60)
        setResendMessage({ text: response.message || 'A new OTP has been sent to your email.', type: 'success' })
      } else {
        setResendMessage({ text: response.message || 'Failed to resend OTP.', type: 'error' })
      }
    } catch (err) {
      setResendMessage({ text: 'Unable to connect to the server.', type: 'error' })
    } finally {
      setIsResending(false)
      setTimeout(() => setResendMessage(null), 5000)
    }
  }

  return (
    <>
      <div className="text-center mt-2">
        <button
          type="button"
          onClick={handleResend}
          disabled={timeLeft > 0 || isResending}
          className={`text-[13px] font-bold transition-colors ${
            timeLeft > 0 || isResending ? 'text-gray-400 cursor-not-allowed' : 'text-[#658354] hover:underline'
          }`}
        >
          {isResending ? 'Sending...' : timeLeft > 0 ? `Resend OTP in ${timeLeft}s` : 'Resend OTP'}
        </button>
      </div>
      
      {resendMessage && (
        <div className={`mt-4 p-3 border text-sm font-semibold rounded-xl text-center animate-in fade-in ${
          resendMessage.type === 'success' 
            ? 'bg-[#ddead1] border-[#c7ddb5] text-[#658354]' 
            : 'bg-red-50 border-red-200 text-[#D95F5F]'
        }`}>
          {resendMessage.text}
        </div>
      )}
    </>
  )
}
