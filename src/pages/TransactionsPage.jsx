import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MoreHorizontalIcon,
  ArrowUpCircleIcon,
  ArrowDownCircleIcon,
  ReceiptTextIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
} from 'lucide-react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
} from '@/components/ui/card'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import TransactionFormDialog from '@/components/TransactionFormDialog'
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog'
import ExportPdfDialog from '@/components/ExportPdfDialog'
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '@/lib/transactions'
import { getCategories } from '@/lib/categories'
import { exportToExcel } from '@/lib/exportExcel'

function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingTransaction, setDeletingTransaction] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false)
  const { t, language } = useLanguage()

  const dateLocale = language === 'id' ? 'id-ID' : 'en-US'

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [txnData, catData] = await Promise.all([getTransactions(), getCategories()])
      setTransactions(txnData)
      setCategories(catData)
    } catch (err) {
      toast.error(t.transactions.loadError, { description: err.message })
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleCreate = async (values) => {
    try {
      const newTxn = await createTransaction(values)
      setTransactions((prev) => [newTxn, ...prev])
      toast.success(t.transactions.createSuccess)
    } catch (err) {
      toast.error(t.transactions.createError, { description: err.message })
      throw err
    }
  }

  const handleUpdate = async (values) => {
    try {
      const updated = await updateTransaction(editingTransaction.id, values)
      setTransactions((prev) => prev.map((txn) => (txn.id === updated.id ? updated : txn)))
      toast.success(t.transactions.updateSuccess)
    } catch (err) {
      toast.error(t.transactions.updateError, { description: err.message })
      throw err
    }
  }

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      await deleteTransaction(deletingTransaction.id)
      setTransactions((prev) => prev.filter((txn) => txn.id !== deletingTransaction.id))
      toast.success(t.transactions.deleteSuccess)
      setDeleteOpen(false)
    } catch (err) {
      toast.error(t.transactions.deleteError, { description: err.message })
    } finally {
      setDeleteLoading(false)
    }
  }

  const openEdit = (txn) => {
    setEditingTransaction(txn)
    setFormOpen(true)
  }

  const openCreate = () => {
    setEditingTransaction(null)
    setFormOpen(true)
  }

  const openDelete = (txn) => {
    setDeletingTransaction(txn)
    setDeleteOpen(true)
  }

  const handleExportExcel = () => {
    try {
      exportToExcel(transactions, t, dateLocale)
      toast.success(t.export.exportExcel)
    } catch (err) {
      toast.error(err.message)
    }
  }

  // Calculate summary
  const totalIncome = transactions
    .filter((txn) => txn.type === 'income')
    .reduce((sum, txn) => sum + txn.amount, 0)
  const totalExpense = transactions
    .filter((txn) => txn.type === 'expense')
    .reduce((sum, txn) => sum + txn.amount, 0)

  return (
    <div className="flex flex-col gap-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <CardDescription>{t.transactions.totalIncome}</CardDescription>
            <CardTitle className="text-lg text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalIncome)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardDescription>{t.transactions.totalExpense}</CardDescription>
            <CardTitle className="text-lg text-red-600 dark:text-red-400">
              {formatCurrency(totalExpense)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardDescription>{t.transactions.balance}</CardDescription>
            <CardTitle className="text-lg">
              {formatCurrency(totalIncome - totalExpense)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ReceiptTextIcon data-icon="inline-start" />
            {t.transactions.title}
          </CardTitle>
          <CardDescription>{t.transactions.description}</CardDescription>
          <CardAction>
            <div className="flex items-center gap-2">
              {/* Export Dropdown */}
              {transactions.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <DownloadIcon data-icon="inline-start" />
                      {t.export.exportData}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>{t.export.exportData}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem onClick={() => setPdfDialogOpen(true)}>
                        <FileTextIcon data-icon="inline-start" />
                        {t.export.exportPdf}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleExportExcel}>
                        <FileSpreadsheetIcon data-icon="inline-start" />
                        {t.export.exportExcel}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {/* Add Transaction */}
              <Button onClick={openCreate} disabled={categories.length === 0}>
                <PlusIcon data-icon="inline-start" />
                {t.transactions.addTransaction}
              </Button>
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              {t.transactions.loadingTransactions}
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
              <ReceiptTextIcon className="size-10 opacity-30" />
              <p>{t.transactions.noCategoriesState}</p>
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
              <ReceiptTextIcon className="size-10 opacity-30" />
              <p>{t.transactions.emptyState}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.transactions.date}</TableHead>
                  <TableHead>{t.transactions.type}</TableHead>
                  <TableHead>{t.transactions.category}</TableHead>
                  <TableHead>{t.transactions.transactionDescription}</TableHead>
                  <TableHead className="text-right">{t.transactions.amount}</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell>
                      {new Date(txn.date).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </TableCell>
                    <TableCell>
                      {txn.type === 'income' ? (
                        <Badge variant="secondary" className="gap-1 text-emerald-700 dark:text-emerald-400">
                          <ArrowUpCircleIcon data-icon="inline-start" />
                          {t.transactions.income}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1 text-red-700 dark:text-red-400">
                          <ArrowDownCircleIcon data-icon="inline-start" />
                          {t.transactions.expense}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{txn.categories?.name || '—'}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-[200px] truncate">
                      {txn.description || '—'}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(txn.amount)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm">
                            <MoreHorizontalIcon />
                            <span className="sr-only">{t.common.actions}</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuGroup>
                            <DropdownMenuItem onClick={() => openEdit(txn)}>
                              <PencilIcon data-icon="inline-start" />
                              {t.common.edit}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onClick={() => openDelete(txn)}>
                              <TrashIcon data-icon="inline-start" />
                              {t.common.delete}
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <TransactionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        transaction={editingTransaction}
        categories={categories}
        onSubmit={editingTransaction ? handleUpdate : handleCreate}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t.transactions.deleteTitle}
        description={t.transactions.deleteDescription}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />

      <ExportPdfDialog
        open={pdfDialogOpen}
        onOpenChange={setPdfDialogOpen}
        transactions={transactions}
      />
    </div>
  )
}
