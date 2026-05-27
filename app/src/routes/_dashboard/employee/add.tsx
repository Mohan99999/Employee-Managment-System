import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useCreateEmployee } from '../../../queries/employees.queries'
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"

const departmentRoles: Record<string, string[]> = {
  'Engineering': ['Software Engineer', 'Senior Engineer', 'QA Engineer', 'DevOps Engineer'],
  'Design': ['UI/UX Designer', 'Graphic Designer', 'Product Designer'],
  'Sales': ['Sales Representative', 'Sales Manager'],
  'HR': ['HR Manager', 'Recruiter'],
  'Finance': ['Accountant', 'Finance Manager'],
};

export const Route = createFileRoute('/_dashboard/employee/add')({
  component: AddEmployeePage,
})

function AddEmployeePage() {
  const navigate = useNavigate()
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
      setFieldErrors(newFieldErrors)
      return
    }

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
      navigate({ to: '/employee', search: { department: 'All', status: 'All' } })
    } catch (err: any) {
      setError(err.message || 'Failed to add employee')
    }
  }

  const isLoading = createEmployeeMutation.isPending

  return (
    <div className="p-6">
      <Card className="max-w-2xl mx-auto border-2 border-black rounded-xl bg-white shadow-none">
        <CardHeader>
          <CardTitle className="text-2xl font-kalam font-bold">Add New Employee</CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 text-sm font-medium rounded-lg">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <label className="text-xs font-bold text-black/40 uppercase tracking-widest ml-1">Full Name</label>
                <Input
                  value={name}
                  onChange={(e: any) => setName(e.target.value)}
                  className="h-12 border border-black rounded-xl bg-white font-medium text-black focus-visible:ring-0 focus-visible:bg-gray-50 transition-all px-4"
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-black/40 uppercase tracking-widest ml-1">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e: any) => setEmail(e.target.value)}
                  className="h-12 border border-black rounded-xl bg-white font-medium text-black focus-visible:ring-0 focus-visible:bg-gray-50 transition-all px-4"
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-black/40 uppercase tracking-widest ml-1">Phone</label>
                <Input
                  value={phone}
                  onChange={(e: any) => setPhone(e.target.value)}
                  className="h-12 border border-black rounded-xl bg-white font-medium text-black focus-visible:ring-0 focus-visible:bg-gray-50 transition-all px-4"
                  placeholder="+1234567890"
                  maxLength={10}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-black/40 uppercase tracking-widest ml-1">Department</label>
                <select
                  value={department}
                  onChange={(e: any) => {
                    setDepartment(e.target.value);
                    setRole(''); // Reset role when department changes
                  }}
                  className="h-12 w-full border-2 border-black rounded-xl bg-white font-medium text-black focus:outline-none focus:bg-gray-50 transition-all px-4"
                  required
                >
                  <option value="" disabled>Select Department</option>
                  {Object.keys(departmentRoles).map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-black/40 uppercase tracking-widest ml-1">Role</label>
                <select
                  value={role}
                  onChange={(e: any) => setRole(e.target.value)}
                  className="h-12 w-full border-2 border-black rounded-xl bg-white font-medium text-black focus:outline-none focus:bg-gray-50 transition-all px-4 disabled:opacity-50"
                  required
                  disabled={!department}
                >
                  <option value="" disabled>Select Role</option>
                  {(department ? departmentRoles[department] : []).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-black/40 uppercase tracking-widest ml-1">Salary</label>
                <Input
                  type="number"
                  value={salary}
                  onChange={(e: any) => setSalary(e.target.value)}
                  className="h-12 border border-black rounded-xl bg-white font-medium text-black focus-visible:ring-0 focus-visible:bg-gray-50 transition-all px-4"
                  placeholder="50000"
                  min="0"
                />
                {fieldErrors.salary && <span className="text-[11px] font-semibold text-red-500 mt-1 ml-1">{fieldErrors.salary}</span>}
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-black/40 uppercase tracking-widest ml-1">Joining Date</label>
                <Input
                  type="date"
                  value={joiningDate}
                  onChange={(e: any) => setJoiningDate(e.target.value)}
                  className="h-12 border border-black rounded-xl bg-white font-medium text-black focus-visible:ring-0 focus-visible:bg-gray-50 transition-all px-4"
                />
                {fieldErrors.joiningDate && <span className="text-[11px] font-semibold text-red-500 mt-1 ml-1">{fieldErrors.joiningDate}</span>}
              </div>
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#E2ECE0] hover:bg-[#D0E2CF] text-[#2D5A27] border-2 border-[#C8DCBE] rounded-xl h-12 font-bold text-sm uppercase tracking-wider transition-all mt-4 active:scale-95 disabled:opacity-70"
            >
              {isLoading ? 'Adding...' : 'Add Employee'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
