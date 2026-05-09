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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function TransactionFormDialog({ open, onOpenChange, transaction, categories, onSubmit }) {
  const [categoryId, setCategoryId] = useState('')
  const [type, setType] = useState('expense')
  const [date, setDate] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const { t } = useLanguage()

  const isEditing = !!transaction

  useEffect(() => {
    if (transaction) {
      setCategoryId(transaction.category_id)
      setType(transaction.type)
      setDate(transaction.date)
      setAmount(String(transaction.amount))
      setDescription(transaction.description || '')
    } else {
      setCategoryId('')
      setType('expense')
      setDate(new Date().toISOString().split('T')[0])
      setAmount('')
      setDescription('')
    }
  }, [transaction, open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit({
        category_id: categoryId,
        type,
        date,
        amount: parseInt(amount, 10),
        description: description || null,
      })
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
            {isEditing ? t.transactions.editTransaction : t.transactions.newTransaction}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? t.transactions.editTransactionDescription : t.transactions.newTransactionDescription}
          </DialogDescription>
        </DialogHeader>
        <form id="transaction-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="txn-type">{t.transactions.type}</Label>
            <Select value={type} onValueChange={setType} required>
              <SelectTrigger id="txn-type" className="w-full">
                <SelectValue placeholder={t.transactions.selectType} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="income">{t.transactions.income}</SelectItem>
                  <SelectItem value="expense">{t.transactions.expense}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="txn-category">{t.transactions.category}</Label>
            <Select value={categoryId} onValueChange={setCategoryId} required>
              <SelectTrigger id="txn-category" className="w-full">
                <SelectValue placeholder={t.transactions.selectCategory} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="txn-date">{t.transactions.date}</Label>
            <Input
              id="txn-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="txn-amount">{t.transactions.amount}</Label>
            <Input
              id="txn-amount"
              type="number"
              min="0"
              placeholder={t.transactions.amountPlaceholder}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="txn-description">{t.transactions.transactionDescription}</Label>
            <Textarea
              id="txn-description"
              placeholder={t.transactions.descriptionPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>
        </form>
        <DialogFooter>
          <Button type="submit" form="transaction-form" disabled={loading}>
            {loading
              ? (isEditing ? t.common.saving : t.common.creating)
              : (isEditing ? t.common.save : t.common.create)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
