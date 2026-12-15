import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import Dashboard from './Dashboard.jsx'
import BoletasAdmin from './BoletasAdmin.jsx'
import { listarProductos } from '../../servicios/productos.js'
import { listarUsuarios } from '../../servicios/usuarios.js'
import { listarBoletas } from '../../servicios/boletas.js'

vi.mock('../../servicios/productos.js', () => ({
  listarProductos: vi.fn(),
}))

vi.mock('../../servicios/usuarios.js', () => ({
  listarUsuarios: vi.fn(),
}))

vi.mock('../../servicios/boletas.js', () => ({
  listarBoletas: vi.fn(),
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
})
