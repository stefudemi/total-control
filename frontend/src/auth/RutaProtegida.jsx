import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

/** Exige sesión iniciada y, opcionalmente, rol de administrador. */
export default function RutaProtegida({ soloAdmin = false }) {
  const { usuario, cargando, esAdmin } = useAuth()
  const ubicacion = useLocation()

  if (cargando) {
    return <p className="p-8 text-center font-mono text-xs uppercase tracking-wider">Verificando sesión…</p>
  }
  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  if (soloAdmin && !esAdmin) return <Navigate to="/" replace />
  return <Outlet />
}
