import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useEmployee, useUpdateEmployee } from '../../../queries/employees.queries'
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"
import { Skeleton } from "../../../components/ui/skeleton"
import { ChevronLeft } from 'lucide-react'
import { toast } from 'sonner'

const departmentRoles: Record<string, string[]> = {
  'Engineering': ['Software Engineer', 'Senior Engineer', 'QA Engineer', 'DevOps Engineer'],
  'Design': ['UI/UX Designer', 'Graphic Designer', 'Product Designer'],
  'Sales': ['Sales Representative', 'Sales Manager'],
  'HR': ['HR Manager', 'Recruiter'],
  'Finance': ['Accountant', 'Finance Manager'],
};

export const Route = createFileRoute('/_dashboard/employee/edit/$employeeId')({
  component: EditEmployeePage,
})

function EditEmployeePage() {
  const { employeeId } = Route.useParams()
  const navigate = useNavigate()

  const { data: employee, isLoading: isLoadingEmployee } = useEmployee(employeeId)
  const updateEmployeeMutation = useUpdateEmployee()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [department, setDepartment] = useState('')
  const [role, setRole] = useState('')
  const [salary, setSalary] = useState('')
  const [status, setStatus] = useState<'active' | 'resigned'>('active')
  const [joiningDate, setJoiningDate] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (employee) {
      setName(employee.name || '')
      setEmail(employee.email || '')
      setPhone(employee.phone || '')
      setDepartment(employee.department || '')
      setRole(employee.role || '')
      const salaryVal = employee.salary && employee.salary !== 'N/A' ? String(employee.salary).replace(/[^\d.]/g, '') : ''
      setSalary(salaryVal)
      setStatus(employee.status as any || 'active')
      setJoiningDate(employee.joiningDate || '')
    }
  }, [employee])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) return setError('Full Name is required')
    if (!email.trim()) return setError('Email Address is required')
    if (!phone.trim()) return setError('Phone Number is required')
    if (salary && parseInt(salary) < 0) return setError('Salary must be a positive number')

    try {
      await updateEmployeeMutation.mutateAsync({
        id: employeeId,
        payload: {
          name,
          email,
          phone,
          department,
          role,
          salary: salary ? parseInt(salary) : undefined,
          status,
          joiningDate: joiningDate || undefined
        }
      })
      toast.success('Employee updated successfully!')
      navigate({ to: '/employee', search: (prev: any) => prev })
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to update employee'
      setError(errorMsg)
      toast.error(errorMsg)
    }
  }

  const isLoading = updateEmployeeMutation.isPending || isLoadingEmployee

  if (isLoadingEmployee) {
    return (
      <div className="flex-1 overflow-y-auto bg-[#f2f6ee] p-8 font-outfit">
        <div className="max-w-2xl mx-auto">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="bg-white border border-[#c7ddb5] rounded-2xl p-8 shadow-sm">
            <div className="grid grid-cols-2 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className={i === 0 ? "col-span-2 space-y-2" : "space-y-2"}>
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                </div>
              ))}
            </div>
            <Skeleton className="h-12 w-full rounded-xl mt-6" />
          </div>
        </div>
      </div>
    )
  }

  const inputClasses = "h-12 border border-[#c7ddb5] rounded-xl bg-white font-semibold text-[#102015] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-4"
  const labelClasses = "text-[11px] font-bold text-[#64748B] uppercase tracking-wider ml-1 block mb-1.5"

  return (
    <div className="flex-1 overflow-y-auto bg-[#f2f6ee] p-8 font-outfit">
      <div className="max-w-2xl mx-auto">
        <Link
          to="/employee/viewprofile/$employeeId"
          params={{ employeeId }}
          className="inline-flex items-center gap-2 text-[13px] font-bold text-[#64748B] hover:text-[#102015] transition-colors mb-4"
        >
          <ChevronLeft size={16} strokeWidth={2.5} /> Back to Profile
        </Link>

        <div className="bg-white border border-[#c7ddb5] rounded-2xl p-8 shadow-sm">
          <h1 className="text-2xl font-extrabold text-[#102015] mb-6">Edit Employee</h1>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-[#D95F5F] text-sm font-semibold rounded-xl text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="col-span-1 md:col-span-2">
                <label className={labelClasses}>Full Name</label>
                <Input
                  value={name}
                  onChange={(e: any) => setName(e.target.value)}
                  className={inputClasses}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <label className={labelClasses}>Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e: any) => setEmail(e.target.value)}
                  className={inputClasses}
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div>
                <label className={labelClasses}>Phone Number</label>
                <Input
                  value={phone}
                  onChange={(e: any) => setPhone(e.target.value)}
                  className={inputClasses}
                  placeholder="+1234567890"
                  maxLength={10}
                />
              </div>
              <div>
                <label className={labelClasses}>Department</label>
                <select
                  value={department}
                  onChange={(e: any) => {
                    setDepartment(e.target.value);
                    setRole(''); // Reset role when department changes
                  }}
                  className={`${inputClasses} w-full focus:outline-none`}
                  required
                >
                  <option value="" disabled>Select Department</option>
                  {Object.keys(departmentRoles).map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClasses}>Role</label>
                <select
                  value={role}
                  onChange={(e: any) => setRole(e.target.value)}
                  className={`${inputClasses} w-full focus:outline-none disabled:bg-slate-50 disabled:text-slate-400`}
                  required
                  disabled={!department}
                >
                  <option value="" disabled>Select Role</option>
                  {(department ? departmentRoles[department] : []).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClasses}>Annual Salary (₹)</label>
                <Input
                  type="number"
                  value={salary}
                  onChange={(e: any) => setSalary(e.target.value)}
                  className={inputClasses}
                  placeholder="500000"
                  min="0"
                />
              </div>
              <div>
                <label className={labelClasses}>Employment Status</label>
                <select
                  value={status}
                  onChange={(e: any) => setStatus(e.target.value)}
                  className={`${inputClasses} w-full focus:outline-none`}
                  required
                >
                  <option value="active">Active</option>
                  <option value="resigned">Resigned</option>
                </select>
              </div>
              <div className="col-span-1 md:col-span-2">
                <label className={labelClasses}>Joining Date</label>
                <Input
                  type="date"
                  value={joiningDate}
                  onChange={(e: any) => setJoiningDate(e.target.value)}
                  className={inputClasses}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl h-12 font-bold text-[15px] shadow-sm transition-all mt-4 cursor-pointer"
            >
              {updateEmployeeMutation.isPending ? 'Updating Profile...' : 'Save Changes'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
