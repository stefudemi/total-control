import { request } from './client'

export const listarClientes = (params) => request('/clients/', { params })
export const crearCliente = (datos) => request('/clients/', { method: 'POST', body: datos })
export const editarCliente = (id, datos) => request(`/clients/${id}/`, { method: 'PATCH', body: datos })
export const historialCliente = (id) => request(`/clients/${id}/bookings/`)
