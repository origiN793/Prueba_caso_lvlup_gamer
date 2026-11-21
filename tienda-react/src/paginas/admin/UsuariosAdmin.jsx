import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Card, Table, Button, Form, Alert } from 'react-bootstrap'
import { Cargando, ErrorCarga } from '../../componentes/EstadoCarga.jsx'
import { listarUsuarios, eliminarUsuario } from '../../servicios/usuarios.js'
import { mensajeDeError } from '../../servicios/errores.js'

function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([])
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
        const datos = await listarUsuarios()
        if (!ignorar) setUsuarios(datos)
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

  const filtrados = usuarios.filter((u) => {
    const buscado = texto.toLowerCase()
    return (
      `${u.nombre} ${u.apellidos}`.toLowerCase().includes(buscado) ||
      u.correo.toLowerCase().includes(buscado)
    )
  })

  async function eliminar(usuario) {
    if (!window.confirm(`¿Seguro que quieres eliminar a "${usuario.nombre} ${usuario.apellidos}"?`)) return
    setErrorEliminar(null)
    try {
      await eliminarUsuario(usuario.id)
      setUsuarios((actuales) => actuales.filter((u) => u.id !== usuario.id))
    } catch (e) {
      setErrorEliminar(mensajeDeError(e))
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">Usuarios</h1>
        <Button as={Link} to="/admin/usuarios/nuevo" variant="success">
          + Nuevo usuario
        </Button>
      </div>

      {errorEliminar && (
        <Alert variant="danger" dismissible onClose={() => setErrorEliminar(null)}>
          No se pudo eliminar el usuario. {errorEliminar}
        </Alert>
      )}

      <Card body className="shadow-sm">
        {cargando ? (
          <Cargando mensaje="Cargando usuarios…" />
        ) : error ? (
          <ErrorCarga
            titulo="No pudimos cargar los usuarios"
            mensaje={error}
            onReintentar={() => setIntento((n) => n + 1)}
          />
        ) : (
          <>
            <Form.Control
              type="search"
              className="mb-3"
              placeholder="Buscar por nombre o correo..."
              value={texto}
              onChange={(evento) => setTexto(evento.target.value)}
            />

            <Table responsive hover align="middle" className="mb-0">
              <thead>
                <tr>
                  <th>RUN</th>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Tipo</th>
                  <th>Comuna</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((u) => (
                  <tr key={u.id}>
                    <td>{u.run}</td>
                    <td>
                      {u.nombre} {u.apellidos}
                    </td>
                    <td>{u.correo}</td>
                    <td>{u.tipo}</td>
                    <td>{u.comuna}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <Button
                          as={Link}
                          to={`/admin/usuarios/editar/${u.id}`}
                          size="sm"
                          variant="outline-primary"
                        >
                          Editar
                        </Button>
                        <Button size="sm" variant="outline-danger" onClick={() => eliminar(u)}>
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtrados.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted">
                      No hay usuarios que coincidan.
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

export default UsuariosAdmin
