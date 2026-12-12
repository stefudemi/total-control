import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ReservationModal from '../components/ReservationModal'

// Datos de ejemplo
const canchas = [
  { id: '01', nombre: 'Central Panorámica', tipo: 'Techada', detalle: 'Vidrio 12 mm y césped profesional.', tarifa: 27000, ocupados: ['10:00', '10:30', '11:00', '18:00', '18:30', '19:00'] },
  { id: '02', nombre: 'Pista Norte', tipo: 'Techada', detalle: 'Iluminación LED y piso nuevo.', tarifa: 27000, ocupados: ['14:00', '14:30', '20:00', '20:30', '21:00'] },
  { id: '03', nombre: 'Pista Jardín', tipo: 'Descubierta', detalle: 'Al aire libre, ideal para la tarde.', tarifa: 22000, ocupados: ['09:00', '09:30', '17:00', '17:30'] },
  { id: '04', nombre: 'Pista Sur', tipo: 'Descubierta', detalle: 'En mantenimiento.', tarifa: 22000, fueraDeServicio: true, ocupados: [] },
]

const APERTURA = 9 * 60
const CIERRE = 23 * 60

const franjas = {
  todo: [0, 24 * 60],
  manana: [8 * 60, 13 * 60],
  tarde: [13 * 60, 18 * 60],
  noche: [18 * 60, 23 * 60],
}

const aHora = (min) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

// Fecha local en formato AAAA-MM-DD (sumando días desde hoy).
function fecha(dias = 0) {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return d.toLocaleDateString('en-CA')
}

// Un inicio sirve solo si todos los bloques de 30 min de la duración están libres.
function horariosLibres(cancha, duracion, dia, franja) {
  const [desde, hasta] = franjas[franja]
  const ahora = new Date()
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes()
  const libres = []

  for (let inicio = APERTURA; inicio + duracion <= CIERRE; inicio += 30) {
    if (inicio < desde || inicio >= hasta) continue
    if (dia === fecha() && inicio <= minutosAhora) continue

    let disponible = true
    for (let b = inicio; b < inicio + duracion; b += 30) {
      if (cancha.ocupados.includes(aHora(b))) disponible = false
    }
    if (disponible) libres.push(inicio)
  }
  return libres
}

const caja = 'border border-dusty-grape-200 bg-white'
const etiqueta = 'font-mono text-xs font-semibold uppercase tracking-wider text-space-indigo-500'
const campo = 'h-9 border border-dusty-grape-200 bg-white px-2 font-mono text-xs uppercase'
const boton = (activo, color = 'bg-space-indigo-950') =>
  `h-9 border px-3 font-mono text-xs uppercase ${
    activo ? `${color} border-transparent text-white` : 'border-dusty-grape-200 hover:bg-black-100'
  }`

function Cancha() {
  return (
    <div className="bg-tech-grid relative flex min-h-[320px] h-full items-center justify-center border border-dusty-grape-200 bg-white/70 px-4 pt-14 pb-24">
      <div className="absolute top-3 left-3 border border-dusty-grape-200 bg-white px-2 py-1 font-mono text-[10px]">
        <p className="flex items-center gap-1.5 font-bold">
          <span className="size-2 bg-space-indigo-500" />
          &gt; COURT_GRID // LIVE
        </p>
        <p className="text-dusty-grape-500">20.00M × 10.00M</p>
      </div>

      <svg viewBox="0 0 360 220" className="w-full max-w-md" aria-label="Pista de pádel en vista isométrica">
        <polygon points="180,42 342,123 180,204 18,123" fill="#e2dfec" stroke="#584d80" />
        <polygon points="180,28 342,109 180,190 18,109" fill="#0f0d16" />
        <polygon points="180,28 261,68 180,109 99,68" fill="#6f609f" opacity="0.35" />
        <polygon points="180,109 261,150 180,190 99,150" fill="#00ffff" opacity="0.15" />
        <path d="M232 54L70 135M290 83L128 164M151 82L209 136" stroke="#e5ffff" strokeDasharray="5 4" fill="none" />
        <polygon points="99,68 261,150 261,126 99,44" fill="#00ffff" opacity="0.18" />
        <path d="M99 68V44L261 126V150M99 56L261 138M126 58V82M153 71V95M180 85V109M207 99V123M234 112V136" stroke="#00ffff" fill="none" />
        {[[180, 28], [342, 109], [180, 190], [18, 109]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#00ffff" stroke="#0f0d16" />
        ))}
      </svg>

      <span className="absolute bottom-3 left-3 font-mono text-[10px] text-dusty-grape-500">//SCN_PADEL_01</span>
      <div className="absolute right-3 bottom-3 border border-black-600 bg-black-200 p-2 font-mono text-[10px] text-black-950">
        <p>SURFACE: TURF_PRO</p>
        <p>GLASS: 12MM_PANORAMIC</p>
        <p>SLOT: 90_MIN</p>
      </div>
    </div>
  )
}

