import { Hono } from 'hono'
import { db } from '../db/index.js'
import { generatedDocuments, documentTemplates, employees } from '../db/schema.js'
import { eq, and, or, ilike, desc, sql } from 'drizzle-orm'
import { zValidator } from '@hono/zod-validator'
import { generateDocumentSchema, updateDocumentStatusSchema } from '../schemas/document.js'
import { authMiddleware } from '../middleware/auth.js'

const documents = new Hono<{ Variables: { user: any } }>()

// Apply auth middleware to all routes
documents.use('*', authMiddleware)

// 1. GET / - Get all generated documents and drafts (with filters & joins)
documents.get('/', async (c) => {
  try {
    const status = c.req.query('status')
    const employeeIdStr = c.req.query('employeeId')
    const search = c.req.query('search')

    const conditions = []

    if (status) {
      conditions.push(eq(generatedDocuments.status, status.toLowerCase()))
    }

    if (employeeIdStr) {
      const empId = parseInt(employeeIdStr)
      if (!isNaN(empId)) {
        conditions.push(eq(generatedDocuments.employeeId, empId))
      }
    }

    if (search) {
      conditions.push(
        or(
          ilike(generatedDocuments.title, `%${search}%`),
          ilike(employees.name, `%${search}%`),
          ilike(documentTemplates.title, `%${search}%`)
        )
      )
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const results = await db.select({
      id: generatedDocuments.id,
      title: generatedDocuments.title,
      templateId: generatedDocuments.templateId,
      employeeId: generatedDocuments.employeeId,
      filledData: generatedDocuments.filledData,
      status: generatedDocuments.status,
      pdfUrl: generatedDocuments.pdfUrl,
      createdById: generatedDocuments.createdById,
      createdAt: generatedDocuments.createdAt,
      updatedAt: generatedDocuments.updatedAt,
      employeeName: employees.name,
      employeeEmail: employees.email,
      employeeDepartment: employees.department,
      templateTitle: documentTemplates.title,
      templateCategory: documentTemplates.category
    })
    .from(generatedDocuments)
    .leftJoin(employees, eq(generatedDocuments.employeeId, employees.id))
    .leftJoin(documentTemplates, eq(generatedDocuments.templateId, documentTemplates.id))
    .where(whereClause)
    .orderBy(desc(generatedDocuments.createdAt))

    return c.json(results)
  } catch (error) {
    console.error('Failed to fetch documents:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 2. GET /:id - Get single document detail
documents.get('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid document ID' }, 400)
    }

    const [document] = await db.select({
      id: generatedDocuments.id,
      title: generatedDocuments.title,
      templateId: generatedDocuments.templateId,
      employeeId: generatedDocuments.employeeId,
      filledData: generatedDocuments.filledData,
      status: generatedDocuments.status,
      pdfUrl: generatedDocuments.pdfUrl,
      createdById: generatedDocuments.createdById,
      createdAt: generatedDocuments.createdAt,
      updatedAt: generatedDocuments.updatedAt,
      employeeName: employees.name,
      employeeEmail: employees.email,
      employeeDepartment: employees.department,
      templateTitle: documentTemplates.title,
      templateCategory: documentTemplates.category,
      templateContent: documentTemplates.content
    })
    .from(generatedDocuments)
    .leftJoin(employees, eq(generatedDocuments.employeeId, employees.id))
    .leftJoin(documentTemplates, eq(generatedDocuments.templateId, documentTemplates.id))
    .where(eq(generatedDocuments.id, id))
    .limit(1)

    if (!document) {
      return c.json({ success: false, message: 'Document not found' }, 404)
    }

    return c.json(document)
  } catch (error) {
    console.error('Failed to fetch document:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 3. POST / - Generate/Draft new document (increments template usageCount)
documents.post('/', zValidator('json', generateDocumentSchema), async (c) => {
  try {
    const data = c.req.valid('json')
    const user = c.get('user')
    const userId = user?.userId ? parseInt(user.userId) : null

    if (!userId) {
      return c.json({ success: false, message: 'Unauthorized' }, 401)
    }

    // Insert the generated document
    const [newDoc] = await db.insert(generatedDocuments)
      .values({
        ...data,
        createdById: userId
      })
      .returning()

    // Increment usage count of the template in the database
    await db.update(documentTemplates)
      .set({ usageCount: sql`${documentTemplates.usageCount} + 1` })
      .where(eq(documentTemplates.id, data.templateId))

    return c.json({ success: true, message: 'Document generated successfully', document: newDoc }, 201)
  } catch (error) {
    console.error('Failed to generate document:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 4. PATCH /:id - Edit filled variables of a draft document
documents.patch('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid document ID' }, 400)
    }

    const body = await c.req.json()
    const { filledData, title } = body

    if (!filledData) {
      return c.json({ success: false, message: 'Filled variables data is required' }, 400)
    }

    // Verify document is a draft before letting the user update variables
    const [existing] = await db.select().from(generatedDocuments).where(eq(generatedDocuments.id, id)).limit(1)
    if (!existing) {
      return c.json({ success: false, message: 'Document not found' }, 404)
    }
    if (existing.status !== 'draft') {
      return c.json({ success: false, message: 'Only draft documents can have their form fields updated' }, 400)
    }

    const [updatedDoc] = await db.update(generatedDocuments)
      .set({
        filledData,
        title: title || existing.title,
        updatedAt: new Date()
      })
      .where(eq(generatedDocuments.id, id))
      .returning()

    return c.json({ success: true, message: 'Draft document updated successfully', document: updatedDoc })
  } catch (error) {
    console.error('Failed to update draft document:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 5. PATCH /:id/status - Update document status (Finalize/Sign/Seal)
documents.patch('/:id/status', zValidator('json', updateDocumentStatusSchema), async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid document ID' }, 400)
    }

    const { status } = c.req.valid('json')

    const [updatedDoc] = await db.update(generatedDocuments)
      .set({
        status,
        updatedAt: new Date()
      })
      .where(eq(generatedDocuments.id, id))
      .returning()

    if (!updatedDoc) {
      return c.json({ success: false, message: 'Document not found' }, 404)
    }

    return c.json({ success: true, message: `Document status updated to ${status}`, document: updatedDoc })
  } catch (error) {
    console.error('Failed to transition document status:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 6. DELETE /:id - Delete document or draft
documents.delete('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid document ID' }, 400)
    }

    const [deletedDoc] = await db.delete(generatedDocuments)
      .where(eq(generatedDocuments.id, id))
      .returning()

    if (!deletedDoc) {
      return c.json({ success: false, message: 'Document not found' }, 404)
    }

    return c.json({ success: true, message: 'Document deleted successfully' })
  } catch (error) {
    console.error('Failed to delete document:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

export default documents
