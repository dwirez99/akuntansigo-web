import { supabase } from '@/lib/supabase'

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createCategory({ name, description, color }) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('categories')
    .insert({ name, description, color, user_id: user.id })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateCategory(id, { name, description, color }) {
  const { data, error } = await supabase
    .from('categories')
    .update({ name, description, color })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteCategory(id) {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)

  if (error) throw error
}
