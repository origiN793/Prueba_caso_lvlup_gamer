import api from './api.js'

export async function crearBoleta(lineas) {
  const respuesta = await api.post('/boletas', {
    lineas: lineas.map((linea) => ({
      productoId: linea.producto.id,
      cantidad: linea.cantidad,
    })),
  })
  return respuesta.data
}

export async function listarBoletas() {
  const respuesta = await api.get('/boletas')
  return respuesta.data
}

export async function obtenerBoleta(id) {
  const respuesta = await api.get(`/boletas/${id}`)
  return respuesta.data
}
