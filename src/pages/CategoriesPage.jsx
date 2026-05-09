import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import { useLanguage } from '@/contexts/LanguageContext'
import { PlusIcon, PencilIcon, TrashIcon, MoreHorizontalIcon, TagIcon } from 'lucide-react'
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
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import CategoryFormDialog from '@/components/CategoryFormDialog'
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/lib/categories'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingCategory, setDeletingCategory] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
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

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TagIcon data-icon="inline-start" />
            {t.categories.title}
          </CardTitle>
          <CardDescription>{t.categories.description}</CardDescription>
          <CardAction>
            <Button onClick={openCreate}>
              <PlusIcon data-icon="inline-start" />
              {t.categories.addCategory}
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              {t.categories.loadingCategories}
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
              <TagIcon className="size-10 opacity-30" />
              <p>{t.categories.emptyState}</p>
            </div>
          ) : (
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
                {categories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell>
                      <Badge variant="secondary">{cat.name}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {cat.description || '—'}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(cat.created_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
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
