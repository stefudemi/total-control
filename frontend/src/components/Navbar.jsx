import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const links = [
  { to: '/', label: 'Agenda' },
  { to: '/reservas', label: 'Reservas' },
  { to: '/clientes', label: 'Clientes' },
  { to: '/canchas', label: 'Canchas' },
  { to: '/usuarios', label: 'Usuarios', soloAdmin: true },
]

function useTema() {
  const [oscuro, setOscuro] = useState(() => document.documentElement.classList.contains('dark'))

  const alternar = () => {
    const nuevo = !oscuro
    document.documentElement.classList.toggle('dark', nuevo)
    try {
      localStorage.setItem('tema', nuevo ? 'oscuro' : 'claro')
    } catch {""}
    setOscuro(nuevo)
  }
  return [oscuro, alternar]
}

export default function Navbar() {
  const [oscuro, alternarTema] = useTema()
  const { usuario, esAdmin, logout } = useAuth()
  const visibles = links.filter((l) => !l.soloAdmin || esAdmin)
  const hoy = new Date().toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
  })

  return (
    <header className="sticky top-0 z-40 border-b border-dusty-grape-200 bg-dusty-grape-50/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        {/* Marca */}
        <Link to="/" aria-label="Total Control, agenda" className="flex shrink-0 items-center gap-2.5">
          <span className="grid size-7 place-items-center border border-[#33ffff]/40 bg-[#0f0d16] font-mono text-[11px] font-bold text-[#33ffff]">
            TC
          </span>
          <span className="hidden font-display text-xl font-extrabold uppercase tracking-tight sm:block">
            Total_Control
          </span>
        </Link>

        {/* Navegación */}
        <nav className="flex items-center font-mono text-[11px] uppercase tracking-wider sm:text-xs">
          {visibles.map((link, i) => (
            <div key={link.to} className="flex items-center">
              {i > 0 && <span className="px-1 text-dusty-grape-400 sm:px-2">/</span>}
              <NavLink
                to={link.to}
                end
                className={({ isActive }) =>
                  `whitespace-nowrap px-2 py-1.5 sm:px-3 ${
                    isActive ? 'bg-space-indigo-950 text-white' : 'hover:bg-black-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            </div>
          ))}
        </nav>

        {/* Datos del día, tema y botón */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <div className="hidden border-r border-dusty-grape-200 pr-4 text-right font-mono text-[10px] uppercase leading-4 tracking-wider text-dusty-grape-600 md:block">
            <p>
              Hoy: <strong className="text-space-indigo-950">{hoy}</strong>
            </p>
            <p>
              {usuario?.username} · <strong className="text-space-indigo-950">{esAdmin ? 'ADMIN' : 'EMPLEADO'}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={alternarTema}
            aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={oscuro}
            className="grid size-9 place-items-center border border-dusty-grape-200 bg-white hover:bg-black-100"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true">
              {oscuro ? (
                <>
                  <rect x="5" y="5" width="6" height="6" />
                  <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5L13 13M3 13l1.5-1.5M11.5 4.5L13 3" />
                </>
              ) : (
                <path d="M13 9.5A5.5 5.5 0 0 1 6.5 3 5.5 5.5 0 1 0 13 9.5Z" />
              )}
            </svg>
          </button>

          <button
            type="button"
            onClick={logout}
            className="flex h-9 items-center gap-2 whitespace-nowrap bg-space-indigo-950 px-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-space-indigo-600 sm:px-4"
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  )
}
