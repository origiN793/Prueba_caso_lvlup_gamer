import { useState } from 'react'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router'
import { iniciarSesionApi } from '../servicios/auth.js'
import { mensajeDeError } from '../servicios/errores.js'
import { validarCorreo, validarPassword } from '../utils/validaciones.js'

function Login({ onIniciarSesion }) {
  const [valores, setValores] = useState({ correo: '', clave: '' })
  const [errores, setErrores] = useState({})
  const [exito, setExito] = useState(false)
  const [errorServidor, setErrorServidor] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const navegar = useNavigate()
  const ubicacion = useLocation()

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((actuales) => ({ ...actuales, [name]: value }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErrorServidor(null)

    const nuevosErrores = {
      correo: validarCorreo(valores.correo),
      clave: validarPassword(valores.clave),
    }
    setErrores(nuevosErrores)

    if (!Object.values(nuevosErrores).every((mensaje) => mensaje === '')) return

    setEnviando(true)
    try {
      const sesion = await iniciarSesionApi(valores.correo.trim(), valores.clave)
      onIniciarSesion(sesion)
      setExito(true)

      const destino = ubicacion.state?.desde ?? (sesion.tipo === 'Cliente' ? '/' : '/admin')
      setTimeout(() => navegar(destino), 1000)
    } catch (e) {
      setErrorServidor(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Container className="py-4" style={{ maxWidth: 480 }}>
      <Card body className="shadow-sm">
        <h1 className="h3 mb-3">Iniciar sesión</h1>

        {ubicacion.state?.desde && !exito && (
          <Alert variant="info" className="py-2">
            Inicia sesión para continuar.
          </Alert>
        )}
        {exito && <Alert variant="success">Sesión iniciada correctamente.</Alert>}
        {errorServidor && <Alert variant="danger">{errorServidor}</Alert>}

        <Form onSubmit={enviar} noValidate>
          <Form.Group className="mb-3" controlId="correo">
            <Form.Label>Correo electrónico</Form.Label>
            <Form.Control
              type="email"
              name="correo"
              maxLength={100}
              autoComplete="email"
              value={valores.correo}
              onChange={cambiar}
              isInvalid={!!errores.correo}
            />
            <Form.Control.Feedback type="invalid">{errores.correo}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="clave">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control
              type="password"
              name="clave"
              autoComplete="current-password"
              value={valores.clave}
              onChange={cambiar}
              isInvalid={!!errores.clave}
            />
            <Form.Control.Feedback type="invalid">{errores.clave}</Form.Control.Feedback>
          </Form.Group>

          <Button type="submit" variant="success" className="w-100" disabled={enviando || exito}>
            {enviando ? 'Ingresando…' : 'Iniciar sesión'}
          </Button>
        </Form>

        <p className="text-center mt-3 mb-0">
          ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
        </p>
      </Card>
    </Container>
  )
}

export default Login