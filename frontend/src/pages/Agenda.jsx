import { useMemo, useState } from 'react'
import { agenda } from '../api/bookings'
import DetalleReserva from '../components/DetalleReserva'
import NuevaReserva from '../components/NuevaReserva'
import { Alerta, Cargando, Encabezado } from '../ui/componentes'
import { botonChico, botonPrincipal, filtro } from '../ui/estilos'
import useCarga from '../ui/useCarga'
import { diaSemana, fechaISO, fechaLinda, horaDe, sumarDias } from '../utils/fechas'

/** Arma, por cancha, qué se dibuja en cada fila de horario (libre, reserva con rowSpan, cerrado). */
function armarGrilla(canchas) {
  const horas = [...new Set(canchas.flatMap((c) => c.slots.map((s) => s.start)))].sort()
  const celdas = canchas.map((cancha) => {
    const porHora = new Map()
    for (const slot of cancha.slots) {
      if (slot.booking_id === undefined) {
        porHora.set(slot.start, { tipo: 'libre', slot })
        continue
      }
      const reserva = cancha.bookings.find((b) => b.id === slot.booking_id)
      const esInicio = horaDe(reserva.start_at) === slot.start
      const span = cancha.slots.filter((s) => s.booking_id === slot.booking_id).length
      porHora.set(slot.start, esInicio ? { tipo: 'inicio', reserva, span } : { tipo: 'continua' })
    }
    return porHora
  })
  return { horas, celdas }
}

export default function Agenda() {
  const [fecha, setFecha] = useState(() => fechaISO())
  const [nueva, setNueva] = useState(null)
  const [detalle, setDetalle] = useState(null)
  const { datos, error, cargando, recargar } = useCarga(() => agenda(fecha), fecha)

  const grilla = useMemo(() => (datos ? armarGrilla(datos.courts) : null), [datos])

  const alGuardar = async () => {
    setNueva(null)
    setDetalle(null)
    await recargar()
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <Encabezado rotuloTexto={diaSemana(fecha)} titulo={`Agenda ${fechaLinda(fecha)}`}>
        <button type="button" className={botonChico} onClick={() => setFecha(sumarDias(fecha, -1))}>← Día</button>
        <input type="date" aria-label="Fecha de la agenda" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} className={filtro} />
        <button type="button" className={botonChico} onClick={() => setFecha(sumarDias(fecha, 1))}>Día →</button>
        <button type="button" className={botonChico} onClick={() => setFecha(fechaISO())}>Hoy</button>
        <button
          type="button"
          disabled={!datos?.courts.length}
          className={botonPrincipal}
          onClick={() => setNueva({ fecha })}
        >
          Nueva reserva
        </button>
      </Encabezado>

      <Alerta>{error}</Alerta>
      {cargando && !datos && <Cargando />}

      {datos && datos.courts.length === 0 && (
        <p className="border border-dusty-grape-200 bg-white p-6 text-sm">No hay canchas activas para mostrar.</p>
      )}

      {datos && grilla && datos.courts.length > 0 && (
        <div className={`overflow-x-auto border border-dusty-grape-200 bg-white ${cargando ? 'opacity-60' : ''}`}>
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="bg-space-indigo-950 text-white">
                <th className="w-20 px-3 py-2 text-left font-mono text-[11px] uppercase tracking-wider">Hora</th>
                {datos.courts.map((c) => (
                  <th key={c.id} className="px-3 py-2 text-left font-mono text-[11px] uppercase tracking-wider">
                    {c.name} <span className="font-normal text-black-300">· {c.court_type_name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grilla.horas.map((hora) => (
                <tr key={hora} className="border-t border-dusty-grape-200">
                  <th scope="row" className="px-3 py-1.5 text-left font-mono text-xs font-semibold">{hora}</th>
                  {datos.courts.map((cancha, i) => {
                    const celda = grilla.celdas[i].get(hora)
                    if (!celda) {
                      return <td key={cancha.id} className="border-l border-dusty-grape-200 bg-dusty-grape-100 px-3 py-1.5 text-center font-mono text-[11px] text-dusty-grape-500">cerrada</td>
                    }
                    if (celda.tipo === 'continua') return null
                    if (celda.tipo === 'libre') {
                      return (
                        <td key={cancha.id} className="border-l border-dusty-grape-200 p-0">
                          <button
                            type="button"
                            onClick={() => setNueva({ fecha, court: cancha.id, hora })}
                            className="h-full w-full px-3 py-1.5 text-left font-mono text-[11px] uppercase text-dusty-grape-500 hover:bg-black-100 hover:text-space-indigo-950"
                          >
                            libre
                          </button>
                        </td>
                      )
                    }
                    const { reserva, span } = celda
                    return (
                      <td key={cancha.id} rowSpan={span} className="border-l border-dusty-grape-200 p-0 align-top">
                        <button
                          type="button"
                          onClick={() => setDetalle(reserva)}
                          className="h-full w-full bg-black-100 px-3 py-1.5 text-left hover:bg-black-200"
                        >
                          <span className="block text-sm font-bold">{reserva.client.full_name}</span>
                          <span className="block font-mono text-[11px]">{horaDe(reserva.start_at)} — {horaDe(reserva.end_at)}</span>
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {nueva && <NuevaReserva canchas={datos.courts} inicial={nueva} onClose={() => setNueva(null)} onCreada={alGuardar} />}
      {detalle && <DetalleReserva reserva={detalle} onClose={() => setDetalle(null)} onCancelada={alGuardar} />}
    </main>
  )
}
