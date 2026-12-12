import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { cerrarSesion, iniciarSesion, usuarioActual } from '../api/auth'
import { guardarToken, leerToken, onNoAutorizado } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  // Si hay token guardado hay que validarlo antes de decidir qué mostrar.
  const [cargando, setCargando] = useState(() => Boolean(leerToken()))

  useEffect(() => {
    onNoAutorizado(() => {
      guardarToken(null)
      setUsuario(null)
    })
    if (!leerToken()) return
    usuarioActual()
      .then(setUsuario)
      .catch(() => guardarToken(null))
      .finally(() => setCargando(false))
  }, [])

  const login = useCallback(async (username, password) => {
    setUsuario(await iniciarSesion(username, password))
  }, [])

  const logout = useCallback(async () => {
    try {
      await cerrarSesion()
    } catch {
      // Aunque falle el aviso al servidor, la sesión local se cierra igual.
    }
    setUsuario(null)
  }, [])

  const valor = useMemo(
    () => ({ usuario, cargando, login, logout, esAdmin: usuario?.role === 'admin' }),
    [usuario, cargando, login, logout],
  )
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return contexto
}
