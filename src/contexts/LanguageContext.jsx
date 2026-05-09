import { createContext, useContext, useState, useCallback } from 'react'
import { languages, defaultLanguage } from '@/i18n'

const LanguageContext = createContext({})

const STORAGE_KEY = 'akuntansigo-lang'

function getInitialLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && languages[stored]) return stored
  } catch {
    // localStorage not available
  }
  return defaultLanguage
}

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(getInitialLanguage)

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang)
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // localStorage not available
    }
  }, [])

  const t = languages[language]

  const value = {
    language,
    setLanguage,
    t,
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

/**
 * Hook to access the current language translations and setter.
 * @returns {{ language: string, setLanguage: (lang: string) => void, t: object }}
 */
export const useLanguage = () => {
  return useContext(LanguageContext)
}
