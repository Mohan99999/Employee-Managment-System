import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import auth from './routes/auth.js'
import employee from './routes/employee.js'
import admin from './routes/admin.js'
import attendance from './routes/attendance.js'
import dashboard from './routes/dashboard.js'
import payroll from './routes/payroll.js'
import templates from './routes/templates.js'
import documents from './routes/documents.js'
import self from './routes/self.js'

const app = new Hono()

// Enable logger
app.use('*', logger())

// Enable CORS for the frontend
app.use('/*', cors({
  origin: '*'

}))

// Base route
app.get('/', (c) => {
  return c.text('Hello Hono!')
})

// Mount routes
app.route('/', auth)
app.route('/employees', employee)
app.route('/admin/users', admin)
app.route('/attendance', attendance)
app.route('/dashboard', dashboard)
app.route('/payroll', payroll)
app.route('/templates', templates)
app.route('/documents', documents)
app.route('/self', self)

const port = Number(process.env.PORT) || 5000;
serve({
  fetch: app.fetch,
  port
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
