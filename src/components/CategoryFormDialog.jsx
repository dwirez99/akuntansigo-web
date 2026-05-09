import { useState, useEffect } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export default function CategoryFormDialog({ open, onOpenChange, category, onSubmit }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const { t } = useLanguage()

  const isEditing = !!category

  useEffect(() => {
    if (category) {
      setName(category.name)
      setDescription(category.description || '')
    } else {
      setName('')
      setDescription('')
    }
  }, [category, open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit({ name, description: description || null })
      onOpenChange(false)
    } catch {
      // error is handled by parent via toast
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? t.categories.editCategory : t.categories.newCategory}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? t.categories.editCategoryDescription : t.categories.newCategoryDescription}
          </DialogDescription>
        </DialogHeader>
        <form id="category-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="category-name">{t.categories.name}</Label>
            <Input
              id="category-name"
              placeholder={t.categories.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="category-description">{t.categories.categoryDescription}</Label>
            <Textarea
              id="category-description"
              placeholder={t.categories.descriptionPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>
        </form>
        <DialogFooter>
          <Button type="submit" form="category-form" disabled={loading}>
            {loading
              ? (isEditing ? t.common.saving : t.common.creating)
              : (isEditing ? t.common.save : t.common.create)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
