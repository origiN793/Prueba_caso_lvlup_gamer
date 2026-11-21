import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Card, Table, Button, Alert } from 'react-bootstrap'
import { Cargando, ErrorCarga } from '../../componentes/EstadoCarga.jsx'
import { obtenerBoleta } from '../../servicios/boletas.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { formatearPrecio } from '../../utils/formato.js'

function DetalleBoletaAdmin() {
  const { id } = useParams()
  const [boleta, setBoleta] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [noExiste, setNoExiste] = useState(false)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let ignorar = false
    async function cargar() {
      setCargando(true)
      setError(null)
      setNoExiste(false)
      try {
        const datos = await obtenerBoleta(id)
        if (!ignorar) setBoleta(datos)
      } catch (e) {
        if (ignorar) return
        const estado = e.response?.status
        if (estado === 404 || estado === 400) {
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
  }, [id, intento])

  if (cargando) {
    return <Cargando mensaje="Cargando boleta…" />
  }

  if (noExiste) {
    return (
      <>
        <Alert variant="danger">No existe la boleta {id}.</Alert>
        <Button as={Link} to="/admin/boletas" variant="outline-secondary">
          Volver al listado
        </Button>
      </>
    )
  }

  if (error) {
    return (
      <ErrorCarga
        titulo="No pudimos cargar la boleta"
        mensaje={error}
        onReintentar={() => setIntento((n) => n + 1)}
      />
    )
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">Boleta n.º {boleta.id}</h1>
        <Button as={Link} to="/admin/boletas" variant="outline-secondary" size="sm">
          Volver al listado
        </Button>
      </div>

      <Card body className="shadow-sm mb-3">
        <div>
          <strong>Fecha:</strong> {new Date(boleta.fecha).toLocaleString('es-CL')}
        </div>
        <div>
          <strong>Cliente:</strong> {boleta.cliente}
          {boleta.correo && <span className="text-muted"> ({boleta.correo})</span>}
        </div>
      </Card>

      <Card body className="shadow-sm">
        <Table responsive align="middle" className="mb-0">
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Precio unitario</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {boleta.detalles.map((d) => (
              <tr key={d.productoId}>
                <td>{d.codigo}</td>
                <td>{d.nombre}</td>
                <td>{d.cantidad}</td>
                <td>{formatearPrecio(d.precioUnitario)}</td>
                <td>{formatearPrecio(d.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={4} className="text-end">
                Total ({boleta.unidades} unidades)
              </th>
              <th>{formatearPrecio(boleta.total)}</th>
            </tr>
          </tfoot>
        </Table>
      </Card>
    </>
  )
}

export default DetalleBoletaAdmin
