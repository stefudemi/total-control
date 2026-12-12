import { useState } from 'react'
import {
  cambiarEstadoCancha, crearCancha, disponibilidad, editarCancha, listarCanchas, listarTarifas, listarTipos,
} from '../api/courts'
import { useAuth } from '../auth/AuthContext'
import { Alerta, Campo, Cargando, Encabezado, Insignia } from '../ui/componentes'
import Modal from '../ui/Modal'
import { botonChico, botonPrincipal, botonSecundario, campo, caja, celda, celdaCabecera, filtro, rotulo } from '../ui/estilos'
import useCarga from '../ui/useCarga'
import { fechaISO } from '../utils/fechas'

const recortar = (hora) => hora.slice(0, 5)

/** Resume el horario semanal: si es igual todos los días muestra un solo rango. */
function resumenHorario(schedules) {
  if (!schedules.length) return 'Sin horario'
  const rangos = new Set(schedules.map((s) => `${recortar(s.opening_time)} — ${recortar(s.closing_time)}`))
  if (rangos.size === 1 && schedules.length === 7) return `Todos los días ${[...rangos][0]}`
  return schedules.map((s) => `${s.weekday_name.slice(0, 3)} ${recortar(s.opening_time)}-${recortar(s.closing_time)}`).join(' · ')
}

