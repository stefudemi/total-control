import { useEffect, useRef, useState } from 'react'
import { guardarTurno, leerTurnos } from '../turnos'

const campo = 'mt-1 h-10 w-full border border-dusty-grape-200 bg-white px-3 font-sans text-sm normal-case tracking-normal focus:border-space-indigo-950'
const rotulo = 'block font-mono text-[11px] font-semibold uppercase tracking-wider'
const botonPrincipal = 'flex h-11 w-full items-center justify-center bg-space-indigo-950 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-space-indigo-600'

function Fila({ nombre, valor }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="text-dusty-grape-600">{nombre}</dt>
      <dd className="text-right font-bold break-words">{valor}</dd>
    </div>
  )
}

export default function ReservationModal({ reserva, onClose }) {
  const dialogo = useRef(null)
  const [datos, setDatos] = useState({ nombre: '', telefono: '', email: '' })
  const [error, setError] = useState('')
  const [codigo, setCodigo] = useState(null)

  const { cancha, dia, inicio, fin, precio } = reserva
  const fechaLinda = dia.split('-').reverse().join('/')
  const horario = `${inicio} — ${fin}`
  const tarifa = `$${precio.toLocaleString('es-AR')}`

  // showModal() bloquea el fondo, atrapa el foco y permite cerrar con Escape.
  useEffect(() => {
    if (!dialogo.current.open) dialogo.current.showModal()
  }, [])

  const cambiar = (e) => {
    setDatos({ ...datos, [e.target.name]: e.target.value })
    setError('')
  }

  const confirmar = (e) => {
    e.preventDefault()
    if (!datos.nombre.trim()) return setError('Escribí tu nombre y apellido.')
    if (datos.telefono.replace(/\D/g, '').length < 8) {
      return setError('Escribí un teléfono con al menos 8 números.')
    }
    // Código que no se repita con los turnos ya guardados.
    const usados = leerTurnos().map((t) => t.codigo)
    let nuevo
    do {
      nuevo = `TC-${Math.floor(1000 + Math.random() * 9000)}`
    } while (usados.includes(nuevo))

    try {
      guardarTurno({
        codigo: nuevo,
        pista: cancha.nombre,
        dia,
        inicio,
        fin,
        precio,
        nombre: datos.nombre.trim(),
        telefono: datos.telefono,
        email: datos.email,
        estado: 'PEND',
      })
    } catch {
      return setError('No se pudo guardar el turno en este navegador.')
    }
    setCodigo(nuevo)
  }

  const mensaje = `Turno #${codigo} - ${cancha.nombre}\nFecha: ${fechaLinda}\nHorario: ${horario} hs\nA nombre de: ${datos.nombre.trim()}`

  return (
    <dialog
      ref={dialogo}
      onClose={onClose}
      aria-labelledby="titulo-modal"
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md border-2 border-space-indigo-950 bg-white p-0 text-space-indigo-950 shadow-2xl backdrop:bg-space-indigo-950/60"
    >
      <div className="flex items-center justify-between bg-space-indigo-950 px-4 py-3 text-white">
        <h2 id="titulo-modal" className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider">
          <span className="size-2 bg-black-400" />
          {codigo ? 'Comprobante digital' : 'Reserva rápida'}
        </h2>
        <button type="button" onClick={onClose} className="font-mono text-xs hover:text-black-300">
          [ CERRAR ]
        </button>
      </div>

      <div className="p-4 sm:p-6">
        {!codigo ? (
          <>
            <div className="border border-dusty-grape-200 bg-dusty-grape-50 p-4">
              <p className="font-display text-2xl font-extrabold uppercase">{cancha.nombre}</p>
              <p className="font-mono text-xs">{fechaLinda} · {horario} hs</p>
              <p className="font-mono text-xs font-bold">{tarifa}</p>
            </div>

            <form onSubmit={confirmar} noValidate className="mt-4 space-y-3">
              <label className={rotulo}>
                Nombre y apellido
                <input name="nombre" value={datos.nombre} onChange={cambiar} autoComplete="name" required className={campo} />
              </label>
              <label className={rotulo}>
                WhatsApp / Teléfono
                <input name="telefono" type="tel" value={datos.telefono} onChange={cambiar} autoComplete="tel" required className={campo} />
              </label>
              <label className={rotulo}>
                Email (opcional)
                <input name="email" type="email" value={datos.email} onChange={cambiar} autoComplete="email" className={campo} />
              </label>

              {error && (
                <p role="alert" className="border border-white-500 bg-white-100 p-2 font-mono text-xs text-white-800">
                  {error}
                </p>
              )}

              <button type="submit" className={botonPrincipal}>Confirmar turno ↗</button>
            </form>
          </>
        ) : (
          <>
            <div className="border border-dusty-grape-200">
              <div className="flex items-center justify-between border-b border-dusty-grape-200 bg-dusty-grape-50 p-4">
                <p className="font-mono text-lg font-bold">#{codigo}</p>
                <span className="border border-black-700 bg-black-100 px-2 py-0.5 font-mono text-[11px] font-bold text-black-950">
                  PEND
                </span>
              </div>
              <dl className="divide-y divide-dusty-grape-200 px-4 py-2 font-mono text-xs">
                <Fila nombre="PISTA" valor={cancha.nombre} />
                <Fila nombre="FECHA" valor={fechaLinda} />
                <Fila nombre="HORARIO" valor={`${horario} hs`} />
                <Fila nombre="TARIFA" valor={tarifa} />
                <Fila nombre="TITULAR" valor={datos.nombre.trim()} />
                <Fila nombre="TELÉFONO" valor={datos.telefono} />
              </dl>
              <div className="bg-hazard-stripes h-3" />
            </div>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`}
              target="_blank"
              rel="noreferrer"
              className={`${botonPrincipal} mt-4`}
            >
              Compartir por WhatsApp ↗
            </a>
          </>
        )}
      </div>
    </dialog>
  )
}
