import { Link } from 'react-router-dom';import { useState } from 'react';
import { useTienda } from '../context/TiendaContext';import { precioTotal } from '../utils/tienda';import { formatearPrecio } from '../data/servicios';
import { ventasApi, ventaDesdeCarrito } from '../services/api';
import ImagenServicio from '../components/ImagenServicio';
export default function Carrito() {
  const { carrito, productos, cambiarCantidad, vaciarCarrito, sesion } = useTienda();
  const [confirmado,setConfirmado] = useState(false), [error,setError] = useState(''), [enviando,setEnviando] = useState(false);
  async function confirmar() {
    if (!sesion) { setError('Debes iniciar sesión para confirmar tu solicitud.'); return; }
    setEnviando(true); setError('');
    try {await ventasApi.crear(ventaDesdeCarrito(carrito, productos, sesion.id));vaciarCarrito();setConfirmado(true);}
    catch(e){setError(e.message);}finally{setEnviando(false);}
  }
  return <main className="contenido-simple"><h1>Carrito de sesiones</h1>{confirmado ? <p role="status">Solicitud registrada correctamente en NutriVida.</p> : carrito.length === 0 ? <><p>Tu carrito está vacío.</p><Link to="/servicios">Ver servicios</Link></> : <>
    <div className="carrito-lista">{carrito.map(item => {const p = productos.find(p => p.id === item.id);return p && <article className="carrito-item" key={item.id}><ImagenServicio src={p.imagen} alt=""/><div><h3>{p.nombre}</h3><p>{formatearPrecio(p.precio)} por sesión</p><label>Cantidad <input type="number" min="1" max="20" value={item.cantidad} onChange={e=>cambiarCantidad(item.id,Math.min(20,Number(e.target.value)))}/></label><button className="btn btn-secondary" onClick={()=>cambiarCantidad(item.id,0)}>Quitar</button></div></article>})}</div>
    <h2>Total: {formatearPrecio(precioTotal(carrito,productos))}</h2>{error && <p role="alert">{error} {!sesion && <Link to="/login">Iniciar sesión</Link>}</p>}
    <button className="btn btn-primary" disabled={enviando} onClick={confirmar}>{enviando ? 'Registrando...' : 'Confirmar solicitud'}</button>
    <p>Se registra una venta/solicitud en la base de datos; no se realiza un cobro real ni se agenda una hora.</p>
  </>}</main>;
}
