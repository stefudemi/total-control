import { Link } from 'react-router-dom'

const titulo = 'font-mono text-xs font-semibold uppercase tracking-wider text-space-indigo-500'
const enlace = 'inline-block py-1 font-mono text-xs uppercase tracking-wider hover:bg-black-100'
const celda = 'flex items-center justify-center gap-2 px-4 py-3'

export default function Footer() {
  return (
    <footer className="mt-8 border-t border-dusty-grape-200 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-dusty-grape-200 md:grid-cols-3 md:divide-x md:divide-y-0">
        {/* Marca */}
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center border border-[#33ffff]/40 bg-[#0f0d16] font-mono text-[11px] font-bold text-[#33ffff]">
              TC
            </span>
            <span className="font-display text-xl font-extrabold uppercase tracking-tight">Total_Control</span>
          </div>
          <p className="mt-3 text-sm text-dusty-grape-600">Reserva de turnos de pádel, simple y sin vueltas.</p>
        </div>

        {/* Navegación */}
        <nav aria-label="Pie de página" className="p-6">
          <p className={titulo}>Navegación</p>
          <ul className="mt-3">
            <li><Link to="/" className={enlace}>Reservar</Link></li>
            <li><Link to="/mis-turnos" className={enlace}>Mis Turnos</Link></li>
            <li><Link to="/#availability-board" className={enlace}>Ver horarios</Link></li>
          </ul>
        </nav>

        {/* Club */}
        <div className="p-6">
          <p className={titulo}>Club</p>
          <p className="mt-3 font-mono text-xs leading-6">
            HORARIO: 08:00 — 23:30 hs
            <br />
            TEL: 11 0000-0000
          </p>
          <Link to="/admin" className="mt-3 inline-block font-mono text-[11px] text-dusty-grape-500 underline hover:text-space-indigo-950">
            Acceso Staff
          </Link>
        </div>
      </div>

      {/* Barra de estado */}
      <div className="grid grid-cols-1 border-t border-dusty-grape-200 text-center font-mono text-[11px] uppercase tracking-wider sm:grid-cols-3">
        <div className={`${celda} bg-dusty-grape-50`}>
          <span className="size-2 border border-black-700 bg-black-400" />
          Sistema operativo
        </div>
        <div className={`${celda} bg-space-indigo-600 font-bold text-white`}>&gt; Portal de reservas_</div>
        <div className={`${celda} bg-dusty-grape-50`}>Club: Total_Control</div>
      </div>
    </footer>
  )
}
