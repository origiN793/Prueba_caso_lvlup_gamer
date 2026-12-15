import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Blog from './Blog.jsx'

describe('Blog', () => {
  it('renderiza el video y las entradas como artículos', () => {
    render(
      <MemoryRouter>
        <Blog />
      </MemoryRouter>,
    )

    expect(screen.getByTitle('La historia de los videojuegos - documental'))
      .toHaveAttribute('src', 'https://www.youtube.com/embed/GTF3OHVwvDo')
    expect(screen.getAllByRole('article').length).toBeGreaterThan(1)
  })
})
