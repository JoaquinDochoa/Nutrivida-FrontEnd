import { useNavigate } from 'react-router-dom';import { useState } from 'react';
import FormularioServicio from '../components/FormularioServicio';import { useTienda } from '../context/TiendaContext';
export default function PageSecretariaServicioNuevo() {
  const { agregarProducto } = useTienda();const navegar = useNavigate();const [error,setError] = useState('');
  async function guardar(d) {try {setError('');await agregarProducto(d);navegar('/secretaria/servicios');}catch(e){setError(e.message);}}
  return <main className="admin-content"><h1>Nuevo servicio</h1>{error && <p role="alert">{error}</p>}<FormularioServicio onGuardar={guardar}/></main>;
}
