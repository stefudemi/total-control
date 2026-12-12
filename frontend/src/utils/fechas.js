// Utilidades de fecha. Todo el sistema trabaja en horario de Argentina (UTC-3, sin horario de verano).

const ZONA = 'America/Argentina/Buenos_Aires'
const DESFASE = '-03:00'

/** Fecha de hoy (o desplazada N días) como AAAA-MM-DD en horario argentino. */
export function fechaISO(dias = 0, base = new Date()) {
  const d = new Date(base.getTime() + dias * 86400000)
  return d.toLocaleDateString('en-CA', { timeZone: ZONA })
}

/** Suma días a una fecha AAAA-MM-DD. */
export function sumarDias(fecha, dias) {
  return fechaISO(dias, new Date(`${fecha}T12:00:00${DESFASE}`))
}

/** Arma el instante ISO con zona horaria que espera la API. */
export function inicioISO(fecha, hora) {
  return `${fecha}T${hora}:00${DESFASE}`
}

/** 'AAAA-MM-DD' → 'DD/MM/AAAA'. */
export function fechaLinda(fecha) {
  return fecha ? fecha.split('-').reverse().join('/') : ''
}

export function diaSemana(fecha) {
  return new Date(`${fecha}T12:00:00${DESFASE}`).toLocaleDateString('es-AR', { weekday: 'long', timeZone: ZONA })
}

/** Instante ISO → 'HH:MM' en horario argentino. */
export function horaDe(iso) {
  return new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: ZONA })
}

/** Instante ISO → 'AAAA-MM-DD' en horario argentino. */
export function fechaDe(iso) {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: ZONA })
}

export function fechaHoraLinda(iso) {
  return `${fechaLinda(fechaDe(iso))} ${horaDe(iso)}`
}

/** Duración en minutos → '1 h 30 min'. */
export function duracionLinda(minutos) {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ')
}
