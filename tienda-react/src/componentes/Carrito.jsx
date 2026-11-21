import { useEffect, useState } from 'react'
import { Offcanvas, ListGroup, Button, InputGroup, Form, Alert, Spinner } from 'react-bootstrap'
import { Link } from 'react-router'
import { listarProductos } from '../servicios/productos.js'
import { crearBoleta } from '../servicios/boletas.js'
import { mensajeDeError } from '../servicios/errores.js'
import { formatearPrecio } from '../utils/formato.js'

function Carrito({ mostrar, onCerrar, sesion, carrito, onCambiarCantidad, onQuitar, onVaciar }) {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [pedido, setPedido] = useState(null)

  useEffect(() => {
    if (!mostrar) return
    let ignorar = false
    async function cargar() {
      setCargando(true)
      setError(null)
      try {
        const datos = await listarProductos()
        if (!ignorar) setProductos(datos)
      } catch (e) {
        if (!ignorar) setError(mensajeDeError(e))
      } finally {
        if (!ignorar) setCargando(false)
      }
    }
    cargar()
    return () => {
      ignorar = true
    }
  }, [mostrar])

  const lineas = carrito
    .map((item) => ({
      producto: productos.find((p) => p.codigo === item.codigo),
      cantidad: item.cantidad,
    }))
    .filter((linea) => linea.producto)

  const subtotal = lineas.reduce(
    (suma, linea) => suma + linea.producto.precio * linea.cantidad,
    0,
  )
  const hayProblemas = lineas.some((linea) => linea.cantidad > linea.producto.stock)

  const puedeComprar = !!sesion && sesion.tipo !== 'Vendedor'

  function cerrar() {
    setPedido(null)
    onCerrar()
  }

  async function pagar() {
    setEnviando(true)
    setError(null)
    try {
      const confirmado = await crearBoleta(lineas)
      setPedido(confirmado)
      onVaciar()
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Offcanvas show={mostrar} onHide={cerrar} placement="end">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>🛒 Tu carrito</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        {pedido ? (
          <Alert variant="success">
            <Alert.Heading className="h6">¡Compra realizada!</Alert.Heading>
            <p className="mb-0">
              Boleta n.º {pedido.id}: {pedido.unidades} unidades por {formatearPrecio(pedido.total)}.
            </p>
          </Alert>
        ) : cargando ? (
          <div className="text-center py-4">
            <Spinner animation="border" role="status" size="sm" />
            <p className="text-muted small mt-2 mb-0">Cargando tu carrito…</p>
          </div>
        ) : lineas.length === 0 ? (
          <>
            {error && (
              <Alert variant="danger" className="py-2 small">
                {error}
              </Alert>
            )}
            <p className="text-muted">Todavía no agregas productos.</p>
          </>
        ) : (
          <>
            <ListGroup className="mb-3">
              {lineas.map(({ producto, cantidad }) => (
                <ListGroup.Item key={producto.codigo}>
                  <div className="d-flex gap-2 align-items-center mb-2">
                    <img src={producto.imagen} alt={producto.nombre} className="imagen-carrito" />
                    <div className="flex-grow-1">
                      <Link
                        to={`/producto/${producto.codigo}`}
                        onClick={cerrar}
                        className="text-decoration-none text-reset fw-semibold"
                      >
                        {producto.nombre}
                      </Link>
                      <div className="text-muted small">{formatearPrecio(producto.precio)} c/u</div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => onQuitar(producto.codigo)}
                    >
                      Quitar
                    </Button>
                  </div>

                  {cantidad > producto.stock && (
                    <div className="text-danger small mb-2">
                      Solo quedan {producto.stock} unidades disponibles.
                    </div>
                  )}

                  <div className="d-flex justify-content-between align-items-center">
                    <InputGroup size="sm" className="selector-cantidad">
                      <Button
                        variant="outline-secondary"
                        onClick={() => onCambiarCantidad(producto.codigo, cantidad - 1)}
                      >
                        −
                      </Button>
                      <Form.Control value={cantidad} readOnly className="text-center" />
                      <Button
                        variant="outline-secondary"
                        disabled={cantidad >= producto.stock}
                        onClick={() => onCambiarCantidad(producto.codigo, cantidad + 1)}
                      >
                        +
                      </Button>
                    </InputGroup>
                    <strong>{formatearPrecio(producto.precio * cantidad)}</strong>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>

            <div className="d-flex justify-content-between mb-1">
              <span>Subtotal</span>
              <span>{formatearPrecio(subtotal)}</span>
            </div>
            <div className="d-flex justify-content-between fw-bold mb-3">
              <span>Total</span>
              <span>Se calcula al pagar</span>
            </div>

            {hayProblemas && (
              <Alert variant="warning" className="py-2 small">
                Ajusta las cantidades que superan el stock para poder pagar.
              </Alert>
            )}

            {error && (
              <Alert variant="danger" className="py-2 small">
                {error}
              </Alert>
            )}

            {!sesion && (
              <Alert variant="info" className="py-2 small">
                Inicia sesión para pagar. <Link to="/login" onClick={cerrar}>Iniciar sesión</Link>
              </Alert>
            )}

            {sesion?.tipo === 'Vendedor' && (
              <Alert variant="secondary" className="py-2 small">
                Las cuentas de vendedor no pueden realizar compras.
              </Alert>
            )}

            <div className="d-grid gap-2">
              <Button variant="success" disabled={hayProblemas || enviando || !puedeComprar} onClick={pagar}>
                {enviando ? 'Enviando…' : 'Pagar'}
              </Button>
              <Button variant="outline-secondary" disabled={enviando} onClick={onVaciar}>
                Vaciar carrito
              </Button>
            </div>
          </>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  )
}

export default Carrito
