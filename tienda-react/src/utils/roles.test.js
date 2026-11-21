import { aTipo, aRol } from './roles'

describe('roles', () => {
    it('convierte cada rol del backend al tipo que usa la tienda', () => {
        expect(aTipo('ADMINISTRADOR')).toBe('Administrador')
        expect(aTipo('VENDEDOR')).toBe('Vendedor')
        expect(aTipo('CLIENTE')).toBe('Cliente')
    })

    it('un rol desconocido se trata como Cliente (el de menos permisos)', () => {
        expect(aTipo('SUPERUSUARIO')).toBe('Cliente')
        expect(aTipo(undefined)).toBe('Cliente')
    })

    it('convierte el tipo de la tienda al rol del backend', () => {
        expect(aRol('Administrador')).toBe('ADMINISTRADOR')
        expect(aRol('Vendedor')).toBe('VENDEDOR')
        expect(aRol('Cliente')).toBe('CLIENTE')
    })

    it('un tipo desconocido no tiene rol', () => {
        expect(aRol('Otro')).toBeUndefined()
    })
})
