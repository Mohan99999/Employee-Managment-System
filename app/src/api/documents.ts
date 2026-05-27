import { apiFetch } from './client'

export async function fetchTemplates(category?: string, search?: string) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.append('category', category)
  if (search) params.append('search', search)
  const res = await apiFetch(`/templates?${params.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch templates')
  return res.json()
}

export async function fetchTemplate(id: number) {
  const res = await apiFetch(`/templates/${id}`)
  if (!res.ok) throw new Error('Failed to fetch template')
  return res.json()
}

export async function createTemplate(data: any) {
  const res = await apiFetch('/templates', {
    method: 'POST',
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to create template')
  return res.json()
}

export async function deleteTemplate(id: number) {
  const res = await apiFetch(`/templates/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete template')
  return res.json()
}

export async function fetchDocuments(status?: string, employeeId?: number, search?: string) {
  const params = new URLSearchParams()
  if (status) params.append('status', status)
  if (employeeId) params.append('employeeId', employeeId.toString())
  if (search) params.append('search', search)
  const res = await apiFetch(`/documents?${params.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch documents')
  return res.json()
}

export async function fetchDocument(id: number) {
  const res = await apiFetch(`/documents/${id}`)
  if (!res.ok) throw new Error('Failed to fetch document')
  return res.json()
}

export async function generateDocument(data: any) {
  const res = await apiFetch('/documents', {
    method: 'POST',
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to generate document')
  return res.json()
}

export async function updateDocumentDraft(id: number, data: any) {
  const res = await apiFetch(`/documents/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to update draft document')
  return res.json()
}

export async function updateDocumentStatus(id: number, status: string) {
  const res = await apiFetch(`/documents/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
  if (!res.ok) throw new Error('Failed to update document status')
  return res.json()
}

export async function deleteDocument(id: number) {
  const res = await apiFetch(`/documents/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete document')
  return res.json()
}
