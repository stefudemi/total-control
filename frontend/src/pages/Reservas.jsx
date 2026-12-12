import { useState } from 'react'
import { listarReservas } from '../api/bookings'
import { listarCanchas } from '../api/courts'
import DetalleReserva from '../components/DetalleReserva'
import NuevaReserva from '../components/NuevaReserva'
import { Alerta, Cargando, Encabezado, Insignia } from '../ui/componentes'
import { botonChico, botonPrincipal, caja, celda, celdaCabecera, filtro } from '../ui/estilos'
import useCarga from '../ui/useCarga'
import { duracionLinda, fechaISO, fechaLinda, fechaDe, horaDe } from '../utils/fechas'

export default function Reservas() {
  const [filtros, setFiltros] = useState({ date: fechaISO(), court: '', status: '' })
  const [nueva, setNueva] = useState(false)
  const [detalle, setDetalle] = useState(null)
  const canchas = useCarga(() => listarCanchas({ active: true }))
  const reservas = useCarga(() => listarReservas(filtros), filtros)

  const cambiar = (e) => setFiltros({ ...filtros, [e.target.name]: e.target.value })
  const alGuardar = async () => {
    setNueva(false)
    setDetalle(null)
    await reservas.recargar()
  }

  const lista = reservas.datos ?? []

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <Encabezado rotuloTexto="Turnos" titulo="Reservas">
        <button type="button" className={botonPrincipal} disabled={!canchas.datos?.length} onClick={() => setNueva(true)}>
          Nueva reserva
        </button>
      </Encabezado>

      <section className={`${caja} flex flex-wrap items-center gap-2 p-4`} aria-label="Filtros">
        <input type="date" name="date" aria-label="Fecha" value={filtros.date} onChange={cambiar} className={filtro} />
        <button type="button" className={botonChico} onClick={() => setFiltros({ ...filtros, date: '' })}>Todas las fechas</button>
        <select name="court" aria-label="Cancha" value={filtros.court} onChange={cambiar} className={filtro}>
          <option value="">Todas las canchas</option>
          {canchas.datos?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select name="status" aria-label="Estado" value={filtros.status} onChange={cambiar} className={filtro}>
          <option value="">Todos los estados</option>
          <option value="confirmed">Confirmadas</option>
          <option value="cancelled">Canceladas</option>
        </select>
      </section>

      <Alerta>{reservas.error || canchas.error}</Alerta>
      {reservas.cargando && !reservas.datos && <Cargando />}

      {reservas.datos && (
        lista.length === 0 ? (
          <p className={`${caja} p-6 text-sm`}>No hay reservas con esos filtros.</p>
        ) : (
          <div className={`${caja} overflow-x-auto ${reservas.cargando ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[720px] border-collapse">
              <thead className="bg-space-indigo-950 text-white">
                <tr>
                  {['Fecha', 'Horario', 'Cancha', 'Cliente', 'Duración', 'Estado', ''].map((t) => (
                    <th key={t} className={celdaCabecera}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lista.map((r) => (
                  <tr key={r.id} className="border-t border-dusty-grape-200">
                    <td className={celda}>{fechaLinda(fechaDe(r.start_at))}</td>
                    <td className={`${celda} font-mono`}>{horaDe(r.start_at)} — {horaDe(r.end_at)}</td>
                    <td className={celda}>{r.court.name}</td>
                    <td className={celda}>{r.client.full_name}<span className="block font-mono text-[11px] text-dusty-grape-600">{r.client.phone}</span></td>
                    <td className={celda}>{duracionLinda(r.duration_minutes)}</td>
                    <td className={celda}><Insignia activo={r.status === 'confirmed'} textoActivo="Confirmada" textoInactivo="Cancelada" /></td>
                    <td className={celda}><button type="button" className={botonChico} onClick={() => setDetalle(r)}>Ver</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {nueva && <NuevaReserva canchas={canchas.datos} inicial={{ fecha: filtros.date || fechaISO() }} onClose={() => setNueva(false)} onCreada={alGuardar} />}
      {detalle && <DetalleReserva reserva={detalle} onClose={() => setDetalle(null)} onCancelada={alGuardar} />}
    </main>
  )
}
