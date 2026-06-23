import { useState, useEffect, useRef } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'

import { getCategories } from '@/lib/categories'
import {
  getOrCreateSession,
  getSessionMessages,
  saveMessage,
  parseTransactionWithAI,
  saveDraft,
  updateDraftStatus,
  confirmDraftAsTransaction
} from '@/lib/aiChat'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { BotIcon, SendIcon, Loader2Icon, CheckIcon, PencilIcon, XIcon, SettingsIcon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import ColorBadge from '@/components/ColorBadge'

const formatMoney = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function AiChatPage() {
  const { t } = useLanguage()
  const [session, setSession] = useState(null)
  const [categories, setCategories] = useState([])
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeDraft, setActiveDraft] = useState(null)
  const [apiKey, setApiKey] = useState('')
  const [provider, setProvider] = useState('gemini')
  const [model, setModel] = useState('gemini-2.0-flash')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    const initChat = async () => {
      // Load saved API Key & settings
      const savedKey = localStorage.getItem('ai_api_key') || localStorage.getItem('gemini_api_key')
      const savedProvider = localStorage.getItem('ai_provider') || 'gemini'
      const defaultModels = { gemini: 'gemini-2.0-flash', groq: 'llama-3.3-70b-versatile', grok: 'grok-4.3' }
      const savedModel = localStorage.getItem('ai_model') || defaultModels[savedProvider] || 'gemini-2.0-flash'

      if (savedKey) setApiKey(savedKey)
      setProvider(savedProvider)
      setModel(savedModel)

      if (!savedKey) setSettingsOpen(true) // force settings open if no key

      try {
        const [sess, cats] = await Promise.all([getOrCreateSession(), getCategories()])
        setSession(sess)
        setCategories(cats)

        const msgs = await getSessionMessages(sess.id)
        setMessages(msgs)
      } catch (err) {
        toast.error(t.aiChat?.error || 'Failed to initialize chat')
        console.error(err)
      }
    }

    initChat()
  }, [t.aiChat?.error])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, activeDraft, loading])

  const handleSend = async (e) => {
    e?.preventDefault()
    if (!input.trim() || loading) return

    if (!apiKey) {
      const providerName = { gemini: 'Gemini', groq: 'Groq', grok: 'Grok' }[provider] || provider
      toast.error(`Silakan atur API Key ${providerName} Anda di pengaturan.`)
      setSettingsOpen(true)
      return
    }

    const userText = input.trim()
    setInput('')
    setLoading(true)

    try {
      // 1. Save user message
      const userMsg = await saveMessage(session.id, 'user', userText)
      setMessages((prev) => [...prev, userMsg])

      // 2. Call AI via Edge Function (passing user's key, provider, and model)
      const parsed = await parseTransactionWithAI(userText, categories, apiKey, provider, model)

      // 3. Save AI message (the raw text representation or just a structural placeholder)
      const aiMsg = await saveMessage(session.id, 'assistant', JSON.stringify(parsed))
      setMessages((prev) => [...prev, aiMsg])

      // 4. Save draft
      const draft = await saveDraft(aiMsg.id, parsed)
      setActiveDraft(draft)

    } catch (err) {
      toast.error(t.aiChat?.error || 'Error parsing transaction')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmDraft = async () => {
    if (!activeDraft) return
    setLoading(true)
    try {
      await confirmDraftAsTransaction(
        activeDraft.parsed_data,
        activeDraft.message_id,
        categories
      )
      await updateDraftStatus(activeDraft.id, 'confirmed')
      toast.success(t.aiChat?.success || 'Transaction saved')
      setActiveDraft(null)
    } catch (err) {
      toast.error(err.message || t.aiChat?.error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelDraft = async () => {
    if (!activeDraft) return
    setLoading(true)
    try {
      await updateDraftStatus(activeDraft.id, 'rejected')
      setActiveDraft(null)
    } catch {
      toast.error(t.aiChat?.error)
    } finally {
      setLoading(false)
    }
  }

  const getCategoryColor = (catName) => {
    const c = categories.find((x) => x.name.toLowerCase() === (catName || '').toLowerCase())
    return c?.color || '#cbd5e1'
  }

  const saveSettings = () => {
    localStorage.setItem('ai_api_key', apiKey)
    localStorage.setItem('ai_provider', provider)
    localStorage.setItem('ai_model', model)
    localStorage.setItem('gemini_api_key', apiKey) // fallback
    setSettingsOpen(false)
    toast.success('Pengaturan AI disimpan')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-h-[800px] border rounded-xl overflow-hidden bg-background shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <BotIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-semibold">{t.aiChat?.title || 'AkuntansiGo AI'}</h2>
            <p className="text-xs text-muted-foreground">{t.aiChat?.description || 'Natural language parsing'}</p>
          </div>
        </div>
        
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <SettingsIcon className="w-5 h-5" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Pengaturan AI</DialogTitle>
              <DialogDescription>
                Pilih penyedia layanan AI dan masukkan API Key Anda. Key ini disimpan aman di browser Anda.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              {/* Provider Selection */}
              <div className="space-y-2">
                <Label htmlFor="provider">Penyedia AI (Provider)</Label>
                <select
                  id="provider"
                  value={provider}
                  onChange={(e) => {
                    const val = e.target.value
                    setProvider(val)
                    const defaults = { gemini: 'gemini-2.0-flash', groq: 'llama-3.3-70b-versatile', grok: 'grok-4.3' }
                    setModel(defaults[val] || 'gemini-2.0-flash')
                    setApiKey('') // reset key when switching provider
                  }}
                  className="w-full flex h-10 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-muted/10"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="groq">Groq (Fast Inference)</option>
                  <option value="grok">xAI Grok</option>
                </select>
              </div>

              {/* Model Selection */}
              <div className="space-y-2">
                <Label htmlFor="model">Model AI</Label>
                <select
                  id="model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full flex h-10 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 dark:bg-muted/10"
                >
                  {provider === 'gemini' && (
                    <>
                      <option value="gemini-2.0-flash">gemini-2.0-flash (Recommended)</option>
                      <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                      <option value="gemini-1.5-flash">gemini-1.5-flash</option>
                      <option value="gemini-1.5-pro">gemini-1.5-pro</option>
                    </>
                  )}
                  {provider === 'groq' && (
                    <>
                      <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Recommended)</option>
                      <option value="qwen/qwen3-32b">qwen3-32b</option>
                      <option value="meta-llama/llama-4-scout-17b-16e-instruct">llama-4-scout-17b</option>
                      <option value="deepseek-r1-distill-llama-70b">deepseek-r1-distill-70b</option>
                      <option value="llama-3.1-8b-instant">llama-3.1-8b-instant (Fast)</option>
                      <option value="gemma2-9b-it">gemma2-9b-it</option>
                    </>
                  )}
                  {provider === 'grok' && (
                    <>
                      <option value="grok-4.3">grok-4.3 (Recommended)</option>
                      <option value="grok-build-0.1">grok-build-0.1</option>
                    </>
                  )}
                </select>
              </div>

              {/* API Key */}
              <div className="space-y-2">
                <Label htmlFor="api_key">
                  {{ gemini: 'Google Gemini API Key', groq: 'Groq API Key', grok: 'xAI Grok API Key' }[provider]}
                </Label>
                <Input
                  id="api_key"
                  type="password"
                  placeholder={{ gemini: 'AIzaSy...', groq: 'gsk_...', grok: 'xai-...' }[provider]}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {provider === 'gemini' && (
                    <>
                      Dapatkan API Key gratis di{' '}
                      <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-primary hover:underline">
                        Google AI Studio
                      </a>.
                    </>
                  )}
                  {provider === 'groq' && (
                    <>
                      Dapatkan API Key gratis di{' '}
                      <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-primary hover:underline">
                        Groq Console
                      </a>.
                    </>
                  )}
                  {provider === 'grok' && (
                    <>
                      Dapatkan API Key di{' '}
                      <a href="https://console.x.ai" target="_blank" rel="noreferrer" className="text-primary hover:underline">
                        xAI Console
                      </a>.
                    </>
                  )}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={saveSettings}>Simpan</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Welcome Message */}
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center text-primary mt-1">
            <BotIcon className="w-5 h-5" />
          </div>
          <div className="bg-muted px-4 py-3 rounded-2xl rounded-tl-sm text-sm text-foreground max-w-[80%]">
            {t.aiChat?.welcome}
          </div>
        </div>

        {/* Message History */}
        {messages.map((msg) => {
          const isUser = msg.role === 'user'
          
          if (isUser) {
            return (
              <div key={msg.id} className="flex gap-3 justify-end">
                <div className="bg-primary px-4 py-3 rounded-2xl rounded-tr-sm text-sm text-primary-foreground max-w-[80%] whitespace-pre-wrap">
                  {msg.content}
                </div>
              </div>
            )
          } else {
            // Assistant message containing JSON (previously parsed)
            // We just show a small summary if it's already confirmed/past
            if (activeDraft && activeDraft.message_id === msg.id) return null // Hide if it's the active draft (rendered below)
            
            try {
              const data = JSON.parse(msg.content)
              return (
                <div key={msg.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center text-primary mt-1">
                    <BotIcon className="w-5 h-5" />
                  </div>
                  <div className="bg-muted/50 border border-border px-4 py-3 rounded-2xl rounded-tl-sm text-sm text-muted-foreground max-w-[80%] italic">
                    ✓ Disimpan: {data.description} ({formatMoney(data.amount)})
                  </div>
                </div>
              )
            } catch {
              return null
            }
          }
        })}

        {/* Active Draft UI */}
        {activeDraft && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center text-primary mt-1">
              <BotIcon className="w-5 h-5" />
            </div>
            <Card className="flex-1 p-0 overflow-hidden border-border/60 shadow-sm max-w-[90%] md:max-w-[70%]">
              <div className="p-4 bg-muted/30 border-b text-sm font-medium">
                {t.aiChat?.detecting || 'Detected transaction:'}
              </div>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/50 p-3 rounded-lg border border-border/50">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 font-semibold">
                      {t.aiChat?.type || 'TYPE'}
                    </div>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${activeDraft.parsed_data.type === 'expense' ? 'bg-destructive' : 'bg-green-500'}`} />
                      {activeDraft.parsed_data.type === 'expense' ? t.transactions.expense : t.transactions.income}
                    </div>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-lg border border-border/50">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 font-semibold">
                      {t.aiChat?.amount || 'AMOUNT'}
                    </div>
                    <div className="text-sm font-medium">
                      {formatMoney(activeDraft.parsed_data.amount)}
                    </div>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-lg border border-border/50">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 font-semibold">
                      {t.aiChat?.category || 'CATEGORY'}
                    </div>
                    <div className="text-sm font-medium flex items-center gap-2 truncate">
                      <ColorBadge color={getCategoryColor(activeDraft.parsed_data.category_name)} />
                      {activeDraft.parsed_data.category_name || t.aiChat?.noCategory}
                    </div>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-lg border border-border/50">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 font-semibold">
                      {t.aiChat?.date || 'DATE'}
                    </div>
                    <div className="text-sm font-medium">
                      {activeDraft.parsed_data.date}
                    </div>
                  </div>
                </div>
                <div className="bg-muted/50 p-3 rounded-lg border border-border/50">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 font-semibold">
                    {t.aiChat?.transactionDesc || 'DESCRIPTION'}
                  </div>
                  <div className="text-sm">
                    {activeDraft.parsed_data.description}
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 rounded-full" 
                      style={{ width: `${(activeDraft.parsed_data.confidence || 1) * 100}%` }} 
                    />
                  </div>
                  <span>{(t.aiChat?.confidence || '').replace('{percent}', Math.round((activeDraft.parsed_data.confidence || 1) * 100))}</span>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button onClick={handleConfirmDraft} className="flex-1 gap-2 bg-green-600 hover:bg-green-700 text-white">
                    <CheckIcon className="w-4 h-4" />
                    {t.aiChat?.confirmSave || 'Save'}
                  </Button>
                  <Button variant="outline" className="flex-1 gap-2 text-muted-foreground hover:text-foreground" onClick={() => {
                    setInput(activeDraft.parsed_data.description)
                    handleCancelDraft()
                  }}>
                    <PencilIcon className="w-4 h-4" />
                    {t.aiChat?.edit || 'Edit'}
                  </Button>
                  <Button variant="outline" size="icon" className="text-muted-foreground hover:text-destructive" onClick={handleCancelDraft}>
                    <XIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {loading && !activeDraft && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center text-primary mt-1">
              <BotIcon className="w-5 h-5 animate-pulse" />
            </div>
            <div className="bg-muted px-4 py-3 rounded-2xl rounded-tl-sm text-sm text-muted-foreground flex items-center gap-2">
              <Loader2Icon className="w-4 h-4 animate-spin" />
              {t.aiChat?.thinking || 'Thinking...'}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.aiChat?.placeholder || 'Type here...'}
            className="flex-1"
            disabled={loading || activeDraft !== null}
            autoFocus
          />
          <Button type="submit" disabled={!input.trim() || loading || activeDraft !== null}>
            {t.aiChat?.send || 'Send'}
            <SendIcon className="w-4 h-4 ml-2" />
          </Button>
        </form>
      </div>
    </div>
  )
}
