import { useEffect, useState } from 'react'
import { Container, Row, Col, Card } from 'react-bootstrap'
import Portada from '../componentes/Portada.jsx'
import Catalogo from '../componentes/Catalogo.jsx'
import { Cargando, ErrorCarga } from '../componentes/EstadoCarga.jsx'
import { listarProductos } from '../servicios/productos.js'
import { mensajeDeError } from '../servicios/errores.js'

function Inicio({ onAgregar }) {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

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

  const destacados = productos.slice(0, 6)

  return (
    <>
      <Portada />

      <Container>
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="mb-0">Productos destacados</h2>
          </div>
          {cargando ? (
            <Cargando mensaje="Cargando productos…" />
          ) : error ? (
            <ErrorCarga
              titulo="No pudimos cargar los productos"
              mensaje={error}
              onReintentar={() => setIntento((n) => n + 1)}
            />
          ) : (
            <Catalogo productos={destacados} onAgregar={onAgregar} />
          )}
        </section>

        <section className="mb-5">
          <h2 className="mb-3">Por qué elegirnos</h2>
          <Row xs={1} md={3} className="g-3">
            <Col>
              <Card body className="h-100 shadow-sm">
                <h3 className="h5">Despacho a todo Chile</h3>
                <p className="mb-0">No tenemos tienda física, pero llegamos a cualquier región del país.</p>
              </Card>
            </Col>
            <Col>
              <Card body className="h-100 shadow-sm">
                <h3 className="h5">Comunidad gamer</h3>
                <p className="mb-0">Programa de fidelización para nuestros clientes más fieles.</p>
              </Card>
            </Col>
            <Col>
              <Card body className="h-100 shadow-sm">
                <h3 className="h5">Soporte real</h3>
                <p className="mb-0">Equipo que responde tus dudas antes y después de la compra.</p>
              </Card>
            </Col>
          </Row>
        </section>
      </Container>
    </>
  )
}

export default Inicio
