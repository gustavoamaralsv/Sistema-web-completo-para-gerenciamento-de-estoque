import { useEffect, useState } from 'react';
import { Plus, Trash2, TrendingDown, TrendingUp, ArrowLeftRight } from 'lucide-react';
import { listarMovimentacoes, salvarMovimentacao, deletarMovimentacao } from '../../api/movimentacoes';
import { listarItens } from '../../api/itens';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FormField, { Input, Select, Textarea } from '../../components/ui/FormField';
import Alert from '../../components/ui/Alert';

const EMPTY_FORM = { item_id: '', tipo: 'entrada', quantidade: '', data: '', observacao: '' };

function formatDate(str) {
  if (!str) return '-';
  return new Date(str.replace(' ', 'T')).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function nowLocal() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function Movimentacoes() {
  const [rows, setRows] = useState([]);
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM, data: nowLocal() });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([listarMovimentacoes(), listarItens()])
      .then(([movs, its]) => { setRows(movs); setItens(its); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, data: nowLocal() });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await salvarMovimentacao({
        item_id: Number(form.item_id),
        tipo: form.tipo,
        quantidade: Number(form.quantidade),
        data: form.data ? form.data.replace('T', ' ') + ':00' : null,
        observacao: form.observacao || null,
      });
      setSuccessMsg('Movimentação registrada com sucesso.');
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.erro || 'Erro ao registrar movimentação.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletarMovimentacao(deleteTarget.id);
      setSuccessMsg('Movimentação excluída e estoque estornado.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      setFormError(err.response?.data?.erro || 'Erro ao excluir movimentação.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {successMsg && (
        <Alert type="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{rows.length} {rows.length === 1 ? 'movimentação' : 'movimentações'}</p>
        <Button onClick={openCreate}>
          <Plus size={15} /> Registrar Movimentação
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Tipo</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Item</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Código</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Quantidade</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Data</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Observação</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-brand-400 animate-spin" />
                      Carregando...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <ArrowLeftRight size={28} strokeWidth={1.5} />
                      <p className="text-sm">Nenhuma movimentação registrada.</p>
                      <button onClick={openCreate} className="text-sm text-brand-500 hover:text-brand-600 font-medium mt-1">
                        Registrar primeira movimentação →
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="group hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className={`flex items-center justify-center w-6 h-6 rounded-full shrink-0
                          ${row.tipo === 'entrada' ? 'bg-emerald-50' : 'bg-red-50'}`}>
                          {row.tipo === 'entrada'
                            ? <TrendingUp size={12} className="text-emerald-600" />
                            : <TrendingDown size={12} className="text-red-500" />}
                        </div>
                        <Badge variant={row.tipo === 'entrada' ? 'success' : 'danger'}>
                          {row.tipo === 'entrada' ? 'Entrada' : 'Saída'}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-medium text-gray-900">{row.item_nome}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-[11px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                        {row.item_codigo}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[13px] font-bold ${row.tipo === 'entrada' ? 'text-emerald-600' : 'text-red-500'}`}>
                        {row.tipo === 'entrada' ? '+' : '-'}{row.quantidade}
                      </span>
                      <span className="text-[11px] text-gray-400 ml-1">{row.unidade_medida}</span>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-500 whitespace-nowrap">
                      {formatDate(row.data)}
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-500 max-w-[200px] truncate">
                      {row.observacao || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(row)}>
                          <Trash2 size={13} className="text-red-400" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Registrar Movimentação" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <Alert type="error" message={formError} />}
          <FormField label="Item" required>
            <Select value={form.item_id} onChange={(e) => setForm({ ...form, item_id: e.target.value })} required>
              <option value="">Selecione um item...</option>
              {itens.map(i => (
                <option key={i.id} value={i.id}>
                  {i.codigo} – {i.nome} (Saldo: {i.quantidade} {i.unidade_medida})
                </option>
              ))}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Tipo" required>
              <Select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} required>
                <option value="entrada">Entrada</option>
                <option value="saida">Saída</option>
              </Select>
            </FormField>
            <FormField label="Quantidade" required>
              <Input type="number" min="0.01" step="0.01" value={form.quantidade} onChange={(e) => setForm({ ...form, quantidade: e.target.value })} placeholder="0" required />
            </FormField>
          </div>
          <FormField label="Data e Hora">
            <Input type="datetime-local" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} />
          </FormField>
          <FormField label="Observação" hint="Motivo, referência de pedido, etc.">
            <Textarea value={form.observacao} onChange={(e) => setForm({ ...form, observacao: e.target.value })} placeholder="Ex: Compra do pedido #123" />
          </FormField>
          <div className="flex justify-end gap-2.5 pt-1 border-t border-gray-100">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Registrando...' : 'Registrar'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Excluir Movimentação"
        message="Tem certeza? O estoque do item será estornado automaticamente ao excluir esta movimentação."
      />
    </div>
  );
}
