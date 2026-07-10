import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Package } from 'lucide-react';
import { listarItens, salvarItem, editarItem, deletarItem } from '../../api/itens';
import { listarCategorias } from '../../api/categorias';
import { listarFornecedores } from '../../api/fornecedores';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FormField, { Input, Select, Textarea } from '../../components/ui/FormField';
import Alert from '../../components/ui/Alert';

const EMPTY_FORM = {
  nome: '', codigo: '', categoria_id: '', fornecedor_id: '',
  unidade_medida: 'un', quantidade: '', estoque_minimo: '',
  localizacao: '', preco_unitario: '', descricao: '',
};

const UNIDADES = ['un', 'kg', 'g', 'L', 'ml', 'm', 'cm', 'cx', 'pç', 'par', 'resma', 'rolo', 'pacote'];

function formatCurrency(val) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
}

export default function Itens() {
  const [rows, setRows] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([listarItens(), listarCategorias(), listarFornecedores()])
      .then(([itens, cats, forns]) => {
        setRows(itens);
        setCategorias(cats);
        setFornecedores(forns);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      nome: row.nome,
      codigo: row.codigo,
      categoria_id: row.categoria_id || '',
      fornecedor_id: row.fornecedor_id || '',
      unidade_medida: row.unidade_medida,
      quantidade: String(row.quantidade),
      estoque_minimo: String(row.estoque_minimo),
      localizacao: row.localizacao || '',
      preco_unitario: String(row.preco_unitario),
      descricao: row.descricao || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        categoria_id: form.categoria_id || null,
        fornecedor_id: form.fornecedor_id || null,
        quantidade: Number(form.quantidade),
        estoque_minimo: Number(form.estoque_minimo),
        preco_unitario: Number(form.preco_unitario),
      };
      if (editing) {
        await editarItem(editing.id, payload);
        setSuccessMsg('Item atualizado com sucesso.');
      } else {
        await salvarItem(payload);
        setSuccessMsg('Item cadastrado com sucesso.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.erro || 'Erro ao salvar item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletarItem(deleteTarget.id);
      setSuccessMsg('Item excluído com sucesso.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      setFormError(err.response?.data?.erro || 'Erro ao excluir item.');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = rows.filter(r =>
    r.nome.toLowerCase().includes(search.toLowerCase()) ||
    r.codigo.toLowerCase().includes(search.toLowerCase()) ||
    (r.categoria_nome || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {successMsg && (
        <Alert type="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, código ou categoria..."
            className="pl-8 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-colors shadow-sm"
          />
        </div>
        <Button onClick={openCreate}>
          <Plus size={15} /> Novo Item
        </Button>
      </div>

      {/* Table card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Código</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Nome</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Categoria</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Qtd</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Localização</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Preço Unit.</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-brand-400 animate-spin" />
                      Carregando...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Package size={28} strokeWidth={1.5} />
                      <p className="text-sm">
                        {search ? 'Nenhum item encontrado para esta busca.' : 'Nenhum item cadastrado ainda.'}
                      </p>
                      {!search && (
                        <button onClick={openCreate} className="text-sm text-brand-500 hover:text-brand-600 font-medium mt-1">
                          Cadastrar primeiro item →
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const baixo = row.quantidade <= row.estoque_minimo;
                  return (
                    <tr
                      key={row.id}
                      className="group hover:bg-gray-50/70 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-[11px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                          {row.codigo}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-[13px] font-medium text-gray-900">{row.nome}</p>
                        {row.descricao && (
                          <p className="text-[11px] text-gray-400 truncate max-w-[200px] mt-0.5">{row.descricao}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-500">
                        {row.categoria_nome || <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[13px] font-semibold ${baixo ? 'text-red-600' : 'text-gray-900'}`}>
                          {row.quantidade}
                        </span>
                        <span className="text-[11px] text-gray-400 ml-1">{row.unidade_medida}</span>
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-500">
                        {row.localizacao || <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-700 tabular-nums">
                        {formatCurrency(row.preco_unitario)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={baixo ? 'danger' : 'success'}>
                          {baixo ? 'Baixo' : 'Normal'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="ghost" onClick={() => openEdit(row)} title="Editar">
                            <Pencil size={13} />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(row)} title="Excluir">
                            <Trash2 size={13} className="text-red-400" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="px-5 py-2.5 border-t border-gray-50 bg-gray-50/50">
            <p className="text-[11px] text-gray-400">
              {filtered.length} {filtered.length === 1 ? 'item' : 'itens'}
              {search && ` encontrados para "${search}"`}
            </p>
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Item' : 'Novo Item'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && <Alert type="error" message={formError} />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Nome" required>
              <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Papel A4" required />
            </FormField>
            <FormField label="Código" required hint="Será convertido para maiúsculas">
              <Input value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} placeholder="Ex: ESCR-001" required />
            </FormField>
            <FormField label="Categoria">
              <Select value={form.categoria_id} onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}>
                <option value="">Sem categoria</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </Select>
            </FormField>
            <FormField label="Fornecedor">
              <Select value={form.fornecedor_id} onChange={(e) => setForm({ ...form, fornecedor_id: e.target.value })}>
                <option value="">Sem fornecedor</option>
                {fornecedores.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
              </Select>
            </FormField>
            <FormField label="Unidade de Medida" required>
              <Select value={form.unidade_medida} onChange={(e) => setForm({ ...form, unidade_medida: e.target.value })}>
                {UNIDADES.map(u => <option key={u} value={u}>{u}</option>)}
              </Select>
            </FormField>
            <FormField label="Quantidade" required>
              <Input type="number" min="0" step="0.01" value={form.quantidade} onChange={(e) => setForm({ ...form, quantidade: e.target.value })} placeholder="0" required />
            </FormField>
            <FormField label="Estoque Mínimo" hint="Alerta quando atingir este valor">
              <Input type="number" min="0" step="0.01" value={form.estoque_minimo} onChange={(e) => setForm({ ...form, estoque_minimo: e.target.value })} placeholder="0" />
            </FormField>
            <FormField label="Preço Unitário (R$)">
              <Input type="number" min="0" step="0.01" value={form.preco_unitario} onChange={(e) => setForm({ ...form, preco_unitario: e.target.value })} placeholder="0,00" />
            </FormField>
            <FormField label="Localização" hint="Ex: Prateleira A1, Armário C2">
              <Input value={form.localizacao} onChange={(e) => setForm({ ...form, localizacao: e.target.value })} placeholder="Ex: Prateleira A1" />
            </FormField>
          </div>

          <FormField label="Descrição">
            <Textarea value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descrição detalhada do item..." />
          </FormField>

          <div className="flex justify-end gap-2.5 pt-1 border-t border-gray-100">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Cadastrar item'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Excluir Item"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nome}"? As movimentações vinculadas também serão removidas.`}
      />
    </div>
  );
}
