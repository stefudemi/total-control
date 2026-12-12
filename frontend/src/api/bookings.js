import { request } from './client'

export const listarReservas = (params) => request('/bookings/', { params })
export const crearReserva = (datos) => request('/bookings/', { method: 'POST', body: datos })
export const cancelarReserva = (id) => request(`/bookings/${id}/cancel/`, { method: 'POST' })
export const agenda = (fecha) => request('/agenda/', { params: { date: fecha } })
