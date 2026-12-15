import { Container, Card, Button, Row, Col, Ratio } from 'react-bootstrap'
import { Link } from 'react-router'
import articulos from '../data/articulos.js'

function Blog() {
  return (
    <Container className="py-4">
      <h1 className="mb-4">Noticias importantes</h1>

      <Card className="mb-4 shadow-sm" aria-label="Video sobre historia de los videojuegos">
        <Card.Body>
          <Card.Title>Historia y cultura gamer</Card.Title>
          <Ratio aspectRatio="16x9">
            <iframe
              src="https://www.youtube.com/embed/GTF3OHVwvDo"
              title="La historia de los videojuegos - documental"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </Ratio>
        </Card.Body>
      </Card>

      {articulos.map((articulo) => (
        <Card as="article" key={articulo.id} className="mb-3 shadow-sm">
          <Row className="g-0 align-items-center">
            <Col md={4}>
              <Card.Img
                src={articulo.imagenLista}
                alt={articulo.alt}
                className="imagen-blog"
              />
            </Col>
            <Col md={8}>
              <Card.Body>
                <Card.Title>{articulo.tituloCorto}</Card.Title>
                <Card.Text>{articulo.resumen}</Card.Text>
                <Button as={Link} to={`/blog/${articulo.id}`} variant="outline-success">
                  Ver caso
                </Button>
              </Card.Body>
            </Col>
          </Row>
        </Card>
      ))}
    </Container>
  )
}

export default Blog