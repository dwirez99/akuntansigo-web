import { useState, useEffect, useCallback, useRef } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { generatePdfBlobUrl, downloadPdfFromUrl } from '@/lib/exportPdf'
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
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { DownloadIcon, ImageIcon, RefreshCwIcon, Trash2Icon } from 'lucide-react'

const LETTERHEAD_STORAGE_KEY = 'akuntansigo-letterhead'

function loadLetterhead() {
  try {
    const stored = localStorage.getItem(LETTERHEAD_STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {
    // ignore
  }
  return { companyName: '', address: '', logoDataUrl: '' }
}

function saveLetterhead(lh) {
  try {
    localStorage.setItem(LETTERHEAD_STORAGE_KEY, JSON.stringify(lh))
  } catch {
    // ignore
  }
}

export default function ExportPdfDialog({ open, onOpenChange, transactions }) {
  const { t, language } = useLanguage()
  const dateLocale = language === 'id' ? 'id-ID' : 'en-US'

  const [companyName, setCompanyName] = useState('')
  const [address, setAddress] = useState('')
  const [logoDataUrl, setLogoDataUrl] = useState('')
  const [pdfUrl, setPdfUrl] = useState(null)
  const [generating, setGenerating] = useState(false)
  const fileInputRef = useRef(null)

  // Load saved letterhead on open
  useEffect(() => {
    if (open) {
      const saved = loadLetterhead()
      setCompanyName(saved.companyName)
      setAddress(saved.address)
      setLogoDataUrl(saved.logoDataUrl)
    }
    return () => {
      // Revoke old blob URL on close
      if (pdfUrl) URL.revokeObjectURL(pdfUrl)
      setPdfUrl(null)
    }
  }, [open])

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setLogoDataUrl(ev.target.result)
    }
    reader.readAsDataURL(file)
  }

  const removeLogo = () => {
    setLogoDataUrl('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const generatePreview = useCallback(() => {
    setGenerating(true)
    // Persist letterhead settings
    const letterhead = { companyName, address, logoDataUrl }
    saveLetterhead(letterhead)

    // Revoke previous URL
    if (pdfUrl) URL.revokeObjectURL(pdfUrl)

    try {
      const url = generatePdfBlobUrl(transactions, letterhead, t, dateLocale)
      setPdfUrl(url)
    } catch (err) {
      console.error('PDF generation failed:', err)
    } finally {
      setGenerating(false)
    }
  }, [companyName, address, logoDataUrl, transactions, t, dateLocale, pdfUrl])

  // Auto-generate preview when dialog opens or letterhead changes
  useEffect(() => {
    if (open && transactions.length > 0) {
      const timeout = setTimeout(generatePreview, 300)
      return () => clearTimeout(timeout)
    }
  }, [open, companyName, address, logoDataUrl, transactions.length])

  const handleDownload = () => {
    if (pdfUrl) {
      downloadPdfFromUrl(pdfUrl)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[85vh] overflow-y-auto w-[calc(100vw-2rem)]">
        <DialogHeader>
          <DialogTitle>{t.export.pdfTitle}</DialogTitle>
          <DialogDescription>{t.export.pdfDescription}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-[280px_1fr]">
          {/* Letterhead Settings Panel */}
          <div className="flex flex-col gap-4">
            <h3 className="font-heading text-sm font-medium">{t.export.letterheadSettings}</h3>
            <Separator />

            {/* Logo Upload */}
            <div className="flex flex-col gap-2">
              <Label>{t.export.logo}</Label>
              {logoDataUrl ? (
                <div className="flex items-center gap-3">
                  <img
                    src={logoDataUrl}
                    alt="Logo"
                    className="size-12 rounded-md border object-contain p-1"
                  />
                  <Button variant="ghost" size="icon-sm" onClick={removeLogo}>
                    <Trash2Icon />
                    <span className="sr-only">{t.common.delete}</span>
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImageIcon data-icon="inline-start" />
                  {t.export.uploadLogo}
                </Button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>

            {/* Company Name */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="lh-company">{t.export.companyName}</Label>
              <Input
                id="lh-company"
                placeholder={t.export.companyNamePlaceholder}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            {/* Address */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="lh-address">{t.export.address}</Label>
              <Textarea
                id="lh-address"
                placeholder={t.export.addressPlaceholder}
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={generatePreview}
              disabled={generating}
              className="w-fit"
            >
              <RefreshCwIcon data-icon="inline-start" />
              {t.export.refreshPreview}
            </Button>
          </div>

          {/* PDF Preview Panel */}
          <div className="flex flex-col gap-2">
            <h3 className="font-heading text-sm font-medium">{t.export.preview}</h3>
            <Separator />
            <div className="rounded-lg border bg-muted/30 overflow-hidden" style={{ minHeight: 400 }}>
              {pdfUrl ? (
                <iframe
                  src={pdfUrl}
                  className="w-full border-0"
                  style={{ height: 500 }}
                  title="PDF Preview"
                />
              ) : (
                <div className="flex items-center justify-center h-full min-h-[400px] text-muted-foreground text-sm">
                  {generating ? t.export.generating : t.export.noPreview}
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleDownload} disabled={!pdfUrl}>
            <DownloadIcon data-icon="inline-start" />
            {t.export.downloadPdf}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
