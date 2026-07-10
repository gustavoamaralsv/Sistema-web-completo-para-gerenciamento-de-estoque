import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Truck } from 'lucide-react';
import { listarFornecedores, salvarFornecedor, editarFornecedor, deletarFornecedor } from '../../api/fornecedores';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FormField, { Input } from '../../components/ui/FormField';
import Alert from '../../components/ui/Alert';

const EMPTY_FORM = { nome: '', telefone: '', email: '' };

export default function Fornecedores() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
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
    listarFornecedores().then(setRows).finally(() => setLoading(false));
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
    setForm({ nome: row.nome, telefone: row.telefone || '', email: row.email || '' });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await editarFornecedor(editing.id, form);
        setSuccessMsg('Fornecedor atualizado com sucesso.');
      } else {
        await salvarFornecedor(form);
        setSuccessMsg('Fornecedor cadastrado com sucesso.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.erro || 'Erro ao salvar fornecedor.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletarFornecedor(deleteTarget.id);
      setSuccessMsg('Fornecedor excluído com sucesso.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      setFormError(err.response?.data?.erro || 'Erro ao excluir fornecedor.');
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
        <p className="text-sm text-gray-400">{rows.length} {rows.length === 1 ? 'fornecedor' : 'fornecedores'}</p>
        <Button onClick={openCreate}>
          <Plus size={15} /> Novo Fornecedor
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Nome</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Telefone</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">E-mail</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-brand-400 animate-spin" />
                      Carregando...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Truck size={28} strokeWidth={1.5} />
                      <p className="text-sm">Nenhum fornecedor cadastrado.</p>
                      <button onClick={openCreate} className="text-sm text-brand-500 hover:text-brand-600 font-medium mt-1">
                        Cadastrar primeiro fornecedor →
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="group hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-medium text-gray-900">{row.nome}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-500">
                      {row.telefone || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-500">
                      {row.email || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
                          <Pencil size={13} />
                        </Button>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar Fornecedor' : 'Novo Fornecedor'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <Alert type="error" message={formError} />}
          <FormField label="Nome" required>
            <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Distribuidora ABC" required />
          </FormField>
          <FormField label="Telefone">
            <Input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} placeholder="(35) 99999-0000" />
          </FormField>
          <FormField label="E-mail">
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="contato@empresa.com.br" />
          </FormField>
          <div className="flex justify-end gap-2.5 pt-1 border-t border-gray-100">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Cadastrar'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Excluir Fornecedor"
        message={`Tem certeza que deseja excluir o fornecedor "${deleteTarget?.nome}"?`}
      />
    </div>
  );
}
