import { Hono } from 'hono'
import { db } from '../db/index.js'
import { documentTemplates } from '../db/schema.js'
import { eq, and, ilike } from 'drizzle-orm'
import { zValidator } from '@hono/zod-validator'
import { createTemplateSchema } from '../schemas/document.js'
import { authMiddleware } from '../middleware/auth.js'

const templates = new Hono()

// Apply auth middleware to all routes
templates.use('*', authMiddleware)

// 1. GET / - Get all templates (with category and search filters)
templates.get('/', async (c) => {
  try {
    const category = c.req.query('category')
    const search = c.req.query('search')

    const conditions = []

    // If category is provided and is not 'all', filter by it
    if (category && category !== 'all') {
      conditions.push(eq(documentTemplates.category, category.toLowerCase()))
    }

    if (search) {
      conditions.push(ilike(documentTemplates.title, `%${search}%`))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const results = await db.select()
      .from(documentTemplates)
      .where(whereClause)
      .orderBy(documentTemplates.title)

    return c.json(results)
  } catch (error) {
    console.error('Failed to fetch templates:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 2. GET /:id - Get a single template
templates.get('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid template ID' }, 400)
    }

    const [template] = await db.select()
      .from(documentTemplates)
      .where(eq(documentTemplates.id, id))
      .limit(1)

    if (!template) {
      return c.json({ success: false, message: 'Template not found' }, 404)
    }

    return c.json(template)
  } catch (error) {
    console.error('Failed to fetch template:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 3. POST / - Create a new template
templates.post('/', zValidator('json', createTemplateSchema), async (c) => {
  try {
    const data = c.req.valid('json')
    const payload = c.get('jwtPayload') as any
    const userId = payload?.id ? parseInt(payload.id) : (payload?.userId ? parseInt(payload.userId) : null)

    const [newTemplate] = await db.insert(documentTemplates)
      .values({
        ...data,
        isSystem: false,
        createdBy: userId
      })
      .returning()

    return c.json({ success: true, message: 'Template created successfully', template: newTemplate }, 201)
  } catch (error) {
    console.error('Failed to create template:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 4. PUT /:id - Edit custom template
templates.put('/:id', zValidator('json', createTemplateSchema.partial()), async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid template ID' }, 400)
    }

    const data = c.req.valid('json')

    // Verify template is not system-defined
    const [existing] = await db.select().from(documentTemplates).where(eq(documentTemplates.id, id)).limit(1)
    if (!existing) {
      return c.json({ success: false, message: 'Template not found' }, 404)
    }
    if (existing.isSystem) {
      return c.json({ success: false, message: 'System templates cannot be modified' }, 403)
    }

    const [updatedTemplate] = await db.update(documentTemplates)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(documentTemplates.id, id))
      .returning()

    return c.json({ success: true, message: 'Template updated successfully', template: updatedTemplate })
  } catch (error) {
    console.error('Failed to update template:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

// 5. DELETE /:id - Delete custom template
templates.delete('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid template ID' }, 400)
    }

    // Verify template exists and is not a system template
    const [existing] = await db.select().from(documentTemplates).where(eq(documentTemplates.id, id)).limit(1)
    if (!existing) {
      return c.json({ success: false, message: 'Template not found' }, 404)
    }
    if (existing.isSystem) {
      return c.json({ success: false, message: 'System templates cannot be deleted' }, 403)
    }

    await db.delete(documentTemplates).where(eq(documentTemplates.id, id))

    return c.json({ success: true, message: 'Template deleted successfully' })
  } catch (error) {
    console.error('Failed to delete template:', error)
    return c.json({ success: false, message: 'Internal server error' }, 500)
  }
})

export default templates
