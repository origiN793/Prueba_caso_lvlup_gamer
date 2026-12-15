import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'
import Nosotros from './Nosotros.jsx'
import NoEncontrada from './NoEncontrada.jsx'
import DetalleBlog from './DetalleBlog.jsx'

describe('páginas estáticas', () => {
  it('muestra la información de Nosotros', () => {
    render(<Nosotros />)

    expect(screen.getByRole('heading', { name: 'Quiénes somos' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Nuestra misión' })).toBeVisible()
  })

  it('muestra la ruta desconocida', () => {
    render(
      <MemoryRouter initialEntries={['/ruta-desconocida']}>
        <Routes>
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('/ruta-desconocida')).toBeVisible()
  })

  it('muestra el detalle de un artículo existente', () => {
    render(
      <MemoryRouter initialEntries={['/blog/1']}>
        <Routes>
          <Route path="/blog/:id" element={<DetalleBlog />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1 })).toBeVisible()
    expect(screen.getByRole('img')).toBeVisible()
  })

  it('muestra el aviso para un artículo inexistente', () => {
    render(
      <MemoryRouter initialEntries={['/blog/999']}>
        <Routes>
          <Route path="/blog/:id" element={<DetalleBlog />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('No existe el artículo 999.')).toBeVisible()
  })
})
