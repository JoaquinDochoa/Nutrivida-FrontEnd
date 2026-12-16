import { createContext, useContext, useEffect, useState } from 'react';
import { productosApi, productoDesdeApi, productoParaApi, clientesApi, iniciarSesion, cerrarSesion, sesion as almacenamiento } from '../services/api';

const TiendaContext = createContext(null);
const tokenVigente = token => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)).exp * 1000 > Date.now();
  } catch { return false; }
};
const obtenerInicial = () => {
  const guardada = almacenamiento.obtener();
  if (guardada && !(guardada.token && tokenVigente(guardada.token))) almacenamiento.cerrar();
  return guardada?.token && guardada?.usuario && tokenVigente(guardada.token) ? {
    ...guardada.usuario, correo: guardada.usuario.correo,
    rol: guardada.usuario.rol === 'ADMIN' ? 'admin' : 'paciente'
  } : null;
};
export function TiendaProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [errorProductos, setErrorProductos] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [sesion, setSesion] = useState(obtenerInicial);
  const [perfil, setPerfil] = useState(() => almacenamiento.obtener()?.usuario || null);

  const recargarProductos = async () => {
    try {
      const lista = await productosApi.listar();
      setProductos(lista.map(productoDesdeApi));
      setErrorProductos('');
    } catch (error) {
      setErrorProductos(error.message);
      throw error;
    } finally {
      setCargandoProductos(false);
    }
  };
  useEffect(() => { recargarProductos().catch(() => {}); }, []);
  useEffect(() => {
    const alExpirar = () => { setSesion(null); setPerfil(null); setCarrito([]); };
    window.addEventListener('nutrivida:sesion-expirada', alExpirar);
    return () => window.removeEventListener('nutrivida:sesion-expirada', alExpirar);
  }, []);

  const entrar = async (correo, password) => {
    const usuario = await iniciarSesion(correo, password);
    setSesion({ ...usuario, rol: usuario.rol === 'ADMIN' ? 'admin' : 'paciente' });
    setPerfil(usuario);
    return usuario;
  };
  const salir = () => { cerrarSesion(); setSesion(null); setPerfil(null); setCarrito([]); };
  const registrar = async datos => {
    const usuario = await clientesApi.crear({
      run: datos.run.replace(/[.\-\s]/g, '').toUpperCase(), nombre: datos.nombre,
      correo: datos.correo, password: datos.password,
      region: datos.region, comuna: datos.comuna, objetivo: datos.objetivo
    });
    // El registro no inicia sesión automáticamente: se debe obtener un JWT del servidor.
    await entrar(datos.correo, datos.password);
    return usuario;
  };
  const agregarProducto = async datos => { await productosApi.crear(productoParaApi(datos)); await recargarProductos(); };
  const editarProducto = async (id, datos) => { await productosApi.actualizar(id, productoParaApi(datos)); await recargarProductos(); };
  const quitarProducto = async id => { await productosApi.eliminar(id); await recargarProductos(); };
  const agregarCarrito = (id, cantidad = 1) => setCarrito(actual => {
    const item = actual.find(x => x.id === Number(id));
    return item ? actual.map(x => x.id === Number(id) ? { ...x, cantidad: x.cantidad + Number(cantidad) } : x)
      : [...actual, { id: Number(id), cantidad: Number(cantidad) }];
  });
  const cambiarCantidad = (id, cantidad) => setCarrito(actual => cantidad <= 0
    ? actual.filter(x => x.id !== id) : actual.map(x => x.id === id ? { ...x, cantidad: Number(cantidad) } : x));
  const alternarFavorito = id => setFavoritos(actual => actual.includes(id) ? actual.filter(x => x !== id) : [...actual, id]);
  return <TiendaContext.Provider value={{ productos, cargandoProductos, errorProductos, recargarProductos,
    carrito, favoritos, sesion, perfil, entrar, salir, registrar, agregarProducto, editarProducto,
    quitarProducto, agregarCarrito, cambiarCantidad, alternarFavorito, vaciarCarrito: () => setCarrito([]) }}>
    {children}
  </TiendaContext.Provider>;
}
export function useTienda() { const valor = useContext(TiendaContext); if (!valor) throw Error('Falta TiendaProvider'); return valor; }
