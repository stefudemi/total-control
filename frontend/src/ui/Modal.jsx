import { useEffect, useRef } from 'react'

/** Diálogo modal nativo: bloquea el fondo, atrapa el foco y se cierra con Escape. */
export default function Modal({ titulo, onClose, children, ancho = 'max-w-md' }) {
  const dialogo = useRef(null)

  useEffect(() => {
    if (!dialogo.current.open) dialogo.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialogo}
      onClose={onClose}
      aria-labelledby="titulo-modal"
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] ${ancho} border-2 border-space-indigo-950 bg-white p-0 text-space-indigo-950 shadow-2xl backdrop:bg-space-indigo-950/60`}
    >
      <div className="flex items-center justify-between bg-space-indigo-950 px-4 py-3 text-white">
        <h2 id="titulo-modal" className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider">
          <span className="size-2 bg-black-400" />
          {titulo}
        </h2>
        <button type="button" onClick={onClose} className="font-mono text-xs hover:text-black-300">
          [ CERRAR ]
        </button>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </dialog>
  )
}
