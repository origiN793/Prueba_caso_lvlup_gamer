import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import Carrito from './Carrito.jsx'
import { listarProductos } from '../servicios/productos.js'
import { crearBoleta } from '../servicios/boletas.js'

vi.mock('../servicios/productos.js', () => ({
  listarProductos: vi.fn(),
}))

vi.mock('../servicios/boletas.js', () => ({
  crearBoleta: vi.fn(),
}))

const producto = {
  id: 1,
  codigo: 'CO001',
  nombre: 'PlayStation 5',
  precio: 549990,
  stock: 4,
  imagen: '/images/PlayStation_5.jpg',
}

function mostrar(propiedades = {}) {
  const callbacks = {
    onCerrar: vi.fn(),
    onCambiarCantidad: vi.fn(),
    onQuitar: vi.fn(),
    onVaciar: vi.fn(),
  }
  render(
    <MemoryRouter>
      <Carrito
        mostrar
        sesion={{ tipo: 'Cliente' }}
        carrito={[{ codigo: 'CO001', cantidad: 1 }]}
        {...callbacks}
        {...propiedades}
      />
    </MemoryRouter>,
  )
  return callbacks
}

describe('Carrito', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    listarProductos.mockResolvedValue([producto])
  })

  it('muestra el producto y calcula el subtotal', async () => {
    mostrar()

    expect(await screen.findByText('PlayStation 5')).toBeVisible()
    expect(screen.getAllByText('$549.990').length).toBeGreaterThan(1)
  })

  it('cambia cantidad, quita y vacía el carrito', async () => {
    const usuario = userEvent.setup()
    const callbacks = mostrar()
    await screen.findByText('PlayStation 5')

    await usuario.click(screen.getByRole('button', { name: '+' }))
    await usuario.click(screen.getByRole('button', { name: 'Quitar' }))
    await usuario.click(screen.getByRole('button', { name: 'Vaciar carrito' }))

    expect(callbacks.onCambiarCantidad).toHaveBeenCalledWith('CO001', 2)
    expect(callbacks.onQuitar).toHaveBeenCalledWith('CO001')
    expect(callbacks.onVaciar).toHaveBeenCalledTimes(1)
  })

  it('deshabilita Pagar sin sesión', async () => {
    mostrar({ sesion: null })
    await screen.findByText('PlayStation 5')

    expect(screen.getByRole('button', { name: 'Pagar' })).toBeDisabled()
    expect(screen.getByText(/Inicia sesión para pagar/)).toBeVisible()
  })

  it('paga con sesión y vacía el carrito', async () => {
    const usuario = userEvent.setup()
    crearBoleta.mockResolvedValue({ id: 7, unidades: 1, total: 549990 })
    const callbacks = mostrar()
    await screen.findByText('PlayStation 5')

    await usuario.click(screen.getByRole('button', { name: 'Pagar' }))

    await waitFor(() => expect(crearBoleta).toHaveBeenCalledWith([
      { producto, cantidad: 1 },
    ]))
    expect(await screen.findByText(/Boleta n.º 7/)).toBeVisible()
    expect(callbacks.onVaciar).toHaveBeenCalledTimes(1)
  })

  it('muestra el error y conserva el carrito cuando falla el pago', async () => {
    const usuario = userEvent.setup()
    crearBoleta.mockRejectedValue({
      response: { status: 409, data: { mensaje: 'No hay stock suficiente.' } },
    })
    const callbacks = mostrar()
    await screen.findByText('PlayStation 5')

    await usuario.click(screen.getByRole('button', { name: 'Pagar' }))

    expect(await screen.findByText('No hay stock suficiente.')).toBeVisible()
    expect(callbacks.onVaciar).not.toHaveBeenCalled()
    expect(screen.getByText('PlayStation 5')).toBeVisible()
  })
})
