import { supabase } from '@/lib/supabase'

export async function getTransactions() {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, categories(name, color)')
    .order('date', { ascending: false })

  if (error) throw error
  return data
}

export async function createTransaction({ category_id, type, date, amount, description }) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('transactions')
    .insert({ category_id, type, date, amount, description, user_id: user.id })
    .select('*, categories(name, color)')
    .single()

  if (error) throw error
  return data
}

export async function updateTransaction(id, { category_id, type, date, amount, description }) {
  const { data, error } = await supabase
    .from('transactions')
    .update({ category_id, type, date, amount, description })
    .eq('id', id)
    .select('*, categories(name, color)')
    .single()

  if (error) throw error
  return data
}

export async function deleteTransaction(id) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)

  if (error) throw error
}
