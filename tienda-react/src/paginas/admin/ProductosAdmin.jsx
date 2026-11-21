import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Card, Table, Button, Form, Badge, Alert } from 'react-bootstrap'
import { Cargando, ErrorCarga } from '../../componentes/EstadoCarga.jsx'
import { listarProductos, eliminarProducto } from '../../servicios/productos.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { formatearPrecio } from '../../utils/formato.js'

function ProductosAdmin({ soloLectura = false }) {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [errorEliminar, setErrorEliminar] = useState(null)
  const [intento, setIntento] = useState(0)
  const [texto, setTexto] = useState('')

  useEffect(() => {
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
  }, [intento])

  const filtrados = productos.filter((p) => {
    const buscado = texto.toLowerCase()
    return p.nombre.toLowerCase().includes(buscado) || p.codigo.toLowerCase().includes(buscado)
  })

  async function eliminar(producto) {
    if (!window.confirm(`¿Seguro que quieres eliminar "${producto.nombre}"?`)) return
    setErrorEliminar(null)
    try {
      await eliminarProducto(producto.id)
      setProductos((actuales) => actuales.filter((p) => p.id !== producto.id))
    } catch (e) {
      setErrorEliminar(mensajeDeError(e))
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">Productos</h1>
        {!soloLectura && (
          <Button as={Link} to="/admin/productos/nuevo" variant="success">
            + Nuevo producto
          </Button>
        )}
      </div>

      {errorEliminar && (
        <Alert variant="danger" dismissible onClose={() => setErrorEliminar(null)}>
          No se pudo eliminar el producto. {errorEliminar}
        </Alert>
      )}

      <Card body className="shadow-sm">
        {cargando ? (
          <Cargando mensaje="Cargando productos…" />
        ) : error ? (
          <ErrorCarga
            titulo="No pudimos cargar los productos"
            mensaje={error}
            onReintentar={() => setIntento((n) => n + 1)}
          />
        ) : (
          <>
            <Form.Control
              type="search"
              className="mb-3"
              placeholder="Buscar por nombre o código..."
              value={texto}
              onChange={(evento) => setTexto(evento.target.value)}
            />

            <Table responsive hover align="middle" className="mb-0">
              <thead>
                <tr>
                  <th>Imagen</th>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <img src={p.imagen} alt={p.nombre} className="miniatura-producto" />
                    </td>
                    <td>{p.codigo}</td>
                    <td>{p.nombre}</td>
                    <td>{p.categoria}</td>
                    <td>{formatearPrecio(p.precio)}</td>
                    <td>
                      {p.stock}{' '}
                      {p.stock <= p.stockCritico && <Badge bg="warning" text="dark">Crítico</Badge>}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        {soloLectura ? (
                          <Button
                            as={Link}
                            to={`/admin/productos/ver/${p.id}`}
                            size="sm"
                            variant="outline-primary"
                          >
                            Ver detalle
                          </Button>
                        ) : (
                          <>
                            <Button
                              as={Link}
                              to={`/admin/productos/editar/${p.id}`}
                              size="sm"
                              variant="outline-primary"
                            >
                              Editar
                            </Button>
                            <Button size="sm" variant="outline-danger" onClick={() => eliminar(p)}>
                              Eliminar
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtrados.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted">
                      No hay productos que coincidan.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </>
        )}
      </Card>
    </>
  )
}

export default ProductosAdmin
