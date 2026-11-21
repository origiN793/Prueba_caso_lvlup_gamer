import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Container, Row, Col, Badge, Button, Alert, InputGroup, Form } from 'react-bootstrap'
import Catalogo from '../componentes/Catalogo.jsx'
import { Cargando, ErrorCarga } from '../componentes/EstadoCarga.jsx'
import { listarProductos, obtenerProductoPorCodigo } from '../servicios/productos.js'
import { mensajeDeError } from '../servicios/errores.js'
import { formatearPrecio } from '../utils/formato.js'

function Ficha({ producto, relacionados, onAgregar }) {
  const navegar = useNavigate()
  const [cantidad, setCantidad] = useState(1)
  const [agregado, setAgregado] = useState(false)

  const agotado = producto.stock <= 0
  const stockBajo = !agotado && producto.stock <= producto.stockCritico

  function cambiarCantidad(valor) {
    const numero = Number(valor)
    if (isNaN(numero)) return
    setCantidad(Math.min(Math.max(numero, 1), producto.stock))
  }

  function agregar() {
    setAgregado(onAgregar(producto, cantidad))
  }

  return (
    <Container className="py-4">
      <Button variant="outline-secondary" size="sm" className="mb-3" onClick={() => navegar(-1)}>
        ← Volver
      </Button>

      <Row className="g-4">
        <Col md={5}>
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="imagen-detalle rounded border"
          />
        </Col>

        <Col md={7}>
          <Badge bg="secondary" className="mb-2">
            {producto.categoria}
          </Badge>
          <h1 className="h2">{producto.nombre}</h1>
          <p className="fs-2 fw-bold text-success">{formatearPrecio(producto.precio)}</p>
          <p>{producto.descripcion}</p>

          <p className={agotado ? 'text-danger' : stockBajo ? 'text-warning' : 'text-success'}>
            {agotado
              ? 'Sin stock disponible'
              : stockBajo
                ? `Quedan solo ${producto.stock} unidades`
                : 'Stock disponible'}
          </p>

          {!agotado && (
            <InputGroup className="mb-3 selector-cantidad">
              <Button variant="outline-secondary" onClick={() => setCantidad((c) => Math.max(c - 1, 1))}>
                −
              </Button>
              <Form.Control
                type="number"
                min={1}
                max={producto.stock}
                value={cantidad}
                onChange={(evento) => cambiarCantidad(evento.target.value)}
                className="text-center"
              />
              <Button
                variant="outline-secondary"
                onClick={() => setCantidad((c) => Math.min(c + 1, producto.stock))}
              >
                +
              </Button>
            </InputGroup>
          )}

          <Button variant="success" disabled={agotado} onClick={agregar}>
            {agotado ? 'Agotado' : 'Añadir al carrito'}
          </Button>

          {agregado && (
            <Alert variant="success" className="mt-3 py-2">
              Producto agregado al carrito.
            </Alert>
          )}
        </Col>
      </Row>

      {relacionados.length > 0 && (
        <section className="mt-5">
          <h2 className="h4 mb-3">Productos relacionados</h2>
          <Catalogo productos={relacionados} onAgregar={onAgregar} />
        </section>
      )}
    </Container>
  )
}

function DetalleProducto({ onAgregar }) {
  const { codigo } = useParams()

  const [producto, setProducto] = useState(null)
  const [relacionados, setRelacionados] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [noExiste, setNoExiste] = useState(false)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)

    let ignorar = false
    async function cargar() {
      setCargando(true)
      setError(null)
      setNoExiste(false)
      try {
        const datos = await obtenerProductoPorCodigo(codigo)

        let mismos = []
        try {
          mismos = (await listarProductos(datos.categoria)).filter((p) => p.codigo !== datos.codigo)
        } catch {
          mismos = []
        }

        if (!ignorar) {
          setProducto(datos)
          setRelacionados(mismos)
        }
      } catch (e) {
        if (ignorar) return
        if (e.response?.status === 404) {
          setNoExiste(true)
        } else {
          setError(mensajeDeError(e))
        }
      } finally {
        if (!ignorar) setCargando(false)
      }
    }
    cargar()
    return () => {
      ignorar = true
    }
  }, [codigo, intento])

  if (cargando) {
    return (
      <Container className="py-4">
        <Cargando mensaje="Cargando producto…" />
      </Container>
    )
  }

  if (noExiste) {
    return (
      <Container className="py-4">
        <Alert variant="danger">No existe el producto {codigo}.</Alert>
        <Button as={Link} to="/productos" variant="outline-secondary">
          Ver todos los productos
        </Button>
      </Container>
    )
  }

  if (error) {
    return (
      <Container className="py-4">
        <ErrorCarga
          titulo="No pudimos cargar el producto"
          mensaje={error}
          onReintentar={() => setIntento((n) => n + 1)}
        />
      </Container>
    )
  }

  return <Ficha key={producto.codigo} producto={producto} relacionados={relacionados} onAgregar={onAgregar} />
}

export default DetalleProducto
