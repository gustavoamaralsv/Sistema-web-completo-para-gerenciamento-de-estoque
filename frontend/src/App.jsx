import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Itens from './pages/Itens';
import Categorias from './pages/Categorias';
import Fornecedores from './pages/Fornecedores';
import Movimentacoes from './pages/Movimentacoes';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/itens" element={<Itens />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/fornecedores" element={<Fornecedores />} />
          <Route path="/movimentacoes" element={<Movimentacoes />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
