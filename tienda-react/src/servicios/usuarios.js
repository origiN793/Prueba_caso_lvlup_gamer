import api from './api.js'
import { aTipo, aRol } from '../utils/roles.js'


function aFormulario(usuario) {
  return { ...usuario, tipo: aTipo(usuario.rol) }
}

function aApi(datos) {
  const { tipo, ...resto } = datos
  return { ...resto, rol: aRol(tipo) }
}

export async function listarUsuarios() {
  const respuesta = await api.get('/usuarios')
  return respuesta.data.map(aFormulario)
}

export async function obtenerUsuario(id) {
  const respuesta = await api.get(`/usuarios/${id}`)
  return aFormulario(respuesta.data)
}

export async function crearUsuario(datos) {
  const respuesta = await api.post('/usuarios', aApi(datos))
  return aFormulario(respuesta.data)
}

export async function actualizarUsuario(id, datos) {
  const respuesta = await api.put(`/usuarios/${id}`, aApi(datos))
  return aFormulario(respuesta.data)
}

export async function eliminarUsuario(id) {
  await api.delete(`/usuarios/${id}`)
}
