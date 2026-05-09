import * as XLSX from 'xlsx'

/**
 * Export transactions to an Excel (.xlsx) file.
 * @param {Array} transactions - Array of transaction objects with joined categories.
 * @param {object} t - Translation object for column headers.
 * @param {string} dateLocale - Locale for date formatting (e.g. 'id-ID').
 */
export function exportToExcel(transactions, t, dateLocale = 'id-ID') {
  const rows = transactions.map((txn) => ({
    [t.transactions.date]: new Date(txn.date).toLocaleDateString(dateLocale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    [t.transactions.type]: txn.type === 'income' ? t.transactions.income : t.transactions.expense,
    [t.transactions.category]: txn.categories?.name || '-',
    [t.transactions.transactionDescription]: txn.description || '-',
    [t.transactions.amount]: txn.amount,
  }))

  // Add summary rows
  const totalIncome = transactions
    .filter((txn) => txn.type === 'income')
    .reduce((sum, txn) => sum + txn.amount, 0)
  const totalExpense = transactions
    .filter((txn) => txn.type === 'expense')
    .reduce((sum, txn) => sum + txn.amount, 0)

  rows.push({})
  rows.push({
    [t.transactions.date]: t.transactions.totalIncome,
    [t.transactions.amount]: totalIncome,
  })
  rows.push({
    [t.transactions.date]: t.transactions.totalExpense,
    [t.transactions.amount]: totalExpense,
  })
  rows.push({
    [t.transactions.date]: t.transactions.balance,
    [t.transactions.amount]: totalIncome - totalExpense,
  })

  const worksheet = XLSX.utils.json_to_sheet(rows)

  // Auto-size columns
  const colWidths = Object.keys(rows[0] || {}).map((key) => ({
    wch: Math.max(
      key.length,
      ...rows.map((r) => String(r[key] || '').length)
    ) + 2,
  }))
  worksheet['!cols'] = colWidths

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, t.transactions.title)
  XLSX.writeFile(workbook, `transactions_${new Date().toISOString().split('T')[0]}.xlsx`)
}
