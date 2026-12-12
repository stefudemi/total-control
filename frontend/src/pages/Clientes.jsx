import { useState } from 'react'
import { crearCliente, editarCliente, historialCliente, listarClientes } from '../api/clients'
import { Alerta, Campo, Cargando, Encabezado, Insignia } from '../ui/componentes'
import Modal from '../ui/Modal'
import { botonChico, botonPrincipal, botonSecundario, caja, celda, celdaCabecera, filtro } from '../ui/estilos'
import useCarga from '../ui/useCarga'
import { duracionLinda, fechaDe, fechaLinda, horaDe } from '../utils/fechas'

function FormCliente({ cliente, onClose, onGuardado }) {
  const [datos, setDatos] = useState({
    first_name: cliente?.first_name ?? '',
    last_name: cliente?.last_name ?? '',
    phone: cliente?.phone ?? '',
    email: cliente?.email ?? '',
  })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => {
    setDatos({ ...datos, [e.target.name]: e.target.value })
    setError('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!datos.first_name.trim() || !datos.last_name.trim() || !datos.phone.trim()) {
      return setError('Nombre, apellido y teléfono son obligatorios.')
    }
    setEnviando(true)
    const cuerpo = { ...datos, first_name: datos.first_name.trim(), last_name: datos.last_name.trim(), phone: datos.phone.trim(), email: datos.email.trim() }
    try {
      await (cliente ? editarCliente(cliente.id, cuerpo) : crearCliente(cuerpo))
      await onGuardado()
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={cliente ? 'Editar cliente' : 'Nuevo cliente'} onClose={onClose}>
      <form onSubmit={enviar} noValidate className="space-y-3">
        <Campo etiqueta="Nombre" name="first_name" value={datos.first_name} onChange={cambiar} />
        <Campo etiqueta="Apellido" name="last_name" value={datos.last_name} onChange={cambiar} />
        <Campo etiqueta="Teléfono" name="phone" type="tel" value={datos.phone} onChange={cambiar} />
        <Campo etiqueta="Email (opcional)" name="email" type="email" value={datos.email} onChange={cambiar} />
        <Alerta>{error}</Alerta>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={enviando} className={botonPrincipal}>{enviando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  )
}

function Historial({ cliente, onClose }) {
  const { datos, error, cargando } = useCarga(() => historialCliente(cliente.id), cliente.id)
  return (
    <Modal titulo={`Historial · ${cliente.first_name} ${cliente.last_name}`} onClose={onClose} ancho="max-w-xl">
      <Alerta>{error}</Alerta>
      {cargando && <Cargando />}
      {datos && (datos.length === 0 ? (
        <p className="text-sm">Este cliente todavía no tiene reservas.</p>
      ) : (
        <ul className="divide-y divide-dusty-grape-200">
          {datos.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span>
                <strong>{fechaLinda(fechaDe(r.start_at))}</strong> · {horaDe(r.start_at)} — {horaDe(r.end_at)} · {r.court.name} · {duracionLinda(r.duration_minutes)}
              </span>
              <Insignia activo={r.status === 'confirmed'} textoActivo="Confirmada" textoInactivo="Cancelada" />
            </li>
          ))}
        </ul>
      ))}
    </Modal>
  )
}

export default function Clientes() {
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [form, setForm] = useState(null) // null | 'nuevo' | cliente
  const [historial, setHistorial] = useState(null)
  const { datos, error, cargando, recargar } = useCarga(
    () => listarClientes({ search: busqueda.trim(), page: pagina }),
    { busqueda: busqueda.trim(), pagina },
  )

  const alGuardar = async () => {
    setForm(null)
    await recargar()
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <Encabezado rotuloTexto="Registro" titulo="Clientes">
        <input
          type="search"
          aria-label="Buscar cliente"
          placeholder="Nombre, apellido o teléfono"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value)
            setPagina(1)
          }}
          className={`${filtro} w-64 normal-case`}
        />
        <button type="button" className={botonPrincipal} onClick={() => setForm('nuevo')}>Nuevo cliente</button>
      </Encabezado>

      <Alerta>{error}</Alerta>
      {cargando && !datos && <Cargando />}

      {datos && (
        datos.results.length === 0 ? (
          <p className={`${caja} p-6 text-sm`}>No se encontraron clientes.</p>
        ) : (
          <div className={`${caja} overflow-x-auto ${cargando ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[640px] border-collapse">
              <thead className="bg-space-indigo-950 text-white">
                <tr>{['Apellido y nombre', 'Teléfono', 'Email', ''].map((t) => <th key={t} className={celdaCabecera}>{t}</th>)}</tr>
              </thead>
              <tbody>
                {datos.results.map((c) => (
                  <tr key={c.id} className="border-t border-dusty-grape-200">
                    <td className={`${celda} font-semibold`}>{c.last_name}, {c.first_name}</td>
                    <td className={`${celda} font-mono`}>{c.phone}</td>
                    <td className={celda}>{c.email || '—'}</td>
                    <td className={`${celda} flex gap-2`}>
                      <button type="button" className={botonChico} onClick={() => setForm(c)}>Editar</button>
                      <button type="button" className={botonChico} onClick={() => setHistorial(c)}>Historial</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between border-t border-dusty-grape-200 px-3 py-2 font-mono text-xs">
              <span>{datos.count} cliente{datos.count === 1 ? '' : 's'} · página {pagina}</span>
              <span className="flex gap-2">
                <button type="button" className={botonChico} disabled={!datos.previous} onClick={() => setPagina(pagina - 1)}>← Anterior</button>
                <button type="button" className={botonChico} disabled={!datos.next} onClick={() => setPagina(pagina + 1)}>Siguiente →</button>
              </span>
            </div>
          </div>
        )
      )}

      {form && <FormCliente cliente={form === 'nuevo' ? null : form} onClose={() => setForm(null)} onGuardado={alGuardar} />}
      {historial && <Historial cliente={historial} onClose={() => setHistorial(null)} />}
    </main>
  )
}
