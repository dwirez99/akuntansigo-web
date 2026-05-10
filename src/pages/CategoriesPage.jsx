import { useState, useEffect, useCallback, useMemo } from 'react'
import { toast } from 'sonner'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MoreHorizontalIcon,
  TagIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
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
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import ColorBadge from '@/components/ColorBadge'
import CategoryFormDialog from '@/components/CategoryFormDialog'
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/lib/categories'

const ITEMS_PER_PAGE = 8

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingCategory, setDeletingCategory] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)

  const { t, language } = useLanguage()
  const dateLocale = language === 'id' ? 'id-ID' : 'en-US'

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getCategories()
      setCategories(data)
    } catch (err) {
      toast.error(t.categories.loadError, { description: err.message })
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  // Reset to page 1 whenever search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

  const handleCreate = async (values) => {
    try {
      const newCat = await createCategory(values)
      setCategories((prev) => [newCat, ...prev])
      toast.success(t.categories.createSuccess)
    } catch (err) {
      toast.error(t.categories.createError, { description: err.message })
      throw err
    }
  }

  const handleUpdate = async (values) => {
    try {
      const updated = await updateCategory(editingCategory.id, values)
      setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
      toast.success(t.categories.updateSuccess)
    } catch (err) {
      toast.error(t.categories.updateError, { description: err.message })
      throw err
    }
  }

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      await deleteCategory(deletingCategory.id)
      setCategories((prev) => prev.filter((c) => c.id !== deletingCategory.id))
      toast.success(t.categories.deleteSuccess)
      setDeleteOpen(false)
    } catch (err) {
      toast.error(t.categories.deleteError, { description: err.message })
    } finally {
      setDeleteLoading(false)
    }
  }

  const openEdit = (cat) => {
    setEditingCategory(cat)
    setFormOpen(true)
  }

  const openCreate = () => {
    setEditingCategory(null)
    setFormOpen(true)
  }

  const openDelete = (cat) => {
    setDeletingCategory(cat)
    setDeleteOpen(true)
  }

  const clearSearch = () => setSearchQuery('')

  // Filtered list
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories
    const q = searchQuery.toLowerCase()
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        (cat.description?.toLowerCase() || '').includes(q)
    )
  }, [categories, searchQuery])

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedCategories = useMemo(() => {
    const startIdx = (safePage - 1) * ITEMS_PER_PAGE
    return filteredCategories.slice(startIdx, startIdx + ITEMS_PER_PAGE)
  }, [filteredCategories, safePage])

  const hasActiveSearch = searchQuery.trim() !== ''

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TagIcon data-icon="inline-start" />
                {t.categories.title}
              </CardTitle>
              <CardDescription className="hidden sm:block">{t.categories.description}</CardDescription>
            </div>
            <Button size="sm" onClick={openCreate} className="w-full sm:w-auto">
              <PlusIcon data-icon="inline-start" />
              {t.categories.addCategory}
            </Button>
          </div>

          {/* Search Bar */}
          <div className="mt-2 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t.categories.searchPlaceholder}
              className="pl-9 pr-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {hasActiveSearch && (
              <button
                onClick={clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={t.categories.clearSearch}
              >
                <XIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              {t.categories.loadingCategories}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
              <TagIcon className="size-10 opacity-30" />
              <p>
                {hasActiveSearch
                  ? t.common.noData
                  : t.categories.emptyState}
              </p>
              {hasActiveSearch && (
                <Button variant="link" onClick={clearSearch}>
                  {t.categories.clearSearch}
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table - hidden on mobile */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t.categories.name}</TableHead>
                      <TableHead>{t.categories.categoryDescription}</TableHead>
                      <TableHead>{t.categories.created}</TableHead>
                      <TableHead className="w-12" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedCategories.map((cat) => (
                      <TableRow key={cat.id}>
                        <TableCell>
                          <ColorBadge color={cat.color}>{cat.name}</ColorBadge>
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-[260px] truncate">
                          {cat.description || '—'}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(cat.created_at).toLocaleDateString(dateLocale, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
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
                                <DropdownMenuItem onClick={() => openEdit(cat)}>
                                  <PencilIcon data-icon="inline-start" />
                                  {t.common.edit}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive" onClick={() => openDelete(cat)}>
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
              <div className="sm:hidden flex flex-col gap-3">
                {paginatedCategories.map((cat) => (
                  <div key={cat.id} className="rounded-lg border bg-card p-3 flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1 min-w-0">
                      <ColorBadge color={cat.color} className="w-fit">{cat.name}</ColorBadge>
                      {cat.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {cat.description}
                        </p>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {new Date(cat.created_at).toLocaleDateString(dateLocale, {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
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
                          <DropdownMenuItem onClick={() => openEdit(cat)}>
                            <PencilIcon data-icon="inline-start" />
                            {t.common.edit}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onClick={() => openDelete(cat)}>
                            <TrashIcon data-icon="inline-start" />
                            {t.common.delete}
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs sm:text-sm text-muted-foreground">
                    {t.common.pageOf
                      .replace('{current}', safePage)
                      .replace('{total}', totalPages)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={safePage === 1}
                    >
                      {t.common.previous}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={safePage === totalPages}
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

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editingCategory}
        onSubmit={editingCategory ? handleUpdate : handleCreate}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t.categories.deleteTitle}
        description={t.categories.deleteDescription.replace('{name}', deletingCategory?.name || '')}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  )
}
