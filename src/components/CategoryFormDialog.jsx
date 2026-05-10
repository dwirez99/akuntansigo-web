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
import { CheckIcon } from 'lucide-react'

// Curated color palette — vibrant but harmonious
const COLOR_PRESETS = [
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#ef4444', // Red
  '#f97316', // Orange
  '#f59e0b', // Amber
  '#22c55e', // Green
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#6366f1', // Indigo
  '#a855f7', // Purple
  '#64748b', // Slate
]

export default function CategoryFormDialog({ open, onOpenChange, category, onSubmit }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState('')
  const [loading, setLoading] = useState(false)
  const { t } = useLanguage()

  const isEditing = !!category

  useEffect(() => {
    if (category) {
      setName(category.name)
      setDescription(category.description || '')
      setColor(category.color || '')
    } else {
      setName('')
      setDescription('')
      setColor('')
    }
  }, [category, open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit({ name, description: description || null, color: color || null })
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
          <div className="flex flex-col gap-2">
            <Label>{t.categories.color}</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(color === preset ? '' : preset)}
                  className="size-8 rounded-full border-2 transition-all duration-150 flex items-center justify-center hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  style={{
                    backgroundColor: preset,
                    borderColor: color === preset ? 'var(--foreground)' : 'transparent',
                  }}
                  title={preset}
                >
                  {color === preset && (
                    <CheckIcon className="size-4 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
                  )}
                </button>
              ))}
            </div>
            {color && (
              <div className="flex items-center gap-2 mt-1">
                <div
                  className="size-4 rounded-full border"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs text-muted-foreground font-mono">{color}</span>
              </div>
            )}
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
