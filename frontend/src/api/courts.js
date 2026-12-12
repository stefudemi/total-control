import { request } from './client'

export const listarCanchas = (params) => request('/courts/', { params })
export const crearCancha = (datos) => request('/courts/', { method: 'POST', body: datos })
export const editarCancha = (id, datos) => request(`/courts/${id}/`, { method: 'PATCH', body: datos })
export const cambiarEstadoCancha = (id, activa) =>
  request(`/courts/${id}/${activa ? 'activate' : 'deactivate'}/`, { method: 'POST' })
export const disponibilidad = (id, fecha) => request(`/courts/${id}/availability/`, { params: { date: fecha } })
export const listarTipos = () => request('/court-types/')
export const listarTarifas = (params) => request('/rates/', { params })
