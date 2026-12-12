import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Alerta, Campo } from '../ui/componentes'
import { botonPrincipal } from '../ui/estilos'

export default function Login() {
  const { usuario, login } = useAuth()
  const navegar = useNavigate()
  const { state } = useLocation()
  const [datos, setDatos] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (usuario) return <Navigate to={state?.desde ?? '/'} replace />

  const cambiar = (e) => {
    setDatos({ ...datos, [e.target.name]: e.target.value })
    setError('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!datos.username.trim() || !datos.password) return setError('Completá usuario y contraseña.')
    setEnviando(true)
    try {
      await login(datos.username.trim(), datos.password)
      navegar(state?.desde ?? '/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-dusty-grape-50 px-4">
      <div className="w-full max-w-sm border-2 border-space-indigo-950 bg-white">
        <div className="flex items-center gap-2.5 bg-space-indigo-950 px-4 py-3 text-white">
          <span className="grid size-7 place-items-center border border-[#33ffff]/40 bg-[#0f0d16] font-mono text-[11px] font-bold text-[#33ffff]">
            TC
          </span>
          <span className="font-display text-xl font-extrabold uppercase tracking-tight">Total_Control</span>
        </div>
        <form onSubmit={enviar} noValidate className="space-y-3 p-6">
          <h1 className="font-display text-3xl font-extrabold uppercase">Ingreso del personal</h1>
          <Campo etiqueta="Usuario" name="username" value={datos.username} onChange={cambiar} autoComplete="username" autoFocus />
          <Campo etiqueta="Contraseña" name="password" type="password" value={datos.password} onChange={cambiar} autoComplete="current-password" />
          <Alerta>{error}</Alerta>
          <button type="submit" disabled={enviando} className={`${botonPrincipal} w-full`}>
            {enviando ? 'Ingresando…' : 'Ingresar ↗'}
          </button>
        </form>
      </div>
    </main>
  )
}
