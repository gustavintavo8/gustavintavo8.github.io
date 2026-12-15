import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { issueToken } from './token.js'

const TokenContext = createContext({ token: null, reissue: async () => {} })

// El hook va junto al provider por contrato (Task 4).
// eslint-disable-next-line react-refresh/only-export-components
export function useToken() {
  return useContext(TokenContext)
}

export function TokenProvider({ children }) {
  const [token, setToken] = useState(null)
  const alive = useRef(false)
  const seq = useRef(0)

  // Solo la última emisión pedida puede escribir en el estado, y nunca tras desmontar
  // (cubre el doble efecto de StrictMode).
  const reissue = useCallback(async () => {
    const id = ++seq.current
    let next
    try {
      next = await issueToken()
    } catch {
      return // sin token: se queda como estaba (null al inicio)
    }
    if (alive.current && id === seq.current) setToken(next)
  }, [])

  useEffect(() => {
    alive.current = true
    // Emisión inicial: el token es un sistema asíncrono externo; el setState ocurre tras await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reissue()
    return () => {
      alive.current = false
    }
  }, [reissue])

  const value = useMemo(() => ({ token, reissue }), [token, reissue])
  return <TokenContext.Provider value={value}>{children}</TokenContext.Provider>
}
