import { vi } from 'vitest'
import api from './api.js'
import {
  iniciarSesionApi,
  registrarCuenta,
  obtenerPerfil,
} from './auth.js'
import {
  listarProductos,
  obtenerProducto,
  obtenerProductoPorCodigo,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from './productos.js'
import {
  listarUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from './usuarios.js'
import {
  crearBoleta,
  listarBoletas,
  obtenerBoleta,
} from './boletas.js'
import { mensajeDeError } from './errores.js'

vi.mock('./api.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('servicios', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('auth transforma el usuario y conserva los tokens', async () => {
    api.post.mockResolvedValue({
      data: {
        accessToken: 'token',
        refreshToken: 'refresco',
        usuario: { id: 1, nombre: 'Ana', correo: 'ana@gmail.com', rol: 'CLIENTE' },
      },
    })

    await expect(iniciarSesionApi('ana@gmail.com', '1234')).resolves.toEqual({
      id: 1,
      nombre: 'Ana',
      correo: 'ana@gmail.com',
      tipo: 'Cliente',
      accessToken: 'token',
      refreshToken: 'refresco',
    })
    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      correo: 'ana@gmail.com',
      password: '1234',
    })
  })

  it('auth registra y obtiene el perfil', async () => {
    api.post.mockResolvedValue({ data: { ok: true } })
    api.get.mockResolvedValue({
      data: { id: 2, nombre: 'Beto', correo: 'beto@gmail.com', rol: 'VENDEDOR' },
    })

    await expect(registrarCuenta({ correo: 'beto@gmail.com' })).resolves.toEqual({ ok: true })
    await expect(obtenerPerfil()).resolves.toMatchObject({ tipo: 'Vendedor' })
  })

  it('productos usa los endpoints y parámetros esperados', async () => {
    api.get.mockResolvedValue({ data: [{ codigo: 'CO001' }] })
    api.post.mockResolvedValue({ data: { codigo: 'CO001' } })
    api.put.mockResolvedValue({ data: { codigo: 'CO001' } })

    await listarProductos('Consolas')
    await obtenerProducto(1)
    await obtenerProductoPorCodigo('CO001')
    await crearProducto({ nombre: 'Producto' })
    await actualizarProducto(1, { nombre: 'Cambio' })
    await eliminarProducto(1)

    expect(api.get).toHaveBeenCalledWith('/productos', {
      params: { categoria: 'Consolas' },
    })
    expect(api.get).toHaveBeenCalledWith('/productos/1')
    expect(api.get).toHaveBeenCalledWith('/productos/codigo/CO001')
    expect(api.delete).toHaveBeenCalledWith('/productos/1')
  })

  it('usuarios convierte tipos hacia y desde la API', async () => {
    api.get.mockResolvedValue({
      data: [{ id: 1, nombre: 'Ana', rol: 'ADMINISTRADOR' }],
    })
    api.post.mockResolvedValue({
      data: { id: 2, nombre: 'Beto', rol: 'VENDEDOR' },
    })
    api.put.mockResolvedValue({
      data: { id: 2, nombre: 'Beto', rol: 'VENDEDOR' },
    })

    await expect(listarUsuarios()).resolves.toEqual([
      expect.objectContaining({ id: 1, nombre: 'Ana', tipo: 'Administrador' }),
    ])
    await obtenerUsuario(1)
    await crearUsuario({ nombre: 'Beto', tipo: 'Vendedor' })
    await actualizarUsuario(2, { nombre: 'Beto', tipo: 'Vendedor' })
    await eliminarUsuario(2)

    expect(api.post).toHaveBeenCalledWith('/usuarios', {
      nombre: 'Beto',
      rol: 'VENDEDOR',
    })
    expect(api.delete).toHaveBeenCalledWith('/usuarios/2')
  })

  it('boletas envía líneas y consulta boletas', async () => {
    api.post.mockResolvedValue({ data: { id: 7 } })
    api.get.mockResolvedValue({ data: [{ id: 7 }] })

    await crearBoleta([
      { producto: { id: 1 }, cantidad: 2 },
      { producto: { id: 2 }, cantidad: 1 },
    ])
    await listarBoletas()
    await obtenerBoleta(7)

    expect(api.post).toHaveBeenCalledWith('/boletas', {
      lineas: [
        { productoId: 1, cantidad: 2 },
        { productoId: 2, cantidad: 1 },
      ],
    })
    expect(api.get).toHaveBeenCalledWith('/boletas/7')
  })

  it('errores entrega mensajes según el tipo de fallo', () => {
    expect(mensajeDeError({
      response: { status: 400, data: { mensaje: 'Datos inválidos.' } },
    })).toBe('Datos inválidos.')
    expect(mensajeDeError({
      response: { status: 500, data: {} },
    })).toBe('El servidor respondió con el error 500.')
    expect(mensajeDeError({ request: {} })).toContain('No hay conexión')
    expect(mensajeDeError({ message: 'Fallo local' })).toBe('Fallo local')
  })
})
