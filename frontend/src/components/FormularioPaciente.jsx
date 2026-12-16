import { useEffect, useState } from 'react';
import { REGIONES_COMUNAS } from '../data/regiones';
import { clientesApi } from '../services/api';
import { useNavigate } from 'react-router-dom';
const inicial = { run: '', nombre: '', correo: '', password: '', region: '', comuna: '', objetivo: '' };
export default function FormularioPaciente({ id }) {
  const [datos, setDatos] = useState(inicial), [error, setError] = useState(''), [cargando, setCargando] = useState(Boolean(id)), [enviando, setEnviando] = useState(false);
  const navegar = useNavigate();
  useEffect(() => {
    if (!id) return;
    clientesApi.obtener(id).then(p => setDatos({ ...inicial, ...p, password: '' }))
      .catch(e => setError(e.message)).finally(() => setCargando(false));
  }, [id]);
  const cambiar = e => setDatos(actual => ({ ...actual, [e.target.name]: e.target.value, ...(e.target.name === 'region' ? { comuna: '' } : {}) }));
  async function enviar(e) {
    e.preventDefault(); setError(''); setEnviando(true);
    try {
      const cuerpo = { run: datos.run.replace(/[.\-\s]/g, '').toUpperCase(), nombre: datos.nombre,
        correo: datos.correo, region: datos.region, comuna: datos.comuna, objetivo: datos.objetivo,
        password: datos.password || null };
      if (id) await clientesApi.actualizar(id, cuerpo); else await clientesApi.crear(cuerpo);
      navegar('/secretaria/pacientes');
    } catch (err) { setError(err.errores ? `${err.message}: ${Object.values(err.errores).join(', ')}` : err.message); }
    finally { setEnviando(false); }
  }
  if (cargando) return <p>Cargando paciente...</p>;
  return <form onSubmit={enviar} className="formulario-servicio">
    {[['run','RUN sin puntos ni guion','text'],['nombre','Nombre completo','text'],['correo','Correo','email'],['password',id ? 'Contraseña nueva (dejar vacía para conservar)' : 'Contraseña','password']].map(([name,label,type]) => <div className="form-group" key={name}><label>{label}<input name={name} type={type} required={name !== 'password' || !id} value={datos[name]} onChange={cambiar}/></label></div>)}
    <div className="form-group"><label>Región<select name="region" required value={datos.region} onChange={cambiar}><option value="">Seleccionar región</option>{REGIONES_COMUNAS.map(r => <option key={r.region} value={r.region}>{r.region}</option>)}</select></label></div>
    <div className="form-group"><label>Comuna<select name="comuna" required value={datos.comuna} onChange={cambiar}><option value="">Seleccionar comuna</option>{REGIONES_COMUNAS.find(r => r.region === datos.region)?.comunas.map(c => <option key={c} value={c}>{c}</option>)}</select></label></div>
    <div className="form-group"><label>Objetivo nutricional<input name="objetivo" required value={datos.objetivo} onChange={cambiar}/></label></div>
    {error && <p role="alert">{error}</p>}<button className="btn btn-primary" disabled={enviando}>{enviando ? 'Guardando...' : id ? 'Guardar cambios' : 'Registrar paciente'}</button>
  </form>;
}
