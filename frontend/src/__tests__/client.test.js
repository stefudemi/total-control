import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, guardarToken, leerToken, mensajeDeError, onNoAutorizado, request } from '../api/client'

function respuesta(status, data) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(data) }
}

beforeEach(() => {
  const memoria = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (k) => memoria.get(k) ?? null,
    setItem: (k, v) => memoria.set(k, v),
    removeItem: (k) => memoria.delete(k),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  onNoAutorizado(null)
})

describe('mensajeDeError', () => {
  it('usa el campo detail de DRF', () => {
    expect(mensajeDeError(400, { detail: 'La cancha está inactiva.' })).toBe('La cancha está inactiva.')
  })

  it('junta los errores por campo', () => {
    expect(mensajeDeError(400, { phone: ['Ya existe un cliente con ese teléfono.'] })).toBe(
      'phone: Ya existe un cliente con ese teléfono.',
    )
    expect(mensajeDeError(400, { client: { phone: ['Inválido.'] } })).toContain('Inválido.')
  })

  it('distingue la falta de conexión', () => {
    expect(mensajeDeError(0, null)).toMatch(/conectar/)
  })
})

describe('request', () => {
  it('envía el token, el cuerpo JSON y los parámetros sin vacíos', async () => {
    guardarToken('abc')
    const fetchFalso = vi.fn().mockResolvedValue(respuesta(200, { ok: true }))
    vi.stubGlobal('fetch', fetchFalso)

    await request('/bookings/', { method: 'POST', body: { a: 1 }, params: { date: '2026-12-14', court: '' } })

    const [url, opciones] = fetchFalso.mock.calls[0]
    expect(url).toMatch(/\/bookings\/\?date=2026-12-14$/)
    expect(opciones.headers.Authorization).toBe('Token abc')
    expect(opciones.body).toBe('{"a":1}')
  })

  it('lanza ApiError con el mensaje del servidor', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(400, { detail: 'Superposición.' })))
    await expect(request('/bookings/')).rejects.toMatchObject({ name: 'ApiError', status: 400, message: 'Superposición.' })
  })

  it('avisa cuando el token ya no sirve (401)', async () => {
    guardarToken('vencido')
    const aviso = vi.fn()
    onNoAutorizado(aviso)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(401, { detail: 'Token inválido.' })))
    await expect(request('/auth/me/')).rejects.toBeInstanceOf(ApiError)
    expect(aviso).toHaveBeenCalledOnce()
  })

  it('no trata un 401 de login como sesión vencida', async () => {
    const aviso = vi.fn()
    onNoAutorizado(aviso)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(401, { detail: 'x' })))
    await expect(request('/auth/login/', { method: 'POST', body: {} })).rejects.toBeInstanceOf(ApiError)
    expect(aviso).not.toHaveBeenCalled()
  })

  it('traduce un fallo de red a ApiError de estado 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')))
    await expect(request('/courts/')).rejects.toMatchObject({ status: 0 })
  })

  it('guarda y borra el token', () => {
    guardarToken('t')
    expect(leerToken()).toBe('t')
    guardarToken(null)
    expect(leerToken()).toBeNull()
  })
})
