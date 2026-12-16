import { useSearchParams } from 'react-router-dom';
import FormularioPaciente from '../components/FormularioPaciente';
export default function PageSecretariaPacienteEditar() { const [params] = useSearchParams(); return <main className="admin-content"><h1>Editar paciente</h1><FormularioPaciente id={params.get('id')} /></main>; }
