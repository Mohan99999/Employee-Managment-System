import { Button } from "../ui/button"
import { Download } from "lucide-react"

interface ExportProps {
  data: any[]
  filename?: string
}

export function Export({ data, filename = "employees.csv" }: ExportProps) {
  const handleExport = () => {
    if (!data || data.length === 0) {
      alert("No data to export")
      return
    }

    const confirmExport = window.confirm("Are you sure you want to export the employee data to CSV?")
    if (!confirmExport) return

    // CSV generation logic
    const headers = Object.keys(data[0]).join(",")
    const rows = data.map(row => 
      Object.values(row)
        .map(val => {
          // Escape quotes and handle strings with commas
          const str = String(val).replace(/"/g, '""')
          return `"${str}"`
        })
        .join(",")
    ).join("\n")
    
    const csvContent = `${headers}\n${rows}`
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Button 
      variant="outline" 
      onClick={handleExport}
      className="flex items-center gap-2 px-4 h-10 border border-[#E2ECE0] rounded-xl bg-white text-[13px] font-bold text-[#1C2E24] shadow-sm hover:bg-[#E2ECE0]/20 hover:text-[#2D5A27] transition-colors"
    >
      <Download size={16} strokeWidth={2} /> Export
    </Button>
  )
}
