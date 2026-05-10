import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { getTransactions } from '@/lib/transactions'
import { formatCurrency } from '@/lib/utils'

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'

const MONTH_NAMES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_NAMES_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

// A vibrant, dynamic color palette for the donut chart (up to 6 colors). 
const DONUT_COLORS = [
  'var(--color-cat1)',
  'var(--color-cat2)',
  'var(--color-cat3)',
  'var(--color-cat4)',
  'var(--color-cat5)',
  'var(--color-others)',
]

export default function Dashboard() {
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  const monthNames = language === 'id' ? MONTH_NAMES_ID : MONTH_NAMES_EN

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        const data = await getTransactions()
        setTransactions(data)
      } catch (err) {
        console.error('Failed to load transactions for dashboard:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // 1. Grouped Bar Chart: Income vs Expenses per month
  const monthlyData = useMemo(() => {
    const grouped = {}
    transactions.forEach((txn) => {
      const d = new Date(txn.date)
      // Format like '2026-05' but we'll map to readable labels later
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      if (!grouped[key]) {
        grouped[key] = {
          rawDate: key,
          label: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
          income: 0,
          expense: 0,
        }
      }
      if (txn.type === 'income') {
        grouped[key].income += txn.amount
      } else {
        grouped[key].expense += txn.amount
      }
    })
    return Object.values(grouped).sort((a, b) => a.rawDate.localeCompare(b.rawDate))
  }, [transactions, monthNames])

  // 2. Donut Chart: Expenses by Category (Current Month)
  const categoryData = useMemo(() => {
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const expenses = transactions.filter((txn) => {
      const d = new Date(txn.date)
      return txn.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear
    })

    const grouped = {}
    expenses.forEach((txn) => {
      const catName = txn.categories?.name || t.categories.title // Fallback if no category
      grouped[catName] = (grouped[catName] || 0) + txn.amount
    })

    const sorted = Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    if (sorted.length > 5) {
      const top5 = sorted.slice(0, 4)
      const othersValue = sorted.slice(4).reduce((sum, item) => sum + item.value, 0)
      top5.push({ name: t.dashboard.others, value: othersValue })
      return top5
    }
    return sorted
  }, [transactions, t])

  // 3. Line Chart: Balance Trend
  const balanceData = useMemo(() => {
    // Sort transactions oldest to newest
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date))
    const running = []
    let currentBalance = 0

    // Group by day to make the line smoother
    const groupedByDay = {}
    sorted.forEach((txn) => {
      const d = new Date(txn.date)
      const dayLabel = `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`
      const dayKey = txn.date.split('T')[0] // yyyy-mm-dd

      if (!groupedByDay[dayKey]) {
        groupedByDay[dayKey] = { label: dayLabel, net: 0 }
      }
      groupedByDay[dayKey].net += txn.type === 'income' ? txn.amount : -txn.amount
    })

    // Calculate running balance
    Object.keys(groupedByDay)
      .sort()
      .forEach((dayKey) => {
        currentBalance += groupedByDay[dayKey].net
        running.push({
          label: groupedByDay[dayKey].label,
          balance: currentBalance,
        })
      })

    return running
  }, [transactions, monthNames])

  // --- Chart Configs ---

  const monthlyConfig = {
    income: {
      label: t.transactions.income,
      color: '#10b981', // Emerald 500 (Green)
    },
    expense: {
      label: t.transactions.expense,
      color: '#ef4444', // Red 500
    },
  }

  // Generate dynamic config for donut chart based on categories
  const categoryConfig = categoryData.reduce((acc, item, index) => {
    const colorKey = index < 5 ? `cat${index + 1}` : 'others'
    const colorValues = {
      cat1: '#3b82f6', // Blue
      cat2: '#8b5cf6', // Violet
      cat3: '#f59e0b', // Amber
      cat4: '#ec4899', // Pink
      cat5: '#06b6d4', // Cyan
      others: '#94a3b8', // Slate
    }
    acc[item.name] = {
      label: item.name,
      color: colorValues[colorKey],
    }
    return acc
  }, {})

  const balanceConfig = {
    balance: {
      label: t.transactions.balance,
      color: '#3b82f6', // Blue 500
    },
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight">
          {t.dashboard.welcomeBack}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground truncate">
          {t.dashboard.signedInAs} {user?.email}
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-muted-foreground">{t.common.loading}</div>
      ) : transactions.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          {t.transactions.emptyState}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          {/* 1. Bar Chart: Income vs Expenses */}
          <Card className="col-span-1 lg:col-span-2">
            <CardHeader>
              <CardTitle>{t.dashboard.incomeVsExpense}</CardTitle>
              <CardDescription>{t.dashboard.incomeVsExpenseDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={monthlyConfig} className="h-[220px] sm:h-[300px] w-full">
                <BarChart data={monthlyData} margin={{ top: 10, right: 8, bottom: 10, left: 8 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <ChartTooltip
                    cursor={{ fill: 'var(--muted)', opacity: 0.2 }}
                    content={
                      <ChartTooltipContent
                        formatter={(value) => formatCurrency(value)}
                      />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar
                    dataKey="income"
                    fill="var(--color-income)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={60}
                  />
                  <Bar
                    dataKey="expense"
                    fill="var(--color-expense)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={60}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* 2. Donut Chart: Expenses by Category */}
          <Card>
            <CardHeader>
              <CardTitle>{t.dashboard.expensesByCategory}</CardTitle>
              <CardDescription>{t.dashboard.expensesByCategoryDesc}</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-8">
              {categoryData.length === 0 ? (
                <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
                  {t.common.noData}
                </div>
              ) : (
                <ChartContainer config={categoryConfig} className="h-[220px] sm:h-[250px] w-full max-w-[300px]">
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          formatter={(value, name) => (
                            <div className="flex w-full justify-between gap-4">
                              <span>{name}</span>
                              <span className="font-medium">{formatCurrency(value)}</span>
                            </div>
                          )}
                        />
                      }
                    />
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={90}
                      strokeWidth={2}
                      paddingAngle={2}
                    >
                      {categoryData.map((entry, index) => {
                         const conf = categoryConfig[entry.name];
                         return <Cell key={`cell-${index}`} fill={conf?.color || '#ccc'} />;
                      })}
                    </Pie>
                    <ChartLegend
                      content={<ChartLegendContent />}
                      className="mt-6 flex-wrap justify-center gap-2"
                    />
                  </PieChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>

          {/* 3. Line Chart: Balance Trend */}
          <Card>
            <CardHeader>
              <CardTitle>{t.dashboard.balanceTrend}</CardTitle>
              <CardDescription>{t.dashboard.balanceTrendDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={balanceConfig} className="h-[220px] sm:h-[250px] w-full">
                <LineChart data={balanceData} margin={{ top: 10, right: 8, bottom: 10, left: 8 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    tickFormatter={(value) => {
                      // Shorten date for x-axis if needed
                      const parts = value.split(' ');
                      return `${parts[0]} ${parts[1]}`;
                    }}
                  />
                  <ChartTooltip
                    cursor={{ stroke: 'var(--muted-foreground)', strokeWidth: 1, strokeDasharray: '4 4' }}
                    content={
                      <ChartTooltipContent
                        hideIndicator
                        formatter={(value) => formatCurrency(value)}
                      />
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="balance"
                    stroke="var(--color-balance)"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
