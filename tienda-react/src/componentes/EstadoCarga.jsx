import { Alert, Button, Spinner } from 'react-bootstrap'


export function Cargando({ mensaje = 'Cargando…' }) {
  return (
    <div className="text-center py-5">
      <Spinner animation="border" role="status" />
      <p className="text-muted mt-2">{mensaje}</p>
    </div>
  )
}

export function ErrorCarga({ titulo, mensaje, onReintentar }) {
  return (
    <Alert variant="danger">
      <Alert.Heading className="h6">{titulo}</Alert.Heading>
      <p>{mensaje}</p>
      {onReintentar && (
        <Button variant="outline-danger" size="sm" onClick={onReintentar}>
          Reintentar
        </Button>
      )}
    </Alert>
  )
}
