import { useState } from 'react';
import { Link } from 'react-router-dom';import { useTienda } from '../context/TiendaContext';import { formatearPrecio } from '../data/servicios';
export default function PageSecretariaServicios() {
  const { productos, quitarProducto, cargandoProductos, errorProductos } = useTienda(); const [error, setError] = useState('');
  async function eliminar(p) { if (!window.confirm(`¿Eliminar ${p.nombre}?`)) return; try { setError(''); await quitarProducto(p.id); } catch (e) { setError(e.message); } }
  return <main className="admin-content"><div className="admin-header-row"><h1>Servicios</h1><Link className="btn btn-primary" to="/secretaria/servicio-nuevo">Nuevo servicio</Link></div>
    {(error || errorProductos) && <p role="alert">{error || errorProductos}</p>}{cargandoProductos && <p>Cargando servicios...</p>}
    <div className="table-responsive"><table className="admin-table"><thead><tr><th>Código</th><th>Nombre</th><th>Precio</th><th>Cupos</th><th>Acciones</th></tr></thead><tbody>{productos.map(p => <tr key={p.id}><td>{p.codigo}</td><td>{p.nombre}</td><td>{formatearPrecio(p.precio)}</td><td>{p.stock}</td><td><Link to={`/secretaria/servicio-editar?id=${p.id}`}>Editar</Link>{' '}<button onClick={() => eliminar(p)}>Eliminar</button></td></tr>)}</tbody></table></div></main>;
}
