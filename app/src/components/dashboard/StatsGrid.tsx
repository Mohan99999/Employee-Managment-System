import { Users, Check, Calendar, Link as LinkIcon } from 'lucide-react'
import { StatCard } from '../ui/StatCard'

interface StatsGridProps {
  employees: number
  presentToday: number
  onLeave: number
  payrollDue: string
  joinedThisMonth: number
  activeCount?: number
}

export function StatsGrid({
  employees,
  presentToday,
  onLeave,
  payrollDue,
  joinedThisMonth,
  activeCount = 0,
}: StatsGridProps) {
  const presentPercent = employees > 0 ? Math.round((presentToday / employees) * 100) : 0

  const cards = [
    {
      title: 'TOTAL EMPLOYEES',
      value: employees,
      subtext: `↑ ${joinedThisMonth} this month`,
      icon: Users,
      bgColor: 'bg-[#c7ddb5]',
      iconColor: 'text-[#658354]',
    },
    {
      title: 'PRESENT TODAY',
      value: presentToday,
      subtext: `${presentPercent}% of total`,
      icon: Check,
      bgColor: 'bg-[#c7ddb5]',
      iconColor: 'text-[#658354]',
    },
    {
      title: 'ON LEAVE',
      value: onLeave,
      subtext: `Active: ${activeCount} today`,
      icon: Calendar,
      bgColor: 'bg-[#FEF3C7]',
      iconColor: 'text-[#D9A441]',
    },
    {
      title: 'PAYROLL DUE',
      value: payrollDue,
      subtext: 'in 12 days',
      icon: LinkIcon,
      bgColor: 'bg-[#FEE2E2]',
      iconColor: 'text-[#D95F5F]',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full shrink-0 font-outfit">
      {cards.map((card, index) => (
        <StatCard
          key={index}
          title={card.title}
          value={card.value}
          subtext={card.subtext}
          icon={card.icon}
          bgClass={card.bgColor}
          colorClass={card.iconColor}
        />
      ))}
    </div>
  )
}
