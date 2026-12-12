import { campo, rotulo } from './estilos'

export function Alerta({ children, tipo = 'error' }) {
  if (!children) return null
  const color = tipo === 'ok' ? 'border-black-700 bg-black-100 text-black-950' : 'border-red-700 bg-red-50 text-red-900'
  return (
    <p role={tipo === 'ok' ? 'status' : 'alert'} className={`border p-2 font-mono text-xs ${color}`}>
      {children}
    </p>
  )
}

export function Campo({ etiqueta, children, ...props }) {
  return (
    <label className={rotulo}>
      {etiqueta}
      {children ?? <input className={campo} {...props} />}
    </label>
  )
}

export function Insignia({ activo, textoActivo = 'Activa', textoInactivo = 'Inactiva' }) {
  return (
    <span
      className={`border px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
        activo ? 'border-black-700 bg-black-100 text-black-950' : 'border-dusty-grape-300 bg-dusty-grape-100 text-dusty-grape-700'
      }`}
    >
      {activo ? textoActivo : textoInactivo}
    </span>
  )
}

export function Cargando({ texto = 'Cargando…' }) {
  return <p className="p-6 text-center font-mono text-xs uppercase tracking-wider text-dusty-grape-600">{texto}</p>
}

export function Encabezado({ rotuloTexto, titulo, children }) {
  return (
    <section className="flex flex-wrap items-end justify-between gap-3 border border-dusty-grape-200 bg-white p-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-space-indigo-500">{rotuloTexto}</p>
        <h1 className="font-display text-4xl font-extrabold uppercase">{titulo}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </section>
  )
}
