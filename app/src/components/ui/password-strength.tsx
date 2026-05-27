import { CheckCircle2, Circle } from "lucide-react"
import { cn } from "../../lib/utils"

interface PasswordStrengthMeterProps {
  password?: string;
}

export function PasswordStrengthMeter({ password = "" }: PasswordStrengthMeterProps) {
  const metCount = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  let barColorClass = "bg-[#D95F5F]"; // Red
  if (metCount === 0) barColorClass = "bg-gray-200";
  else if (metCount <= 2) barColorClass = "bg-[#D95F5F]"; // Red
  else if (metCount === 3 || metCount === 4) barColorClass = "bg-[#D9A441]"; // Yellow
  else if (metCount === 5) barColorClass = "bg-[#658354]"; // Green

  const scoreRatio = metCount / 5;
  const segmentsFilled = Math.ceil(scoreRatio * 4);

  return (
    <div className="flex flex-col gap-2 mt-2 w-full animate-in fade-in duration-300">
      
      {/* Segmented Progress Bar */}
      <div className="flex gap-1 h-1.5 w-full">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={cn(
              "h-full flex-1 rounded-full transition-colors duration-300",
              segment <= segmentsFilled ? barColorClass : "bg-gray-200"
            )}
          />
        ))}
      </div>

      <div className="text-[12px] text-[#64748B] mt-1 leading-tight">
        Hint: To make password stronger, use upper and lower case letters, numbers, and symbols like ! " ? $ % ^ & ).
      </div>
    </div>
  )
}
