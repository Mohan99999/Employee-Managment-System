import { Button } from "../ui/button"
import { Link } from '@tanstack/react-router'
import { Users, FileText, Calendar, TrendingUp, Link as LinkIcon } from 'lucide-react'
import type { Activity, PayrollInfo } from "../../types/dashboard.types"

export function RightPanel({ activities, payroll }: { activities: Activity[], payroll: PayrollInfo }) {
  // If no activities exist on backend, fall back to the exact list in the screenshot
  const displayActivities = activities.length > 0 ? activities : [
    { id: 'act-1', text: 'New employee joined', detail: 'Ravana Reddy • QA Engineer', time: '1h ago' },
    { id: 'act-2', text: 'Document generated', detail: 'NDA • Draft for Ravi Shah', time: '6h ago' },
    { id: 'act-3', text: 'Leave approved', detail: 'Sana Khan - 2 days', time: 'yesterday' },
    { id: 'act-4', text: 'Payroll generated', detail: 'April • 12 slips', time: '2d ago' },
    { id: 'act-5', text: 'Salary revision', detail: 'Sahil Iyer • +12%', time: '3d ago' },
  ]

  // Parse activities to assign premium icons and pastel colors
  const parsedActivities = displayActivities.map(activity => {
    const text = activity.text.toLowerCase()
    let icon = FileText
    const bgColor = 'bg-[#EAF2EB]'
    const iconColor = 'text-[#558253]'

    if (text.includes('employee') || text.includes('joined')) {
      icon = Users
    } else if (text.includes('document')) {
      icon = FileText
    } else if (text.includes('leave') || text.includes('approved')) {
      icon = Calendar
    } else if (text.includes('payroll') || text.includes('finalized')) {
      icon = LinkIcon
    } else if (text.includes('salary') || text.includes('revision')) {
      icon = TrendingUp
    }

    return {
      ...activity,
      icon,
      bgColor,
      iconColor
    }
  })

  // Format payroll details or fall back to screenshot default
  const payrollTitle = payroll?.title || 'Payroll • May'
  const payrollSubtitle = payroll?.subtitle || '12 slips • ₹7,07,691 gross'
  const progressPercent = payroll?.progress || 71 // step 5 of 7 is roughly 71%

  return (
    <div className="flex flex-col gap-4 h-full min-h-0 font-outfit select-none">
      {/* Next Up Card */}
      <div className="shrink-0 rounded-[18px] bg-white p-5 flex flex-col shadow-sm border border-[#c7ddb5] relative">
        {/* Top Header with 12 Days Badge */}
        <div className="flex justify-between items-center mb-3">
          <span className="text-[11px] font-bold text-[#64745F] uppercase tracking-wider">NEXT UP</span>
          <span className="text-[10px] font-bold text-[#87ab69] bg-[#ddead1] px-2.5 py-0.5 rounded-full select-none">
            12 DAYS
          </span>
        </div>

        <div className="mb-4">
          <h4 className="text-[20px] font-extrabold text-[#102315] leading-none mb-1.5">
            {payrollTitle}
          </h4>
          <span className="text-[13px] font-semibold text-[#64745F] block">
            {payrollSubtitle}
          </span>
        </div>

        {/* Progress Bar with step text */}
        <div className="mb-5">
          <div className="h-2.5 bg-[#ddead1] rounded-full overflow-hidden mb-2">
            <div
              className="bg-[#87ab69] h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <span className="text-[11px] font-bold text-[#87ab69] block">
            Run by May 30 • step 5 of 7
          </span>
        </div>

        {/* Review & Generate Action */}
        <div>
          <Link to="/payroll">
            <Button className="w-full bg-[#87ab69] hover:bg-[#5E8954] text-white border-0 rounded-xl h-11 font-bold text-[14px] flex items-center justify-center gap-1.5 shadow-sm transition-all duration-200 cursor-pointer">
              <span>Review & generate</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Recent Activity Card */}
      <div className="flex-1 rounded-[18px] bg-white p-5 flex flex-col shadow-sm border border-[#c7ddb5] min-h-0">
        <div className="mb-4 shrink-0">
          <h3 className="text-[17px] font-bold text-[#102315]">Recent activity</h3>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 scrollbar-hide min-h-0">
          <div className="flex flex-col gap-3.5">
            {parsedActivities.map((activity) => {
              const IconComponent = activity.icon
              return (
                <div key={activity.id} className="flex gap-3 items-center min-w-0">
                  {/* Left Icon circle */}
                  <div className={`bg-[#ddead1] text-[#87ab69] w-9 h-9 rounded-full flex items-center justify-center shrink-0 border border-[#c7ddb5]/40`}>
                    <IconComponent className="w-4 h-4" />
                  </div>

                  {/* Middle Text details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-[#102315] leading-tight truncate">
                      <span className="font-bold text-[#102315]">{activity.text}</span>
                      {activity.detail && (
                        <span className="text-[#64745F] font-medium ml-1">
                          — {activity.detail}
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Right relative timestamp */}
                  <span className="text-[11px] font-bold text-[#64745F] shrink-0 uppercase select-none">
                    {activity.time}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