function FormCancha({ cancha, tipos, onClose, onGuardado }) {
  const primero = cancha?.schedules[0]
  const [datos, setDatos] = useState({
    name: cancha?.name ?? '',
    court_type: cancha?.court_type ?? tipos[0]?.code ?? '',
    description: cancha?.description ?? '',
    opening_time: primero ? recortar(primero.opening_time) : '09:00',
    closing_time: primero ? recortar(primero.closing_time) : '23:00',
  })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => {
    setDatos({ ...datos, [e.target.name]: e.target.value })
    setError('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!datos.name.trim()) return setError('Escribí el nombre de la cancha.')
    if (datos.opening_time >= datos.closing_time) return setError('La hora de cierre debe ser posterior a la de apertura.')
    setEnviando(true)
    try {
      const cuerpo = { ...datos, name: datos.name.trim(), description: datos.description.trim() }
      await (cancha ? editarCancha(cancha.id, cuerpo) : crearCancha(cuerpo))
      await onGuardado()
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={cancha ? 'Editar cancha' : 'Nueva cancha'} onClose={onClose}>
      <form onSubmit={enviar} noValidate className="space-y-3">
        <Campo etiqueta="Nombre" name="name" value={datos.name} onChange={cambiar} />
        <label className={rotulo}>
          Tipo
          <select name="court_type" value={datos.court_type} onChange={cambiar} className={campo}>
            {tipos.map((t) => <option key={t.code} value={t.code}>{t.name}</option>)}
          </select>
        </label>
        <Campo etiqueta="Descripción (opcional)" name="description" value={datos.description} onChange={cambiar} />
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Apertura" name="opening_time" type="time" value={datos.opening_time} onChange={cambiar} />
          <Campo etiqueta="Cierre" name="closing_time" type="time" value={datos.closing_time} onChange={cambiar} />
        </div>
        <p className="font-mono text-[11px] text-dusty-grape-600">El horario se aplica a los 7 días de la semana.</p>
        <Alerta>{error}</Alerta>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={enviando} className={botonPrincipal}>{enviando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  )
}

function Disponibilidad({ cancha, onClose }) {
  const [fecha, setFecha] = useState(() => fechaISO())
  const { datos, error, cargando } = useCarga(() => disponibilidad(cancha.id, fecha), fecha)
  return (
    <Modal titulo={`Disponibilidad · ${cancha.name}`} onClose={onClose} ancho="max-w-xl">
      <input type="date" aria-label="Fecha" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} className={filtro} />
      <Alerta>{error}</Alerta>
      {cargando && !datos && <Cargando />}
      {datos && (
        datos.slots.length === 0 ? (
          <p className="mt-3 text-sm">La cancha no abre ese día.</p>
        ) : (
          <>
            {!datos.is_active && <p className="mt-3 font-mono text-xs">La cancha está inactiva: no hay turnos disponibles.</p>}
            <ul className={`mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-5 ${cargando ? 'opacity-60' : ''}`}>
              {datos.slots.map((s) => (
                <li
                  key={s.start}
                  className={`border px-2 py-1 text-center font-mono text-xs ${
                    s.available ? 'border-black-700 bg-black-100' : 'border-dusty-grape-200 bg-dusty-grape-100 text-dusty-grape-500 line-through'
                  }`}
                >
                  {s.start}
                </li>
              ))}
            </ul>
            <p className="mt-3 font-mono text-[11px] text-dusty-grape-600">Turnos de 30 minutos. Tachado = ocupado o no disponible.</p>
          </>
        )
      )}
    </Modal>
  )
}

export default function Canchas() {
  const { esAdmin } = useAuth()
  const [form, setForm] = useState(null) // null | 'nueva' | cancha
  const [verDisp, setVerDisp] = useState(null)
  const [aviso, setAviso] = useState({ tipo: 'error', texto: '' })
  const canchas = useCarga(() => listarCanchas())
  const tipos = useCarga(() => listarTipos())
  const tarifas = useCarga(() => listarTarifas({ active: true }))

  const alGuardar = async () => {
    setForm(null)
    await canchas.recargar()
  }

  const alternar = async (c) => {
    setAviso({ tipo: 'error', texto: '' })
    try {
      await cambiarEstadoCancha(c.id, !c.is_active)
      setAviso({ tipo: 'ok', texto: `Cancha "${c.name}" ${c.is_active ? 'desactivada' : 'activada'}.` })
      await canchas.recargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
    }
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <Encabezado rotuloTexto="Instalaciones" titulo="Canchas">
        {esAdmin && (
          <button type="button" className={botonPrincipal} disabled={!tipos.datos?.length} onClick={() => setForm('nueva')}>
            Nueva cancha
          </button>
        )}
      </Encabezado>

      <Alerta tipo={aviso.tipo}>{aviso.texto || canchas.error}</Alerta>
      {canchas.cargando && !canchas.datos && <Cargando />}

      {canchas.datos && (
        <div className={`${caja} overflow-x-auto`}>
          <table className="w-full min-w-[720px] border-collapse">
            <thead className="bg-space-indigo-950 text-white">
              <tr>{['Cancha', 'Tipo', 'Horario', 'Estado', ''].map((t) => <th key={t} className={celdaCabecera}>{t}</th>)}</tr>
            </thead>
            <tbody>
              {canchas.datos.map((c) => (
                <tr key={c.id} className="border-t border-dusty-grape-200">
                  <td className={`${celda} font-semibold`}>{c.name}{c.description && <span className="block text-xs font-normal text-dusty-grape-600">{c.description}</span>}</td>
                  <td className={celda}>{c.court_type_name}</td>
                  <td className={`${celda} font-mono text-xs`}>{resumenHorario(c.schedules)}</td>
                  <td className={celda}><Insignia activo={c.is_active} /></td>
                  <td className={`${celda} flex flex-wrap gap-2`}>
                    <button type="button" className={botonChico} onClick={() => setVerDisp(c)}>Disponibilidad</button>
                    {esAdmin && <button type="button" className={botonChico} onClick={() => setForm(c)}>Editar</button>}
                    {esAdmin && <button type="button" className={botonChico} onClick={() => alternar(c)}>{c.is_active ? 'Desactivar' : 'Activar'}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tarifas.datos?.length > 0 && (
        <section className={`${caja} p-6`}>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-space-indigo-500">Tarifas vigentes</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {tarifas.datos.map((t) => (
              <li key={t.id} className="border border-dusty-grape-200 p-3 font-mono text-xs">
                <strong>{t.court_type_name}</strong>
                <br />
                {recortar(t.start_time)} — {recortar(t.end_time)}
                <br />
                ${Number(t.price_per_hour).toLocaleString('es-AR')} / hora
              </li>
            ))}
          </ul>
        </section>
      )}

      {form && tipos.datos && <FormCancha cancha={form === 'nueva' ? null : form} tipos={tipos.datos.filter((t) => t.is_active)} onClose={() => setForm(null)} onGuardado={alGuardar} />}
      {verDisp && <Disponibilidad cancha={verDisp} onClose={() => setVerDisp(null)} />}
    </main>
  )
}
