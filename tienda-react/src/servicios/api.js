import axios from 'axios'
import { obtenerSesion, guardarSesion, borrarSesion } from '../utils/sesion.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
})

export const EVENTO_SESION_EXPIRADA = 'sesion-expirada'

const SIN_RENOVACION = ['/auth/login', '/auth/registro', '/auth/refresh']

api.interceptors.request.use((config) => {
  const sesion = obtenerSesion()
  if (sesion?.accessToken) {
    config.headers.Authorization = `Bearer ${sesion.accessToken}`
  }
  if (import.meta.env.DEV) {
    console.info('→', config.method.toUpperCase(), config.baseURL + config.url, config.params ?? '')
  }
  return config
})

let renovacionEnCurso = null

async function renovarToken() {
  const sesion = obtenerSesion()
  const respuesta = await axios.post(
    `${import.meta.env.VITE_API_URL}/auth/refresh`,
    { refreshToken: sesion.refreshToken },
    { timeout: 8000 },
  )
  const renovada = {
    ...sesion,
    accessToken: respuesta.data.accessToken,
    refreshToken: respuesta.data.refreshToken,
  }
  guardarSesion(renovada)
  return renovada
}

api.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const original = error.config
    const sesion = obtenerSesion()
    const renovable =
      error.response?.status === 401 &&
      original &&
      !original._reintentada &&
      !SIN_RENOVACION.includes(original.url) &&
      sesion?.refreshToken

    if (renovable) {
      original._reintentada = true
      try {
        renovacionEnCurso = renovacionEnCurso ?? renovarToken().finally(() => {
          renovacionEnCurso = null
        })
        const renovada = await renovacionEnCurso
        original.headers.Authorization = `Bearer ${renovada.accessToken}`
        return api(original)
      } catch {
        borrarSesion()
        window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA))
      }
    }

    return Promise.reject(error)
  },
)

export default api
