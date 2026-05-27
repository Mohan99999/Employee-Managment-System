export interface LateEntry {
  id: string
  name: string
  avatar: string
  color: string
  department: string
  time: string
  status: string
  reason: string
}

export interface Activity {
  id: string
  time: string
  text: string
  detail?: string
}

export interface PayrollInfo {
  title: string
  subtitle: string
  progress: number
  dueDate: string
}

export interface DashboardStats {
  totalEmployees: { value: number; trend: string }
  presentToday: { value: number; sub: string }
  onLeave: { value: number; sub: string }
  payrollDue: { value: string; sub: string }
  payroll: PayrollInfo
}

export interface EmployeeActivity {
  date: string
  text: string
}

export interface Employee {
  id: string
  employeeId: string
  name: string
  avatar: string
  color: string
  role: string
  department: string
  salary: string
  status: 'Active' | 'On Leave' | 'Resigned'
  joined: string
  email: string
  phone: string
  manager: string
  reports: number
  attendance: number
  leavesTaken: number
  totalLeaves: number
  compensation: {
    basic: string
    hra: string
    allowances: string
  }
  recentActivity: EmployeeActivity[]
}

export const lateEntries: LateEntry[] = [
  { id: '1', name: 'Ravi Mehta', avatar: 'RM', color: '#FFF176', department: 'ENGINEERING', time: '10:42 AM', status: '+1h 12m', reason: 'Traffic congestion' },
  { id: '2', name: 'Sana Khan', avatar: 'SK', color: '#81D4FA', department: 'DESIGN', time: '10:18 AM', status: '+48m', reason: 'Medical appointment' },
  { id: '3', name: 'Jay Patel', avatar: 'JP', color: '#A5D6A7', department: 'SALES', time: '09:55 AM', status: '+25m', reason: 'Client call' },
  { id: '4', name: 'Neha Verma', avatar: 'NV', color: '#FFB7B2', department: 'HR', time: '09:48 AM', status: '+18m', reason: 'Metro delay' },
]

export const activities: Activity[] = [
  { id: '1', time: '9:42', text: 'Offer letter sent to', detail: 'Priya N.' },
  { id: '2', time: '9:14', text: 'Profile updated', detail: 'Ravi M. salary' },
  { id: '3', time: '8:30', text: 'Leave approved 3 days', detail: 'Sana K.' },
  { id: '4', time: 'Yesterday', text: 'September payslips', detail: '47 generated' },
]

export const stats: DashboardStats = {
  totalEmployees: { value: 47, trend: '↑ 2 this month' },
  presentToday: { value: 38, sub: '81% · 4 late' },
  onLeave: { value: 5, sub: '2 sick · 3 PTO' },
  payrollDue: { value: '₹4.2L', sub: 'in 6 days' },
  payroll: {
    title: 'Payroll · October',
    subtitle: '47 slips · ₹4,21,800 gross',
    progress: 75,
    dueDate: 'Run by Oct 30 · 6 days left'
  }
}

