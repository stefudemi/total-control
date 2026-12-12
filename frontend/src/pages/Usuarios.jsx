import { useState } from 'react'
import { cambiarEstadoUsuario, crearUsuario, listarUsuarios } from '../api/auth'
import { useAuth } from '../auth/AuthContext'
import { Alerta, Campo, Cargando, Encabezado, Insignia } from '../ui/componentes'
import Modal from '../ui/Modal'
import { botonChico, botonPrincipal, botonSecundario, caja, celda, celdaCabecera } from '../ui/estilos'
import useCarga from '../ui/useCarga'

function FormUsuario({ onClose, onGuardado }) {
  const [datos, setDatos] = useState({ username: '', password: '', first_name: '', last_name: '', email: '' })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => {
    setDatos({ ...datos, [e.target.name]: e.target.value })
    setError('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!datos.username.trim() || !datos.password) return setError('Usuario y contraseña son obligatorios.')
    setEnviando(true)
    try {
      await crearUsuario({ ...datos, username: datos.username.trim() })
      await onGuardado()
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <Modal titulo="Nuevo empleado" onClose={onClose}>
      <form onSubmit={enviar} noValidate className="space-y-3">
        <Campo etiqueta="Usuario" name="username" value={datos.username} onChange={cambiar} autoComplete="off" />
        <Campo etiqueta="Contraseña" name="password" type="password" value={datos.password} onChange={cambiar} autoComplete="new-password" />
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Nombre" name="first_name" value={datos.first_name} onChange={cambiar} />
          <Campo etiqueta="Apellido" name="last_name" value={datos.last_name} onChange={cambiar} />
        </div>
        <Campo etiqueta="Email (opcional)" name="email" type="email" value={datos.email} onChange={cambiar} />
        <Alerta>{error}</Alerta>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={enviando} className={botonPrincipal}>{enviando ? 'Guardando…' : 'Crear empleado'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Usuarios() {
  const { usuario } = useAuth()
  const [nuevo, setNuevo] = useState(false)
  const [aviso, setAviso] = useState('')
  const { datos, error, cargando, recargar } = useCarga(() => listarUsuarios())

  const alGuardar = async () => {
    setNuevo(false)
    await recargar()
  }

  const alternar = async (u) => {
    setAviso('')
    try {
      await cambiarEstadoUsuario(u.id, !u.is_active)
      await recargar()
    } catch (err) {
      setAviso(err.message)
    }
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <Encabezado rotuloTexto="Administración" titulo="Usuarios">
        <button type="button" className={botonPrincipal} onClick={() => setNuevo(true)}>Nuevo empleado</button>
      </Encabezado>

      <Alerta>{aviso || error}</Alerta>
      {cargando && !datos && <Cargando />}

      {datos && (
        <div className={`${caja} overflow-x-auto`}>
          <table className="w-full min-w-[640px] border-collapse">
            <thead className="bg-space-indigo-950 text-white">
              <tr>{['Usuario', 'Nombre', 'Rol', 'Estado', ''].map((t) => <th key={t} className={celdaCabecera}>{t}</th>)}</tr>
            </thead>
            <tbody>
              {datos.map((u) => (
                <tr key={u.id} className="border-t border-dusty-grape-200">
                  <td className={`${celda} font-mono`}>{u.username}</td>
                  <td className={celda}>{[u.first_name, u.last_name].filter(Boolean).join(' ') || '—'}</td>
                  <td className={celda}>{u.role === 'admin' ? 'Administrador' : 'Empleado'}</td>
                  <td className={celda}><Insignia activo={u.is_active} textoActivo="Activo" textoInactivo="Inactivo" /></td>
                  <td className={celda}>
                    {u.id !== usuario.id && (
                      <button type="button" className={botonChico} onClick={() => alternar(u)}>{u.is_active ? 'Desactivar' : 'Activar'}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {nuevo && <FormUsuario onClose={() => setNuevo(false)} onGuardado={alGuardar} />}
    </main>
  )
}
