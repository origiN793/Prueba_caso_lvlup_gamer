import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import Login from './Login.jsx'
import { iniciarSesionApi } from '../servicios/auth.js'

vi.mock('../servicios/auth.js', () => ({
  iniciarSesionApi: vi.fn(),
}))

function mostrar(onIniciarSesion = vi.fn()) {
  render(
    <MemoryRouter>
      <Login onIniciarSesion={onIniciarSesion} />
    </MemoryRouter>,
  )
  return onIniciarSesion
}

describe('Login', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('muestra errores al enviar el formulario vacío', async () => {
    const usuario = userEvent.setup()
    mostrar()

    await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(screen.getByText('El correo es obligatorio.')).toBeVisible()
    expect(screen.getByText('La contraseña es obligatoria.')).toBeVisible()
  })

  it('muestra el error de correo inválido', async () => {
    const usuario = userEvent.setup()
    mostrar()

    await usuario.type(screen.getByLabelText('Correo electrónico'), 'correo@otro.cl')
    await usuario.type(screen.getByLabelText('Contraseña'), '1234')
    await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(screen.getByText(/Solo se aceptan correos/)).toBeVisible()
  })

  it('inicia sesión con el servicio simulado', async () => {
    const usuario = userEvent.setup()
    const sesion = {
      id: 1,
      nombre: 'Ana',
      tipo: 'Cliente',
      accessToken: 'token',
      refreshToken: 'refresco',
    }
    iniciarSesionApi.mockResolvedValue(sesion)
    const onIniciarSesion = mostrar()

    await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@gmail.com')
    await usuario.type(screen.getByLabelText('Contraseña'), '1234')
    await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(await screen.findByText('Sesión iniciada correctamente.')).toBeVisible()
    expect(iniciarSesionApi).toHaveBeenCalledWith('ana@gmail.com', '1234')
    expect(onIniciarSesion).toHaveBeenCalledWith(sesion)
  })

  it('muestra el error cuando el servidor rechaza las credenciales', async () => {
    const usuario = userEvent.setup()
    iniciarSesionApi.mockRejectedValue({
      response: {
        status: 401,
        data: { mensaje: 'Correo o contraseña incorrectos.' },
      },
    })
    const onIniciarSesion = mostrar()

    await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@gmail.com')
    await usuario.type(screen.getByLabelText('Contraseña'), 'incorrecta')
    await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeVisible()
    expect(onIniciarSesion).not.toHaveBeenCalled()
  })
})
