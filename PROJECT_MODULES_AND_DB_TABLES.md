# Project Modules and Database Tables

## 1. Authentication Module
Purpose:
- Handles administrator registrations, email OTP challenges, secure login validations via JWT signature generation, and password recovery resets.

Frontend files/pages:
- [app/src/routes/_auth/login.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_auth/login.tsx)
- [app/src/routes/_auth/signup.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_auth/signup.tsx)
- [app/src/routes/_auth/verify.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_auth/verify.tsx)
- [app/src/routes/_auth/verify-reset.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_auth/verify-reset.tsx)
- [app/src/routes/_auth/update-password.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_auth/update-password.tsx)

Backend files/APIs:
- [backend/src/routes/auth.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/routes/auth.ts)
- [backend/src/middleware/auth.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/middleware/auth.ts)
- [backend/src/schemas/auth.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/schemas/auth.ts)

Database tables used:
- `users`

Main actions:
- Add (Sign Up)
- View (Current User Profile /me)
- Edit (Update Password)
- Delete (Delete Account)

---

## 2. Employee Management Module
Purpose:
- Manages key details of the organization's staff, including names, contact info, departments, job roles, joining dates, and baseline salary packages.

Frontend files/pages:
- [app/src/routes/_dashboard/employee/index.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_dashboard/employee/index.tsx)
- [app/src/routes/_dashboard/employee/edit.$employeeId.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_dashboard/employee/edit.$employeeId.tsx)
- [app/src/routes/_dashboard/employee/viewprofile.$employeeId.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_dashboard/employee/viewprofile.$employeeId.tsx)
- [app/src/components/employee/AddEmployeeDrawer.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/employee/AddEmployeeDrawer.tsx)
- [app/src/components/employee/EmployeeCard.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/employee/EmployeeCard.tsx)
- [app/src/components/employee/EmployeeDataGrid.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/employee/EmployeeDataGrid.tsx)

Backend files/APIs:
- [backend/src/routes/employee.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/routes/employee.ts)
- [backend/src/schemas/employee.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/schemas/employee.ts)

Database tables used:
- `employees`

Main actions:
- Add (Register Employee)
- View (Search Grid / Profile Detail)
- Edit (Update details / Resignation status)
- Delete (Remove employee record)
- Search (Search by name, ID, or role)
- Filter (Filter list by Department and Status)

---

## 3. Attendance Management Module
Purpose:
- Logs daily employee presence statuses and check-in times, presenting data in a consolidated monthly grid.

Frontend files/pages:
- [app/src/routes/_dashboard/attendance/index.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_dashboard/attendance/index.tsx)
- [app/src/components/attendance/AttendanceFilters.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/attendance/AttendanceFilters.tsx)
- [app/src/components/attendance/AttendanceTable.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/attendance/AttendanceTable.tsx)
- [app/src/components/attendance/AttendanceStats.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/attendance/AttendanceStats.tsx)
- [app/src/components/attendance/EditLogsModal.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/attendance/EditLogsModal.tsx)
- [app/src/components/attendance/MarkTodayModal.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/attendance/MarkTodayModal.tsx)

Backend files/APIs:
- [backend/src/routes/attendance.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/routes/attendance.ts)

Database tables used:
- `monthly_attendance`
- `attendance` (Old legacy table, kept for reference)

Main actions:
- Add (Bulk "Mark Today" check-ins)
- View (Monthly grid spreadsheet / Profile attendance totals)
- Edit (Override cell logs / update check-in times)
- Search (Search employee attendance by name/role)
- Filter (Filter grid sheet by Department, Month, and Year)

---

## 4. Payroll & Payslip Module
Purpose:
- Processes employee payouts based on payable days worked from attendance, computes tax/Pf deductions, and exports PDF payslips.

Frontend files/pages:
- [app/src/routes/_dashboard/payroll/index.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_dashboard/payroll/index.tsx)
- [app/src/components/payroll/PayrollStats.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/payroll/PayrollStats.tsx)
- [app/src/components/payroll/PayrollTable.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/payroll/PayrollTable.tsx)
- [app/src/components/payroll/payrollPdf.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/payroll/payrollPdf.ts)

Backend files/APIs:
- [backend/src/routes/payroll.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/routes/payroll.ts)

Database tables used:
- `payroll`
- `employees`
- `monthly_attendance`

