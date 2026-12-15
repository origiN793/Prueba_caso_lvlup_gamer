import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { Cargando, ErrorCarga } from './EstadoCarga.jsx'

describe('EstadoCarga', () => {
  it('muestra el estado de carga', () => {
    render(<Cargando mensaje="Cargando datos…" />)

    expect(screen.getByText('Cargando datos…')).toBeVisible()
  })

  it('permite reintentar después de un error', async () => {
    const usuario = userEvent.setup()
    const onReintentar = vi.fn()
    render(
      <ErrorCarga
        titulo="No pudimos cargar"
        mensaje="Error de prueba"
        onReintentar={onReintentar}
      />,
    )

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(onReintentar).toHaveBeenCalledTimes(1)
  })
})
