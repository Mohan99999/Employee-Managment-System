import { z } from 'zod';

export const createTemplateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  category: z.enum(['onboarding', 'offboarding', 'pay', 'compliance', 'all']),
  content: z.string().min(1, 'Content body is required'),
  fieldsSchema: z.array(
    z.object({
      name: z.string().min(1, 'Variable field name is required'),
      type: z.enum(['text', 'number', 'date']),
      label: z.string().min(1, 'Display label is required'),
    })
  ).default([]),
  backgroundColor: z.string().max(100).default('bg-white'),
});

export const generateDocumentSchema = z.object({
  templateId: z.number().int().positive('Valid template ID is required'),
  employeeId: z.number().int().positive('Valid employee ID is required'),
  title: z.string().min(1, 'Document title is required').max(255),
  filledData: z.record(z.string(), z.any()),
  status: z.enum(['draft', 'finalized', 'signed']).default('draft'),
  pdfUrl: z.string().url().optional().nullable(),
});

export const updateDocumentStatusSchema = z.object({
  status: z.enum(['draft', 'finalized', 'signed']),
});
