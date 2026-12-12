import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Ejecuta `cargar` (función asíncrona) al montar y cada vez que cambia `clave`
 * (por ejemplo, los filtros). Expone datos, error, estado de carga y `recargar`.
 * Mientras se pide una clave nueva se conservan los datos anteriores.
 */
export default function useCarga(cargar, clave = '') {
  const claveTexto = JSON.stringify(clave)
  const [estado, setEstado] = useState({ datos: null, error: '', clave: null })
  const ultima = useRef(cargar)
  useEffect(() => {
    ultima.current = cargar
  })

  const recargar = useCallback(
    () =>
      ultima.current().then(
        (datos) => setEstado((e) => ({ datos, error: '', clave: e.clave })),
        (err) => setEstado((e) => ({ ...e, error: err.message })),
      ),
    [],
  )

  useEffect(() => {
    let vigente = true
    ultima.current().then(
      (datos) => vigente && setEstado({ datos, error: '', clave: claveTexto }),
      (err) => vigente && setEstado((e) => ({ datos: e.datos, error: err.message, clave: claveTexto })),
    )
    return () => {
      vigente = false
    }
  }, [claveTexto])

  return { datos: estado.datos, error: estado.error, cargando: estado.clave !== claveTexto, recargar }
}
