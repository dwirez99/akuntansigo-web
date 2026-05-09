import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { TagIcon, ReceiptTextIcon, ArrowRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'

export default function OverviewPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {t.dashboard.welcomeBack}
        </h1>
        <p className="text-base text-muted-foreground">
          {t.dashboard.signedInAs} {user?.email}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TagIcon data-icon="inline-start" />
              {t.dashboard.categoriesTitle}
            </CardTitle>
            <CardDescription>{t.dashboard.categoriesDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate('/categories')}>
              {t.dashboard.goToCategories}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ReceiptTextIcon data-icon="inline-start" />
              {t.dashboard.transactionsTitle}
            </CardTitle>
            <CardDescription>{t.dashboard.transactionsDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate('/transactions')}>
              {t.dashboard.goToTransactions}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
