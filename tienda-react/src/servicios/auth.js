import api from './api.js'
import { aTipo } from '../utils/roles.js'

function perfilDe(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    tipo: aTipo(usuario.rol),
  }
}

export async function iniciarSesionApi(correo, password) {
  const respuesta = await api.post('/auth/login', { correo, password })
  const { accessToken, refreshToken, usuario } = respuesta.data
  return { ...perfilDe(usuario), accessToken, refreshToken }
}

export async function registrarCuenta(datos) {
  const respuesta = await api.post('/auth/registro', datos)
  return respuesta.data
}

export async function obtenerPerfil() {
  const respuesta = await api.get('/auth/me')
  return perfilDe(respuesta.data)
}
