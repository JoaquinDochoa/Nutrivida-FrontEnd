import { useState } from 'react';
import { Form, Button } from 'react-bootstrap';
import { validarProducto, validarUrlImagen, esUrlImagen } from '../utils/tienda';
import { imagenes } from '../assets/imagenes';
import ImagenServicio from './ImagenServicio';

const inicial = { codigo: '', nombre: '', descripcion: '', precio: '', stock: '', categoria: '', imagenClave: 'servicio1' };
const IMAGENES_LOCALES = [['servicio1', 'Imagen 1'], ['servicio2', 'Imagen 2'], ['servicio3', 'Imagen 3'], ['servicio4', 'Imagen 4']];

export default function FormularioServicio({ valor, onGuardar }) {
  const [datos, setDatos] = useState({ ...inicial, ...valor });
  // La imagen puede venir de las que trae NutriVida ("local") o de una URL de internet ("url").
  const actual = valor?.imagenClave;
  const [modoImagen, setModoImagen] = useState(esUrlImagen(actual) ? 'url' : 'local');
  const [claveLocal, setClaveLocal] = useState(actual && !esUrlImagen(actual) ? actual : 'servicio1');
  const [urlImagen, setUrlImagen] = useState(esUrlImagen(actual) ? actual : '');
  const [error, setError] = useState('');

  const cambiar = (campo, valorCampo) => setDatos({ ...datos, [campo]: valorCampo });
  const urlLista = esUrlImagen(urlImagen.trim()) && !validarUrlImagen(urlImagen);
  const vistaPrevia = modoImagen === 'url' ? (urlLista ? urlImagen.trim() : null) : imagenes[claveLocal];

  function enviar(e) {
    e.preventDefault();
    const imagenClave = modoImagen === 'url' ? urlImagen.trim() : claveLocal;
    const nuevo = { ...datos, imagenClave };
    const mensaje = (modoImagen === 'url' && validarUrlImagen(imagenClave)) || validarProducto(nuevo);
    if (mensaje) { setError(mensaje); return; }
    setError('');
    onGuardar({ ...nuevo, precio: Number(nuevo.precio), stock: Number(nuevo.stock) });
  }

  return <Form onSubmit={enviar} className="formulario-servicio">
    {[['codigo', 'Código', 'text'], ['nombre', 'Nombre del servicio', 'text'], ['descripcion', 'Descripción', 'textarea'],
      ['precio', 'Precio CLP', 'number'], ['stock', 'Cupos disponibles', 'number']].map(([key, label, type]) =>
      <Form.Group className="mb-3" key={key}>
        <Form.Label>{label}</Form.Label>
        {type === 'textarea'
          ? <Form.Control as="textarea" required value={datos[key]} onChange={e => cambiar(key, e.target.value)} />
          : <Form.Control type={type} min={type === 'number' ? '0' : undefined} required value={datos[key]} onChange={e => cambiar(key, e.target.value)} />}
      </Form.Group>)}

    <Form.Group className="mb-3">
      <Form.Label>Categoría</Form.Label>
      <Form.Select required value={datos.categoria} onChange={e => cambiar('categoria', e.target.value)}>
        <option value="">Seleccionar</option><option>Control de peso</option><option>Nutrición deportiva</option>
        <option>Enfermedades metabólicas</option><option>Alimentación vegetariana</option>
      </Form.Select>
    </Form.Group>

    <Form.Group className="mb-3">
      <Form.Label htmlFor="origen-imagen">Imagen del servicio</Form.Label>
      <Form.Select id="origen-imagen" value={modoImagen} onChange={e => setModoImagen(e.target.value)}>
        <option value="local">Elegir una imagen de NutriVida</option>
        <option value="url">Usar una URL de internet</option>
      </Form.Select>
      {modoImagen === 'local'
        ? <Form.Select className="mt-2" aria-label="Imagen de NutriVida" value={claveLocal} onChange={e => setClaveLocal(e.target.value)}>
            {IMAGENES_LOCALES.map(([clave, nombre]) => <option key={clave} value={clave}>{nombre}</option>)}
          </Form.Select>
        : <Form.Control className="mt-2" type="url" aria-label="URL de la imagen" placeholder="https://ejemplo.com/imagen.jpg"
            maxLength={500} required value={urlImagen} onChange={e => setUrlImagen(e.target.value)} />}
      {vistaPrevia
        ? <ImagenServicio src={vistaPrevia} alt="Vista previa" style={{ maxWidth: 160, marginTop: 8 }} />
        : <p className="mt-2">Escribe una URL que empiece con http:// o https:// para ver la vista previa.</p>}
    </Form.Group>

    {error && <p role="alert">{error}</p>}
    <Button type="submit">Guardar servicio</Button>
  </Form>;
}
