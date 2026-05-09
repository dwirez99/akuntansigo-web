import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Generate a PDF document (as blob URL) for transactions with customizable letterhead.
 *
 * @param {Array} transactions - Array of transaction objects with joined categories.
 * @param {object} letterhead - Letterhead config: { companyName, address, logoDataUrl }
 * @param {object} t - Translation object.
 * @param {string} dateLocale - Locale string (e.g. 'id-ID', 'en-US').
 * @returns {string} Blob URL of the generated PDF.
 */
export function generatePdfBlobUrl(transactions, letterhead, t, dateLocale = 'id-ID') {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  let yPos = 15

  // ── Letterhead ──
  if (letterhead.logoDataUrl) {
    try {
      doc.addImage(letterhead.logoDataUrl, 'PNG', 14, yPos - 5, 18, 18)
    } catch {
      // skip if image can't be loaded
    }
  }

  const textStartX = letterhead.logoDataUrl ? 36 : 14

  if (letterhead.companyName) {
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text(letterhead.companyName, textStartX, yPos + 2)
    yPos += 7
  }

  if (letterhead.address) {
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100)
    const addressLines = letterhead.address.split('\n')
    addressLines.forEach((line) => {
      doc.text(line, textStartX, yPos + 2)
      yPos += 4
    })
  }

  // Reset text color
  doc.setTextColor(0)

  // Separator line
  yPos = Math.max(yPos, letterhead.logoDataUrl ? 32 : yPos) + 4
  doc.setDrawColor(200)
  doc.setLineWidth(0.5)
  doc.line(14, yPos, pageWidth - 14, yPos)
  yPos += 8

  // ── Report Title ──
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text(t.export.reportTitle, 14, yPos)
  yPos += 5

  // Date printed
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(120)
  doc.text(
    `${t.export.printedOn}: ${new Date().toLocaleDateString(dateLocale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })}`,
    14,
    yPos
  )
  doc.setTextColor(0)
  yPos += 8

  // ── Table ──
  const head = [[
    t.transactions.date,
    t.transactions.type,
    t.transactions.category,
    t.transactions.transactionDescription,
    t.transactions.amount,
  ]]

  const body = transactions.map((txn) => [
    new Date(txn.date).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' }),
    txn.type === 'income' ? t.transactions.income : t.transactions.expense,
    txn.categories?.name || '-',
    txn.description || '-',
    formatCurrency(txn.amount),
  ])

  autoTable(doc, {
    startY: yPos,
    head,
    body,
    theme: 'striped',
    headStyles: {
      fillColor: [40, 40, 40],
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8.5,
    },
    columnStyles: {
      4: { halign: 'right' },
    },
    margin: { left: 14, right: 14 },
    didDrawPage: () => {
      // Footer on each page
      const pageH = doc.internal.pageSize.getHeight()
      doc.setFontSize(8)
      doc.setTextColor(150)
      doc.text(
        `${t.export.page} ${doc.getNumberOfPages()}`,
        pageWidth - 14,
        pageH - 10,
        { align: 'right' }
      )
    },
  })

  // ── Summary after table ──
  const totalIncome = transactions
    .filter((txn) => txn.type === 'income')
    .reduce((sum, txn) => sum + txn.amount, 0)
  const totalExpense = transactions
    .filter((txn) => txn.type === 'expense')
    .reduce((sum, txn) => sum + txn.amount, 0)

  let summaryY = doc.lastAutoTable.finalY + 10
  if (summaryY > doc.internal.pageSize.getHeight() - 40) {
    doc.addPage()
    summaryY = 20
  }

  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0)

  const summaryLabelX = pageWidth - 80
  const summaryValueX = pageWidth - 14

  doc.text(t.transactions.totalIncome, summaryLabelX, summaryY)
  doc.setTextColor(34, 139, 34)
  doc.text(formatCurrency(totalIncome), summaryValueX, summaryY, { align: 'right' })

  summaryY += 7
  doc.setTextColor(0)
  doc.text(t.transactions.totalExpense, summaryLabelX, summaryY)
  doc.setTextColor(200, 50, 50)
  doc.text(formatCurrency(totalExpense), summaryValueX, summaryY, { align: 'right' })

  summaryY += 2
  doc.setDrawColor(150)
  doc.line(summaryLabelX, summaryY, summaryValueX, summaryY)

  summaryY += 6
  doc.setTextColor(0)
  doc.setFontSize(11)
  doc.text(t.transactions.balance, summaryLabelX, summaryY)
  doc.text(formatCurrency(totalIncome - totalExpense), summaryValueX, summaryY, { align: 'right' })

  // Generate blob URL
  const blob = doc.output('blob')
  return URL.createObjectURL(blob)
}

/**
 * Download a PDF from a blob URL.
 * @param {string} blobUrl
 */
export function downloadPdfFromUrl(blobUrl) {
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = `transactions_${new Date().toISOString().split('T')[0]}.pdf`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
