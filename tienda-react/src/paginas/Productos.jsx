import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Container } from 'react-bootstrap'
import Buscador from '../componentes/Buscador.jsx'
import Catalogo from '../componentes/Catalogo.jsx'
import { Cargando, ErrorCarga } from '../componentes/EstadoCarga.jsx'
import { categorias } from '../data/adminDatos.js'
import { listarProductos } from '../servicios/productos.js'
import { mensajeDeError } from '../servicios/errores.js'

function Productos({ onAgregar }) {
    const [productos, setProductos] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(null)
    const [intento, setIntento] = useState(0)

    const [parametros, setParametros] = useSearchParams()
    const texto = parametros.get('buscar') ?? ''
    const categoria = parametros.get('categoria') ?? 'Todas'

    useEffect(() => {
        let ignorar = false
        async function cargar() {
            setCargando(true)
            setError(null)
            try {
                const datos = await listarProductos(categoria === 'Todas' ? undefined : categoria)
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
    }, [categoria, intento])

    function actualizar(clave, valor, reemplazar = false) {
        const copia = new URLSearchParams(parametros)
        if (valor) copia.set(clave, valor)
        else copia.delete(clave)
        setParametros(copia, { replace : reemplazar })
    }

    const productosFiltrados = productos.filter((p) =>
        p.nombre.toLowerCase().includes(texto.toLowerCase()),
    )

    return (
        <Container className="py-4">
            <h2 className="mb-3">Productos</h2>
            <Buscador
                texto={texto}
                onCambiarTexto={(valor) => actualizar('buscar', valor, true)}
                categoria={categoria}
                onCambiarCategoria={(valor) => actualizar('categoria', valor === 'Todas' ? '' : valor)}
                categorias={categorias}
            />
            {cargando ? (
                <Cargando mensaje="Cargando productos…" />
            ) : error ? (
                <ErrorCarga
                    titulo="No pudimos cargar el catálogo"
                    mensaje={error}
                    onReintentar={() => setIntento((n) => n + 1)}
                />
            ) : (
                <Catalogo productos={productosFiltrados} onAgregar={onAgregar} />
            )}
        </Container>
    )
}

export default Productos
