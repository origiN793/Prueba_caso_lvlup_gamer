import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import Productos from './Productos.jsx'
import { listarProductos } from '../servicios/productos.js'

vi.mock('../servicios/productos.js', () => ({
  listarProductos: vi.fn(),
}))

const productos = [
  {
    codigo: 'JM001',
    nombre: 'Catan',
    descripcion: 'Juego de mesa',
    categoria: 'Juegos de Mesa',
    precio: 29990,
    stock: 12,
    stockCritico: 3,
    imagen: '/images/catan.jpg',
  },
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
]

function mostrar() {
  render(
    <MemoryRouter initialEntries={['/productos']}>
      <Productos onAgregar={vi.fn()} />
    </MemoryRouter>,
  )
}

describe('Productos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    listarProductos.mockResolvedValue(productos)
  })

  it('muestra el listado cargado', async () => {
    mostrar()

    expect(await screen.findByText('Catan')).toBeVisible()
    expect(screen.getByText('PlayStation 5')).toBeVisible()
  })

  it('filtra por categoría', async () => {
    const usuario = userEvent.setup()
    mostrar()
    await screen.findByText('Catan')

    await usuario.selectOptions(screen.getByRole('combobox'), 'Consolas')

    expect(await screen.findByText('PlayStation 5')).toBeVisible()
    expect(listarProductos).toHaveBeenCalledWith('Consolas')
  })

  it('filtra con el buscador', async () => {
    const usuario = userEvent.setup()
    mostrar()
    await screen.findByText('Catan')

    await usuario.type(screen.getByRole('searchbox'), 'Play')

    expect(screen.getByText('PlayStation 5')).toBeVisible()
    expect(screen.queryByText('Catan')).not.toBeInTheDocument()
  })
})
