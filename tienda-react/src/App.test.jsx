import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import App from './App.jsx'
import { guardarSesion } from './utils/sesion.js'
import { obtenerPerfil } from './servicios/auth.js'

vi.mock('./servicios/auth.js', () => ({
  obtenerPerfil: vi.fn(),
}))

vi.mock('./componentes/Layout.jsx', async () => {
  const { Outlet } = await import('react-router')
  return {
    default: () => <div><Outlet /></div>,
  }
})

vi.mock('./paginas/Inicio.jsx', () => ({
  default: () => <p>Inicio falso</p>,
}))

function mostrar(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    obtenerPerfil.mockResolvedValue({})
  })

  it('redirige /admin al login sin sesión', async () => {
    mostrar('/admin')

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeVisible()
  })

  it('redirige /admin al inicio para una sesión de cliente', async () => {
    guardarSesion({
      nombre: 'Fernanda',
      tipo: 'Cliente',
      accessToken: 'token',
      refreshToken: 'refresco',
    })
    mostrar('/admin')

    expect(await screen.findByText('Inicio falso')).toBeVisible()
  })
})
