import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import Encabezado from './Encabezado.jsx'

function mostrar(sesion = null) {
  render(
    <MemoryRouter>
      <Encabezado
        cantidad={0}
        sesion={sesion}
        onVerCarrito={vi.fn()}
        onCerrarSesion={vi.fn()}
      />
    </MemoryRouter>,
  )
}

describe('Encabezado', () => {
  it('muestra opciones públicas sin sesión', () => {
    mostrar()

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Registrarse' })).toBeVisible()
    expect(screen.queryByText(/Panel/)).not.toBeInTheDocument()
  })

  it('muestra el panel de vendedor para una cuenta vendedor', () => {
    mostrar({ nombre: 'Matías', tipo: 'Vendedor' })

    expect(screen.getByText('Hola, Matías')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Panel vendedor' })).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Panel admin' })).not.toBeInTheDocument()
  })

  it('muestra el panel de administrador para una cuenta administrador', () => {
    mostrar({ nombre: 'Javiera', tipo: 'Administrador' })

    expect(screen.getByRole('link', { name: 'Panel admin' })).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Panel vendedor' })).not.toBeInTheDocument()
  })

  it('no muestra panel administrativo para un cliente', () => {
    mostrar({ nombre: 'Fernanda', tipo: 'Cliente' })

    expect(screen.getByText('Hola, Fernanda')).toBeVisible()
    expect(screen.queryByText(/Panel/)).not.toBeInTheDocument()
  })
})
