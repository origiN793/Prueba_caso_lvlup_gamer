import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Card, Form, Button, Row, Col, Alert } from 'react-bootstrap'
import { Cargando, ErrorCarga } from '../../componentes/EstadoCarga.jsx'
import { tiposUsuario } from '../../data/adminDatos.js'
import regiones from '../../data/regiones.js'
import { obtenerUsuario, crearUsuario, actualizarUsuario } from '../../servicios/usuarios.js'
import { mensajeDeError } from '../../servicios/errores.js'
import {
  validarTexto,
  validarRUN,
  validarCorreo,
  validarPassword,
  validarSeleccion,
} from '../../utils/validaciones.js'

const VALORES_VACIOS = {
  run: '',
  nombre: '',
  apellidos: '',
  correo: '',
  password: '',
  tipo: '',
  region: '',
  comuna: '',
  direccion: '',
}

function FormularioUsuario() {
  const { id } = useParams()
  const esEdicion = id !== undefined
  const navegar = useNavigate()

  const [valores, setValores] = useState(VALORES_VACIOS)
  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(esEdicion)
  const [errorCarga, setErrorCarga] = useState(null)
  const [noExiste, setNoExiste] = useState(false)
  const [errorGuardar, setErrorGuardar] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    if (!esEdicion) return
    let ignorar = false
    async function cargar() {
      setCargando(true)
      setErrorCarga(null)
      setNoExiste(false)
      try {
        const existente = await obtenerUsuario(id)
        if (!ignorar) {
          setValores({
            run: existente.run,
            nombre: existente.nombre,
            apellidos: existente.apellidos,
            correo: existente.correo,
            password: '',
            tipo: existente.tipo,
            region: existente.region ?? '',
            comuna: existente.comuna ?? '',
            direccion: existente.direccion ?? '',
          })
        }
      } catch (e) {
        if (ignorar) return
        const estado = e.response?.status
        if (estado === 404 || estado === 400) {
          setNoExiste(true)
        } else {
          setErrorCarga(mensajeDeError(e))
        }
      } finally {
        if (!ignorar) setCargando(false)
      }
    }
    cargar()
    return () => {
      ignorar = true
    }
  }, [id, esEdicion, intento])

  const comunas = regiones.find((r) => r.nombre === valores.region)?.comunas ?? []

  if (cargando) {
    return <Cargando mensaje="Cargando usuario…" />
  }

  if (noExiste) {
    return (
      <>
        <Alert variant="danger">No existe el usuario {id}.</Alert>
        <Button as={Link} to="/admin/usuarios" variant="outline-secondary">
          Volver al listado
        </Button>
      </>
    )
  }

  if (errorCarga) {
    return (
      <ErrorCarga
        titulo="No pudimos cargar el usuario"
        mensaje={errorCarga}
        onReintentar={() => setIntento((n) => n + 1)}
      />
    )
  }

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((actuales) => ({ ...actuales, [name]: value }))
  }

  function cambiarRegion(evento) {
    setValores((actuales) => ({ ...actuales, region: evento.target.value, comuna: '' }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErrorGuardar(null)

    const nuevosErrores = {
      run: validarRUN(valores.run),
      nombre: validarTexto(valores.nombre, 'El nombre', 50),
      apellidos: validarTexto(valores.apellidos, 'El apellido', 100),
      correo: validarCorreo(valores.correo),
      password: esEdicion && valores.password === '' ? '' : validarPassword(valores.password),
      tipo: validarSeleccion(valores.tipo, 'un tipo de usuario'),
      region: validarSeleccion(valores.region, 'una región'),
      comuna: validarSeleccion(valores.comuna, 'una comuna'),
      direccion: validarTexto(valores.direccion, 'La dirección', 300, 'obligatoria'),
    }
    setErrores(nuevosErrores)

    if (!Object.values(nuevosErrores).every((mensaje) => mensaje === '')) return

    const usuario = {
      run: valores.run.trim().toUpperCase(),
      nombre: valores.nombre.trim(),
      apellidos: valores.apellidos.trim(),
      correo: valores.correo.trim(),
      password: valores.password,
      tipo: valores.tipo,
      region: valores.region,
      comuna: valores.comuna,
      direccion: valores.direccion.trim(),
    }

    setGuardando(true)
    try {
      if (esEdicion) {
        await actualizarUsuario(id, usuario)
      } else {
        await crearUsuario(usuario)
      }
      navegar('/admin/usuarios')
    } catch (e) {
      const campos = e.response?.data?.campos ?? {}
      setErrores(campos)
      if (Object.keys(campos).length === 0) {
        setErrorGuardar(mensajeDeError(e))
      }
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">{esEdicion ? 'Editar usuario' : 'Nuevo usuario'}</h1>
        <Button as={Link} to="/admin/usuarios" variant="outline-secondary" size="sm">
          Volver al listado
        </Button>
      </div>

      <Card body className="shadow-sm" style={{ maxWidth: 720 }}>
        {errorGuardar && (
          <Alert variant="danger">No se pudo guardar el usuario. {errorGuardar}</Alert>
        )}

        <Form onSubmit={enviar} noValidate>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="run">
                <Form.Label>RUN</Form.Label>
                <Form.Control
                  name="run"
                  maxLength={9}
                  placeholder="19011022K"
                  value={valores.run}
                  onChange={cambiar}
                  readOnly={esEdicion}
                  isInvalid={!!errores.run}
                />
                <Form.Control.Feedback type="invalid">{errores.run}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="nombre">
                <Form.Label>Nombre</Form.Label>
                <Form.Control
                  name="nombre"
                  maxLength={50}
                  value={valores.nombre}
                  onChange={cambiar}
                  isInvalid={!!errores.nombre}
                />
                <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="apellidos">
                <Form.Label>Apellidos</Form.Label>
                <Form.Control
                  name="apellidos"
                  maxLength={100}
                  value={valores.apellidos}
                  onChange={cambiar}
                  isInvalid={!!errores.apellidos}
                />
                <Form.Control.Feedback type="invalid">{errores.apellidos}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="correo">
                <Form.Label>Correo electrónico</Form.Label>
                <Form.Control
                  type="email"
                  name="correo"
                  maxLength={100}
                  value={valores.correo}
                  onChange={cambiar}
                  isInvalid={!!errores.correo}
                />
                <Form.Control.Feedback type="invalid">{errores.correo}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="password">
                <Form.Label>{esEdicion ? 'Contraseña nueva (opcional)' : 'Contraseña'}</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={valores.password}
                  onChange={cambiar}
                  autoComplete="new-password"
                  isInvalid={!!errores.password}
                />
                <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
                {esEdicion && (
                  <Form.Text muted>Déjala vacía para conservar la actual.</Form.Text>
                )}
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="tipo">
                <Form.Label>Tipo de usuario</Form.Label>
                <Form.Select
                  name="tipo"
                  value={valores.tipo}
                  onChange={cambiar}
                  isInvalid={!!errores.tipo || !!errores.rol}
                >
                  <option value="">-- Seleccione --</option>
                  {tiposUsuario.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errores.tipo || errores.rol}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="region">
                <Form.Label>Región</Form.Label>
                <Form.Select
                  name="region"
                  value={valores.region}
                  onChange={cambiarRegion}
                  isInvalid={!!errores.region}
                >
                  <option value="">-- Seleccione la región --</option>
                  {regiones.map((r) => (
                    <option key={r.nombre} value={r.nombre}>
                      {r.nombre}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errores.region}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="comuna">
                <Form.Label>Comuna</Form.Label>
                <Form.Select
                  name="comuna"
                  value={valores.comuna}
                  onChange={cambiar}
                  disabled={valores.region === ''}
                  isInvalid={!!errores.comuna}
                >
                  <option value="">-- Seleccione la comuna --</option>
                  {comunas.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errores.comuna}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3" controlId="direccion">
            <Form.Label>Dirección</Form.Label>
            <Form.Control
              name="direccion"
              maxLength={300}
              value={valores.direccion}
              onChange={cambiar}
              isInvalid={!!errores.direccion}
            />
            <Form.Control.Feedback type="invalid">{errores.direccion}</Form.Control.Feedback>
          </Form.Group>

          <div className="d-flex gap-2">
            <Button type="submit" variant="success" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar usuario'}
            </Button>
            <Button as={Link} to="/admin/usuarios" variant="outline-secondary">
              Cancelar
            </Button>
          </div>
        </Form>
      </Card>
    </>
  )
}

export default FormularioUsuario
