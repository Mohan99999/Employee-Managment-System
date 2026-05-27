import { createFileRoute } from '@tanstack/react-router'
import { useState, useRef } from 'react'
import {
  useTemplates,
  useDocuments,
  useGenerateDocument,
  useUpdateDocumentDraft,
  useUpdateDocumentStatus,
  useDeleteDocument
} from '../../../queries/documents.queries'
import { useEmployees } from '../../../queries/employees.queries'
import { Button } from '../../../components/ui/button'
import { generateLetterPdf } from '../../../components/payroll/payrollPdf'
import {
  Upload,
  Plus,
  FileText,
  ArrowLeft,
  Download,
  Mail,
  Save,
  Trash2,
  Clock,
  Users,
  Search,
  Eye,
  Star
} from 'lucide-react'
import { Skeleton, TableSkeleton } from '../../../components/ui/skeleton'
import { cn } from '../../../lib/utils'

export const Route = createFileRoute('/_dashboard/documents/')({
  component: DocumentsPage,
  validateSearch: (search: Record<string, unknown>) => {
    return {
      search: (search.search as string) || '',
      category: (search.category as string) || 'all',
      tab: (search.tab as 'templates' | 'generated' | 'drafts') || 'templates',
    }
  },
})

function DocumentsPage() {
  const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null
  const loggedInUser = userStr ? JSON.parse(userStr) : null
  const adminName = loggedInUser?.name || 'Aisha K.'
  
  // Dynamic Navigation & Search query parameters from the URL
  const { search: searchQuery = '', category: selectedCategory = 'all', tab: activeTab = 'templates' } = Route.useSearch()
  const navigate = Route.useNavigate()

  const setSearchQuery = (val: string) => {
    navigate({
      search: (prev) => ({ ...prev, search: val || '' }),
    })
  }

  const setSelectedCategory = (cat: string) => {
    navigate({
      search: (prev) => ({ ...prev, category: cat || 'all' }),
    })
  }

  const setActiveTab = (tab: 'templates' | 'generated' | 'drafts') => {
    navigate({
      search: (prev) => ({ ...prev, tab: tab || undefined }),
    })
  }

  // Wizard States
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null)
  const [selectedDraft, setSelectedDraft] = useState<any | null>(null)
  const [wizardMode, setWizardMode] = useState<'preview' | 'generate'>('preview')
  const [variables, setVariables] = useState<Record<string, string>>({})
  const [selectedEmp, setSelectedEmp] = useState<any | null>(null)
  const [empSearch, setEmpSearch] = useState('')
  const [showEmpDropdown, setShowEmpDropdown] = useState(false)
  const [docTitle, setDocTitle] = useState('')

  // React Queries & Mutations - optimized to single network requests
  const { data: allTemplates = [], isLoading: templatesLoading } = useTemplates(undefined, undefined)
  const { data: allDocs = [], isLoading: docsLoading } = useDocuments(undefined, undefined, undefined)
  const employeesQuery = useEmployees({ search: empSearch, limit: 5 })
  const employeesData = (employeesQuery.data || { employees: [] }) as any

  // Client-side local filtering for instantaneous UX and zero redundant network traffic
  const templates = allTemplates.filter((template: any) => {
    const matchesCategory = selectedCategory === 'all' || template.category?.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = !searchQuery ||
      template.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.content?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  })

  const documents = allDocs.filter((doc: any) => {
    const matchesStatus = doc.status === (activeTab === 'drafts' ? 'draft' : 'finalized');
    const matchesSearch = !searchQuery ||
      doc.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.employeeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.templateTitle?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  })

  // Local helper variables for dynamic counts without network overhead
  const allFinalizedDocs = allDocs.filter((d: any) => d.status === 'finalized')
  const allDraftDocs = allDocs.filter((d: any) => d.status === 'draft')

  const generateMutation = useGenerateDocument()
  const updateDraftMutation = useUpdateDocumentDraft()
  const updateStatusMutation = useUpdateDocumentStatus()
  const deleteDocMutation = useDeleteDocument()

  const previewRef = useRef<HTMLDivElement>(null)

  const handleOpenWizard = (template: any, mode: 'preview' | 'generate') => {
    setWizardMode(mode)
    setSelectedTemplate(template)
    setSelectedDraft(null)
    setSelectedEmp(null)
    setEmpSearch('')
    setDocTitle(`${template.title} - Draft`)

    // Pre-populate fields schema defaults
    const initialVars: Record<string, string> = {
      company: 'Acme Co.',
      manager: adminName
    }
    template.fieldsSchema?.forEach((field: any) => {
      if (!initialVars[field.name]) {
        initialVars[field.name] = ''
      }
    })
    setVariables(initialVars)
  }

  const handleOpenDraftWizard = (doc: any) => {
    setWizardMode('generate')
    setSelectedDraft(doc)

    // Lookup the template in allTemplates to get its full content and fieldsSchema
    const matchedTemplate = allTemplates.find((t: any) => t.id === doc.templateId)

    setSelectedTemplate(matchedTemplate || {
      id: doc.templateId,
      title: doc.templateTitle || doc.title,
      content: doc.templateContent || '',
      fieldsSchema: doc.templateFieldsSchema || [
        { name: 'employee_name', type: 'text', label: 'Employee Name' },
        { name: 'role', type: 'text', label: 'Role' },
        { name: 'salary', type: 'text', label: 'Salary' },
        { name: 'start_date', type: 'date', label: 'Start Date' },
        { name: 'manager', type: 'text', label: 'Manager' },
        { name: 'company', type: 'text', label: 'Company' }
      ]
    })
    setDocTitle(doc.title)
    setVariables(doc.filledData || {})
    setSelectedEmp({ id: doc.employeeId, name: doc.employeeName })
    setEmpSearch(doc.employeeName || '')
  }

  const handleSelectEmployee = (emp: any) => {
    setSelectedEmp(emp)
    setEmpSearch(emp.name)
    setShowEmpDropdown(false)
    setVariables(prev => ({
      ...prev,
      employee_name: emp.name,
      role: emp.role || prev.role || '',
      salary: emp.salary || prev.salary || ''
    }))
  }

  const handleSaveDraft = async () => {
    if (!selectedTemplate) return
    if (!selectedEmp) {
      alert('Please select an employee before saving the draft!')
      return
    }

    try {
      if (selectedDraft) {
        await updateDraftMutation.mutateAsync({
          id: selectedDraft.id,
          data: {
            filledData: variables,
            title: docTitle
          }
        })
      } else {
        await generateMutation.mutateAsync({
          templateId: selectedTemplate.id,
          employeeId: parseInt(selectedEmp.id),
          title: docTitle,
          filledData: variables,
          status: 'draft'
        })
      }
      setSelectedTemplate(null)
      setSelectedDraft(null)
      setActiveTab('drafts')
    } catch (err) {
      console.error(err)
      alert('Failed to save draft.')
    }
  }

  const handleFinalizeAndEmail = async () => {
    if (!selectedTemplate || !selectedEmp) return

    try {
      if (selectedDraft) {
        await updateDraftMutation.mutateAsync({
          id: selectedDraft.id,
          data: { filledData: variables, title: docTitle }
        })
        await updateStatusMutation.mutateAsync({
          id: selectedDraft.id,
          status: 'finalized'
        })
      } else {
        await generateMutation.mutateAsync({
          templateId: selectedTemplate.id,
          employeeId: parseInt(selectedEmp.id),
          title: docTitle,
          filledData: variables,
          status: 'finalized'
        })
      }
      setSelectedTemplate(null)
      setSelectedDraft(null)
      setActiveTab('generated')
    } catch (err) {
      console.error(err)
      alert('Failed to dispatch document.')
    }
  }

  const compileTemplateText = (content: string, vars: Record<string, string>) => {
    if (!content) return ''
    const regex = /\{\{([^}]+)\}\}/g
    return content.replace(regex, (_, varName) => {
      const key = varName.trim()
      return vars[key] || `{{${key}}}`
    })
  }

  const handleDownloadPDF = () => {
    if (!selectedTemplate) return

    const substitutedText = compileTemplateText(selectedTemplate.content || '', variables)
    const pdfDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

    const pdf = generateLetterPdf({
      title: docTitle,
      content: substitutedText,
      date: pdfDate,
      company: variables.company || 'Acme Co.',
      manager: variables.manager || adminName,
      managerTitle: 'Head of People'
    })

    pdf.save(`${docTitle.replace(/\s+/g, '_')}.pdf`)
  }

  const handleDirectDownloadPDF = (doc: any) => {
    const matchedTemplate = allTemplates.find((t: any) => t.id === doc.templateId)
    const contentTemplate = matchedTemplate?.content || doc.templateContent || ''

    const substitutedText = compileTemplateText(contentTemplate, doc.filledData || {})
    const pdfDate = new Date(doc.updatedAt || doc.createdAt || new Date()).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })

    const pdf = generateLetterPdf({
      title: doc.title,
      content: substitutedText,
      date: pdfDate,
      company: doc.filledData?.company || 'Acme Co.',
      manager: doc.filledData?.manager || adminName,
      managerTitle: 'Head of People'
    })

    pdf.save(`${doc.title.replace(/\s+/g, '_')}.pdf`)
  }

  const handleDeleteDocument = async (id: number) => {
    if (!confirm('Are you sure you want to delete this document?')) return
    try {
      await deleteDocMutation.mutateAsync(id)
    } catch (err) {
      console.error(err)
      alert('Failed to delete document.')
    }
  }

  const renderLiveText = () => {
    if (!selectedTemplate) return null
    const content = selectedTemplate.content || ''
    const regex = /\{\{([^}]+)\}\}/g
    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match

    while ((match = regex.exec(content)) !== null) {
      const varName = match[1].trim()
      const matchIndex = match.index

      if (matchIndex > lastIndex) {
        parts.push(content.substring(lastIndex, matchIndex))
      }

      const val = variables[varName]
      if (val) {
        parts.push(
          <span key={matchIndex} className="font-bold text-[#658354] bg-[#ddead1] px-1.5 py-0.5 rounded mx-0.5">
            {val}
          </span>
        )
      } else {
        parts.push(
          <span key={matchIndex} className="bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded mx-0.5 font-mono text-[11px] font-bold animate-pulse">
            {`{{${varName}}}`}
          </span>
        )
      }

      lastIndex = regex.lastIndex
    }

    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex))
    }

    return <div className="whitespace-pre-wrap leading-relaxed text-[#102015]/80">{parts}</div>
  }

  if (selectedTemplate) {
    return (
      <main className="flex-1 flex flex-col p-4 gap-4 overflow-y-auto bg-[#f2f6ee] font-outfit text-[#102015]">
        {/* Back navigation */}
        <div className="flex items-center gap-3 mb-2 select-none">
          <Button
            variant="ghost"
            size="icon"
            className="w-10 h-10 border border-[#c7ddb5] rounded-xl bg-white shadow-sm hover:bg-[#ddead1] text-[#658354] transition-colors shrink-0"
            onClick={() => {
              setSelectedTemplate(null)
              setSelectedDraft(null)
            }}
          >
            <ArrowLeft size={16} strokeWidth={2.5} />
          </Button>
          <div>
            <span className="text-[11px] tracking-wider uppercase font-bold text-[#64748B] mb-0.5 block">Documents / Wizard</span>
            <h1 className="text-2xl font-bold text-[#102015] tracking-tight -mt-1">
              {wizardMode === 'preview' ? 'Preview Template' : (selectedDraft ? 'Edit Draft' : 'Generate Document')}
            </h1>
          </div>
        </div>

        {/* Wizard Split View */}
        <div className={cn(
          "flex-1 grid gap-6 items-start",
          wizardMode === 'preview' ? 'grid-cols-1 max-w-4xl mx-auto w-full' : 'grid-cols-1 xl:grid-cols-[55fr_45fr]'
        )}>
          {/* Left Card: Dynamic Live Preview */}
          <div className="flex flex-col gap-3 w-full animate-in fade-in duration-300">
            <h3 className="text-lg font-bold text-[#102015] flex items-center gap-2">
              Preview · <span className="text-[#658354] bg-[#ddead1] px-2 py-0.5 rounded-lg text-sm">{selectedTemplate.title}</span>
            </h3>

            <div
              id="preview-pane"
              ref={previewRef}
              className="border border-[#c7ddb5] rounded-2xl p-10 bg-white shadow-sm relative min-h-[580px] flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="flex justify-between items-start mb-8 border-b border-[#c7ddb5]/60 pb-5">
                  <div>
                    <h2 className="font-bold text-[13px] uppercase tracking-widest text-[#64748B]">ACME CO.</h2>
                    <span className="text-[11px] text-[#64748B] font-semibold mt-1 block">
                      Date: {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <FileText className="text-[#c7ddb5]" size={36} strokeWidth={1.5} />
                </div>

                {/* Substituted Template Text */}
                <div className="text-[14px] px-2 py-2">
                  {renderLiveText()}
                </div>
              </div>

              {/* Signature Footer */}
              <div className="border-t border-[#c7ddb5]/60 pt-6 mt-12 flex flex-col items-start gap-1">
                <span className="text-[#64748B] text-[13px] font-medium">Warmly,</span>
                <span className="text-xl font-bold text-[#102015]">{variables.manager || adminName}</span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#64748B]">Head of People</span>
              </div>
            </div>
          </div>

          {/* Right Box: Input Parameters Form */}
          {wizardMode === 'generate' && (
            <div className="flex flex-col gap-3 animate-in slide-in-from-right duration-300">
              <h3 className="text-lg font-bold text-[#102015]">Fill & Generate</h3>

              <div className="border border-[#c7ddb5] rounded-2xl p-7 bg-white shadow-sm flex flex-col gap-6">
                {/* Document Title Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#64748B] tracking-wider uppercase">Document Record Title</label>
                  <input
                    type="text"
                    className="border border-[#c7ddb5] rounded-xl bg-white h-11 px-4 text-[13px] font-semibold outline-none focus:border-[#658354] focus:ring-1 focus:ring-[#658354] transition-all"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g. Offer letter - John Doe"
                  />
                </div>

                {/* Autocomplete Employee Selector */}
                <div className="flex flex-col relative gap-1.5">
                  <label className="text-[11px] font-bold text-[#64748B] tracking-wider uppercase">Employee Lookup</label>
                  <input
                    type="text"
                    className="border border-[#c7ddb5] rounded-xl bg-white h-11 px-4 text-[13px] font-semibold outline-none focus:border-[#658354] focus:ring-1 focus:ring-[#658354] transition-all"
                    placeholder="Type name to search active list..."
                    value={empSearch}
                    onChange={(e) => {
                      setEmpSearch(e.target.value)
                      setShowEmpDropdown(true)
                    }}
                    onFocus={() => setShowEmpDropdown(true)}
                  />

                  {showEmpDropdown && empSearch && employeesData?.employees && (
                    <ul className="absolute top-[105%] left-0 right-0 border border-[#c7ddb5] bg-white rounded-xl shadow-lg max-h-52 overflow-y-auto z-30">
                      {employeesData.employees.map((emp: any) => (
                        <li
                          key={emp.id}
                          className="px-4 py-2.5 hover:bg-[#ddead1]/60 cursor-pointer font-bold text-[12px] text-[#102015] transition-colors flex justify-between items-center"
                          onClick={() => handleSelectEmployee(emp)}
                        >
                          <span>{emp.name}</span>
                          <span className="text-[#64748B] uppercase font-semibold text-[10px]">{emp.role}</span>
                        </li>
                      ))}
                      {employeesData.employees.length === 0 && (
                        <li className="px-4 py-3 text-[#64748B] font-medium text-[12px]">No active employees found.</li>
                      )}
                    </ul>
                  )}
                </div>

                <div className="border-t border-[#c7ddb5]/60 my-1" />

                {/* Dynamic form fields mapped from fieldsSchema */}
                <div className="flex flex-col gap-4">
                  {selectedTemplate.fieldsSchema?.map((field: any) => {
                    if (field.name === 'employee_name') return null

                    return (
                      <div key={field.name} className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-[#64748B] tracking-wider uppercase">
                          {field.label}
                        </label>
                        <input
                          type={field.type === 'date' ? 'date' : 'text'}
                          className="border border-[#c7ddb5] rounded-xl bg-white h-11 px-4 text-[13px] font-semibold outline-none focus:border-[#658354] focus:ring-1 focus:ring-[#658354] transition-all"
                          value={variables[field.name] || ''}
                          onChange={(e) => setVariables({ ...variables, [field.name]: e.target.value })}
                          placeholder={`Enter ${field.label.toLowerCase()}...`}
                        />
                      </div>
                    )
                  })}
                </div>

                {/* Lower Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                  <Button
                    onClick={handleDownloadPDF}
                    className="flex-1 border border-[#c7ddb5] rounded-xl h-11 bg-white text-[#658354] font-bold text-[13px] hover:bg-[#ddead1] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Download size={14} strokeWidth={2.5} /> Download PDF
                  </Button>

                  <Button
                    onClick={handleFinalizeAndEmail}
                    className="flex-1 bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl h-11 font-bold text-[13px] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Mail size={14} strokeWidth={2.5} /> Finalize & Email
                  </Button>
                </div>

                <Button
                  onClick={handleSaveDraft}
                  className="w-full border border-[#c7ddb5] rounded-xl h-11 bg-slate-50 text-[#64748B] font-bold text-[13px] hover:bg-slate-100 hover:text-[#102015] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Save size={14} strokeWidth={2.5} /> Save as Draft
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 flex flex-col p-4 gap-4 overflow-y-auto bg-[#f2f6ee] font-outfit text-[#102015]">
      {/* Sticky Header Container */}
      <div className="sticky top-0 z-30 bg-[#f2f6ee] pt-2 pb-2 -mt-8 -mx-8 px-8 shadow-[0_4px_10px_-10px_rgba(0,0,0,0.1)]">
        {/* Tabs list & Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-[#c7ddb5] mb-4 pb-0 shrink-0 select-none">
        
        {/* Tabs */}
        <div className="flex gap-6">
          <button
            onClick={() => { setActiveTab('templates'); setSearchQuery(''); }}
            className={cn(
              "pb-3 font-bold text-[13px] transition-all cursor-pointer relative flex items-center gap-2",
              activeTab === 'templates' ? "text-[#658354]" : "text-[#64748B] hover:text-[#102015]"
            )}
          >
            Templates <span className="text-[10px] bg-[#ddead1] text-[#658354] px-1.5 py-0.5 rounded-full">{allTemplates.length}</span>
            {activeTab === 'templates' && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#658354] rounded-t-full" />}
          </button>

          <button
            onClick={() => { setActiveTab('generated'); setSearchQuery(''); }}
            className={cn(
              "pb-3 font-bold text-[13px] transition-all cursor-pointer relative flex items-center gap-2",
              activeTab === 'generated' ? "text-[#658354]" : "text-[#64748B] hover:text-[#102015]"
            )}
          >
            Generated <span className="text-[10px] bg-[#ddead1] text-[#658354] px-1.5 py-0.5 rounded-full">{allFinalizedDocs.length}</span>
            {activeTab === 'generated' && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#658354] rounded-t-full" />}
          </button>

          <button
            onClick={() => { setActiveTab('drafts'); setSearchQuery(''); }}
            className={cn(
              "pb-3 font-bold text-[13px] transition-all cursor-pointer relative flex items-center gap-2",
              activeTab === 'drafts' ? "text-[#658354]" : "text-[#64748B] hover:text-[#102015]"
            )}
          >
            Drafts <span className="text-[10px] bg-[#ddead1] text-[#658354] px-1.5 py-0.5 rounded-full">{allDraftDocs.length}</span>
            {activeTab === 'drafts' && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#658354] rounded-t-full" />}
          </button>
        </div>

        {/* Action Header Buttons */}
        <div className="flex items-center gap-3 pb-2.5">
          <Button
            className="border border-[#c7ddb5] rounded-xl px-4 h-9 bg-white text-[#658354] font-bold hover:bg-[#ddead1] transition-all flex items-center gap-2 cursor-pointer text-[12px] shadow-sm"
            onClick={() => alert('Feature coming soon: Drag and drop custom PDF templates!')}
          >
            <Upload size={14} strokeWidth={2.5} /> Upload template
          </Button>

          <Button
            className="bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl px-4 h-9 font-bold text-[12px] transition-all flex items-center gap-2 cursor-pointer shadow-sm"
            onClick={() => alert('Feature coming soon: Visual template editor!')}
          >
            <Plus size={14} strokeWidth={2.5} fill="white" /> New from blank
          </Button>
        </div>
      </div>

      {/* Filter and search utilities */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2 shrink-0 select-none">
        {/* Templates category pills */}
        {activeTab === 'templates' ? (
          <div className="flex flex-wrap gap-2">
            {['all', 'onboarding', 'offboarding', 'pay', 'compliance'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "border border-[#c7ddb5] rounded-full px-4 h-8 text-[11px] font-bold transition-all cursor-pointer uppercase flex items-center",
                  selectedCategory === cat
                    ? 'bg-[#ddead1] text-[#658354] border-[#658354]/20'
                    : 'bg-white text-[#64748B] hover:bg-[#ddead1]/50 shadow-sm'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
            <Clock size={14} strokeWidth={2.5} /> showing {activeTab} files
          </div>
        )}

        <div className="w-full md:w-[320px] relative h-10 shadow-sm rounded-xl border border-[#c7ddb5] bg-white flex items-center px-3.5">
          <Search className="text-[#64748B] mr-2" size={14} strokeWidth={2.5} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={activeTab === 'templates' ? 'Search templates...' : 'Search documents...'}
            className="bg-transparent border-0 outline-none text-[12px] font-semibold text-[#102015] placeholder-[#64748B] w-full"
          />
        </div>
      </div>
      </div>

      {/* Main Grid Content */}
      {templatesLoading || docsLoading ? (
        activeTab === 'templates' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-[300px] w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <TableSkeleton columns={5} rows={6} className="mt-2" />
        )
      ) : activeTab === 'templates' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {templates.map((template: any) => {
            
            // Map Tailwind pastel backgrounds cleanly to the theme
            let themeBg = 'bg-[#FDFDFD]'
            
            if (template.category === 'onboarding') {
              themeBg = 'bg-[#FFF7ED]' // Orange tint
            } else if (template.category === 'pay') {
              themeBg = 'bg-[#FEFCE8]' // Yellow tint
            } else if (template.category === 'offboarding') {
              themeBg = 'bg-[#EFF6FF]' // Blue tint
            } else if (template.category === 'compliance') {
              themeBg = 'bg-[#FDF2F8]' // Pink tint
            }

            return (
              <div
                key={template.id}
                className="border border-[#c7ddb5] rounded-2xl p-5 bg-white shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow select-none group"
              >
                <div>
                  <div className={cn(
                    "border border-[#c7ddb5]/60 rounded-xl p-4 flex flex-col h-[150px] justify-between overflow-hidden relative mb-4 transition-transform group-hover:scale-[1.02]",
                    themeBg
                  )}>
                    {/* Star icon top right */}
                    <div className="absolute top-3 right-3 w-6 h-6 bg-white border border-[#c7ddb5] rounded shadow-sm flex items-center justify-center text-[#64748B]">
                      <Star size={12} strokeWidth={2.5} />
                    </div>

                    {/* Watermark */}
                    <div className="absolute -bottom-4 -right-1 text-[72px] font-extrabold text-black/[0.04] select-none leading-none tracking-tighter">
                      {template.title.substring(0, 3).toUpperCase()}
                    </div>
                    
                    <div className="pr-8 relative z-10">
                      <h3 className="font-extrabold text-[10px] tracking-widest uppercase text-black/40 mb-1">{template.title}</h3>
                      <span className="text-[9px] text-black/30 font-bold font-mono tracking-wide">EmberHR · 2026</span>
                    </div>

                    <div className="flex flex-col gap-1.5 my-2 opacity-40 relative z-10">
                      <div className="h-1 bg-black/20 rounded-full w-full" />
                      <div className="h-1 bg-black/20 rounded-full w-5/6" />
                      <div className="h-1 bg-black/20 rounded-full w-11/12" />
                      <div className="h-1 bg-black/20 rounded-full w-3/4" />
                    </div>
                  </div>

                  <h2 className="font-outfit text-[17px] leading-tight font-bold text-[#102015] mb-2">{template.title}</h2>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-2">
                    <span className="text-[#64748B]">{template.category}</span>
                    <span className="text-[#c7ddb5]">|</span>
                    <span>Used <span className="text-[#102015]">{template.usageCount || 0}x</span></span>
                  </div>
                </div>

                <div className="flex gap-2.5 mt-5">
                  <Button
                    onClick={() => handleOpenWizard(template, 'preview')}
                    className="flex-[4] border border-[#c7ddb5] rounded-xl h-9 bg-white text-[#658354] font-bold text-[12px] hover:bg-[#ddead1] transition-all cursor-pointer shadow-sm"
                  >
                    <Eye size={12} strokeWidth={2.5} className="mr-1.5" /> Preview
                  </Button>

                  <Button
                    onClick={() => handleOpenWizard(template, 'generate')}
                    className="flex-[6] bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl h-9 font-bold text-[12px] shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                     Use template →
                  </Button>
                </div>
              </div>
            )
          })}

          {templates.length === 0 && (
            <div className="col-span-full border border-dashed border-[#c7ddb5] rounded-2xl py-20 bg-white flex flex-col items-center justify-center text-[#64748B] font-bold text-[13px] shadow-sm">
              <FileText size={42} className="mb-3 text-[#c7ddb5]" strokeWidth={1.5} />
              No templates matching search criteria.
            </div>
          )}
        </div>
      ) : (
        <div className="border border-[#c7ddb5] bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col mb-3 select-none">
          <div className="overflow-auto scrollbar-hide max-h-[calc(100vh-320px)]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white z-20 shadow-[0_1px_0_0_#c7ddb5]">
                <tr className="bg-[#ddead1] hover:bg-transparent">
                  <th className="py-3.5 px-6 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39]">Title</th>
                  <th className="py-3.5 px-6 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">Employee</th>
                  <th className="py-3.5 px-6 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">Template type</th>
                  <th className="py-3.5 px-6 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">Last updated</th>
                  <th className="py-3.5 px-6 text-right text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c7ddb5]/40 font-outfit text-sm">
                {documents.map((doc: any, index: number) => (
                  <tr key={doc.id} className={cn(
                    index % 2 === 1 ? "bg-[#ddead1]/10" : "bg-white",
                    "hover:bg-[#ddead1]/30 transition-colors h-[64px] border-none"
                  )}>
                    <td className="py-3 px-6 font-bold text-[13px] text-[#102015] flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#f2f6ee] border border-[#c7ddb5] flex items-center justify-center text-[#658354] shrink-0">
                        <FileText size={14} strokeWidth={2.5} />
                      </div>
                      <span className="truncate max-w-[200px]">{doc.title}</span>
                    </td>
                    <td className="py-3 px-6 text-[#102015] font-semibold text-[13px] border-l border-[#c7ddb5]/40">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#ddead1] border border-[#c7ddb5] flex items-center justify-center text-[10px] font-bold text-[#658354]">
                          {doc.employeeName ? doc.employeeName.charAt(0).toUpperCase() : '?'}
                        </div>
                        {doc.employeeName || 'N/A'}
                      </div>
                    </td>
                    <td className="py-3 px-6 font-bold text-[11px] uppercase tracking-wider text-[#64748B] border-l border-[#c7ddb5]/40">
                      <span className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-slate-600">
                        {doc.templateTitle || 'Custom'}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-[#64748B] font-semibold text-[13px] border-l border-[#c7ddb5]/40">
                      {new Date(doc.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-3 px-6 text-right border-l border-[#c7ddb5]/40">
                      <div className="flex items-center justify-end gap-2">
                        {doc.status === 'draft' ? (
                          <Button
                            onClick={() => handleOpenDraftWizard(doc)}
                            className="border border-[#c7ddb5] rounded-xl px-4 h-8 bg-[#FEF3C7] text-[#D9A441] font-bold text-[11px] shadow-sm hover:bg-[#FDE68A] cursor-pointer"
                          >
                            Continue draft
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleDirectDownloadPDF(doc)}
                            className="border border-[#c7ddb5] rounded-xl px-3.5 h-8 bg-white text-[#658354] font-bold text-[11px] shadow-sm hover:bg-[#ddead1] cursor-pointer flex items-center gap-1.5"
                          >
                            <Download size={13} strokeWidth={2.5} /> Download PDF
                          </Button>
                        )}

                        <Button
                          onClick={() => handleDeleteDocument(doc.id)}
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 rounded-xl border border-transparent hover:border-[#FEE2E2] hover:bg-[#FEE2E2] hover:text-[#D95F5F] transition-colors text-[#64748B] shrink-0 cursor-pointer"
                        >
                          <Trash2 size={14} strokeWidth={2.5} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {documents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-20 text-center text-[#64748B] font-bold text-[13px]">
                      <Users size={32} className="mx-auto mb-3 text-[#c7ddb5]" strokeWidth={1.5} />
                      No documents found in {activeTab} status.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  )
}
