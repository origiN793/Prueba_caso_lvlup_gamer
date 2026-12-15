import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import { Alert } from 'react-bootstrap'
import { obtenerSesion, guardarSesion, borrarSesion } from './utils/sesion.js'
import { obtenerPerfil } from './servicios/auth.js'
import { EVENTO_SESION_EXPIRADA } from './servicios/api.js'


import Layout from './componentes/Layout.jsx'
import Carrito from './componentes/Carrito.jsx'
import Inicio from './paginas/Inicio.jsx'
import Productos from './paginas/Productos.jsx'
import DetalleProducto from './paginas/DetalleProducto.jsx'
import Nosotros from './paginas/Nosotros.jsx'
import Blog from './paginas/Blog.jsx'
import DetalleBlog from './paginas/DetalleBlog.jsx'
import Contacto from './paginas/Contacto.jsx'
import Login from './paginas/Login.jsx'
import Registro from './paginas/Registro.jsx'
import NoEncontrada from './paginas/NoEncontrada.jsx'
import RutaProtegida from './componentes/RutaProtegida.jsx'

import AdminLayout from './componentes/admin/AdminLayout.jsx'
import Dashboard from './paginas/admin/Dashboard.jsx'
import ProductosAdmin from './paginas/admin/ProductosAdmin.jsx'
import FormularioProducto from './paginas/admin/FormularioProducto.jsx'
import UsuariosAdmin from './paginas/admin/UsuariosAdmin.jsx'
import FormularioUsuario from './paginas/admin/FormularioUsuario.jsx'
import BoletasAdmin from './paginas/admin/BoletasAdmin.jsx'
import DetalleBoletaAdmin from './paginas/admin/DetalleBoletaAdmin.jsx'

const CLAVE_CARRITO = 'carrito-levelup'

function cargarCarritoGuardado() {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO)
    return guardado ? JSON.parse(guardado) : []
  } catch {
    return []
  }
}

function cargarSesionGuardada() {
  const guardada = obtenerSesion()
  if (guardada && !guardada.accessToken) {
    borrarSesion()
    return null
  }
  return guardada
}

function App() {

  const [carrito, setCarrito] = useState(cargarCarritoGuardado)
  const [mostrarCarrito, setMostrarCarrito] = useState(false)
  const [mensajeStock, setMensajeStock] = useState(null)

  const [sesion, setSesion] = useState(cargarSesionGuardada)

  function iniciarSesion(usuario) {
    guardarSesion(usuario)
    setSesion(usuario)
  }

  function cerrarSesion() {
    borrarSesion()
    setSesion(null)
  }

  useEffect(() => {
    function alExpirar() {
      setSesion(null)
    }
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
  }, [])

  useEffect(() => {
    if (!obtenerSesion()?.accessToken) return
    obtenerPerfil()
      .then((perfil) => {
        const actual = obtenerSesion()
        if (!actual) return
        const actualizada = { ...actual, ...perfil }
        guardarSesion(actualizada)
        setSesion(actualizada)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito))
  }, [carrito])

  const cantidadTotal = carrito.reduce((suma, item) => suma + item.cantidad, 0)

  useEffect(() => {
    document.title = `(${cantidadTotal}) Level-Up Gamer`
  }, [cantidadTotal])

  function agregarAlCarrito(producto, cantidad = 1) {
    const existe = carrito.find((item) => item.codigo === producto.codigo)
    const enCarrito = existe ? existe.cantidad : 0

    if (enCarrito + cantidad > producto.stock) {
      setMensajeStock(`Solo quedan ${producto.stock} unidades disponibles.`)
      return false
    }

    setCarrito((carritoActual) => {
      if (existe) {
        return carritoActual.map((item) =>
          item.codigo === producto.codigo
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item,
        )
      }
      return [...carritoActual, { codigo: producto.codigo, cantidad }]
    })
    return true
  }

  function quitarDelCarrito(codigo) {
    setCarrito((carritoActual) =>
      carritoActual.filter((item) => item.codigo !== codigo),
    )
  }

  function cambiarCantidad(codigo, nuevaCantidad) {
    if (nuevaCantidad <= 0) {
      quitarDelCarrito(codigo)
      return
    }
    setCarrito((carritoActual) =>
      carritoActual.map((item) =>
        item.codigo === codigo ? { ...item, cantidad: nuevaCantidad } : item,
      ),
    )
  }

  return (
    <>
      {mensajeStock && (
        <Alert
          variant="warning"
          dismissible
          onClose={() => setMensajeStock(null)}
          className="position-fixed top-0 start-50 translate-middle-x mt-3 z-3"
          role="alert"
        >
          {mensajeStock}
        </Alert>
      )}
      <Routes>
        <Route
          path="/"
          element={<Layout cantidad={cantidadTotal} onVerCarrito={() => setMostrarCarrito(true)} sesion={sesion} onCerrarSesion={cerrarSesion} />}
        >
          <Route index element={<Inicio onAgregar={agregarAlCarrito} />} />
          <Route path="productos" element={<Productos onAgregar={agregarAlCarrito} />} />
          <Route path="producto/:codigo" element={<DetalleProducto onAgregar={agregarAlCarrito} />} />
          <Route path="nosotros" element={<Nosotros />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:id" element={<DetalleBlog />} />
          <Route path="contacto" element={<Contacto />} />
          <Route path="login" element={<Login onIniciarSesion={iniciarSesion} />} />
          <Route path="registro" element={<Registro />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>

        <Route element={<RutaProtegida sesion={sesion} roles={['Administrador', 'Vendedor']} />}>
          <Route path="/admin" element={<AdminLayout sesion={sesion} onCerrarSesion={cerrarSesion} />}>
            <Route
              index
              element={sesion?.tipo === 'Administrador' ? <Dashboard /> : <Navigate to="/admin/productos" replace />}
            />
            <Route path="productos" element={<ProductosAdmin soloLectura={sesion?.tipo !== 'Administrador'} />} />
            <Route path="productos/ver/:id" element={<FormularioProducto soloLectura />} />
            <Route path="boletas" element={<BoletasAdmin />} />
            <Route path="boletas/:id" element={<DetalleBoletaAdmin />} />

            <Route element={<RutaProtegida sesion={sesion} soloAdmin />}>
              <Route path="productos/nuevo" element={<FormularioProducto />} />
              <Route path="productos/editar/:id" element={<FormularioProducto />} />
              <Route path="usuarios" element={<UsuariosAdmin />} />
              <Route path="usuarios/nuevo" element={<FormularioUsuario />} />
              <Route path="usuarios/editar/:id" element={<FormularioUsuario />} />
            </Route>
          </Route>
        </Route>
      </Routes>

      <Carrito
        mostrar={mostrarCarrito}
        sesion={sesion}
        onCerrar={() => setMostrarCarrito(false)}
        carrito={carrito}
        onCambiarCantidad={cambiarCantidad}
        onQuitar={quitarDelCarrito}
        onVaciar={() => setCarrito([])}
      />
    </>
  )
}

export default App