function Separador() {
  return (
    <div className="pointer-events-none flex items-center justify-between font-mono text-[10px] text-dusty-grape-400 select-none">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n}>+</span>
      ))}
    </div>
  )
}

export default function Home() {
  const [reserva, setReserva] = useState(null)
  const [dia, setDia] = useState(fecha())
  const [duracion, setDuracion] = useState(90)
  const [tipo, setTipo] = useState('Todas')
  const [franja, setFranja] = useState('todo')
  const { hash, key } = useLocation()

  // Permite que "Ver Turnos" del navbar baje hasta la grilla.
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
  }, [hash, key])

  const visibles = canchas.filter((c) => tipo === 'Todas' || c.tipo === tipo)
  const activas = canchas.filter((c) => !c.fueraDeServicio).length

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* /01 Hero */}
      <section className={`${caja} grid grid-cols-1 lg:grid-cols-12`}>
        <div className="flex flex-col justify-center border-b border-dusty-grape-200 p-6 sm:p-10 lg:col-span-7 lg:border-r lg:border-b-0">
          <p className={etiqueta}>/01 Reserva online</p>
          <h1 className="mt-4 font-display text-5xl leading-[0.92] font-extrabold uppercase sm:text-[68px]">
            Reservá tu cancha de pádel
          </h1>
          <p className="mt-4 font-mono text-sm text-space-indigo-600">Elegí horario, dejá tus datos y listo.</p>
          <p className="mt-2 text-sm text-dusty-grape-600">Sin cuentas ni pasos de más: mirá lo que está libre y reservá.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#availability-board" className="flex h-11 items-center bg-space-indigo-950 px-5 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-space-indigo-600">
              Ver horarios libres ↓
            </a>
            <Link to="/mis-turnos" className="flex h-11 items-center px-3 font-mono text-xs font-semibold uppercase tracking-wider hover:bg-black-100">
              [ Mis Turnos ]
            </Link>
          </div>
        </div>
        <div className="p-4 lg:col-span-5">
          <Cancha />
        </div>
      </section>

      <Separador />

      {/* /02 Disponibilidad */}
      <section id="availability-board" className={`${caja} scroll-mt-20`}>
        <header className="flex flex-wrap items-end justify-between gap-2 border-b border-dusty-grape-200 p-4 sm:p-6">
          <div>
            <p className={etiqueta}>/02 Grilla de horarios</p>
            <h2 className="font-display text-3xl font-extrabold uppercase">Turnos disponibles</h2>
          </div>
          <p className="text-xs text-dusty-grape-600">Tocá un horario para reservar.</p>
        </header>

        <div className="grid grid-cols-1 gap-3 border-b border-dusty-grape-200 p-4 lg:grid-cols-12">
          <div className="flex flex-wrap gap-1 lg:col-span-5">
            {['Hoy', 'Mañana', 'Pasado'].map((texto, i) => (
              <button key={texto} onClick={() => setDia(fecha(i))} className={boton(dia === fecha(i))}>
                {texto}
              </button>
            ))}
            <input type="date" aria-label="Fecha" value={dia} min={fecha()} onChange={(e) => setDia(e.target.value || fecha())} className={campo} />
          </div>
          <div className="flex gap-1 lg:col-span-3">
            {[90, 60].map((min) => (
              <button key={min} onClick={() => setDuracion(min)} className={boton(duracion === min, 'bg-space-indigo-600')}>
                {min} min
              </button>
            ))}
          </div>
          <select aria-label="Tipo de cancha" value={tipo} onChange={(e) => setTipo(e.target.value)} className={`${campo} lg:col-span-2`}>
            <option>Todas</option>
            <option>Techada</option>
            <option>Descubierta</option>
          </select>
          <select aria-label="Franja horaria" value={franja} onChange={(e) => setFranja(e.target.value)} className={`${campo} lg:col-span-2`}>
            <option value="todo">Todo el día</option>
            <option value="manana">Mañana 08–13h</option>
            <option value="tarde">Tarde 13–18h</option>
            <option value="noche">Noche 18–23h</option>
          </select>
        </div>

        <div className="divide-y divide-dusty-grape-200">
          {visibles.map((cancha) => {
            const libres = cancha.fueraDeServicio ? [] : horariosLibres(cancha, duracion, dia, franja)
            const precio = (cancha.tarifa * duracion) / 90

            return (
              <article key={cancha.id} className="grid grid-cols-1 lg:grid-cols-12">
                <div className="border-b border-dusty-grape-200 p-4 sm:p-6 lg:col-span-4 lg:border-r lg:border-b-0">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
                    <span>Pista_{cancha.id}</span>
                    <span className="border border-dusty-grape-200 px-1.5 py-0.5">{cancha.tipo}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-extrabold uppercase">{cancha.nombre}</h3>
                  <p className="text-xs text-dusty-grape-600">{cancha.detalle}</p>
                  <p className="mt-4 font-mono text-[11px]">
                    HORARIO: 09:00 — 23:00 hs
                    <br />
                    TARIFA: ${precio.toLocaleString('es-AR')} / {duracion} min
                  </p>
                </div>

                <div className="p-4 sm:p-6 lg:col-span-8">
                  {cancha.fueraDeServicio ? (
                    <div className="bg-hazard-stripes flex h-full min-h-24 items-center justify-center border border-white-400">
                      <span className="border border-white-500 bg-white-100 px-3 py-1 font-mono text-xs font-bold text-white-800">
                        FUERA DE SERVICIO
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[11px] uppercase">
                        <p>Horarios de inicio disponibles ({libres.length})</p>
                        <span className="border border-black-700 bg-black-100 px-2 py-0.5 text-black-950">Disponible</span>
                      </div>
                      {libres.length === 0 ? (
                        <p className="text-sm text-dusty-grape-600">No quedan horarios con estos filtros. Probá otra fecha o franja.</p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7">
                          {libres.map((inicio) => (
                            <button
                              key={inicio}
                              onClick={() => setReserva({ cancha, dia, inicio: aHora(inicio), fin: aHora(inicio + duracion), precio })}
                              className="border border-dusty-grape-200 py-2 font-mono hover:border-black-700 hover:bg-black-100"
                            >
                              <span className="block text-sm font-bold">{aHora(inicio)}</span>
                              <span className="block text-[10px] text-dusty-grape-500">→ {aHora(inicio + duracion)}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <Separador />

      {/* Banda informativa */}
      <section className={`${caja} grid grid-cols-1 divide-y divide-dusty-grape-200 md:grid-cols-3 md:divide-x md:divide-y-0`}>
        <div className="p-6">
          <p className={etiqueta}>/03 El club</p>
          <p className="mt-3 font-mono text-sm font-bold">08:00 — 23:30 hs</p>
          <p className="mt-2 text-sm text-dusty-grape-600">Paletas, pelotas, vestuarios y estacionamiento.</p>
          <p className="mt-2 font-mono text-xs">TEL: 11 0000-0000</p>
        </div>
        <div className="p-6">
          <p className={etiqueta}>/04 Estado del complejo</p>
          <p className="mt-3 font-mono text-xs">PISTAS ACTIVAS: {activas}/{canchas.length}</p>
          <div className="mt-2 h-2 bg-dusty-grape-100">
            <div className="bg-segmented-bar h-full text-space-indigo-500" style={{ width: `${(activas / canchas.length) * 100}%` }} />
          </div>
          <p className="mt-4 border border-black-700 bg-black-200 p-3 font-mono text-xs text-black-950">COMPLEJO OPERATIVO</p>
        </div>
        <div className="flex flex-col">
          <div className="flex-1 p-6">
            <p className={etiqueta}>/05 Reglas de juego</p>
            <ul className="mt-3 list-[square] space-y-1 pl-4 text-sm text-dusty-grape-600">
              <li>Llegá 10 minutos antes.</li>
              <li>Cancelá con 6 horas de anticipación.</li>
              <li>Usá calzado apto para césped sintético.</li>
            </ul>
          </div>
          <div className="bg-hazard-stripes h-4" />
        </div>
      </section>
      {reserva && <ReservationModal reserva={reserva} onClose={() => setReserva(null)} />}
    </main>
  )
}
