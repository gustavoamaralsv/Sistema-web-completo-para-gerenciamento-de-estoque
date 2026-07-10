import { useLocation } from 'react-router-dom';
import { Menu, RefreshCw } from 'lucide-react';

const pageInfo = {
  '/':              { title: 'Dashboard',      sub: 'Visão geral do estoque' },
  '/itens':         { title: 'Itens',          sub: 'Gestão de produtos em estoque' },
  '/categorias':    { title: 'Categorias',     sub: 'Classificação dos itens' },
  '/fornecedores':  { title: 'Fornecedores',   sub: 'Cadastro de fornecedores' },
  '/movimentacoes': { title: 'Movimentações',  sub: 'Registro de entradas e saídas' },
};

export default function Topbar({ onMenuClick }) {
  const location = useLocation();
  const { title, sub } = pageInfo[location.pathname] || { title: 'Almoxarife', sub: '' };

  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-100 px-5 py-0 flex items-center justify-between h-14">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <Menu size={19} />
        </button>
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-[15px] font-semibold text-gray-900 leading-none">{title}</h1>
          {sub && (
            <>
              <span className="text-gray-300 text-sm select-none">/</span>
              <span className="text-xs text-gray-400 leading-none">{sub}</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
