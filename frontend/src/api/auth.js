import { guardarToken, request } from './client'

export async function iniciarSesion(username, password) {
  const { token, user } = await request('/auth/login/', { method: 'POST', body: { username, password } })
  guardarToken(token)
  return user
}

export async function cerrarSesion() {
  try {
    await request('/auth/logout/', { method: 'POST' })
  } finally {
    guardarToken(null)
  }
}

export const usuarioActual = () => request('/auth/me/')

export const listarUsuarios = () => request('/users/')
export const crearUsuario = (datos) => request('/users/', { method: 'POST', body: datos })
export const cambiarEstadoUsuario = (id, activo) =>
  request(`/users/${id}/${activo ? 'activate' : 'deactivate'}/`, { method: 'POST' })
