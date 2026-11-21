const TIPOS = {
  ADMINISTRADOR: 'Administrador',
  VENDEDOR: 'Vendedor',
  CLIENTE: 'Cliente',
}

export function aTipo(rol) {
  return TIPOS[rol] ?? 'Cliente'
}

export function aRol(tipo) {
  return Object.keys(TIPOS).find((rol) => TIPOS[rol] === tipo)
}
