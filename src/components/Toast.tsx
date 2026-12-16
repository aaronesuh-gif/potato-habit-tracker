import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

const ToastContext = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const show = useCallback((m: string) => {
    setMsg(m)
    setTimeout(() => setMsg((cur) => (cur === m ? null : cur)), 3000)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      {msg && (
        <div role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl border-2 border-ink bg-[#FFFDF8] px-4 py-2 font-heading text-xl shadow-hard">
          {msg}
        </div>
      )}
    </ToastContext.Provider>
  )
}
