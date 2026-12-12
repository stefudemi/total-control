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
          <p className="mt-3 text-sm text-dusty-grape-600">Gestión de turnos y canchas de pádel para el personal del complejo.</p>
        </div>

        {/* Navegación */}
        <nav aria-label="Pie de página" className="p-6">
          <p className={titulo}>Navegación</p>
          <ul className="mt-3">
            <li><Link to="/" className={enlace}>Agenda</Link></li>
            <li><Link to="/reservas" className={enlace}>Reservas</Link></li>
            <li><Link to="/clientes" className={enlace}>Clientes</Link></li>
            <li><Link to="/canchas" className={enlace}>Canchas</Link></li>
          </ul>
        </nav>

        {/* Club */}
        <div className="p-6">
          <p className={titulo}>Complejo</p>
          <p className="mt-3 font-mono text-xs leading-6">
            COMPLEJO TOTAL PÁDEL
            <br />
            Uso interno del personal
          </p>
        </div>
      </div>

      {/* Barra de estado */}
      <div className="grid grid-cols-1 border-t border-dusty-grape-200 text-center font-mono text-[11px] uppercase tracking-wider sm:grid-cols-3">
        <div className={`${celda} bg-dusty-grape-50`}>
          <span className="size-2 border border-black-700 bg-black-400" />
          Sistema operativo
        </div>
        <div className={`${celda} bg-space-indigo-600 font-bold text-white`}>&gt; Panel del personal_</div>
        <div className={`${celda} bg-dusty-grape-50`}>Club: Total_Control</div>
      </div>
    </footer>
  )
}
