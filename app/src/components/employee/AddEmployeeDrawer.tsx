import { useState, useEffect } from 'react'
import { X, UserPlus } from 'lucide-react'
import { useCreateEmployee } from '../../queries/employees.queries'
import { toast } from 'sonner'

interface AddEmployeeDrawerProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

const departmentRoles: Record<string, string[]> = {
  'Engineering': ['Software Engineer', 'Senior Engineer', 'QA Engineer', 'DevOps Engineer'],
  'Design': ['UI/UX Designer', 'Graphic Designer', 'Product Designer'],
  'Sales': ['Sales Representative', 'Sales Manager'],
  'HR': ['HR Manager', 'Recruiter'],
  'Finance': ['Accountant', 'Finance Manager'],
}

export function AddEmployeeDrawer({ isOpen, onClose, onSuccess }: AddEmployeeDrawerProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [department, setDepartment] = useState('')
  const [role, setRole] = useState('')
  const [salary, setSalary] = useState('')
  const [joiningDate, setJoiningDate] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const createEmployeeMutation = useCreateEmployee()

  // Reset form states when drawer opens
  useEffect(() => {
    if (isOpen) {
      setName('')
      setEmail('')
      setPhone('')
      setDepartment('')
      setRole('')
      setSalary('')
      setJoiningDate('')
      setError('')
      setFieldErrors({})
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const newFieldErrors: Record<string, string> = {}
    const phoneRegex = /^[6-9]\d{9}$/
    if (!name.trim()) newFieldErrors.name = 'Full Name is required'
    if (!email.trim()) newFieldErrors.email = 'Email Address is required'
    if (!phone.trim()) {
      newFieldErrors.phone = 'Phone Number is required'
    } else if (!phoneRegex.test(phone.trim())) {
      newFieldErrors.phone = 'Invalid phone number format'
    }
    if (!department) newFieldErrors.department = 'Department is required'
    if (!role) newFieldErrors.role = 'Role is required'
    if (!joiningDate) newFieldErrors.joiningDate = 'Joining Date is required'
    if (salary && parseInt(salary) < 0) newFieldErrors.salary = 'Salary must be a positive number'

    if (Object.keys(newFieldErrors).length > 0) {
      return setFieldErrors(newFieldErrors)
    }

    setFieldErrors({})

    try {
      await createEmployeeMutation.mutateAsync({
        name,
        email,
        phone,
        department,
        role,
        salary: salary ? parseInt(salary) : undefined,
        joiningDate: joiningDate || undefined
      })
      toast.success('Employee added successfully!')
      if (onSuccess) onSuccess()
      onClose()
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to add employee'
      setError(errorMsg)
      toast.error(errorMsg)
    }
  }

  const isLoading = createEmployeeMutation.isPending

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      {/* Background Overlay */}
      <div
        className="absolute inset-0 bg-[#102015]/40 backdrop-blur-[1px] transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-[560px] h-full bg-white flex flex-col shadow-[0_20px_60px_rgba(79,127,69,0.16)] border-l border-[#DDE7D5] rounded-l-[24px] z-10 animate-in slide-in-from-right duration-300">

        {/* Drawer Header */}
        <div className="flex items-center justify-between p-8 border-b border-[#DDE7D5] shrink-0">
          <div>
            <h2 className="text-xl font-bold text-[#102015] font-outfit">Add New Employee</h2>
            <p className="text-[13px] text-[#64748B] mt-1 font-outfit">Create a new employee profile in your organization.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center border border-[#DDE7D5] hover:bg-[#EEF7EA] text-[#4F7F45] hover:text-[#3F6B36] transition-all cursor-pointer shadow-sm outline-none"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Drawer Form Area */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0" noValidate>
          <div className="flex-1 overflow-y-auto p-8 space-y-5">
            {error && (
              <div className="p-4 bg-[#FCE4E4] border border-[#FEE2E2] text-[#D95F5F] text-xs font-semibold rounded-xl select-none animate-in fade-in duration-200">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-5">

              {/* Full Name */}
              <div className="col-span-2 flex flex-col">
                <label className="text-[12px] font-bold text-[#64748B] tracking-[0.06em] uppercase mb-2 ml-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  required
                  className="h-[52px] px-4 rounded-xl border border-[#DDE7D5] bg-white font-medium text-[13px] text-[#102015] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#EEF7EA] focus:border-[#6F9B63] transition-all"
                />
                {fieldErrors.name && <span className="text-[11px] font-semibold text-[#D95F5F] mt-1 ml-1">{fieldErrors.name}</span>}
              </div>

              {/* Email */}
              <div className="flex flex-col">
                <label className="text-[12px] font-bold text-[#64748B] tracking-[0.06em] uppercase mb-2 ml-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  required
                  className="h-[52px] px-4 rounded-xl border border-[#DDE7D5] bg-white font-medium text-[13px] text-[#102015] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#EEF7EA] focus:border-[#6F9B63] transition-all"
                />
                {fieldErrors.email && <span className="text-[11px] font-semibold text-[#D95F5F] mt-1 ml-1">{fieldErrors.email}</span>}
              </div>

              {/* Phone */}
              <div className="flex flex-col">
                <label className="text-[12px] font-bold text-[#64748B] tracking-[0.06em] uppercase mb-2 ml-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1234567890"
                  maxLength={10}
                  className="h-[52px] px-4 rounded-xl border border-[#DDE7D5] bg-white font-medium text-[13px] text-[#102015] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#EEF7EA] focus:border-[#6F9B63] transition-all"
                />
                {fieldErrors.phone && <span className="text-[11px] font-semibold text-[#D95F5F] mt-1 ml-1">{fieldErrors.phone}</span>}
              </div>

              {/* Department */}
              <div className="flex flex-col">
                <label className="text-[12px] font-bold text-[#64748B] tracking-[0.06em] uppercase mb-2 ml-1">
                  Department
                </label>
                <div className="relative">
                  <select
                    value={department}
                    onChange={(e) => {
                      setDepartment(e.target.value)
                      setRole('')
                    }}
                    required
                    className="h-[52px] w-full px-4 rounded-xl border border-[#DDE7D5] bg-white font-medium text-[13px] text-[#102015] focus:outline-none focus:ring-2 focus:ring-[#EEF7EA] focus:border-[#6F9B63] transition-all appearance-none cursor-pointer text-[#102015]"
                  >
                    <option value="" disabled className="text-[#94A3B8]">Select Department</option>
                    {Object.keys(departmentRoles).map((dept) => (
                      <option key={dept} value={dept} className="text-[#102015]">{dept}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-[#64748B] text-[10px]">
                    ▼
                  </div>
                </div>
                {fieldErrors.department && <span className="text-[11px] font-semibold text-[#D95F5F] mt-1 ml-1">{fieldErrors.department}</span>}
              </div>

              {/* Role */}
              <div className="flex flex-col">
                <label className="text-[12px] font-bold text-[#64748B] tracking-[0.06em] uppercase mb-2 ml-1">
                  Role
                </label>
                <div className="relative">
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    required
                    disabled={!department}
                    className="h-[52px] w-full px-4 rounded-xl border border-[#DDE7D5] bg-white font-medium text-[13px] text-[#102015] focus:outline-none focus:ring-2 focus:ring-[#EEF7EA] focus:border-[#6F9B63] transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-[#102015]"
                  >
                    <option value="" disabled className="text-[#94A3B8]">Select Role</option>
                    {(department ? departmentRoles[department] : []).map((r) => (
                      <option key={r} value={r} className="text-[#102015]">{r}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-[#64748B] text-[10px]">
                    ▼
                  </div>
                </div>
                {fieldErrors.role && <span className="text-[11px] font-semibold text-[#D95F5F] mt-1 ml-1">{fieldErrors.role}</span>}
              </div>

              {/* Salary */}
              <div className="flex flex-col">
                <label className="text-[12px] font-bold text-[#64748B] tracking-[0.06em] uppercase mb-2 ml-1">
                  Salary
                </label>
                <input
                  type="number"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="50000"
                  min="0"
                  className="h-[52px] px-4 rounded-xl border border-[#DDE7D5] bg-white font-medium text-[13px] text-[#102015] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#EEF7EA] focus:border-[#6F9B63] transition-all"
                />
                {fieldErrors.salary && <span className="text-[11px] font-semibold text-[#D95F5F] mt-1 ml-1">{fieldErrors.salary}</span>}
              </div>

              {/* Joining Date */}
              <div className="flex flex-col">
                <label className="text-[12px] font-bold text-[#64748B] tracking-[0.06em] uppercase mb-2 ml-1">
                  Joining Date
                </label>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    required
                    className="h-[52px] w-full px-4 rounded-xl border border-[#DDE7D5] bg-white font-medium text-[13px] text-[#102015] focus:outline-none focus:ring-2 focus:ring-[#EEF7EA] focus:border-[#6F9B63] transition-all cursor-pointer"
                  />
                </div>
                {fieldErrors.joiningDate && <span className="text-[11px] font-semibold text-[#D95F5F] mt-1 ml-1">{fieldErrors.joiningDate}</span>}
              </div>

            </div>
          </div>

          {/* Sticky Footer */}
          <div className="sticky bottom-0 p-8 border-t border-[#DDE7D5] bg-white flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-[52px] rounded-xl border border-[#B7D9A8] bg-white font-bold text-[13px] text-[#4F7F45] hover:bg-[#EEF7EA] transition-all cursor-pointer text-center outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 h-[52px] rounded-xl bg-[#4F7F45] hover:bg-[#3F6B36] font-bold text-[13px] text-white flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm disabled:opacity-75 disabled:cursor-not-allowed outline-none"
            >
              <UserPlus size={15} />
              {isLoading ? 'Adding...' : 'Add Employee'}
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}
