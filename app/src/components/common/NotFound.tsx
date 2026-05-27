import { Link } from '@tanstack/react-router'
import { Button } from "../ui/button"
import { AlertCircle, Home, ArrowLeft } from 'lucide-react'

export function NotFound() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6 font-outfit">
      <div className="w-full max-w-md text-center">
        <div className="w-32 h-32 bg-[#FFB7B2] border-4 border-black rounded-[32px] flex items-center justify-center mb-8 mx-auto shadow-[8px_8px_0px_black] rotate-3">
          <AlertCircle size={64} strokeWidth={3} className="text-black" />
        </div>

        <h1 className="text-6xl font-black text-black mb-4 tracking-tighter">404</h1>
        <h2 className="text-3xl font-kalam font-bold text-black mb-6 leading-tight">
          Oops! This page went on a vacation.
        </h2>

        <p className="text-black/50 font-kalam font-bold text-[18px] italic mb-10 leading-relaxed">
          The link you followed might be broken, or the page may have been removed.
          Don't worry, even the best employees get lost sometimes!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            asChild
            variant="outline"
            className="border-2 border-black rounded-xl px-6 h-12 font-kalam font-bold text-[16px] bg-white hover:bg-black/5 transition-all flex items-center gap-2 shadow-[4px_4px_0px_black] active:translate-y-[1px] active:shadow-none"
          >
            <Link to="..">
              <ArrowLeft size={18} strokeWidth={3} /> Go back
            </Link>
          </Button>

          <Button
            asChild
            className="bg-[#2B7A8B] hover:bg-[#2B7A8B]/90 text-white border-2 border-black rounded-xl px-8 h-12 font-kalam font-bold text-[16px] shadow-[4px_4px_0px_black] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-2"
          >
            <Link to="/">
              <Home size={18} strokeWidth={3} /> Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
