import { useSearchParams, useNavigate, Link } from 'react-router-dom';import { useState } from 'react';
import FormularioServicio from '../components/FormularioServicio';import { useTienda } from '../context/TiendaContext';
export default function PageSecretariaServicioEditar() {
  const [q] = useSearchParams(); const { productos, editarProducto, cargandoProductos } = useTienda(); const navegar = useNavigate();const [error,setError]=useState('');
  const servicio = productos.find(p => p.id === Number(q.get('id')));
  if (cargandoProductos) return <main className="admin-content">Cargando servicio...</main>;
  if (!servicio) return <main className="admin-content">Servicio no encontrado. <Link to="/secretaria/servicios">Volver</Link></main>;
  async function guardar(d) {try {setError('');await editarProducto(servicio.id,d);navegar('/secretaria/servicios');}catch(e){setError(e.message);}}
  return <main className="admin-content"><h1>Editar servicio</h1>{error && <p role="alert">{error}</p>}<FormularioServicio key={servicio.id} valor={servicio} onGuardar={guardar}/></main>;
}
