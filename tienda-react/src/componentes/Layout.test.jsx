import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'
import { vi } from 'vitest'
import Layout from './Layout.jsx'

describe('Layout', () => {
  it('renderiza encabezado, contenido y pie', () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route
            element={
              <Layout
                cantidad={0}
                sesion={null}
                onVerCarrito={vi.fn()}
                onCerrarSesion={vi.fn()}
              />
            }
          >
            <Route index element={<p>Contenido principal</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible()
    expect(screen.getByText('Contenido principal')).toBeVisible()
    expect(screen.getByText(/Todos los derechos reservados/)).toBeVisible()
  })
})
