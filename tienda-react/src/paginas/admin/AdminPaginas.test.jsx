import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { vi } from 'vitest'
import Dashboard from './Dashboard.jsx'
import BoletasAdmin from './BoletasAdmin.jsx'
import ProductosAdmin from './ProductosAdmin.jsx'
import UsuariosAdmin from './UsuariosAdmin.jsx'
import DetalleBoletaAdmin from './DetalleBoletaAdmin.jsx'
import {
  listarProductos,
  eliminarProducto,
} from '../../servicios/productos.js'
import {
  listarUsuarios,
  eliminarUsuario,
} from '../../servicios/usuarios.js'
import {
  listarBoletas,
  obtenerBoleta,
} from '../../servicios/boletas.js'

vi.mock('../../servicios/productos.js', () => ({
  listarProductos: vi.fn(),
  eliminarProducto: vi.fn(),
}))

vi.mock('../../servicios/usuarios.js', () => ({
  listarUsuarios: vi.fn(),
  eliminarUsuario: vi.fn(),
}))

vi.mock('../../servicios/boletas.js', () => ({
  listarBoletas: vi.fn(),
  obtenerBoleta: vi.fn(),
}))

describe('páginas administrativas', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('muestra las métricas del dashboard', async () => {
    listarProductos.mockResolvedValue([
      { id: 1, nombre: 'Producto crítico', stock: 1, stockCritico: 2 },
    ])
    listarUsuarios.mockResolvedValue([{ id: 1 }])

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Productos activos')).toBeVisible()
    expect(screen.getByText('Producto crítico')).toBeVisible()
    expect(screen.getByText('Usuarios registrados')).toBeVisible()
  })

  it('muestra las boletas cargadas', async () => {
    listarBoletas.mockResolvedValue([
      {
        id: 7,
        fecha: '2026-12-15T12:00:00',
        cliente: 'Ana',
        unidades: 2,
        total: 59980,
      },
    ])

    render(
      <MemoryRouter>
        <BoletasAdmin />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Ana')).toBeVisible()
    expect(screen.getByText('$59.980')).toBeVisible()
  })

  it('filtra y elimina productos', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    listarProductos.mockResolvedValue([
      {
        id: 1,
        codigo: 'CO001',
        nombre: 'PlayStation 5',
        categoria: 'Consolas',
        precio: 549990,
        stock: 2,
        stockCritico: 1,
        imagen: '/images/PlayStation_5.jpg',
      },
    ])
    eliminarProducto.mockResolvedValue()

    render(
      <MemoryRouter>
        <ProductosAdmin />
      </MemoryRouter>,
    )

    await screen.findByText('PlayStation 5')
    await usuario.type(screen.getByPlaceholderText('Buscar por nombre o código...'), 'CO001')
    expect(screen.getByText('PlayStation 5')).toBeVisible()

    await usuario.click(screen.getByRole('button', { name: 'Eliminar' }))
    expect(eliminarProducto).toHaveBeenCalledWith(1)
  })

  it('filtra y elimina usuarios', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    listarUsuarios.mockResolvedValue([
      {
        id: 1,
        run: '190110222',
        nombre: 'Ana',
        apellidos: 'Pérez',
        correo: 'ana@gmail.com',
        tipo: 'Cliente',
        comuna: 'Santiago',
      },
    ])
    eliminarUsuario.mockResolvedValue()

    render(
      <MemoryRouter>
        <UsuariosAdmin />
      </MemoryRouter>,
    )

    await screen.findByText('Ana Pérez')
    await usuario.type(screen.getByPlaceholderText('Buscar por nombre o correo...'), 'ana@gmail.com')
    expect(screen.getByText('Ana Pérez')).toBeVisible()

    await usuario.click(screen.getByRole('button', { name: 'Eliminar' }))
    expect(eliminarUsuario).toHaveBeenCalledWith(1)
  })

  it('muestra el detalle de una boleta', async () => {
    obtenerBoleta.mockResolvedValue({
      id: 7,
      fecha: '2026-12-15T12:00:00',
      cliente: 'Ana',
      correo: 'ana@gmail.com',
      unidades: 2,
      total: 59980,
      detalles: [
        {
          productoId: 1,
          codigo: 'CO001',
          nombre: 'PlayStation 5',
          cantidad: 2,
          precioUnitario: 29990,
          subtotal: 59980,
        },
      ],
    })

    render(
      <MemoryRouter initialEntries={['/admin/boletas/7']}>
        <Routes>
          <Route path="/admin/boletas/:id" element={<DetalleBoletaAdmin />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Boleta n.º 7' })).toBeVisible()
    expect(screen.getByText('PlayStation 5')).toBeVisible()
    expect(obtenerBoleta).toHaveBeenCalledWith('7')
  })
})
