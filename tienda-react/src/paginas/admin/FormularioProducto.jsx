import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Card, Form, Button, Row, Col, Alert } from 'react-bootstrap'
import { Cargando, ErrorCarga } from '../../componentes/EstadoCarga.jsx'
import { categorias } from '../../data/adminDatos.js'
import {
  obtenerProducto,
  crearProducto,
  actualizarProducto,
} from '../../servicios/productos.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { validarTexto, validarNumeroMinimo, validarSeleccion } from '../../utils/validaciones.js'

const VALORES_VACIOS = {
  codigo: '',
  nombre: '',
  descripcion: '',
  precio: '',
  stock: '',
  stockCritico: '0',
  categoria: '',
  imagen: '',
}

function FormularioProducto({ soloLectura = false }) {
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
        const existente = await obtenerProducto(id)
        if (!ignorar) {
          setValores({
            codigo: existente.codigo,
            nombre: existente.nombre,
            descripcion: existente.descripcion ?? '',
            precio: String(existente.precio),
            stock: String(existente.stock),
            stockCritico: String(existente.stockCritico),
            categoria: existente.categoria,
            imagen: existente.imagen ?? '',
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

  if (cargando) {
    return <Cargando mensaje="Cargando producto…" />
  }

  if (noExiste) {
    return (
      <>
        <Alert variant="danger">No existe el producto {id}.</Alert>
        <Button as={Link} to="/admin/productos" variant="outline-secondary">
          Volver al listado
        </Button>
      </>
    )
  }

  if (errorCarga) {
    return (
      <ErrorCarga
        titulo="No pudimos cargar el producto"
        mensaje={errorCarga}
        onReintentar={() => setIntento((n) => n + 1)}
      />
    )
  }

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((actuales) => ({ ...actuales, [name]: value }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    if (soloLectura) return
    setErrorGuardar(null)

    const nuevosErrores = {
      codigo: validarTexto(valores.codigo, 'El código', 20),
      nombre: validarTexto(valores.nombre, 'El nombre', 100),
      precio: validarNumeroMinimo(valores.precio, 'El precio', 1),
      stock: validarNumeroMinimo(valores.stock, 'El stock', 0),
      categoria: validarSeleccion(valores.categoria, 'una categoría'),
    }
    setErrores(nuevosErrores)

    if (!Object.values(nuevosErrores).every((mensaje) => mensaje === '')) return

    const producto = {
      codigo: valores.codigo.trim(),
      nombre: valores.nombre.trim(),
      descripcion: valores.descripcion.trim(),
      precio: Number(valores.precio),
      stock: Number(valores.stock),
      stockCritico: Number(valores.stockCritico) || 0,
      categoria: valores.categoria,
      imagen: valores.imagen.trim() || '/images/example_image.jpg',
    }

    setGuardando(true)
    try {
      if (esEdicion) {
        await actualizarProducto(id, producto)
      } else {
        await crearProducto(producto)
      }
      navegar('/admin/productos')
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
        <h1 className="h3 mb-0">{soloLectura ? 'Detalle del producto' : esEdicion ? 'Editar producto' : 'Nuevo producto'}</h1>
        <Button as={Link} to="/admin/productos" variant="outline-secondary" size="sm">
          Volver al listado
        </Button>
      </div>

      <Card body className="shadow-sm" style={{ maxWidth: 700 }}>
        {errorGuardar && (
          <Alert variant="danger">No se pudo guardar el producto. {errorGuardar}</Alert>
        )}

        <Form onSubmit={enviar} noValidate>
          <fieldset disabled={soloLectura}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="codigo">
                <Form.Label>Código producto</Form.Label>
                <Form.Control
                  name="codigo"
                  maxLength={20}
                  value={valores.codigo}
                  onChange={cambiar}
                  readOnly={esEdicion}
                  isInvalid={!!errores.codigo}
                />
                <Form.Control.Feedback type="invalid">{errores.codigo}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="nombre">
                <Form.Label>Nombre</Form.Label>
                <Form.Control
                  name="nombre"
                  maxLength={100}
                  value={valores.nombre}
                  onChange={cambiar}
                  isInvalid={!!errores.nombre}
                />
                <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3" controlId="descripcion">
            <Form.Label>Descripción (opcional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="descripcion"
              maxLength={500}
              value={valores.descripcion}
              onChange={cambiar}
              isInvalid={!!errores.descripcion}
            />
            <Form.Control.Feedback type="invalid">{errores.descripcion}</Form.Control.Feedback>
          </Form.Group>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="precio">
                <Form.Label>Precio</Form.Label>
                <Form.Control
                  type="number"
                  name="precio"
                  min={1}
                  value={valores.precio}
                  onChange={cambiar}
                  isInvalid={!!errores.precio}
                />
                <Form.Control.Feedback type="invalid">{errores.precio}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="stock">
                <Form.Label>Stock</Form.Label>
                <Form.Control
                  type="number"
                  name="stock"
                  min={0}
                  value={valores.stock}
                  onChange={cambiar}
                  isInvalid={!!errores.stock}
                />
                <Form.Control.Feedback type="invalid">{errores.stock}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="stockCritico">
                <Form.Label>Stock crítico (opcional)</Form.Label>
                <Form.Control
                  type="number"
                  name="stockCritico"
                  min={0}
                  value={valores.stockCritico}
                  onChange={cambiar}
                  isInvalid={!!errores.stockCritico}
                />
                <Form.Control.Feedback type="invalid">{errores.stockCritico}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="categoria">
                <Form.Label>Categoría</Form.Label>
                <Form.Select
                  name="categoria"
                  value={valores.categoria}
                  onChange={cambiar}
                  isInvalid={!!errores.categoria}
                >
                  <option value="">-- Seleccione --</option>
                  {categorias.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errores.categoria}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3" controlId="imagen">
            <Form.Label>Imagen (opcional)</Form.Label>
            <Form.Control
              name="imagen"
              placeholder="/images/example_image.jpg"
              value={valores.imagen}
              onChange={cambiar}
              isInvalid={!!errores.imagen}
            />
            <Form.Control.Feedback type="invalid">{errores.imagen}</Form.Control.Feedback>
          </Form.Group>

          </fieldset>

          <div className="d-flex gap-2">
            {!soloLectura && (
              <Button type="submit" variant="success" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar producto'}
              </Button>
            )}
            <Button as={Link} to="/admin/productos" variant="outline-secondary">
              {soloLectura ? 'Volver' : 'Cancelar'}
            </Button>
          </div>
        </Form>
      </Card>
    </>
  )
}

export default FormularioProducto
