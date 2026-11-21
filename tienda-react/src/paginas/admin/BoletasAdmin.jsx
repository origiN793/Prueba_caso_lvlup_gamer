import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Card, Table, Button } from 'react-bootstrap'
import { Cargando, ErrorCarga } from '../../componentes/EstadoCarga.jsx'
import { listarBoletas } from '../../servicios/boletas.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { formatearPrecio } from '../../utils/formato.js'

function BoletasAdmin() {
  const [boletas, setBoletas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let ignorar = false
    async function cargar() {
      setCargando(true)
      setError(null)
      try {
        const datos = await listarBoletas()
        if (!ignorar) setBoletas(datos)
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

  return (
    <>
      <h1 className="h3 mb-4">Boletas</h1>

      <Card body className="shadow-sm">
        {cargando ? (
          <Cargando mensaje="Cargando boletas…" />
        ) : error ? (
          <ErrorCarga
            titulo="No pudimos cargar las boletas"
            mensaje={error}
            onReintentar={() => setIntento((n) => n + 1)}
          />
        ) : (
          <Table responsive hover align="middle" className="mb-0">
            <thead>
              <tr>
                <th>N.º</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Unidades</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {boletas.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{new Date(b.fecha).toLocaleString('es-CL')}</td>
                  <td>{b.cliente}</td>
                  <td>{b.unidades}</td>
                  <td>{formatearPrecio(b.total)}</td>
                  <td>
                    <Button as={Link} to={`/admin/boletas/${b.id}`} size="sm" variant="outline-primary">
                      Ver detalle
                    </Button>
                  </td>
                </tr>
              ))}
              {boletas.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted">
                    Todavía no hay boletas.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  )
}

export default BoletasAdmin
