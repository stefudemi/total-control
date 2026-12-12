// Cliente HTTP mínimo para la API REST de Total Control.
// Maneja la URL base, el token de autenticación y la interpretación de errores.

const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api').replace(/\/$/, '')
const CLAVE_TOKEN = 'tc_token'

export class ApiError extends Error {
  constructor(status, data) {
    super(mensajeDeError(status, data))
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

let alNoAutorizado = null

/** Registra qué hacer cuando el servidor responde 401 (token vencido o inválido). */
export function onNoAutorizado(callback) {
  alNoAutorizado = callback
}

export function leerToken() {
  try {
    return localStorage.getItem(CLAVE_TOKEN)
  } catch {
    return null
  }
}

export function guardarToken(token) {
  try {
    if (token) localStorage.setItem(CLAVE_TOKEN, token)
    else localStorage.removeItem(CLAVE_TOKEN)
  } catch {
    // Sin almacenamiento disponible: la sesión dura lo que dure la pestaña.
  }
}

/** Convierte la respuesta de error de DRF en un texto legible. */
export function mensajeDeError(status, data) {
  if (!data || typeof data !== 'object') {
    return status === 0 ? 'No se pudo conectar con el servidor.' : `Error ${status} del servidor.`
  }
  if (typeof data.detail === 'string') return data.detail
  const partes = []
  for (const [campo, valor] of Object.entries(data)) {
    const textos = Array.isArray(valor) ? valor : typeof valor === 'object' ? Object.values(valor).flat() : [valor]
    const texto = textos.map(String).join(' ')
    partes.push(campo === 'non_field_errors' ? texto : `${campo}: ${texto}`)
  }
  return partes.join(' · ') || `Error ${status} del servidor.`
}

function armarUrl(ruta, params) {
  const query = new URLSearchParams()
  for (const [clave, valor] of Object.entries(params ?? {})) {
    if (valor !== undefined && valor !== null && valor !== '') query.set(clave, valor)
  }
  const texto = query.toString()
  return `${BASE_URL}${ruta}${texto ? `?${texto}` : ''}`
}

export async function request(ruta, { method = 'GET', body, params } = {}) {
  const headers = { Accept: 'application/json' }
  const token = leerToken()
  if (token) headers.Authorization = `Token ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let respuesta
  try {
    respuesta = await fetch(armarUrl(ruta, params), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, null)
  }

  const data = respuesta.status === 204 ? null : await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token && alNoAutorizado) alNoAutorizado()
    throw new ApiError(respuesta.status, data)
  }
  return data
}
