import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { clientesApi } from '../services/api';
export default function PageSecretariaPacientes() {
  const [pacientes, setPacientes] = useState([]), [error, setError] = useState(''), [cargando, setCargando] = useState(true);
  async function cargar() { try { setPacientes(await clientesApi.listar()); setError(''); } catch (e) { setError(e.message); } finally { setCargando(false); } }
  useEffect(() => { cargar(); }, []);
  async function eliminar(id) {
    if (!window.confirm('¿Eliminar este paciente?')) return;
    try { await clientesApi.eliminar(id); await cargar(); } catch (e) { setError(e.message); }
  }
  return <main className="admin-content"><div className="admin-header-row"><h1>Pacientes</h1><Link to="/secretaria/paciente-nuevo" className="btn btn-primary">Nuevo paciente</Link></div>
    {error && <p role="alert">{error}</p>}{cargando && <p>Cargando pacientes...</p>}
    <div className="table-responsive"><table className="admin-table"><thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Objetivo nutricional</th><th>Acciones</th></tr></thead>
    <tbody>{pacientes.filter(p => p.rol !== 'ADMIN').map(p => <tr key={p.id}><td>{p.run}</td><td>{p.nombre}</td><td>{p.correo}</td><td>{p.objetivo}</td><td><Link to={`/secretaria/paciente-editar?id=${p.id}`}>Editar</Link>{' '}<button onClick={() => eliminar(p.id)}>Eliminar</button></td></tr>)}</tbody></table></div>
  </main>;
}
