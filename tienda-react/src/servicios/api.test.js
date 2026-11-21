import axios from 'axios'
import { vi } from 'vitest'
import api, { EVENTO_SESION_EXPIRADA } from './api'
import { obtenerSesion, guardarSesion } from '../utils/sesion'

const SESION = { id: 1, nombre: 'Ana', tipo: 'Cliente', accessToken: 'viejo', refreshToken: 'refresco' }

function respuesta(config, estado = 200, datos = {}) {
    return { data: datos, status: estado, statusText: '', headers: {}, config }
}

function error401(config) {
    return new axios.AxiosError('No autorizado', 'ERR_BAD_REQUEST', config, null, respuesta(config, 401))
}

describe('api (axios con sesión)', () => {
    let adaptadorOriginal

    beforeEach(() => {
        localStorage.clear()
        adaptadorOriginal = api.defaults.adapter
    })

    afterEach(() => {
        api.defaults.adapter = adaptadorOriginal
        vi.restoreAllMocks()
    })

    it('agrega el token de la sesión en el encabezado Authorization', async () => {
        guardarSesion(SESION)
        const adaptador = vi.fn(async (config) => respuesta(config))
        api.defaults.adapter = adaptador

        await api.get('/productos')

        expect(adaptador.mock.calls[0][0].headers.Authorization).toBe('Bearer viejo')
    })

    it('sin sesión no envía el encabezado Authorization', async () => {
        const adaptador = vi.fn(async (config) => respuesta(config))
        api.defaults.adapter = adaptador

        await api.get('/productos')

        expect(adaptador.mock.calls[0][0].headers.Authorization).toBeUndefined()
    })

    it('si el token venció (401) lo renueva y repite la petición', async () => {
        guardarSesion(SESION)
        let llamadas = 0
        api.defaults.adapter = async (config) => {
            llamadas += 1
            if (llamadas === 1) throw error401(config)
            return respuesta(config, 200, { ok: true })
        }
        vi.spyOn(axios, 'post').mockResolvedValue({
            data: { accessToken: 'nuevo', refreshToken: 'refresco2' },
        })

        const resultado = await api.get('/boletas')

        expect(resultado.data).toEqual({ ok: true })
        expect(llamadas).toBe(2)
        expect(obtenerSesion().accessToken).toBe('nuevo')
        expect(obtenerSesion().refreshToken).toBe('refresco2')
    })

    it('si no se puede renovar, borra la sesión y avisa a la aplicación', async () => {
        guardarSesion(SESION)
        api.defaults.adapter = async (config) => {
            throw error401(config)
        }
        vi.spyOn(axios, 'post').mockRejectedValue(new Error('refresh vencido'))
        const aviso = vi.fn()
        window.addEventListener(EVENTO_SESION_EXPIRADA, aviso)

        await expect(api.get('/boletas')).rejects.toBeTruthy()

        expect(obtenerSesion()).toBeNull()
        expect(aviso).toHaveBeenCalledTimes(1)
        window.removeEventListener(EVENTO_SESION_EXPIRADA, aviso)
    })

    it('un 401 en el login no intenta renovar el token', async () => {
        guardarSesion(SESION)
        api.defaults.adapter = async (config) => {
            throw error401(config)
        }
        const renovar = vi.spyOn(axios, 'post')

        await expect(api.post('/auth/login', {})).rejects.toBeTruthy()

        expect(renovar).not.toHaveBeenCalled()
    })
})
