import { useEffect, useState } from 'react';
import { imagenes } from '../assets/imagenes';

// <img> para las fotos de los servicios. Si la imagen no carga (por ejemplo, una URL rota o
// que ya no existe), muestra la imagen genérica de NutriVida en vez de un ícono roto.
export default function ImagenServicio({ src, alt = '', ...props }) {
  const [fallo, setFallo] = useState(false);
  useEffect(() => { setFallo(false); }, [src]);
  return <img src={fallo ? imagenes.servicio1 : src} alt={alt} referrerPolicy="no-referrer"
    onError={() => setFallo(true)} {...props} />;
}
