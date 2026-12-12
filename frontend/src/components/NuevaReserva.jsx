import { useEffect, useState } from 'react'
import { crearReserva } from '../api/bookings'
import { listarClientes } from '../api/clients'
import { Alerta, Campo } from '../ui/componentes'
import Modal from '../ui/Modal'
import { botonPrincipal, botonSecundario, campo, rotulo } from '../ui/estilos'
import { duracionLinda, fechaLinda, inicioISO } from '../utils/fechas'

const DURACIONES = [60, 90, 120, 150, 180, 30]

/** Alta de reserva: elige un cliente existente o carga uno nuevo en el momento. */
export default function NuevaReserva({ canchas, inicial, onClose, onCreada }) {
  const [form, setForm] = useState({
    court: inicial.court ?? canchas[0]?.id ?? '',
    fecha: inicial.fecha,
    hora: inicial.hora ?? '18:00',
    duracion: 60,
    notas: '',
  })
  const [modo, setModo] = useState('existente')
  const [busqueda, setBusqueda] = useState('')
  const [resultados, setResultados] = useState([])
  const [cliente, setCliente] = useState(null)
  const [nuevo, setNuevo] = useState({ first_name: '', last_name: '', phone: '', email: '' })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Búsqueda de clientes con una pequeña espera para no consultar en cada tecla.
  useEffect(() => {
    if (modo !== 'existente' || busqueda.trim().length < 2) return
    let vigente = true
    const espera = setTimeout(() => {
      listarClientes({ search: busqueda.trim() })
        .then((r) => vigente && setResultados(r.results))
        .catch(() => vigente && setResultados([]))
    }, 300)
    return () => {
      vigente = false
      clearTimeout(espera)
    }
  }, [busqueda, modo])

  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }
  const cambiarNuevo = (e) => {
    setNuevo({ ...nuevo, [e.target.name]: e.target.value })
    setError('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!form.court || !form.fecha || !form.hora) return setError('Completá cancha, fecha y hora.')
    const datos = {
      court: Number(form.court),
      start_at: inicioISO(form.fecha, form.hora),
      duration_minutes: Number(form.duracion),
      notes: form.notas.trim(),
    }
    if (modo === 'existente') {
      if (!cliente) return setError('Elegí un cliente de la lista.')
      datos.client_id = cliente.id
    } else {
      if (!nuevo.first_name.trim() || !nuevo.last_name.trim() || !nuevo.phone.trim()) {
        return setError('Nombre, apellido y teléfono del cliente son obligatorios.')
      }
      datos.client = {
        first_name: nuevo.first_name.trim(),
        last_name: nuevo.last_name.trim(),
        phone: nuevo.phone.trim(),
        email: nuevo.email.trim(),
      }
    }
    setEnviando(true)
    try {
      await onCreada(await crearReserva(datos))
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  const pestana = (valor, texto) => (
    <button
      type="button"
      onClick={() => {
        setModo(valor)
        setError('')
      }}
      className={`h-9 flex-1 border font-mono text-xs uppercase ${
        modo === valor ? 'border-transparent bg-space-indigo-950 text-white' : 'border-dusty-grape-200 hover:bg-black-100'
      }`}
    >
      {texto}
    </button>
  )

  return (
    <Modal titulo="Nueva reserva" onClose={onClose}>
      <form onSubmit={enviar} noValidate className="space-y-3">
        <label className={rotulo}>
          Cancha
          <select name="court" value={form.court} onChange={cambiar} className={campo}>
            {canchas.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Fecha" name="fecha" type="date" value={form.fecha} onChange={cambiar} />
          <Campo etiqueta="Hora de inicio" name="hora" type="time" step="1800" value={form.hora} onChange={cambiar} />
        </div>
        <label className={rotulo}>
          Duración
          <select name="duracion" value={form.duracion} onChange={cambiar} className={campo}>
            {[...DURACIONES].sort((a, b) => a - b).map((d) => (
              <option key={d} value={d}>{duracionLinda(d)}</option>
            ))}
          </select>
        </label>

        <fieldset className="space-y-2 border border-dusty-grape-200 p-3">
          <legend className="px-1 font-mono text-[11px] font-semibold uppercase tracking-wider">Cliente</legend>
          <div className="flex gap-2">
            {pestana('existente', 'Existente')}
            {pestana('nuevo', 'Nuevo')}
          </div>
          {modo === 'existente' ? (
            <>
              {cliente ? (
                <p className="flex items-center justify-between border border-black-700 bg-black-100 p-2 text-sm">
                  <span><strong>{cliente.first_name} {cliente.last_name}</strong> · {cliente.phone}</span>
                  <button type="button" onClick={() => setCliente(null)} className="font-mono text-xs underline">cambiar</button>
                </p>
              ) : (
                <>
                  <Campo etiqueta="Buscar por nombre o teléfono" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
                  {busqueda.trim().length >= 2 && (
                    <ul className="max-h-40 overflow-auto border border-dusty-grape-200">
                      {resultados.length === 0 && <li className="p-2 text-sm text-dusty-grape-600">Sin resultados.</li>}
                      {resultados.map((c) => (
                        <li key={c.id}>
                          <button type="button" onClick={() => setCliente(c)} className="w-full px-2 py-1.5 text-left text-sm hover:bg-black-100">
                            {c.first_name} {c.last_name} · {c.phone}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Campo etiqueta="Nombre" name="first_name" value={nuevo.first_name} onChange={cambiarNuevo} />
              <Campo etiqueta="Apellido" name="last_name" value={nuevo.last_name} onChange={cambiarNuevo} />
              <Campo etiqueta="Teléfono" name="phone" type="tel" value={nuevo.phone} onChange={cambiarNuevo} />
              <Campo etiqueta="Email (opcional)" name="email" type="email" value={nuevo.email} onChange={cambiarNuevo} />
            </div>
          )}
        </fieldset>

        <Campo etiqueta="Notas (opcional)" name="notas" value={form.notas} onChange={cambiar} />
        <p className="font-mono text-[11px] text-dusty-grape-600">Reserva para el {fechaLinda(form.fecha)}.</p>
        <Alerta>{error}</Alerta>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={enviando} className={botonPrincipal}>
            {enviando ? 'Guardando…' : 'Confirmar ↗'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
