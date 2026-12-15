import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contacto from './Contacto.jsx'

function mostrar() {
  render(<Contacto />)
}

describe('Contacto', () => {
  it('muestra errores de validación', async () => {
    const usuario = userEvent.setup()
    mostrar()

    await usuario.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(screen.getByText('El nombre es obligatorio.')).toBeVisible()
    expect(screen.getByText('El correo es obligatorio.')).toBeVisible()
    expect(screen.getByText('El comentario es obligatorio.')).toBeVisible()
  })

  it('muestra el mensaje de éxito al enviar datos válidos', async () => {
    const usuario = userEvent.setup()
    mostrar()

    await usuario.type(screen.getByLabelText('Nombre completo'), 'Ana Pérez')
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@gmail.com')
    await usuario.type(screen.getByLabelText('Comentario'), 'Necesito ayuda con mi pedido.')
    await usuario.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(screen.getByText('Tu mensaje fue enviado correctamente.')).toBeVisible()
  })
})
