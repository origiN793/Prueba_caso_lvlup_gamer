import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Row, Col, Card, Button, Alert } from 'react-bootstrap'
import { Cargando, ErrorCarga } from '../../componentes/EstadoCarga.jsx'
import { listarUsuarios } from '../../servicios/usuarios.js'
import { listarProductos } from '../../servicios/productos.js'
import { mensajeDeError } from '../../servicios/errores.js'

function Dashboard() {
  const [productos, setProductos] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let ignorar = false
    async function cargar() {
      setCargando(true)
      setError(null)
      try {
        const [listaProductos, listaUsuarios] = await Promise.all([listarProductos(), listarUsuarios()])
        if (!ignorar) {
          setProductos(listaProductos)
          setUsuarios(listaUsuarios)
        }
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

  const criticos = productos.filter((p) => p.stock <= p.stockCritico)

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">Hola, Administrador</h1>
        <Button as={Link} to="/" variant="outline-secondary" size="sm">
          Ver tienda
        </Button>
      </div>

      {cargando ? (
        <Cargando mensaje="Cargando datos…" />
      ) : error ? (
        <ErrorCarga
          titulo="No pudimos cargar los datos"
          mensaje={error}
          onReintentar={() => setIntento((n) => n + 1)}
        />
      ) : (
        <>
          {criticos.length > 0 && (
            <Alert variant="warning">
              <Alert.Heading className="h6">
                ⚠️ {criticos.length} {criticos.length === 1 ? 'producto' : 'productos'} con stock crítico
              </Alert.Heading>
              <ul className="mb-0">
                {criticos.map((p) => (
                  <li key={p.id}>
                    <Link to={`/admin/productos/editar/${p.id}`}>{p.nombre}</Link>
                    {' · '}
                    {p.stock === 0 ? 'sin stock' : `quedan ${p.stock}`} (crítico: {p.stockCritico})
                  </li>
                ))}
              </ul>
            </Alert>
          )}

          <Row xs={1} md={3} className="g-3 mb-4">
            <Col>
              <Card body className="shadow-sm">
                <div className="text-muted small">Productos activos</div>
                <div className="fs-2 fw-bold">{productos.length}</div>
              </Card>
            </Col>
            <Col>
              <Card body className="shadow-sm">
                <div className="text-muted small">Stock crítico</div>
                <div className={`fs-2 fw-bold ${criticos.length > 0 ? 'text-danger' : ''}`}>
                  {criticos.length}
                </div>
              </Card>
            </Col>
            <Col>
              <Card body className="shadow-sm">
                <div className="text-muted small">Usuarios registrados</div>
                <div className="fs-2 fw-bold">{usuarios.length}</div>
              </Card>
            </Col>
          </Row>
        </>
      )}

      <Card body className="shadow-sm">
        <h2 className="h5">Bienvenida</h2>
        <p>
          Desde aquí puedes gestionar el catálogo de productos y las cuentas de usuario.
        </p>
        <div className="d-flex gap-2 flex-wrap">
          <Button as={Link} to="/admin/productos/nuevo" variant="success">
            + Nuevo producto
          </Button>
          <Button as={Link} to="/admin/usuarios/nuevo" variant="outline-success">
            + Nuevo usuario
          </Button>
        </div>
      </Card>
    </>
  )
}

export default Dashboard
