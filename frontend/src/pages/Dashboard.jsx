import { useEffect, useState } from 'react';
import {
  Package, AlertTriangle, DollarSign, Tag, Truck,
  TrendingDown, TrendingUp, ArrowRight,
} from 'lucide-react';
import { buscarResumo } from '../api/dashboard';
import { useNavigate } from 'react-router-dom';

function formatCurrency(val) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
}

function formatDate(str) {
  if (!str) return '-';
  return new Date(str.replace(' ', 'T')).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function StatCard({ icon: Icon, label, value, accent, sub, subColor }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4 relative overflow-hidden">
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400">{label}</p>
        <div className={`p-2 rounded-lg ${accent}`}>
          <Icon size={15} className="text-white" strokeWidth={2.2} />
        </div>
      </div>
      <div>
        <p className="text-[28px] font-bold text-gray-900 leading-none tracking-tight">{value}</p>
        {sub && (
          <p className={`text-xs mt-1.5 font-medium ${subColor || 'text-gray-400'}`}>{sub}</p>
        )}
      </div>
    </div>
  );
}

function SectionHeader({ title, action, onAction }) {
  return (
    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
      <h2 className="text-[13px] font-semibold text-gray-800">{title}</h2>
      {action && (
        <button
          onClick={onAction}
          className="text-[11px] font-semibold text-brand-500 hover:text-brand-600 flex items-center gap-1 transition-colors"
        >
          {action} <ArrowRight size={11} />
        </button>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    buscarResumo()
      .then(setData)
      .catch(() => setErro('Erro ao carregar dados do dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-6 h-6 rounded-full border-2 border-brand-400 border-t-transparent animate-spin" />
      </div>
    );
  }
  if (erro) return (
    <div className="bg-red-50 border border-red-100 rounded-xl px-5 py-4 text-sm text-red-600">{erro}</div>
  );

  return (
    <div className="space-y-5">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          icon={Package}
          label="Total de Itens"
          value={data.totalItens}
          accent="bg-brand-500"
          sub="cadastrados"
        />
        <StatCard
          icon={AlertTriangle}
          label="Estoque Baixo"
          value={data.estoqueBaixo}
          accent={data.estoqueBaixo > 0 ? 'bg-red-500' : 'bg-emerald-500'}
          sub={data.estoqueBaixo > 0 ? 'requer atenção' : 'tudo em ordem'}
          subColor={data.estoqueBaixo > 0 ? 'text-red-500' : 'text-emerald-600'}
        />
        <StatCard
          icon={DollarSign}
          label="Valor em Estoque"
          value={formatCurrency(data.valorTotal)}
          accent="bg-navy-700"
          sub="valor total"
        />
        <StatCard
          icon={Tag}
          label="Categorias"
          value={data.totalCategorias}
          accent="bg-violet-500"
          sub="cadastradas"
        />
        <StatCard
          icon={Truck}
          label="Fornecedores"
          value={data.totalFornecedores}
          accent="bg-cyan-600"
          sub="cadastrados"
        />
      </div>

      {/* Bottom cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Últimas movimentações */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <SectionHeader
            title="Últimas Movimentações"
            action="Ver todas"
            onAction={() => navigate('/movimentacoes')}
          />
          {data.ultimasMovimentacoes.length === 0 ? (
            <p className="px-5 py-6 text-sm text-gray-400 text-center">
              Nenhuma movimentação registrada.
            </p>
          ) : (
            <ul className="divide-y divide-gray-50">
              {data.ultimasMovimentacoes.map((m) => (
                <li key={m.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50/60 transition-colors">
                  <div
                    className={`shrink-0 flex items-center justify-center w-7 h-7 rounded-full
                      ${m.tipo === 'entrada' ? 'bg-emerald-50' : 'bg-red-50'}`}
                  >
                    {m.tipo === 'entrada'
                      ? <TrendingUp size={13} className="text-emerald-600" />
                      : <TrendingDown size={13} className="text-red-500" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-gray-800 truncate leading-snug">
                      {m.item_nome}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{formatDate(m.data)}</p>
                  </div>
                  <span
                    className={`shrink-0 text-[12px] font-bold
                      ${m.tipo === 'entrada' ? 'text-emerald-600' : 'text-red-500'}`}
                  >
                    {m.tipo === 'entrada' ? '+' : '-'}{m.quantidade}
                    <span className="font-normal text-gray-400 ml-0.5">{m.unidade_medida}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Estoque baixo */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <SectionHeader
            title={`Itens com Estoque Baixo${data.itensBaixoEstoque.length > 0 ? ` (${data.itensBaixoEstoque.length})` : ''}`}
            action={data.itensBaixoEstoque.length > 0 ? 'Ver itens' : undefined}
            onAction={() => navigate('/itens')}
          />
          {data.itensBaixoEstoque.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2">
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                <Package size={18} className="text-emerald-500" />
              </div>
              <p className="text-sm text-gray-400">Nenhum item em nível crítico.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {data.itensBaixoEstoque.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-gray-50/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0 w-7 h-7 rounded-full bg-red-50 flex items-center justify-center">
                      <AlertTriangle size={13} className="text-red-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-gray-800 truncate leading-snug">
                        {item.nome}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {item.codigo}
                        {item.categoria_nome ? ` · ${item.categoria_nome}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[13px] font-bold text-red-600 leading-snug">
                      {item.quantidade}
                      <span className="font-normal text-gray-400 ml-0.5 text-[11px]">
                        {item.unidade_medida}
                      </span>
                    </p>
                    <p className="text-[11px] text-gray-400">mín. {item.estoque_minimo}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
