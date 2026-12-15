import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import Inicio from './Inicio.jsx'
import { listarProductos } from '../servicios/productos.js'

vi.mock('../servicios/productos.js', () => ({
  listarProductos: vi.fn(),
}))

describe('Inicio', () => {
  it('muestra la portada y los productos destacados', async () => {
    listarProductos.mockResolvedValue([
      {
        codigo: 'CO001',
        nombre: 'PlayStation 5',
        descripcion: 'Consola',
        categoria: 'Consolas',
        precio: 549990,
        stock: 4,
        stockCritico: 2,
        imagen: '/images/PlayStation_5.jpg',
      },
    ])

    render(
      <MemoryRouter>
        <Inicio onAgregar={vi.fn()} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', {
      name: 'Todo lo que necesitas para subir de nivel',
    })).toBeVisible()
    expect(await screen.findByText('PlayStation 5')).toBeVisible()
    expect(screen.getByText('Por qué elegirnos')).toBeVisible()
  })
})
