import { Button } from "../ui/button"
import { Input } from "../ui/input"

interface EditLogsModalProps {
  isOpen: boolean
  modalStatus: string
  modalCheckIn: string
  setModalStatus: (status: string) => void
  setModalCheckIn: (time: string) => void
  onCancel: () => void
  onSave: () => void
  isLeaveDisabled?: boolean
  isAbsentDisabled?: boolean
}

export function EditLogsModal({
  isOpen,
  modalStatus,
  modalCheckIn,
  setModalStatus,
  setModalCheckIn,
  onCancel,
  onSave,
  isLeaveDisabled = false,
  isAbsentDisabled = false
}: EditLogsModalProps) {
  if (!isOpen) return null

  const statuses = [
    { value: 'P', label: 'Present' },
    { value: 'A', label: 'Absent', disabled: isAbsentDisabled },
    { value: 'L', label: 'Leave', disabled: isLeaveDisabled },
    { value: 'H', label: 'Half-Day' }
  ]

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50">
      <div className="bg-white border border-[#E2ECE0] rounded-2xl p-6 w-80 shadow-xl select-none animate-in fade-in zoom-in-95 duration-200">
        <h2 className="text-lg font-bold text-[#1C2E24] mb-3">Edit Logs</h2>
        
        {isLeaveDisabled ? (
          <div className="mb-4 p-2.5 bg-[#FEE2E2] border border-[#FCA5A5] rounded-xl text-[11px] font-bold text-[#DC2626] leading-snug">
            Monthly paid leave limit (2 days) reached. Time off must be marked as 'Absent'.
          </div>
        ) : isAbsentDisabled ? (
          <div className="mb-4 p-2.5 bg-[#FEF3C7] border border-[#FDE68A] rounded-xl text-[11px] font-bold text-[#D97706] leading-snug">
            Employee has paid leaves available. Please use 'Leave' instead of 'Absent'.
          </div>
        ) : null}

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-[#2D5A27] uppercase tracking-wider ml-0.5">Status</label>
            <div className="grid grid-cols-2 gap-2">
              {statuses.map((s) => (
                <button
                  key={s.value}
                  onClick={() => !s.disabled && setModalStatus(s.value)}
                  disabled={s.disabled}
                  className={`h-10 rounded-xl font-bold text-[13px] border transition-all cursor-pointer ${
                    modalStatus === s.value 
                      ? 'bg-[#2D5A27] text-white border-transparent shadow-sm' 
                      : s.disabled 
                        ? 'bg-[#F4F6F2] text-[#4E5D52]/30 border-[#E2ECE0]/40 cursor-not-allowed'
                        : 'bg-white text-[#1C2E24] border-[#E2ECE0] hover:bg-[#E2ECE0]/20 hover:text-[#2D5A27]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-[#2D5A27] uppercase tracking-wider ml-0.5">Check In</label>
            <Input 
              type="time" 
              value={modalCheckIn} 
              onChange={(e: any) => setModalCheckIn(e.target.value)} 
              disabled={modalStatus !== 'P'}
              className={`h-10 border border-[#E2ECE0] rounded-xl bg-white font-medium text-[#1C2E24] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/20 transition-all px-3 ${
                modalStatus !== 'P' ? 'opacity-40 cursor-not-allowed' : ''
              }`}
            />
          </div>
        </div>
        
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={onCancel} className="h-10 px-4 border border-[#E2ECE0] rounded-xl bg-white text-[13px] font-bold text-[#4E5D52] hover:bg-[#E2ECE0]/20 transition-colors cursor-pointer">Cancel</Button>
          <Button onClick={onSave} className="h-10 px-5 bg-[#E2ECE0] hover:bg-[#D0E2CF] text-[#2D5A27] border border-[#C8DCBE] rounded-xl text-[13px] font-bold transition-all active:scale-95 cursor-pointer">Save</Button>
        </div>
      </div>
    </div>
  )
}
