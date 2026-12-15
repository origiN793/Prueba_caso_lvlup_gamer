import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import Registro from './Registro.jsx'
import { registrarCuenta } from '../servicios/auth.js'

vi.mock('../servicios/auth.js', () => ({
  registrarCuenta: vi.fn(),
}))

function mostrar() {
  render(
    <MemoryRouter>
      <Registro />
    </MemoryRouter>,
  )
}

async function completarFormulario(usuario) {
  await usuario.type(screen.getByLabelText('RUN'), '190110222')
  await usuario.type(screen.getByLabelText('Nombre'), 'Ana')
  await usuario.type(screen.getByLabelText('Apellidos'), 'Pérez')
  await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@gmail.com')
  await usuario.type(screen.getByLabelText('Contraseña'), '1234')
  await usuario.type(screen.getByLabelText('Confirmar contraseña'), '1234')
  await usuario.selectOptions(screen.getByLabelText('Región'), 'Región Metropolitana de Santiago')
  await usuario.selectOptions(screen.getByLabelText('Comuna'), 'Santiago')
  await usuario.type(screen.getByLabelText('Dirección'), 'Av. Siempre Viva 123')
  await usuario.click(screen.getByLabelText(/Estoy de acuerdo/))
}

describe('Registro', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('muestra errores por campo al enviar vacío', async () => {
    const usuario = userEvent.setup()
    mostrar()

    await usuario.click(screen.getByRole('button', { name: 'Registrar' }))

    expect(screen.getByText('El RUN es obligatorio.')).toBeVisible()
    expect(screen.getByText('El nombre es obligatorio.')).toBeVisible()
    expect(screen.getByText('El correo es obligatorio.')).toBeVisible()
  })

  it('reinicia y filtra la comuna al cambiar la región', async () => {
    const usuario = userEvent.setup()
    mostrar()

    await usuario.selectOptions(screen.getByLabelText('Región'), 'Región Metropolitana de Santiago')
    await usuario.selectOptions(screen.getByLabelText('Comuna'), 'Santiago')
    await usuario.selectOptions(screen.getByLabelText('Región'), 'Región de Valparaíso')

    expect(screen.getByLabelText('Comuna')).toHaveValue('')
    expect(screen.getByRole('option', { name: 'Viña del Mar' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Santiago' })).not.toBeInTheDocument()
  })

  it('rechaza contraseñas distintas', async () => {
    const usuario = userEvent.setup()
    mostrar()

    await usuario.type(screen.getByLabelText('Contraseña'), '1234')
    await usuario.type(screen.getByLabelText('Confirmar contraseña'), '5678')
    await usuario.click(screen.getByRole('button', { name: 'Registrar' }))

    expect(screen.getByText('Las contraseñas no coinciden.')).toBeVisible()
  })

  it('envía el registro correcto', async () => {
    const usuario = userEvent.setup()
    registrarCuenta.mockResolvedValue({})
    mostrar()
    await completarFormulario(usuario)

    await usuario.click(screen.getByRole('button', { name: 'Registrar' }))

    expect(await screen.findByText('Cuenta creada correctamente.')).toBeVisible()
    expect(registrarCuenta).toHaveBeenCalledWith(expect.objectContaining({
      run: '190110222',
      correo: 'ana@gmail.com',
      region: 'Región Metropolitana de Santiago',
      comuna: 'Santiago',
    }))
  })
})
