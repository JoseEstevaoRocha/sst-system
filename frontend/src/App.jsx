import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard/Dashboard";
import Empresas from "./pages/Empresas/Empresas";
import Colaboradores from "./pages/Colaboradores/Colaboradores";
import Setores from "./pages/Setores/Setores";
import Funcoes from "./pages/Funcoes/Funcoes";
import Importacao from "./pages/Importacao/Importacao";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="empresas" element={<Empresas />} />
        <Route path="colaboradores" element={<Colaboradores />} />
        <Route path="setores" element={<Setores />} />
        <Route path="funcoes" element={<Funcoes />} />
        <Route path="importacao" element={<Importacao />} />
      </Route>
    </Routes>
  );
}
