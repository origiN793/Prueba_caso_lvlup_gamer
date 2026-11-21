import { Outlet } from 'react-router'
import Encabezado from './Encabezado.jsx'
import PiePagina from './PiePagina.jsx'

function Layout({ cantidad, onVerCarrito, sesion, onCerrarSesion }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Encabezado cantidad={cantidad} onVerCarrito={onVerCarrito} sesion={sesion} onCerrarSesion={onCerrarSesion} />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <PiePagina />
    </div>
  )
}

export default Layout