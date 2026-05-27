import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchTemplates,
  fetchTemplate,
  createTemplate,
  deleteTemplate,
  fetchDocuments,
  fetchDocument,
  generateDocument,
  updateDocumentDraft,
  updateDocumentStatus,
  deleteDocument
} from '../api/documents'

export const documentKeys = {
  all: ['documents-module'] as const,
  templatesAll: () => [...documentKeys.all, 'templates'] as const,
  templatesList: (category?: string, search?: string) => [...documentKeys.templatesAll(), { category, search }] as const,
  templateDetail: (id: number) => [...documentKeys.all, 'template', id] as const,
  documentsAll: () => [...documentKeys.all, 'documents'] as const,
  documentsList: (status?: string, employeeId?: number, search?: string) => [...documentKeys.documentsAll(), { status, employeeId, search }] as const,
  documentDetail: (id: number) => [...documentKeys.all, 'document', id] as const,
}

// Templates Hooks
export function useTemplates(category?: string, search?: string) {
  return useQuery({
    queryKey: documentKeys.templatesList(category, search),
    queryFn: () => fetchTemplates(category, search),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export function useTemplate(id: number, options?: any) {
  return useQuery({
    queryKey: documentKeys.templateDetail(id),
    queryFn: () => fetchTemplate(id),
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!id && !isNaN(id),
    ...options
  })
}

export function useCreateTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => createTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentKeys.templatesAll() })
    }
  })
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentKeys.templatesAll() })
    }
  })
}

// Documents Hooks
export function useDocuments(status?: string, employeeId?: number, search?: string) {
  return useQuery({
    queryKey: documentKeys.documentsList(status, employeeId, search),
    queryFn: () => fetchDocuments(status, employeeId, search),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

export function useDocument(id: number, options?: any) {
  return useQuery({
    queryKey: documentKeys.documentDetail(id),
    queryFn: () => fetchDocument(id),
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!id && !isNaN(id),
    ...options
  })
}

export function useGenerateDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => generateDocument(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentKeys.documentsAll() })
      queryClient.invalidateQueries({ queryKey: documentKeys.templatesAll() })
    }
  })
}

export function useUpdateDocumentDraft() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateDocumentDraft(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.documentsAll() })
      queryClient.invalidateQueries({ queryKey: documentKeys.documentDetail(variables.id) })
    }
  })
}

export function useUpdateDocumentStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateDocumentStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.documentsAll() })
      queryClient.invalidateQueries({ queryKey: documentKeys.documentDetail(variables.id) })
    }
  })
}

export function useDeleteDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentKeys.documentsAll() })
    }
  })
}
