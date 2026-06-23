import { supabase } from '@/lib/supabase'

export async function parseTransactionWithAI(userMessage, categories, apiKey, provider = 'gemini', model = 'gemini-2.0-flash') {
  const { data, error } = await supabase.functions.invoke('parse-transaction', {
    body: { userMessage, categories, apiKey, provider, model },
  })

  if (error) {
    throw new Error(error.message || 'Failed to call AI Edge Function')
  }

  if (data?.error) {
    throw new Error(data.error)
  }

  return data
}

// ─── Session helpers ───────────────────────────────────────────────────────────

/** Create a new chat session for the current user. */
export async function createChatSession() {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('chat_sessions')
    .insert({ user_id: user.id })
    .select()
    .single()

  if (error) throw error
  return data
}

/** Load the most recent session for the current user, or create one. */
export async function getOrCreateSession() {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: sessions, error } = await supabase
    .from('chat_sessions')
    .select('id, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)

  if (error) throw error

  if (sessions && sessions.length > 0) return sessions[0]
  return createChatSession()
}

// ─── Message helpers ───────────────────────────────────────────────────────────

/** Save a message (role: 'user' | 'assistant') to a session. */
export async function saveMessage(sessionId, role, content) {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({ session_id: sessionId, role, content })
    .select()
    .single()

  if (error) throw error
  return data
}

/** Load all messages for a session ordered chronologically. */
export async function getSessionMessages(sessionId) {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

// ─── Draft helpers ─────────────────────────────────────────────────────────────

/** Save a pending AI-parsed draft. */
export async function saveDraft(messageId, parsedData) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('ai_parsed_drafts')
    .insert({
      message_id: messageId,
      user_id: user.id,
      parsed_data: parsedData,
      status: 'pending',
    })
    .select()
    .single()

  if (error) throw error
  return data
}

/** Update draft status (confirmed | rejected | edited) */
export async function updateDraftStatus(draftId, status) {
  const { data, error } = await supabase
    .from('ai_parsed_drafts')
    .update({ status })
    .eq('id', draftId)
    .select()
    .single()

  if (error) throw error
  return data
}

// ─── Confirm: create real transaction from draft ───────────────────────────────

/**
 * Find the category_id by name and insert a transaction.
 * @param {object} parsedData – from Gemini
 * @param {string} messageId  – source_message_id for traceability
 * @param {Array}  categories – full categories list with id + name
 * @param {object} overrides  – optional field overrides from user edits
 */
export async function confirmDraftAsTransaction(parsedData, messageId, categories, overrides = {}) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const merged = { ...parsedData, ...overrides }

  // Resolve category_id
  const matched = categories.find(
    (c) => c.name.toLowerCase() === (merged.category_name || '').toLowerCase()
  )
  const category_id = matched?.id ?? null
  if (!category_id) throw new Error('Kategori tidak ditemukan: ' + merged.category_name)

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: user.id,
      category_id,
      type: merged.type,
      date: merged.date,
      amount: Math.round(merged.amount),
      description: merged.description,
      source_message_id: messageId,
    })
    .select('*, categories(name, color)')
    .single()

  if (error) throw error
  return data
}