Main actions:
- Add (Calculate/Generate monthly payroll inputs)
- View (Gross dues / Employee payout columns)
- Edit (Transition payroll status: finalized / paid)
- Search (Search payout records by name)
- Filter (Filter lists by month, year, and status)

---

## 5. Document Management Module
Purpose:
- Allows building reusable document templates (e.g. Onboarding letters) with placeholder variables and generating pre-filled PDFs for employees.

Frontend files/pages:
- [app/src/routes/_dashboard/documents/index.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_dashboard/documents/index.tsx)

Backend files/APIs:
- [backend/src/routes/documents.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/routes/documents.ts)
- [backend/src/routes/templates.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/routes/templates.ts)
- [backend/src/schemas/document.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/schemas/document.ts)

Database tables used:
- `document_templates`
- `generated_documents`

Main actions:
- Add (Create document templates / fill pre-made forms)
- View (Template libraries / filled employee files list)
- Edit (Update placeholders inside draft files)
- Delete (Remove templates / delete generated files)
- Search (Search file titles / employee names)
- Filter (Filter templates by category tags)

---

## 6. Dashboard Module
Purpose:
- Summarizes organizational presence stats, payroll gross metrics, late arrival logs, and generated document activities.

Frontend files/pages:
- [app/src/routes/_dashboard/dashboard.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/routes/_dashboard/dashboard.tsx)
- [app/src/components/dashboard/StatsGrid.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/dashboard/StatsGrid.tsx)
- [app/src/components/dashboard/TodayPulse.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/dashboard/TodayPulse.tsx)
- [app/src/components/dashboard/LateEntriesTable.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/dashboard/LateEntriesTable.tsx)
- [app/src/components/dashboard/RightPanel.tsx](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/app/src/components/dashboard/RightPanel.tsx)

Backend files/APIs:
- [backend/src/routes/dashboard.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/routes/dashboard.ts)

Database tables used:
- `employees`
- `monthly_attendance`
- `payroll`
- `generated_documents`

Main actions:
- View (Read analytics grid values)

---

## 7. User Management Module
Purpose:
- Handles user administration privileges, including adding portal user accounts and changing access levels.

Frontend files/pages:
- Not found in codebase

Backend files/APIs:
- [backend/src/routes/admin.ts](file:///c:/Users/sirig/OneDrive/Desktop/Employer-Manager/employee_management/backend/src/routes/admin.ts)

Database tables used:
- `users`

Main actions:
- Add (Register portal account)
- View (List portal users)
- Edit (Update account roles: admin vs. user)
- Delete (Remove portal accounts)

---

## Summary Matrix

| Module | Purpose | DB Tables Used | Related Frontend Files | Related Backend Files |
| :--- | :--- | :--- | :--- | :--- |
| **Authentication** | Onboards portal users and signs secure JWT sessions. | `users` | `app/src/routes/_auth/*` | `backend/src/routes/auth.ts`, `backend/src/middleware/auth.ts` |
| **Employee Management** | Handles organizational profile data for staff. | `employees` | `app/src/routes/_dashboard/employee/*`, `app/src/components/employee/*` | `backend/src/routes/employee.ts` |
| **Attendance** | Logs presence states in monthly grids. | `monthly_attendance`, `attendance` | `app/src/routes/_dashboard/attendance/index.tsx`, `app/src/components/attendance/*` | `backend/src/routes/attendance.ts` |
| **Payroll & Payslips** | Computes monthly payout metrics. | `payroll`, `employees`, `monthly_attendance` | `app/src/routes/_dashboard/payroll/index.tsx`, `app/src/components/payroll/*` | `backend/src/routes/payroll.ts` |
| **Document Generator** | Compiles filled PDF templates. | `document_templates`, `generated_documents` | `app/src/routes/_dashboard/documents/index.tsx` | `backend/src/routes/documents.ts`, `backend/src/routes/templates.ts` |
| **Dashboard** | Synthesizes daily operational stats. | `employees`, `monthly_attendance`, `payroll`, `generated_documents` | `app/src/routes/_dashboard/dashboard.tsx`, `app/src/components/dashboard/*` | `backend/src/routes/dashboard.ts` |
| **User Management** | Modifies portal authorization access. | `users` | Not found in codebase | `backend/src/routes/admin.ts` |