export const employees: Employee[] = [
  {
    id: '1',
    employeeId: 'E-014',
    name: 'Ravi Mehta',
    avatar: 'RM',
    color: '#FFF176',
    role: 'Senior Engineer',
    department: 'Engineering',
    salary: '₹95,000',
    status: 'Active',
    joined: '14 Mar 2022',
    email: 'ravi@company.co',
    phone: '+91 98xxx xx412',
    manager: 'Aisha K.',
    reports: 3,
    attendance: 96,
    leavesTaken: 4,
    totalLeaves: 18,
    compensation: {
      basic: '₹57,000',
      hra: '₹22,800',
      allowances: '₹15,200'
    },
    recentActivity: [
      { date: 'Oct 1', text: 'Sept payslip generated' },
      { date: 'Oct 14', text: 'Marked late entry (+1h 12m)' },
      { date: 'Oct 7', text: 'Leave taken: 1 day sick' }
    ]
  },
  {
    id: '2',
    employeeId: 'E-022',
    name: 'Sana Khan',
    avatar: 'SK',
    color: '#81D4FA',
    role: 'Product Designer',
    department: 'Design',
    salary: '₹78,000',
    status: 'Active',
    joined: '02 Jul 2023',
    email: 'sana@company.co',
    phone: '+91 98xxx xx789',
    manager: 'Aisha K.',
    reports: 0,
    attendance: 94,
    leavesTaken: 2,
    totalLeaves: 18,
    compensation: {
      basic: '₹46,800',
      hra: '₹18,720',
      allowances: '₹12,480'
    },
    recentActivity: [
      { date: 'Oct 5', text: 'Profile updated: Portfolio link added' },
      { date: 'Oct 12', text: 'Participated in Design Sprint' }
    ]
  },
  {
    id: '3',
    employeeId: 'E-007',
    name: 'Jay Patel',
    avatar: 'JP',
    color: '#A5D6A7',
    role: 'Sales Lead',
    department: 'Sales',
    salary: '₹82,000',
    status: 'On Leave',
    joined: '10 Jan 2021',
    email: 'jay@company.co',
    phone: '+91 98xxx xx123',
    manager: 'Vikram S.',
    reports: 5,
    attendance: 88,
    leavesTaken: 12,
    totalLeaves: 18,
    compensation: {
      basic: '₹49,200',
      hra: '₹19,680',
      allowances: '₹13,120'
    },
    recentActivity: [
      { date: 'Oct 10', text: 'Leave request approved: 5 days' },
      { date: 'Oct 1', text: 'Sept sales targets met (105%)' }
    ]
  },
  {
    id: '4',
    employeeId: 'E-031',
    name: 'Neha Verma',
    avatar: 'NV',
    color: '#FFB7B2',
    role: 'HR Manager',
    department: 'HR',
    salary: '₹88,000',
    status: 'Active',
    joined: '22 Sep 2022',
    email: 'neha@company.co',
    phone: '+91 98xxx xx555',
    manager: 'Meera R.',
    reports: 2,
    attendance: 98,
    leavesTaken: 3,
    totalLeaves: 18,
    compensation: {
      basic: '₹52,800',
      hra: '₹21,120',
      allowances: '₹14,080'
    },
    recentActivity: [
      { date: 'Oct 15', text: 'Conducted quarterly review' },
      { date: 'Oct 2', text: 'Onboarded 3 new hires' }
    ]
  },
  {
    id: '5',
    employeeId: 'E-019',
    name: 'Dev Anand',
    avatar: 'DA',
    color: '#FFCCBC',
    role: 'Junior Engineer',
    department: 'Engineering',
    salary: '₹52,000',
    status: 'Active',
    joined: '12 Apr 2024',
    email: 'dev@company.co',
    phone: '+91 98xxx xx900',
    manager: 'Ravi Mehta',
    reports: 0,
    attendance: 92,
    leavesTaken: 1,
    totalLeaves: 18,
    compensation: {
      basic: '₹31,200',
      hra: '₹12,480',
      allowances: '₹8,320'
    },
    recentActivity: [
      { date: 'Oct 12', text: 'Merged first feature PR' },
      { date: 'Oct 1', text: 'Completed onboarding' }
    ]
  },
  {
    id: '6',
    employeeId: 'E-005',
    name: 'Priya Singh',
    avatar: 'PS',
    color: '#F48FB1',
    role: 'Finance Lead',
    department: 'Finance',
    salary: '₹92,000',
    status: 'Active',
    joined: '15 Nov 2020',
    email: 'priya@company.co',
    phone: '+91 98xxx xx444',
    manager: 'Vikram S.',
    reports: 4,
    attendance: 99,
    leavesTaken: 5,
    totalLeaves: 24,
    compensation: {
      basic: '₹55,200',
      hra: '₹22,080',
      allowances: '₹14,720'
    },
    recentActivity: [
      { date: 'Oct 14', text: 'Q3 audit completed' },
      { date: 'Oct 1', text: 'Payroll finalized for Sept' }
    ]
  },
  {
    id: '7',
    employeeId: 'E-028',
    name: 'Karan Gupta',
    avatar: 'KG',
    color: '#90CAF9',
    role: 'Marketing Exec',
    department: 'Marketing',
    salary: '₹62,000',
    status: 'Resigned',
    joined: '05 Aug 2023',
    email: 'karan@company.co',
    phone: '+91 98xxx xx777',
    manager: 'Sana Khan',
    reports: 0,
    attendance: 85,
    leavesTaken: 10,
    totalLeaves: 18,
    compensation: {
      basic: '₹37,200',
      hra: '₹14,880',
      allowances: '₹9,920'
    },
    recentActivity: [
      { date: 'Oct 10', text: 'Resignation accepted' },
      { date: 'Oct 1', text: 'Handover initiated' }
    ]
  },
  {
    id: '8',
    employeeId: 'E-012',
    name: 'Maya Iyer',
    avatar: 'MI',
    color: '#C5E1A5',
    role: 'QA Engineer',
    department: 'Engineering',
    salary: '₹68,000',
    status: 'Active',
    joined: '18 Feb 2023',
    email: 'maya@company.co',
    phone: '+91 98xxx xx333',
    manager: 'Ravi Mehta',
    reports: 0,
    attendance: 95,
    leavesTaken: 6,
    totalLeaves: 18,
    compensation: {
      basic: '₹40,800',
      hra: '₹16,320',
      allowances: '₹10,880'
    },
    recentActivity: [
      { date: 'Oct 15', text: 'Regression testing completed' },
      { date: 'Oct 8', text: 'Bug bash organized' }
    ]
  },
]
