// Prueba de integración frontend ↔ backend. Se omite salvo que se indiquen las credenciales:
//   E2E_API=http://localhost:8000/api E2E_EMPLEADO=empleado_demo E2E_EMPLEADO_PASS=... \
//   E2E_ADMIN=admin E2E_ADMIN_PASS=... npm test
// Requiere el backend en marcha con datos de seed_demo.
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { agenda, cancelarReserva, crearReserva } from '../api/bookings'
import { iniciarSesion, listarUsuarios, usuarioActual } from '../api/auth'
import { guardarToken } from '../api/client'
import { crearCancha, disponibilidad, listarCanchas, listarTipos } from '../api/courts'
import { historialCliente, listarClientes } from '../api/clients'
import { inicioISO, sumarDias, fechaISO } from '../utils/fechas'

const { E2E_EMPLEADO, E2E_EMPLEADO_PASS, E2E_ADMIN, E2E_ADMIN_PASS } = process.env
const activo = Boolean(E2E_EMPLEADO && E2E_EMPLEADO_PASS && E2E_ADMIN && E2E_ADMIN_PASS)

describe.skipIf(!activo)('flujo completo contra el backend real', () => {
  beforeAll(() => {
    const memoria = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (k) => memoria.get(k) ?? null,
      setItem: (k, v) => memoria.set(k, v),
      removeItem: (k) => memoria.delete(k),
    })
  })

  it('rechaza credenciales inválidas con un mensaje claro', async () => {
    await expect(iniciarSesion(E2E_EMPLEADO, 'mal')).rejects.toThrow(/incorrectos/)
  })

  it('el empleado opera reservas, pero no gestiona canchas ni usuarios', async () => {
    const usuario = await iniciarSesion(E2E_EMPLEADO, E2E_EMPLEADO_PASS)
    expect(usuario.role).toBe('employee')
    expect((await usuarioActual()).username).toBe(E2E_EMPLEADO)

    const tipos = await listarTipos()
    await expect(crearCancha({ name: 'Intrusa', court_type: tipos[0].code, opening_time: '09:00', closing_time: '23:00' })).rejects.toMatchObject({ status: 403 })
    await expect(listarUsuarios()).rejects.toMatchObject({ status: 403 })

    // Día lejano en el futuro (no hay reservas del seed) para no depender de la hora actual.
    const fecha = sumarDias(fechaISO(), 40)
    const { courts } = await agenda(fecha)
    const cancha = courts[0]
    const libre = cancha.slots.find((s) => s.start === '18:00')
    expect(libre.available).toBe(true)

    const datosReserva = {
      court: cancha.id,
      start_at: inicioISO(fecha, '18:00'),
      duration_minutes: 90,
      client: { first_name: 'Prueba', last_name: 'Integración', phone: '2215559999', email: '' },
      notes: 'e2e',
    }
    const reserva = await crearReserva(datosReserva)
    expect(reserva.status).toBe('confirmed')
    expect(reserva.created_by.username).toBe(E2E_EMPLEADO)

    // La agenda refleja los 3 turnos de 30 min ocupados.
    const ocupados = (await agenda(fecha)).courts[0].slots.filter((s) => s.booking_id === reserva.id)
    expect(ocupados.map((s) => s.start)).toEqual(['18:00', '18:30', '19:00'])
    const disp = await disponibilidad(cancha.id, fecha)
    expect(disp.slots.find((s) => s.start === '18:30').available).toBe(false)

    // No se admiten superposiciones.
    await expect(crearReserva({ ...datosReserva, start_at: inicioISO(fecha, '19:00') })).rejects.toThrow(/superpon|ocupad|reserva/i)

    const cliente = (await listarClientes({ search: '2215559999' })).results[0]
    expect((await historialCliente(cliente.id)).map((r) => r.id)).toContain(reserva.id)

    const cancelada = await cancelarReserva(reserva.id)
    expect(cancelada.status).toBe('cancelled')
    expect(cancelada.cancelled_by.username).toBe(E2E_EMPLEADO)
    await expect(cancelarReserva(reserva.id)).rejects.toThrow(/ya está cancelada/)

    // El horario queda libre otra vez.
    expect((await disponibilidad(cancha.id, fecha)).slots.find((s) => s.start === '18:30').available).toBe(true)
  })

  it('el administrador crea canchas y lista usuarios', async () => {
    const usuario = await iniciarSesion(E2E_ADMIN, E2E_ADMIN_PASS)
    expect(usuario.role).toBe('admin')
    const tipos = await listarTipos()
    const antes = (await listarCanchas()).length
    const nueva = await crearCancha({ name: `Cancha e2e ${Date.now()}`, court_type: tipos[0].code, opening_time: '10:00', closing_time: '22:00' })
    expect(nueva.schedules).toHaveLength(7)
    expect((await listarCanchas()).length).toBe(antes + 1)
    expect((await listarUsuarios()).length).toBeGreaterThanOrEqual(2)
    guardarToken(null)
  })
})
