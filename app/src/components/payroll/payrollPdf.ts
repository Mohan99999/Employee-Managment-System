import { jsPDF } from 'jspdf'
import type { Dayjs } from 'dayjs'
import type { PayrollEmployee } from './PayrollTable'

export function generatePayslipPdf(emp: PayrollEmployee, currentDate: Dayjs): jsPDF {
  const doc = new jsPDF('p', 'mm', 'a4')
  
  // Header
  doc.setFont("helvetica", "bold")
  doc.setFontSize(20)
  doc.text("EMS Corp", 20, 20)
  
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.text("Head Office, Mumbai", 20, 26)
  
  // Band
  doc.setFillColor(245, 245, 240)
  doc.rect(20, 32, 170, 10, 'F')
  doc.setFont("helvetica", "bold")
  doc.setFontSize(12)
  doc.text(`Payslip for the month of ${currentDate.format('MMMM YYYY')}`, 105, 38, { align: "center" })
  
  // Summary Section
  doc.setFontSize(10)
  doc.text("EMPLOYEE PAY SUMMARY", 20, 52)
  
  doc.setFont("helvetica", "normal")
  doc.text(`Employee Name  : ${emp.name}`, 20, 60)
  doc.text(`Designation    : Software Engineer`, 20, 66)
  doc.text(`Date of Joining: 01/01/2023`, 20, 72)
  doc.text(`Pay Period     : ${currentDate.format('MMMM YYYY')}`, 20, 78)
  
  // Net Pay Box
  doc.rect(130, 48, 60, 35)
  doc.text("Employee Net Pay", 160, 56, { align: "center" })
  doc.setFont("helvetica", "bold")
  doc.setFontSize(18)
  doc.text(emp.netPay.replace('₹', 'Rs. '), 160, 68, { align: "center" })
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Paid Days: ${emp.daysWorked.split('/')[0].trim()}`, 160, 78, { align: "center" })
  
  // Table
  let y = 90
  doc.setFillColor(245, 245, 240)
  doc.rect(20, y, 170, 10, 'F') // Header bg
  doc.setFont("helvetica", "bold")
  doc.text("EARNINGS", 22, y + 6)
  doc.text("AMOUNT", 95, y + 6, { align: "right" })
  doc.text("DEDUCTIONS", 102, y + 6)
  doc.text("AMOUNT", 185, y + 6, { align: "right" })
  
  y += 10
  // Rows
  const grossNum = parseFloat(emp.gross.replace(/[^0-9.-]+/g, '')) || 0
  const basic = Math.round(grossNum * 0.60)
  const hra = Math.round(grossNum * 0.24)
  const allow = grossNum - basic - hra
  
  const pfNum = parseFloat(emp.pf.replace(/[^0-9.-]+/g, '')) || 0
  const tdsNum = parseFloat(emp.tds.replace(/[^0-9.-]+/g, '')) || 0
  
  const rows = [
    { e: "Basic", ea: basic, d: "PF", da: pfNum },
    { e: "House Rent Allowance", ea: hra, d: "TDS", da: tdsNum },
    { e: "Fixed Allowance", ea: allow, d: "—", da: null },
  ]
  
  doc.setFont("helvetica", "normal")
  rows.forEach(row => {
    doc.rect(20, y, 170, 8)
    doc.text(row.e, 22, y + 5)
    doc.text(`Rs. ${row.ea.toLocaleString('en-IN')}`, 95, y + 5, { align: "right" })
    doc.text(row.d, 102, y + 5)
    if (row.da !== null) {
      doc.text(`Rs. ${row.da.toLocaleString('en-IN')}`, 185, y + 5, { align: "right" })
    } else {
      doc.text("—", 185, y + 5, { align: "right" })
    }
    y += 8
  })
  
  // Totals
  doc.setFont("helvetica", "bold")
  doc.rect(20, y, 170, 8)
  doc.text("Gross Earnings", 22, y + 5)
  doc.text(emp.gross.replace('₹', 'Rs. '), 95, y + 5, { align: "right" })
  doc.text("Total Deductions", 102, y + 5)
  doc.text(`Rs. ${(pfNum + tdsNum).toLocaleString('en-IN')}`, 185, y + 5, { align: "right" })
  
  y += 15
  // Net Pay Summary
  doc.rect(20, y, 170, 24)
  doc.text("Gross Earnings", 22, y + 6)
  doc.text(emp.gross.replace('₹', 'Rs. '), 185, y + 6, { align: "right" })
  
  doc.text("Total Deductions", 22, y + 14)
  doc.text(`(-) Rs. ${(pfNum + tdsNum).toLocaleString('en-IN')}`, 185, y + 14, { align: "right" })
  
  doc.setFillColor(245, 245, 240)
  doc.rect(20, y + 16, 170, 8, 'F')
  doc.text("Total Net Payable", 22, y + 21)
  doc.text(emp.netPay.replace('₹', 'Rs. '), 185, y + 21, { align: "right" })
  
  // Footer
  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  doc.text("-- This document has been automatically generated; therefore, a signature is not required. --", 105, 280, { align: "center" })
  
  return doc
}

export interface LetterPdfData {
  title: string
  content: string
  date: string
  company?: string
  manager?: string
  managerTitle?: string
}

export function generateLetterPdf(data: LetterPdfData): jsPDF {
  const doc = new jsPDF('p', 'mm', 'a4')
  
  // Page boundaries
  const pageHeight = doc.internal.pageSize.getHeight()
  const pageWidth = doc.internal.pageSize.getWidth()
  const marginX = 20
  const widthLimit = pageWidth - (marginX * 2) // 170mm printable width

  // Header Letterhead
  doc.setFont("helvetica", "bold")
  doc.setFontSize(22)
  doc.setTextColor(20, 20, 20)
  doc.text(data.company || "ACME CO.", marginX, 25)
  
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(120, 120, 120)
  doc.text(`Date: ${data.date}`, marginX, 32)
  
  // Header underline divider
  doc.setDrawColor(220, 220, 220)
  doc.setLineWidth(0.5)
  doc.line(marginX, 37, pageWidth - marginX, 37)
  
  // Content styling
  doc.setFont("helvetica", "normal")
  doc.setFontSize(11)
  doc.setTextColor(40, 40, 40)
  
  // Split text to size and draw paragraphs dynamically
  let y = 50
  const paragraphs = data.content.split('\n')
  
  paragraphs.forEach(para => {
    const trimmed = para.trim()
    if (!trimmed) {
      y += 6 // empty line spacing
      return
    }
    
    const lines = doc.splitTextToSize(trimmed, widthLimit)
    lines.forEach((line: string) => {
      // Auto-wrap page break check
      if (y > pageHeight - 40) {
        doc.addPage()
        y = 30 // Reset y on new page
      }
      doc.text(line, marginX, y)
      y += 6.5 // line height
    })
    y += 4.5 // paragraph spacing
  })

  // Sign-off footer - check if it needs to wrap to next page
  const footerHeight = 35
  if (y > pageHeight - footerHeight) {
    doc.addPage()
    y = 30
  }
  
  y += 6
  doc.setFont("helvetica", "normal")
  doc.setFontSize(11)
  doc.setTextColor(80, 80, 80)
  doc.text("Warmly,", marginX, y)
  
  y += 8
  doc.setFont("helvetica", "bold")
  doc.setTextColor(20, 20, 20)
  doc.text(data.manager || "Aisha K.", marginX, y)
  
  y += 5
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(120, 120, 120)
  doc.text(data.managerTitle || "Head of People", marginX, y)
  
  // Decorative modern grid footer at the absolute page bottom of every page
  const totalPages = (doc.internal as any).getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    
    // Page border frame
    doc.setDrawColor(240, 240, 240)
    doc.setLineWidth(1)
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20)
    
    // Bottom notice
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text("-- Generated programmatically via EMS Portal --", pageWidth / 2, pageHeight - 14, { align: "center" })
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - 15, pageHeight - 14, { align: "right" })
  }

  return doc
}
