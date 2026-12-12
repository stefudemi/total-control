import { useState } from 'react'
import { leerTurnos } from '../turnos'

const TELEFONO_CLUB = '1100000000'

const soloNumeros = (texto) => texto.replace(/\D/g, '')
const boton = 'flex h-10 items-center justify-center font-mono text-xs font-semibold uppercase tracking-wider'

function Ticket({ turno }) {
  const fecha = turno.dia.split('-').reverse().join('/')
  const horario = `${turno.inicio} — ${turno.fin} hs`
  const mensaje = `Turno #${turno.codigo} - ${turno.pista}\nFecha: ${fecha}\nHorario: ${horario}\nA nombre de: ${turno.nombre}`
  const filas = [
    ['FECHA', fecha],
    ['HORARIO', horario],
    ['TARIFA', `$${turno.precio.toLocaleString('es-AR')}`],
    ['TITULAR', turno.nombre],
  ]

  return (
    <article className="flex flex-col border border-dusty-grape-200 bg-white">
      <div className="flex items-center justify-between border-b border-dusty-grape-200 bg-dusty-grape-50 px-4 py-2">
        <p className="font-mono text-xs font-bold">TICKET #{turno.codigo}</p>
        <span className="border border-black-700 bg-black-100 px-2 py-0.5 font-mono text-[11px] font-bold text-black-950">
          {turno.estado}
        </span>
      </div>

      <div className="flex-1 p-4">
        <h2 className="font-display text-2xl font-extrabold uppercase">{turno.pista}</h2>
        <dl className="mt-2 divide-y divide-dusty-grape-200 font-mono text-xs">
          {filas.map(([nombre, valor]) => (
            <div key={nombre} className="flex justify-between gap-4 py-1.5">
              <dt className="text-dusty-grape-600">{nombre}</dt>
              <dd className="min-w-0 text-right font-bold break-words">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid grid-cols-2 divide-x divide-dusty-grape-200 border-t border-dusty-grape-200">
        <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer" className={`${boton} hover:bg-black-100`}>
          Compartir ↗
        </a>
        <a href={`tel:${TELEFONO_CLUB}`} className={`${boton} hover:bg-black-100`}>
          Llamar Club
        </a>
      </div>
    </article>
  )
}

export default function Turns() {
  const [telefono, setTelefono] = useState('')
  const [resultados, setResultados] = useState(null)
  const [error, setError] = useState('')

  const buscar = (e) => {
    e.preventDefault()
    const numero = soloNumeros(telefono)
    if (numero.length < 8) {
      setResultados(null)
      return setError('Escribí un teléfono con al menos 8 números.')
    }
    setError('')
    setResultados(
      leerTurnos()
        .filter((t) => soloNumeros(t.telefono) === numero)
        .sort((a, b) => `${a.dia} ${a.inicio}`.localeCompare(`${b.dia} ${b.inicio}`)),
    )
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <section className="border border-dusty-grape-200 bg-white p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-space-indigo-500">Tus reservas</p>
        <h1 className="font-display text-4xl font-extrabold uppercase">Mis turnos</h1>

        <form onSubmit={buscar} noValidate className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="tel"
            aria-label="Teléfono"
            placeholder="Tu teléfono"
            autoComplete="tel"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            className="h-11 flex-1 border border-dusty-grape-200 px-3 text-sm focus:border-space-indigo-950"
          />
          <button type="submit" className={`${boton} h-11 bg-space-indigo-950 px-5 text-white hover:bg-space-indigo-600`}>
            Buscar turnos ↗
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-3 border border-white-500 bg-white-100 p-2 font-mono text-xs text-white-800">
            {error}
          </p>
        )}
      </section>

      {resultados &&
        (resultados.length === 0 ? (
          <p className="border border-dusty-grape-200 bg-white p-6 text-sm">
            No encontramos turnos con ese teléfono. Revisá que sea el mismo que usaste al reservar.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {resultados.map((turno) => (
              <Ticket key={turno.codigo} turno={turno} />
            ))}
          </div>
        ))}
    </main>
  )
}
