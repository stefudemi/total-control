//Provisiorio previo a conexión con backend. Se guardan los turnos en localStorage.
const CLAVE = 'turnos'

export function leerTurnos() {
  try {
    const turnos = JSON.parse(localStorage.getItem(CLAVE))
    return Array.isArray(turnos) ? turnos : []
  } catch {
    return []
  }
}

export function guardarTurno(turno) {
  localStorage.setItem(CLAVE, JSON.stringify([...leerTurnos(), turno]))
}
