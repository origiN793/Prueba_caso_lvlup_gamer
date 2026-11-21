import { Navigate, Outlet, useLocation } from 'react-router'

function RutaProtegida({ sesion, soloAdmin = false, roles }) {
    const ubicacion = useLocation()

    if ( !sesion ) {
        return <Navigate to="/login" replace state={{ desde: ubicacion.pathname}} />
    }

    const permitidos = roles ?? (soloAdmin ? ['Administrador'] : null)

    if (permitidos && !permitidos.includes(sesion.tipo)) {
        return <Navigate to="/" replace />
    }

    return <Outlet />

}

export default RutaProtegida
