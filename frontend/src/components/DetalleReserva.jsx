import { useState } from 'react'
import { cancelarReserva } from '../api/bookings'
import { Alerta } from '../ui/componentes'
import Modal from '../ui/Modal'
import { botonPrincipal, botonSecundario } from '../ui/estilos'
import { duracionLinda, fechaHoraLinda, horaDe } from '../utils/fechas'

function Fila({ nombre, valor }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="text-dusty-grape-600">{nombre}</dt>
      <dd className="text-right font-bold break-words">{valor}</dd>
    </div>
  )
}

/** Detalle de una reserva con la acción de cancelarla (queda registrada, no se borra). */
export default function DetalleReserva({ reserva, onClose, onCancelada }) {
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const confirmada = reserva.status === 'confirmed'

  const cancelar = async () => {
    if (!window.confirm('¿Cancelar esta reserva? Queda registrada como cancelada.')) return
    setEnviando(true)
    try {
      await cancelarReserva(reserva.id)
      await onCancelada()
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={`Reserva #${reserva.id}`} onClose={onClose}>
      <dl className="divide-y divide-dusty-grape-200 font-mono text-xs">
        <Fila nombre="CANCHA" valor={reserva.court.name} />
        <Fila nombre="INICIO" valor={fechaHoraLinda(reserva.start_at)} />
        <Fila nombre="FIN" valor={horaDe(reserva.end_at)} />
        <Fila nombre="DURACIÓN" valor={duracionLinda(reserva.duration_minutes)} />
        <Fila nombre="CLIENTE" valor={reserva.client.full_name} />
        <Fila nombre="TELÉFONO" valor={reserva.client.phone} />
        <Fila nombre="ESTADO" valor={confirmada ? 'Confirmada' : 'Cancelada'} />
        {reserva.notes && <Fila nombre="NOTAS" valor={reserva.notes} />}
        <Fila nombre="CREADA POR" valor={`${reserva.created_by.full_name} · ${fechaHoraLinda(reserva.created_at)}`} />
        {reserva.cancelled_by && (
          <Fila nombre="CANCELADA POR" valor={`${reserva.cancelled_by.full_name} · ${fechaHoraLinda(reserva.cancelled_at)}`} />
        )}
      </dl>
      <div className="mt-4 space-y-3">
        <Alerta>{error}</Alerta>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={botonSecundario}>Cerrar</button>
          {confirmada && (
            <button type="button" onClick={cancelar} disabled={enviando} className={botonPrincipal}>
              {enviando ? 'Cancelando…' : 'Cancelar reserva'}
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}
