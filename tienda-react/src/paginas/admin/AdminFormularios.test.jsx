import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { vi } from 'vitest'
import FormularioProducto from './FormularioProducto.jsx'
import FormularioUsuario from './FormularioUsuario.jsx'
import {
  crearProducto,
} from '../../servicios/productos.js'
import {
  crearUsuario,
} from '../../servicios/usuarios.js'

vi.mock('../../servicios/productos.js', () => ({
  obtenerProducto: vi.fn(),
  crearProducto: vi.fn(),
  actualizarProducto: vi.fn(),
}))

vi.mock('../../servicios/usuarios.js', () => ({
  obtenerUsuario: vi.fn(),
  crearUsuario: vi.fn(),
  actualizarUsuario: vi.fn(),
}))

describe('formularios administrativos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('crea un producto con los datos válidos', async () => {
    const usuario = userEvent.setup()
    crearProducto.mockResolvedValue({})

    render(
      <MemoryRouter initialEntries={['/admin/productos/nuevo']}>
        <Routes>
          <Route path="/admin/productos/nuevo" element={<FormularioProducto />} />
        </Routes>
      </MemoryRouter>,
    )

    await usuario.type(screen.getByLabelText('Código producto'), 'CO999')
    await usuario.type(screen.getByLabelText('Nombre'), 'Producto nuevo')
    await usuario.type(screen.getByLabelText('Precio'), '10000')
    await usuario.type(screen.getByLabelText('Stock'), '5')
    await usuario.selectOptions(screen.getByLabelText('Categoría'), 'Consolas')
    await usuario.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(crearProducto).toHaveBeenCalledWith(expect.objectContaining({
      codigo: 'CO999',
      nombre: 'Producto nuevo',
      precio: 10000,
      stock: 5,
      categoria: 'Consolas',
    }))
  })

  it('crea un usuario con los datos válidos', async () => {
    const usuario = userEvent.setup()
    crearUsuario.mockResolvedValue({})

    render(
      <MemoryRouter initialEntries={['/admin/usuarios/nuevo']}>
        <Routes>
          <Route path="/admin/usuarios/nuevo" element={<FormularioUsuario />} />
        </Routes>
      </MemoryRouter>,
    )

    await usuario.type(screen.getByLabelText('RUN'), '190110222')
    await usuario.type(screen.getByLabelText('Nombre'), 'Ana')
    await usuario.type(screen.getByLabelText('Apellidos'), 'Pérez')
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@gmail.com')
    await usuario.type(screen.getByLabelText('Contraseña'), '1234')
    await usuario.selectOptions(screen.getByLabelText('Tipo de usuario'), 'Cliente')
    await usuario.selectOptions(screen.getByLabelText('Región'), 'Región Metropolitana de Santiago')
    await usuario.selectOptions(screen.getByLabelText('Comuna'), 'Santiago')
    await usuario.type(screen.getByLabelText('Dirección'), 'Av. Siempre Viva 123')
    await usuario.click(screen.getByRole('button', { name: 'Guardar usuario' }))

    expect(crearUsuario).toHaveBeenCalledWith(expect.objectContaining({
      run: '190110222',
      nombre: 'Ana',
      correo: 'ana@gmail.com',
      password: '1234',
      tipo: 'Cliente',
      region: 'Región Metropolitana de Santiago',
      comuna: 'Santiago',
    }))
  })
})
