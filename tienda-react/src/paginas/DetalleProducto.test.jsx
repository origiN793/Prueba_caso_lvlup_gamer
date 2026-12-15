import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { vi } from 'vitest'
import DetalleProducto from './DetalleProducto.jsx'
import {
  obtenerProductoPorCodigo,
  listarProductos,
} from '../servicios/productos.js'

vi.mock('../servicios/productos.js', () => ({
  obtenerProductoPorCodigo: vi.fn(),
  listarProductos: vi.fn(),
}))

const producto = {
  codigo: 'CO001',
  nombre: 'PlayStation 5',
  descripcion: 'Consola',
  categoria: 'Consolas',
  precio: 549990,
  stock: 4,
  stockCritico: 2,
  imagen: '/images/PlayStation_5.jpg',
}

function mostrar(onAgregar = vi.fn(() => true)) {
  render(
    <MemoryRouter initialEntries={['/producto/CO001']}>
      <Routes>
        <Route
          path="/producto/:codigo"
          element={<DetalleProducto onAgregar={onAgregar} />}
        />
      </Routes>
    </MemoryRouter>,
  )
  return onAgregar
}

describe('DetalleProducto', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('muestra el producto y agrega la cantidad elegida', async () => {
    const usuario = userEvent.setup()
    obtenerProductoPorCodigo.mockResolvedValue(producto)
    listarProductos.mockResolvedValue([producto])
    const onAgregar = mostrar()

    expect(await screen.findByRole('heading', { name: 'PlayStation 5' })).toBeVisible()
    await usuario.click(screen.getByRole('button', { name: '+' }))
    await usuario.click(screen.getByRole('button', { name: 'Añadir al carrito' }))

    expect(onAgregar).toHaveBeenCalledWith(producto, 2)
    expect(screen.getByText('Producto agregado al carrito.')).toBeVisible()
  })

  it('muestra el aviso cuando el producto no existe', async () => {
    obtenerProductoPorCodigo.mockRejectedValue({ response: { status: 404 } })
    mostrar()

    expect(await screen.findByText('No existe el producto CO001.')).toBeVisible()
  })
})
