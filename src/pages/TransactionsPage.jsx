import { useState, useEffect, useCallback, useMemo } from 'react'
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
  SearchIcon,
  FilterIcon,
  XIcon,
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
import { Input } from '@/components/ui/input'
import ColorBadge from '@/components/ColorBadge'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
  
  // Dialog states
  const [formOpen, setFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingTransaction, setDeletingTransaction] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false)
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all') // 'all', 'income', 'expense'
  const [filterCategory, setFilterCategory] = useState('all') // 'all' or category_id
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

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

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, filterType, filterCategory, startDate, endDate])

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

  const clearFilters = () => {
    setSearchQuery('')
    setFilterType('all')
    setFilterCategory('all')
    setStartDate('')
    setEndDate('')
  }

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(txn => {
      // Search
      const matchesSearch = !searchQuery || 
        (txn.description?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        (txn.categories?.name?.toLowerCase() || '').includes(searchQuery.toLowerCase())
      
      // Type
      const matchesType = filterType === 'all' || txn.type === filterType

      // Category
      const matchesCategory = filterCategory === 'all' || txn.category_id === filterCategory

      // Date Range
      let matchesDate = true
      if (startDate || endDate) {
        const txnDate = new Date(txn.date)
        txnDate.setHours(0, 0, 0, 0)
        
        if (startDate) {
          const start = new Date(startDate)
          start.setHours(0, 0, 0, 0)
          matchesDate = matchesDate && txnDate >= start
        }
        
        if (endDate) {
          const end = new Date(endDate)
          end.setHours(0, 0, 0, 0)
          matchesDate = matchesDate && txnDate <= end
        }
      }

      return matchesSearch && matchesType && matchesCategory && matchesDate
    })
  }, [transactions, searchQuery, filterType, filterCategory, startDate, endDate])

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage)
  const paginatedTransactions = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage
    return filteredTransactions.slice(startIdx, startIdx + itemsPerPage)
  }, [filteredTransactions, currentPage])

  const handleExportExcel = () => {
    try {
      exportToExcel(filteredTransactions, t, dateLocale)
      toast.success(t.export.exportExcel)
    } catch (err) {
      toast.error(err.message)
    }
  }

  // Calculate summary (based on filtered transactions)
  const totalIncome = filteredTransactions
    .filter((txn) => txn.type === 'income')
    .reduce((sum, txn) => sum + txn.amount, 0)
  const totalExpense = filteredTransactions
    .filter((txn) => txn.type === 'expense')
    .reduce((sum, txn) => sum + txn.amount, 0)

  const hasActiveFilters = searchQuery || filterType !== 'all' || filterCategory !== 'all' || startDate || endDate

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <CardDescription>{t.transactions.totalIncome}</CardDescription>
            <CardTitle className="text-base sm:text-lg text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalIncome)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardDescription>{t.transactions.totalExpense}</CardDescription>
            <CardTitle className="text-base sm:text-lg text-red-600 dark:text-red-400">
              {formatCurrency(totalExpense)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardDescription>{t.transactions.balance}</CardDescription>
            <CardTitle className="text-base sm:text-lg">
              {formatCurrency(totalIncome - totalExpense)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ReceiptTextIcon data-icon="inline-start" />
                {t.transactions.title}
              </CardTitle>
              <CardDescription className="hidden sm:block">{t.transactions.description}</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className={showFilters ? 'bg-secondary' : ''}
              >
                <FilterIcon data-icon="inline-start" />
                {t.common.filters}
              </Button>
              {transactions.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <DownloadIcon data-icon="inline-start" />
                      <span className="hidden xs:inline">{t.export.exportData}</span>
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
              <Button size="sm" onClick={openCreate} disabled={categories.length === 0}>
                <PlusIcon data-icon="inline-start" />
                <span className="hidden xs:inline">{t.transactions.addTransaction}</span>
                <span className="xs:hidden">{t.common.create}</span>
              </Button>
            </div>
          </div>

          {/* Filters Bar */}
          {showFilters && (
            <div className="mt-3 sm:mt-4 flex flex-col gap-3 sm:gap-4 rounded-lg bg-muted/50 p-3 sm:p-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <div className="relative">
                  <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t.transactions.searchPlaceholder}
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full sm:w-[150px]">
                    <SelectValue placeholder={t.transactions.type} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t.transactions.filterAllTypes}</SelectItem>
                    <SelectItem value="income">{t.transactions.filterIncome}</SelectItem>
                    <SelectItem value="expense">{t.transactions.filterExpense}</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder={t.transactions.category} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t.transactions.filterAllCategories}</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2 sm:w-auto">
                <Input
                  type="date"
                  className="w-full sm:w-[140px]"
                  title={t.transactions.startDate}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <Input
                  type="date"
                  className="w-full sm:w-[140px]"
                  title={t.transactions.endDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              {hasActiveFilters && (
                <Button variant="ghost" size="icon" onClick={clearFilters} title={t.transactions.clearFilters}>
                  <XIcon />
                </Button>
              )}
            </div>
          )}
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
          ) : filteredTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
              <ReceiptTextIcon className="size-10 opacity-30" />
              <p>{t.transactions.emptyState}</p>
              {hasActiveFilters && (
                <Button variant="link" onClick={clearFilters}>{t.transactions.clearFilters}</Button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table - hidden on mobile */}
              <div className="hidden md:block">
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
                    {paginatedTransactions.map((txn) => (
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
                          <ColorBadge color={txn.categories?.color}>{txn.categories?.name || '—'}</ColorBadge>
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
              </div>

              {/* Mobile Card List - shown only on mobile */}
              <div className="md:hidden flex flex-col gap-3">
                {paginatedTransactions.map((txn) => (
                  <div key={txn.id} className="rounded-lg border bg-card p-3 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {txn.type === 'income' ? (
                            <Badge variant="secondary" className="gap-1 text-emerald-700 dark:text-emerald-400 text-xs">
                              <ArrowUpCircleIcon className="size-3" />
                              {t.transactions.income}
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="gap-1 text-red-700 dark:text-red-400 text-xs">
                              <ArrowDownCircleIcon className="size-3" />
                              {t.transactions.expense}
                            </Badge>
                          )}
                          <ColorBadge color={txn.categories?.color} className="text-xs">{txn.categories?.name || '—'}</ColorBadge>
                        </div>
                        {txn.description && (
                          <p className="text-sm text-muted-foreground truncate">
                            {txn.description}
                          </p>
                        )}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" className="shrink-0">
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
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {new Date(txn.date).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className={`font-semibold ${txn.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs sm:text-sm text-muted-foreground">
                    {t.common.pageOf.replace('{current}', currentPage).replace('{total}', totalPages)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      {t.common.previous}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      {t.common.next}
                    </Button>
                  </div>
                </div>
              )}
            </>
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
        transactions={filteredTransactions}
      />
    </div>
  )
}
